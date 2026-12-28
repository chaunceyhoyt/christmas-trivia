/* Movie Time Trivia: counts visits and the steps from a visit to a game and a purchase, for the owner's dashboard.
   It keeps no names, emails or IP addresses and sets no cookies. What it sends (see docs/analytics.md):
   - which step happened (a page opened, "Send it to your TV" tapped, a game started, PRO paid…);
   - the ad or link tag the visit came from (?src=…, or utm_campaign / utm_source), remembered on this device for 30 days
     so a sale can be credited to the ad that brought it;
   - phone, computer or TV, and the site that linked here;
   - a random visit id that changes every day, to string one visit's steps together.
   Test runs (automated browsers, copies served from this computer) send nothing. If sending fails, nothing notices.
   Use: MT_TRACK("send_tv"), MT_TRACK("game_start", { t: "movies", n: 5 }). Load it early on the page. */
(() => {
  const C = window.TRIVIA_CONFIG || {};
  const off = navigator.webdriver || /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/.test(location.hostname);
  const page = /start\.html$|\/start$/.test(location.pathname) ? "start" : /play\.html$/.test(location.pathname) ? "play"
    : /about\.html$/.test(location.pathname) ? "about" : /host\.html$/.test(location.pathname) ? "host" : "tv";
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const clean = s => String(s || "").toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^[^a-z0-9]+|-+$/g, "").slice(0, 40);

  /* The ad tag: a new one in the address wins, otherwise the last one seen on this device in the past 30 days. */
  const q = new URLSearchParams(location.search);
  let src = clean(q.get("src") || q.get("utm_campaign") || q.get("utm_source"));
  if (src) set("mt-src", JSON.stringify({ s: src, at: Date.now() }));
  else try { const o = JSON.parse(get("mt-src") || "null"); if (o && Date.now() - o.at < 30 * 86400000) src = o.s; } catch (e) {}
  window.MT_SRC = src;

  /* A random visit id for today only. */
  const day = new Date().toISOString().slice(0, 10);
  let visit = "";
  try { const o = JSON.parse(get("mt-visit") || "null"); if (o && o.day === day) visit = o.id; } catch (e) {}
  if (!visit) { visit = Array.from(crypto.getRandomValues(new Uint8Array(6)), b => (b % 36).toString(36)).join("") + Date.now().toString(36).slice(-6); set("mt-visit", JSON.stringify({ day, id: visit })); }

  const ua = navigator.userAgent;
  const device = /MovieTimeApp\/|CrKey|AFT|BRAVIA|SMART-TV|SmartTV|Tizen|webOS|GoogleTV|Android TV|HbbTV/i.test(ua) ? "tv"
    : matchMedia("(max-width: 820px) and (pointer: coarse)").matches || /Mobi|iPhone|Android/.test(ua) ? "phone" : "computer";
  let ref = "";
  try { const h = new URL(document.referrer).hostname.replace(/^www\./, ""); if (h && !/movietimetriviatime\.com$|github\.io$/.test(h)) ref = h; } catch (e) {}

  const sent = {};
  window.MT_TRACK = (e, o) => {
    if (off || !C.supabaseUrl) return;
    o = o || {};
    if (o.once) { if (sent[e]) return; sent[e] = 1; }
    const body = { e, p: page, s: src || undefined, d: device, v: visit, r: ref || undefined, t: o.t, n: o.n, x: o.x };
    try {
      fetch(C.supabaseUrl + "/functions/v1/rewind-events", { method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json", apikey: C.supabaseKey, Authorization: "Bearer " + C.supabaseKey },
        body: JSON.stringify(body) }).catch(() => {});
    } catch (err) {}
  };
  MT_TRACK("view");
})();
