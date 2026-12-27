/* Counts games on the big screen (index.html): when one starts, how many people play, and when it ends.
   No names, photos, answers or anything that identifies this TV. If it fails, the game does not notice.
   Load it after net.js and before screen.js. */
(() => {
  const C = window.TRIVIA_CONFIG || {}, N = window.Net, K = "mt-game", EVERY = 60000, IDLE = 10 * 60000;
  if (!N || !C.supabaseUrl) return;
  /* Test runs don't count: automated browsers (navigator.webdriver) and copies served from this computer. */
  if (navigator.webdriver || /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(location.hostname)) return;
  let game = null, sent = 0, moved = 0, last = "", count = 0;
  try { const g = JSON.parse(sessionStorage.getItem(K) || "null"); if (g && g.id && Date.now() - g.at < 20 * 60000) game = g; } catch (e) {} /* a reload in the middle of a game */
  const keep = () => { try { if (game) sessionStorage.setItem(K, JSON.stringify(game)); else sessionStorage.removeItem(K); } catch (e) {} };
  const uuid = () => {
    if (crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    return Array.from(b, x => x.toString(16).padStart(2, "0")).join("").replace(/^(.{8})(.{4})(.{4})(.{4})/, "$1-$2-$3-$4-");
  };
  function post(theme, end) {
    sent = Date.now(); game.at = sent; game.theme = theme; keep();
    fetch(C.supabaseUrl + "/functions/v1/rewind-plays", { method: "POST", keepalive: true,
      headers: { "Content-Type": "application/json", apikey: C.supabaseKey, Authorization: "Bearer " + C.supabaseKey },
      body: JSON.stringify({ game: game.id, theme, pro: !!(window.EDITION || {}).pro, players: Math.min(60, count), end: !!end }) }).catch(() => {});
  }
  function look(s) {
    const now = Date.now(), over = s.phase === "lobby" || (s.phase === "finale" && s.finale && s.finale.k === "end"), theme = /^[a-z][a-z0-9]{1,19}$/.test(s.theme) ? s.theme : "movies";
    count = (s.players || []).length;
    const step = [s.phase, s.qi, s.round && s.round.id, s.epoch, (s.answered || []).length].join();
    if (step !== last) { last = step; moved = now; }
    if (s.phase === "lobby" && count) window.MT_TRACK && MT_TRACK("crowd", { n: count, once: true });
    if (over) {
      if (game) {
        if (s.phase === "finale") window.MT_TRACK && MT_TRACK("game_end", { t: game.theme || theme, n: count, x: { min: Math.min(600, Math.round((now - (game.t0 || now)) / 60000)) } });
        post(game.theme || theme, true); game = null; keep();
      }
      return;
    }
    if (!count || now - moved > IDLE) return; /* nobody joined, or the TV was left on in a break */
    if (!game || game.at && now - game.at > 25 * 60000) { game = { id: uuid(), n: 0, t0: now }; sent = 0; window.MT_TRACK && MT_TRACK("game_start", { t: theme, n: count }); } /* after a long break it is a new game */
    if (now - sent >= EVERY || game.n !== count && now - sent >= 10000) { game.n = count; post(theme, false); }
  }
  /* The TV already sends its state to the phones. This looks at the same message as it goes out, and changes nothing about it. */
  const open = N.open;
  N.open = (name, ...rest) => {
    const ch = open(name, ...rest);
    if (!/^xmas-[a-z]{4}$/.test(name)) return ch;
    return { ...ch, send: (event, data) => { if (event === "state") try { look(data); } catch (e) {} return ch.send(event, data); } };
  };
})();
