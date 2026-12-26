/* Big screen: the game's source of truth. It keeps players, answers and scores, runs the autopilot,
   broadcasts state to phones, and takes commands from the host controller over a PIN-named channel. */
(() => {
  trimRounds(window.ROUNDS);
  const R = window.ROUNDS, byId = Object.fromEntries(R.map(r => [r.id, r]));
  const $ = s => document.querySelector(s);
  /* The office edition (office.html) keeps its own game, apart from the home one, in the same browser. */
  const ED = window.EDITION || null;
  /* Free vs PRO (index.html, the public site; home and office are always full). Free: no host controller, no choosing rounds,
     4-round Play Now games, Movie Night all year and Christmas through December. PRO unlocks everything. */
  const pro = () => !ED || !ED.beta || !!ED.pro;
  /* Holidays and events (ED.season, from assets/pro.js): during a theme's window the free version gets its free sample. */
  const seasonOf = k => (ED && ED.season && ED.season[k]) || null;
  const inSeason = k => { const w = seasonOf(k), t = Date.now(); return !!(w && Date.parse(w.from) <= t && t < Date.parse(w.to)); };
  const xmasNow = () => new Date().getMonth() === 11;
  const freeTheme = k => pro() || k === "movies" || (k === "xmas" && xmasNow()) || (k !== "xmas" && inSeason(k));
  /* The 🎉 Holidays group in Pick your trivia (only where there's more than one holiday to group). */
  const holidays = () => THEME_ORDER.filter(k => THEMES[k] && THEMES[k].holiday);
  const grouped = () => holidays().length > 1;
  const holidayOn = k => k === "xmas" ? xmasNow() : inSeason(k);
  /* Holidays on now first, then the next one coming up. */
  const holidaysSorted = () => holidays().map((k, i) => {
    const w = seasonOf(k), y = new Date().getFullYear();
    const from = k === "xmas" ? Date.UTC(y, 11, 1) : w ? Date.parse(w.from) : Infinity;
    /* on now: the one that started most recently first (New Year’s ahead of Christmas after the 25th) */
    return [k, holidayOn(k) ? from - 1e14 : from, i];
  }).sort((a, b) => (a[1] < -1e13 && b[1] < -1e13 ? b[1] - a[1] : a[1] - b[1]) || a[2] - b[2]).map(x => x[0]);
  /* The lobby's free-version line: what's free right now for the holidays and events. */
  const freeNow = () => {
    const on = holidaysSorted().filter(holidayOn).concat(THEME_ORDER.filter(k => !THEMES[k].holiday && seasonOf(k) && inSeason(k)));
    if (!on.length) return grouped() ? "Each holiday’s trivia is free around its big day." : "Christmas is free through December 31.";
    const names = on.map(k => THEMES[k].name), list = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0];
    return on.length === 1 && on[0] !== "xmas" ? `${list} is free through ${md(seasonOf(on[0]).end)}.` : `${list} ${on.length > 1 ? "are" : "is"} free right now.`;
  };
  const dayOf = s => new Date(s + "T12:00:00");
  const md = s => dayOf(s).toLocaleDateString([], { month: "short", day: "numeric" }).replace(/ /g, "\u00a0");
  const range = (a, b) => dayOf(a).getMonth() === dayOf(b).getMonth() ? `${md(a)}–${dayOf(b).getDate()}` : `${md(a)}–${md(b)}`;
  /* Players per game: free 8, PRO 50. The home and office editions keep their old limit. */
  const maxPlayers = () => !ED || !ED.beta ? 60 : pro() ? 50 : 8;
  const fullMsg = () => pro() || !ED || !ED.beta ? `🙅 The game is full (${maxPlayers()} players).` : `🔒 The free version is for up to 8 players. PRO plays up to 50.`;
  /* In the Fire TV and Google TV apps (ED.app) PRO can't be bought, only unlocked with a code bought elsewhere: no price, no "Upgrade". */
  const UPGRADE = ED && ED.app ? "Unlock PRO" : "Upgrade to PRO";
  const PRO_MSG = ED && ED.app ? "🔒 That’s part of PRO: the host controller, picking your own rounds, full-length games, every theme pack and up to 50 players. Have PRO? Press ⭐ Unlock PRO in the lobby."
    : "🔒 That’s part of PRO: the host controller, picking your own rounds, full-length games, every theme pack and up to 50 players. One-time $3.99: press ⭐ Upgrade to PRO in the lobby.";
  /* Show the Upgrade to PRO buttons (beta only, until this TV has PRO). */
  const upsell = () => !!(ED && ED.beta && !pro());
  const openUpgrade = () => { if (window.RewindPro) { RewindPro.open(); if (padShow) proMove(0, 0); } else tell(PRO_MSG); };
  const KEY = ED ? ED.id + "-screen-v1" : "xmas-screen-v2", PKEY = ED ? ED.id + "-photos-v1" : "xmas-photos-v2", LETTERS = "ABCD";
  /* How long the autopilot holds each screen (ms). */
  const HOLD = { intro: 8000, alarm: 11000, land: 3200, reveal: 8000, note: 2500, roundend: 14000, silly: 16000, drawpick: 25000 };
  /* Phases that always move on by themselves when their clock runs out, even with the autopilot off. */
  const TIMED = ["opening", "ready", "question", "drawpick", "drawing", "finale", "gifpick", "gifvote", "fibwrite", "fibvote"];
  const GIFKEY = (window.TRIVIA_CONFIG && TRIVIA_CONFIG.giphyKey) || "";
  const giphyUrl = u => typeof u === "string" && /^https:\/\/(media\d*|i)\.giphy\.com\/[\w\-./?=&%]+$/.test(u) && u.length < 400;
  const QPHASES = ["ready", "question", "locked", "reveal"];

  /* ---------- state ---------- */
  function code4() { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ"; return Array.from({ length: 4 }, () => A[Math.floor(Math.random() * A.length)]).join(""); }
  function fresh() {
    return { code: code4(), pin: String(Math.floor(1000 + Math.random() * 9000)), players: {}, kicked: [], played: [],
      rid: null, order: [], qi: 0, phase: "lobby", choices: [], correct: -1, ans: {}, res: null, scored: {},
      tEnd: 0, tLimit: 20, qOpenAt: 0, readMs: 0, stepAt: 0, epoch: 0, golden: -1, silly: "",
      showScores: false, roundStart: {}, alarmAt: 0, queue: [], auto: true, surprise: false, kid: false,
      paused: false, pausedAt: 0, lastKind: "", hold: false, theme: ED ? ED.theme : "movies", playNow: false, breakSec: 20, drawings: {}, drawSeq: 0, stats: {}, finale: null, gif: null, fib: null, lastKey: "", lastLabel: "", full: [], clash: [] };
  }
  let G = null, photos = {};
  try { G = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
  try { photos = JSON.parse(localStorage.getItem(PKEY) || "{}") || {}; } catch (e) {}
  G = G && G.code ? Object.assign(fresh(), G) : fresh();
  G.showScores = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) {} backupSoon(); };
  /* Backups: when the party server runs the game, it also keeps a copy of each game in party/saves,
     so scores survive a crash, a cleared browser or an accidental "New game". */
  const canBackup = /^https?:$/.test(location.protocol) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  let backupT = 0, saves = [];
  function backupNow(e) {
    clearTimeout(backupT); backupT = 0;
    if (!canBackup || !G || !Object.keys(G.players).length) return;
    const body = JSON.stringify(G);
    /* Closing the page only lets small requests through (keepalive tops out at 64 KB). */
    fetch("/party-save", { method: "POST", keepalive: !!e && body.length < 60000, headers: { "Content-Type": "application/json" }, body }).catch(() => {});
  }
  function backupSoon() { if (canBackup && !backupT) backupT = setTimeout(backupNow, 1500); }
  addEventListener("pagehide", backupNow);
  function loadSaves() {
    if (!canBackup) return;
    fetch("/party-saves.json", { cache: "no-store" }).then(r => r.json()).then(j => { saves = (j.saves || []).slice(0, 8); render(); publish(); }).catch(() => {});
  }
  async function restoreSave(id) {
    if (!canBackup || !/^[A-Z]{4}$/.test(id || "")) return;
    let g; try { g = await (await fetch(`/party-saves/${id}.json`, { cache: "no-store" })).json(); } catch (e) { return; }
    if (!g || !g.code || typeof g.players !== "object") return;
    /* Tell a connected host phone where the game went, then pick up the saved game (and its code and PIN,
       so the players' phones reconnect by themselves). It starts at intermission. */
    if (host) host.send("moved", { code: g.code, pin: g.pin });
    backupNow(); stopMedia(); showRestore = false;
    G = Object.assign(fresh(), g, { ans: {}, paused: false, showScores: true, playNow: false });
    toMenu(); G.hold = true; G.stepAt = 0;
    save(); connect(); render(); publish();
  }
  function undoLast() {
    const prev = G.scored[G.lastKey]; if (!prev) return;
    Object.entries(prev.d || {}).forEach(([pid, d]) => { if (G.players[pid]) G.players[pid].score -= d; });
    Object.entries(prev.s || {}).forEach(([pid, s]) => { if (G.players[pid]) G.players[pid].streak = s; });
    if (G.phase === "reveal" && G.res) Object.values(G.res).forEach(x => { x.d = 0; });
    delete G.scored[G.lastKey]; G.lastKey = ""; G.lastLabel = "";
  }
  const savePhotos = () => { try { localStorage.setItem(PKEY, JSON.stringify(photos)); } catch (e) {} };
  save();
  const cur = () => (G.rid ? byId[G.rid] : null);
  /* Themes: rounds and prompts without a theme belong to Christmas. */
  if (!THEMES[G.theme] || !THEME_ORDER.includes(G.theme) || !freeTheme(G.theme)) G.theme = THEME_ORDER.includes("movies") ? "movies" : THEME_ORDER[0];
  const T = () => themeOf(G.theme);
  const inTheme = x => (x.theme || "xmas") === G.theme;
  const TR = () => R.filter(inTheme);
  /* Kid mode needs kid rounds: grown-up packs (the TV shows) have none, so the switch is hidden there. */
  const kidOk = () => TR().some(r => r.kind === "kid");
  const promptsFor = list => list.filter(x => inTheme(x) && (!G.kid || x.kid));
  const qIndex = () => G.order[G.qi];
  const curQ = () => {
    const r = cur(); if (!r) return null;
    if (r.kind !== "draw") return r.qs[qIndex()];
    const pid = qIndex(), d = G.drawings[pid]; if (!d) return null;
    const who = G.players[pid] ? G.players[pid].name : "Someone";
    /* Who drew it stays a secret until the answer is shown. */
    return ["What movie is this drawing?", d.opts[d.pick], d.decoys, `Drawn by ${who}.`, { draw: pid }];
  };
  const artistNow = () => { const r = cur(); return r && r.kind === "draw" ? qIndex() : ""; };
  const toughOf = (r, i) => +((r.tough || "")[i]) || 2;
  const timerFor = r => (G.kid ? Math.max(30, r.timer || 20) : r.timer || 20);
  const sorted = () => Object.entries(G.players).map(([id, p]) => ({ id, ...p })).sort((a, b) => b.score - a.score || a.at - b.at);
  const pl = id => { const p = G.players[id]; return p ? { id, av: p.av, photo: p.ph && photos[id] ? photos[id] : "" } : { id }; };
  /* Screen players answer on the big screen itself (controller, keyboard or mouse) instead of a phone. */
  const isLocal = id => !!G.players[id] && G.players[id].local != null;
  const phoneIds = () => Object.keys(G.players).filter(id => !isLocal(id));
  const localIds = () => Object.keys(G.players).filter(isLocal).sort((a, b) => G.players[a].local - G.players[b].local);
  const live = id => isLocal(id) || Date.now() - (G.players[id].seen || 0) < 45000;
  const active = () => Object.keys(G.players).filter(id => live(id) && id !== artistNow());

  /* ---------- media availability ---------- */
  const mediaOk = {}, variants = {}, useSrc = {};
  const mediaSrc = q => q[4] && (q[4].img || q[4].audio || q[4].video);
  /* Does this file exist? Pictures load as images, sounds and clips as media. */
  const exists = (url, kind) => new Promise(ok => {
    if (kind === "img") { const im = new Image(); im.onload = () => ok(true); im.onerror = () => ok(false); im.src = url; return; }
    const el = document.createElement(kind === "video" ? "video" : "audio"); el.preload = "metadata";
    el.onloadedmetadata = () => { ok(true); el.removeAttribute("src"); el.load(); }; el.onerror = () => ok(false); el.src = url;
  });
  /* Each file can come in up to 3 versions: elf_1.png, elf_2.png, elf_3.png (or just elf.png).
     A picture can be a .jpg with the same name. Each time a question comes up it uses one at random. */
  /* Run from this computer (Start party.bat), the party server sends the list of every media file in one go,
     instead of the big screen checking each possible name. Elsewhere (like GitHub Pages) it checks one by one. */
  let mediaList = null;
  /* The public site lists its pictures in assets/frames/index.json; if that's missing, it has none (no guessing). */
  const loadMediaList = () => window.MEDIA_LIST_URL ? fetch(window.MEDIA_LIST_URL, { cache: "no-cache" }).then(r => r.ok ? r.json() : null)
      .then(j => { mediaList = new Set(j && Array.isArray(j.files) ? j.files.map(f => f.toLowerCase()) : []); }).catch(() => { mediaList = new Set(); })
    : window.NO_MEDIA ? Promise.resolve(null) : fetch("party-media.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null)
    .then(j => { if (j && Array.isArray(j.files)) mediaList = new Set(j.files); }).catch(() => {});
  function probeMedia() {
    R.forEach(r => r.qs.forEach((q, i) => {
      const src = mediaSrc(q); if (!src) return;
      const kind = q[4].img ? "img" : q[4].video ? "video" : "audio", k = r.id + ":" + i;
      if (q.skip) return;
      const path = window.MEDIA_BASE ? src.replace(/^assets\/media\//, window.MEDIA_BASE) : src;
      const dot = path.lastIndexOf("."), stem = path.slice(0, dot), ext = path.slice(dot);
      /* Files can carry the movie's year (aladdin-1992_1.png), so remakes stay apart. Try the year of the version
         this question is about first, then the plain name, then the only year on hand if there's just one. */
      const slash = stem.lastIndexOf("/") + 1, dir = stem.slice(0, slash), base = stem.slice(slash).toLowerCase();
      const yr = (window.MEDIA_YEARS || {})[base], stems = [];
      if (yr && !base.endsWith("-" + yr)) stems.push(`${dir}${base}-${yr}`);
      stems.push(stem);
      if (!yr && mediaList) {
        const re = new RegExp(`^${base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-((?:19|20)\\d\\d)_\\d\\.(png|jpg|mp3|mp4)$`), ys = new Set();
        mediaList.forEach(f => { const m = re.exec(f); if (m) ys.add(m[1]); });
        if (ys.size === 1) stems.push(`${dir}${base}-${[...ys][0]}`);
      }
      const namesFor = st => { const ns = [st + ext, ...[1, 2, 3].map(n => `${st}_${n}${ext}`)];
        if (kind === "img") ns.push(...ns.map(n => n.replace(/\.png$/i, ".jpg")).filter(n => !ns.includes(n))); return ns; };
      const names = stems.flatMap(namesFor);
      (mediaList ? Promise.resolve(names.map(n => mediaList.has(n.split("/").pop().toLowerCase()))) : Promise.all(names.map(n => exists(n, kind)))).then(res => {
        /* Use the first name (year first) that has any files. */
        const st = stems.find(x => namesFor(x).some(n => res[names.indexOf(n)]));
        const found = st ? namesFor(st).filter(n => res[names.indexOf(n)]) : [];
        /* Numbered versions win over the plain name, and a PNG over a JPG of the same version. */
        const numbered = found.filter(n => /_\d\.[a-z0-9]+$/i.test(n));
        let list = numbered.length ? numbered : found;
        list = list.filter(n => !(/\.jpg$/i.test(n) && list.includes(n.replace(/\.jpg$/i, ".png"))));
        variants[src] = list;
        const ok = list.length > 0;
        if (mediaOk[k] !== ok) { mediaOk[k] = ok; render(); publish(); }
      });
    }));
  }
  /* The version this question uses this time. Chosen fresh when the question comes up. */
  const srcFor = src => useSrc[src] || (variants[src] && variants[src][0]) || src;
  const rollMedia = q => { const src = mediaSrc(q), list = src && variants[src]; if (list && list.length) useSrc[src] = list[Math.floor(Math.random() * list.length)]; };
  /* How many questions a round plays: its own "pick", or 10 for regular, surprise and kid rounds (tiebreakers play them all). */
  const howMany = r => r.pick || (["feature", "alarm", "kid"].includes(r.kind) && !r.extra && r.qs.length ? 10 : 0);
  /* Which questions each round has already asked. Kept across new games so next time brings new ones. */
  let asked = {};
  try { asked = JSON.parse(localStorage.getItem("xmas-asked-v1") || "{}") || {}; } catch (e) {}
  const saveAsked = () => { try { localStorage.setItem("xmas-asked-v1", JSON.stringify(asked)); } catch (e) {} };
  /* Which rounds this TV played lately (oldest first), so a new game starts with rounds it hasn't seen in a while. */
  let recent = [];
  try { recent = JSON.parse(localStorage.getItem("mt-recent-rounds") || "[]") || []; } catch (e) {}
  const noteRound = id => { recent = recent.filter(x => x !== id).concat(id).slice(-80); try { localStorage.setItem("mt-recent-rounds", JSON.stringify(recent)); } catch (e) {} };
  /* Shuffled, then rounds never played come first and the most recently played go last. */
  const freshFirst = rs => shuffle(rs.slice()).sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
  const playable = r => r.qs.map((q, i) => i).filter(i => !r.qs[i].skip && (!mediaSrc(r.qs[i]) || mediaOk[r.id + ":" + i]));
  /* Picture and sound rounds only show up once they have at least 5 questions with files. */
  const enough = r => playable(r).length >= (r.qs.some(q => Array.isArray(q) && mediaSrc(q)) ? 5 : 1);

  /* ---------- links + QR ---------- */
  let base = location.href.replace(/[#?].*$/, "").replace(/[^/]*$/, "");
  /* Run from this computer with Start party.bat, the big screen is on localhost, which phones can't reach.
     The party server tells us the public address, and the QR codes use that instead. */
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    const ask = () => fetch("party-info.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(info => {
      if (info && info.publicUrl) { const b = info.publicUrl.replace(/\/?$/, "/"); if (b !== base) { base = b; render(); } }
      setTimeout(ask, info && info.publicUrl ? 20000 : 3000);  /* keep checking: the address changes if the tunnel restarts */
    }).catch(() => setTimeout(ask, 5000));
    ask();
  }
  const joinUrl = () => base + "play.html?g=" + G.code;
  const hostUrl = () => base + "host.html?g=" + G.code + "#" + G.pin;
  const shortJoin = () => (base.replace(/^https?:\/\//, "") + "play.html");
  const qrCache = {};
  function qr(text) {
    if (qrCache[text]) return qrCache[text];
    if (!window.QRCode) return "";
    const d = document.createElement("div");
    new QRCode(d, { text, width: 512, height: 512, colorDark: "#3a1420", colorLight: "#fff8ea", correctLevel: QRCode.CorrectLevel.M });
    const c = d.querySelector("canvas");
    return (qrCache[text] = c ? c.toDataURL() : "");
  }

  /* ---------- network ---------- */
  let main = null, inbox = null, host = null, netOk = false, hostSeen = 0;
  function connect() {
    if (main) main.close();
    if (inbox) inbox.close();
    if (host) host.close();
    const room = "xmas-" + G.code.toLowerCase();
    const fromPhones = { join: onJoin, answer: onAnswer, photo: onPhoto, drawpick: onDrawPick, drawing: onDrawing, gifsub: onGifSub, gifvote: onGifVote, fibsub: onFibSub, fibvote: onFibVote, hello: p => { seen(p && p.pid); publish(); } };
    /* The TV sends to everyone on the main channel. Phones send to the TV's inbox ("-in"), which only the TV listens to.
       The main channel still takes phone messages too, for phones with an older copy of the page. */
    main = Net.open(room, fromPhones, s => { netOk = s === "SUBSCRIBED"; if (netOk) publish(); renderFoot(); });
    inbox = Net.open(room + "-in", fromPhones);
    host = Net.open(room + "-" + G.pin, { cmd: onCmd, hello: () => { if (pro()) { hostSeen = Date.now(); hostJoined(); renderFoot(); } publish(); } }, s => { if (s === "SUBSCRIBED") publish(); });
  }
  /* The host phone made it: the host QR window on the TV has done its job. */
  function hostJoined() { if (showHostQr) { showHostQr = false; render(); } }
  function seen(pid) { if (pid && G.players[pid]) G.players[pid].seen = Date.now(); }
  function onJoin(p) {
    if (!p || typeof p.pid !== "string" || p.pid.startsWith("tv-")) return;
    const pid = p.pid.slice(0, 40), name = String(p.name || "").trim().slice(0, 24);
    if (!name) return;
    /* A removed player can come back, but only by tapping "Join again" on their phone. */
    if (G.kicked.includes(pid)) { if (!p.again) return; G.kicked = G.kicked.filter(x => x !== pid); }
    /* A photo avatar arrives separately ("photo" event); the join only says whether the player wants one. */
    const av = typeof p.av === "string" && p.av.length <= 12 ? p.av : T().defaultAv, wantsPhoto = !!p.ph;
    let cur = G.players[pid];
    if (!cur) {
      /* Same name as someone already in the game: probably the same person on a phone that lost track of who it
         was (private tab, QR-scanner browser, page reloaded). Ask that phone "Is that you?" instead of making a
         second copy of the player. If it says yes, it takes over the existing player, points and all. */
      const twin = Object.keys(G.players).find(id => !isLocal(id) && G.players[id].name.trim().toLowerCase() === name.toLowerCase());
      if (twin && p.claim) {
        G.players[pid] = Object.assign(G.players[twin], { seen: Date.now() });
        delete G.players[twin];
        /* Carry over everything kept per player (answers, awards stats, round scores). */
        [G.ans, G.stats, G.roundStart].forEach(m => { if (m && m[twin] !== undefined) { m[pid] = m[twin]; delete m[twin]; } });
        if (photos[twin]) { photos[pid] = photos[twin]; delete photos[twin]; savePhotos(); }
        G.clash = G.clash.filter(x => x !== pid);
        cur = G.players[pid];
        save(); render(); publish();
        return;
      }
      if (twin) { if (!G.clash.includes(pid)) { G.clash = G.clash.concat(pid).slice(-40); publish(); } return; }
      /* Game full: tell that phone (it shows "This game is full") instead of quietly ignoring it. */
      if (Object.keys(G.players).length >= maxPlayers()) { if (!G.full.includes(pid)) { G.full = G.full.concat(pid).slice(-40); publish(); } return; }
      G.full = G.full.filter(x => x !== pid); G.clash = G.clash.filter(x => x !== pid);
      G.players[pid] = { name, score: 0, at: Date.now(), av, ph: "", streak: 0, seen: Date.now() };
      SFX.play("join"); save(); render();
    } else {
      cur.seen = Date.now();
      const ph = wantsPhoto ? cur.ph || "" : "";
      if (!wantsPhoto && photos[pid]) { delete photos[pid]; savePhotos(); }
      /* A phone re-sending its join (it does every 15 s) only needs an update if something changed. */
      if (cur.name === name && cur.av === av && cur.ph === ph) return;
      cur.name = name; cur.av = av; cur.ph = ph; save(); render();
    }
    publish();
  }
  function onPhoto(p) {
    if (!p || !G.players[p.pid] || typeof p.data !== "string") return;
    if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.data) || p.data.length > 60000) return;
    photos[p.pid] = p.data; G.players[p.pid].ph = String(p.ph || "").slice(0, 16);
    savePhotos(); save(); render(); publish();
  }
  function onDrawPick(p) {
    const d = p && G.drawings[p.pid];
    if (!d || G.phase !== "drawpick" || p.seq !== G.drawSeq) return;
    const i = p.i | 0; if (i < 0 || i > 2) return;
    d.pick = i; seen(p.pid); lastAnsAt = Date.now(); save(); renderTray(); publish();
  }
  function onDrawing(p) {
    const d = p && G.drawings[p.pid];
    if (!d || p.seq !== G.drawSeq || !["drawing", "drawpick"].includes(G.phase) || !Array.isArray(p.s)) return;
    let pts = 0;
    const strokes = p.s.slice(0, 600).map(x => ({ c: Math.max(0, Math.min(PALETTE.length - 1, x.c | 0)), w: Math.max(0, Math.min(BRUSH.length - 1, x.w | 0)),
      p: Array.isArray(x.p) ? x.p.slice(0, 4000).map(v => Math.max(0, Math.min(1000, v | 0))) : [] })).filter(x => x.p.length >= 2 && (pts += x.p.length) < 24000);
    d.strokes = strokes; if (d.pick < 0) d.pick = 0;
    seen(p.pid); save(); renderTray(); publish();
  }
  function onGifSub(p) {
    const g = G.gif;
    if (!p || !g || !G.players[p.pid] || G.phase !== "gifpick" || p.seq !== g.seq || p.pi !== g.pi || !p.gif) return;
    const x = p.gif; if (!giphyUrl(x.s) || !giphyUrl(x.b)) return;
    g.subs[p.pid] = { s: x.s, b: x.b, cap: String(p.cap || "").trim().slice(0, 80), at: Date.now() };
    seen(p.pid); lastAnsAt = Date.now(); save(); renderTray(); publish();
  }
  function onGifVote(p) {
    const g = G.gif;
    if (!p || !g || !G.players[p.pid] || G.phase !== "gifvote" || p.seq !== g.seq || p.pi !== g.pi) return;
    if (!g.subs[p.for] || p.for === p.pid) return;
    g.votes[p.pid] = p.for; seen(p.pid); lastAnsAt = Date.now(); save(); renderTray(); publish();
  }
  /* Simplified text for comparing answers: lowercase letters and digits only, no leading "the/a/an". */
  const norm = t => String(t || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, "").replace(/^(the|a|an) /, "").replace(/\s+/g, " ").trim();
  function onFibSub(p) {
    const f = G.fib;
    if (!p || !f || !G.players[p.pid] || G.phase !== "fibwrite" || p.seq !== f.seq || p.pi !== f.pi) return;
    const t = String(p.t || "").replace(/\s+/g, " ").trim().slice(0, 40); if (!t) return;
    const n = norm(t), truth = norm(f.prompts[f.pi].a);
    if (!n) return;
    if (n === truth || (truth.length > 3 && (n.includes(truth) || truth.includes(n) && n.length > 3))) { f.oops[p.pid] = Date.now(); delete f.subs[p.pid]; }
    else { f.subs[p.pid] = { t, n }; delete f.oops[p.pid]; }
    seen(p.pid); lastAnsAt = Date.now(); save(); renderTray(); publish();
  }
  function onFibVote(p) {
    const f = G.fib;
    if (!p || !f || !G.players[p.pid] || G.phase !== "fibvote" || p.seq !== f.seq || p.pi !== f.pi) return;
    const o = f.opts[p.i | 0]; if (!o || o.authors.includes(p.pid)) return;
    f.votes[p.pid] = p.i | 0; seen(p.pid); lastAnsAt = Date.now(); save(); renderTray(); publish();
  }
  function onAnswer(p, local) {
    if (!p || !G.players[p.pid] || isLocal(p.pid) !== !!local || G.phase !== "question" || G.paused || p.epoch !== G.epoch || p.pid === artistNow()) return;
    const c = p.c | 0;
    if (c < 0 || c >= G.choices.length) return;
    const had = G.ans[p.pid];
    G.ans[p.pid] = { c, t: had && had.c === c ? had.t : Date.now() };
    seen(p.pid); lastAnsAt = Date.now();
    save(); renderTray(); publish();
  }
  const LOCAL_MAX = 4;
  function addLocal() {
    const used = localIds().map(id => G.players[id].local);
    const j = [0, 1, 2, 3].find(x => !used.includes(x));
    if (j == null) return;
    if (Object.keys(G.players).length >= maxPlayers()) return tell(fullMsg());
    const pid = "tv-" + (j + 1), av = T().avatars[(j * 5) % T().avatars.length];
    G.kicked = G.kicked.filter(x => x !== pid);
    G.players[pid] = { name: "Player " + (j + 1), score: 0, at: Date.now(), av, ph: "", streak: 0, seen: Date.now(), local: j };
    SFX.play("join");
  }
  function dropLocal() { const ids = localIds(); if (ids.length) kick(ids[ids.length - 1]); }
  /* Is a screen player answering right now? Then controller face buttons and keys 1-4 pick answers. */
  const answering = () => G.phase === "question" && !G.paused && !showPicker && !showHostQr && !G.showScores && localIds().length > 0;
  function localAnswer(slot, c) {
    const pid = localIds().find(id => G.players[id].local === slot);
    if (!pid || !answering()) return;
    onAnswer({ pid, c, epoch: G.epoch }, true);
    render();
  }
  function onCmd(m) {
    if (!pro()) return; /* free version: the host controller is locked */
    hostSeen = Date.now(); if (showHostQr) showHostQr = false;
    if (!m || typeof m.a !== "string") return;
    switch (m.a) {
      case "next": next(); break;
      case "prev": prev(); break;
      case "pick": pick(m.id); break;
      case "surprise": surpriseNow(m.id); break;
      case "queue": if (byId[m.id] && !G.queue.includes(m.id)) G.queue.push(m.id); break;
      case "unqueue": G.queue.splice(m.i | 0, 1); break;
      case "qup": { const i = m.i | 0; if (i > 0 && i < G.queue.length) [G.queue[i - 1], G.queue[i]] = [G.queue[i], G.queue[i - 1]]; break; }
      case "queueAll": defaultPool().filter(r => !G.queue.includes(r.id)).forEach(r => G.queue.push(r.id)); break;
      case "clearQueue": G.queue = []; break;
      case "lock": if (G.phase === "question") lock(); break;
      case "skip": if (QPHASES.includes(G.phase)) advanceQ(); break;
      case "pause": setPaused(true); break;
      case "finale": startFinale(); break;
      case "resume": setPaused(false); break;
      case "addTime": if (G.phase === "question" && G.tEnd) { G.tEnd += 10000; G.stepAt = G.tEnd; G.tLimit += 10; } break;
      case "auto": G.auto = !!m.on; if (G.auto && G.stepAt && G.stepAt < Date.now() + 2500) G.stepAt = Date.now() + 3000; break;
      case "surpriseOn": G.surprise = !!m.on; break;
      case "kid": G.kid = !!m.on && kidOk(); break;
      case "theme": setTheme(m.id); break;
      case "playNow": playNow(); break;
      case "scores": G.showScores = !G.showScores; break;
      case "adj": if (G.players[m.pid]) G.players[m.pid].score += Math.max(-500, Math.min(500, m.d | 0)); break;
      case "setScore": if (G.players[m.pid] && Number.isFinite(+m.v)) G.players[m.pid].score = Math.max(-99999, Math.min(999999, Math.round(+m.v))); break;
      case "undoLast": undoLast(); break;
      case "zeroScores": Object.values(G.players).forEach(p => { p.score = 0; p.streak = 0; }); G.roundStart = {}; G.scored = {}; G.lastKey = ""; G.lastLabel = ""; break;
      case "restore": restoreSave(m.id); return;
      case "saves": loadSaves(); break;
      case "kick": kick(m.pid); break;
      case "mute": SFX.setMuted(!!m.on); break;
      case "music": SFX.setMusic(!!m.on); break;
      case "replay": replayMedia(); break;
      case "menu": toMenu(); G.hold = true; G.stepAt = 0; break;
      case "breakSec": G.breakSec = Math.max(5, Math.min(600, m.s | 0)); arm(true); break;
      case "lobby": stopMedia(); G.phase = "lobby"; G.rid = null; G.stepAt = 0; break;
      case "hello": break;
    }
    arm(); save(); render(); publish();
  }

  /* Every update goes to every phone, and each copy counts against Supabase's messages-per-second limit. So with
     more players, routine updates (like "8 of 20 answered") are spaced further apart. A new phase, question or
     round always goes out right away, so phones never lag behind the TV. */
  let pubT = 0, lastPub = 0, lastPubKey = "";
  const pubKey = () => [G.phase, G.epoch, G.qi, G.rid, G.paused, G.showScores].join("|");
  const pubGap = () => Math.max(120, Math.min(2000, Object.keys(G.players).length * 40));
  function publish() {
    if (pubT) { if (pubKey() !== lastPubKey) { clearTimeout(pubT); pubT = setTimeout(() => { pubT = 0; pub(); }, 60); } return; }
    const wait = pubKey() !== lastPubKey ? 60 : Math.max(90, lastPub + pubGap() - Date.now());
    pubT = setTimeout(() => { pubT = 0; pub(); }, wait);
  }
  function pub() {
    if (!main) return;
    lastPub = Date.now(); lastPubKey = pubKey();
    const r = cur(), q = curQ(), inQ = r && QPHASES.includes(G.phase), now = Date.now(), pausedNow = G.paused ? G.pausedAt : now;
    const counts = [0, 0, 0, 0];
    Object.values(G.ans).forEach(a => counts[a.c]++);
    const m = q && q[4] ? q[4] : {};
    const s = {
      phase: G.phase, code: G.code, epoch: G.epoch, brand: brandName(), showScores: G.showScores, paused: G.paused, kid: G.kid, auto: G.auto, theme: G.theme, playNow: G.playNow,
      round: r ? { id: r.id, title: r.title, sub: r.sub || "", kind: r.kind, rule: r.rule || "", lead: r.lead || "", big: !!r.big,
        dark: !!r.dark, squirrel: !!r.squirrel, c1: r.c1 || "", c2: r.c2 || "", ink: r.ink || "", fx: r.fx || "", alarm: r.alarm || "",
        tagline: r.tagline || "", emoji: r.emoji || "", beta: !!r.beta, n: G.order.length, timer: timerFor(r), mult: r.mult || 1 } : null,
      qi: G.qi, q: inQ ? q[0] : null, choices: inQ && G.phase !== "ready" ? G.choices : null,
      media: inQ ? (m.tune ? "tune" : m.audio ? "audio" : m.img ? "img" : m.video ? "video" : "") : "",
      tough: inQ ? toughOf(r, qIndex()) : 0, golden: inQ && G.qi === G.golden,
      tLeft: ["question", "drawing", "gifpick", "gifvote", "fibwrite", "fibvote"].includes(G.phase) && G.tEnd ? Math.max(0, G.tEnd - pausedNow) : 0, tLimit: G.tLimit,
      stepLeft: G.stepAt ? Math.max(0, G.stepAt - pausedNow) : 0,
      answered: Object.keys(G.ans),
      players: sorted().map(p => ({ id: p.id, name: p.name, score: p.score, av: p.av, ph: p.ph || "", streak: p.streak || 0 })),
      reveal: G.phase === "reveal" ? { correct: G.correct, note: q[3] || "", res: G.res, counts } : null,
      silly: G.phase === "silly" ? G.silly : "",
      finale: G.phase === "finale" && G.finale ? { k: G.finale.k, award: (G.finale.k || "").startsWith("award") ? G.finale.awards[+G.finale.k.slice(5)] : null, mine: (G.finale.awards || []).map(a => ({ pid: a.pid, title: a.title, e: a.e })) } : null,
      gif: r && r.kind === "gif" && G.gif ? { seq: G.gif.seq, pi: G.gif.pi, n: G.gif.prompts.length, prompt: G.gif.prompts[G.gif.pi] || "",
        rating: G.kid ? "g" : "pg", done: Object.keys(G.gif.subs), voted: Object.keys(G.gif.votes),
        cards: G.phase === "gifvote" || G.phase === "gifresult" ? G.gif.order.map(k => ({ pid: k, s: G.gif.subs[k].s, cap: G.gif.subs[k].cap })) : null,
        res: G.phase === "gifresult" ? G.gif.res : null } : null,
      fib: r && r.kind === "fib" && G.fib ? { seq: G.fib.seq, pi: G.fib.pi, n: G.fib.prompts.length, q: (G.fib.prompts[G.fib.pi] || {}).q || "",
        done: Object.keys(G.fib.subs), voted: Object.keys(G.fib.votes), oops: Object.keys(G.fib.oops),
        opts: G.phase === "fibvote" || G.phase === "fibresult" ? G.fib.opts.map(o => ({ t: o.t, authors: o.authors, real: G.phase === "fibresult" ? !!o.real : undefined, house: G.phase === "fibresult" ? !!o.house : undefined })) : null,
        res: G.phase === "fibresult" ? G.fib.res : null } : null,
      kicked: G.kicked.slice(-60), full: G.full, clash: G.clash, maxPlayers: maxPlayers(), hold: G.hold, breakSec: G.breakSec,
      draw: r && r.kind === "draw" ? { seq: G.drawSeq, sec: drawSecs(r), artist: artistNow(),
        opts: G.phase === "drawpick" || G.phase === "drawing" ? Object.fromEntries(Object.entries(G.drawings).map(([k, d]) => [k, d.opts])) : null,
        picks: Object.fromEntries(Object.entries(G.drawings).map(([k, d]) => [k, d.pick])),
        done: Object.keys(G.drawings).filter(k => G.drawings[k].strokes) } : null,
      next: G.queue.slice(0, 3).map(id => byId[id] ? byId[id].title : ""),
      alarmAge: G.phase === "alarm" && G.alarmAt ? now - G.alarmAt : 99999
    };
    main.send("state", s);
    host.send("hoststate", Object.assign({}, s, {
      secret: q ? { answer: G.correct >= 0 ? G.choices[G.correct] : q[1], correct: G.correct, note: q[3] || "", q: q[0], choices: G.choices, ans: G.ans } : null,
      rounds: TR().filter(x => needsPhones(x) || enough(x)).map(x => ({ id: x.id, title: x.title, beta: !!x.beta, kind: x.kind, n: x.kind === "draw" || x.kind === "fib" ? 1 : x.kind === "gif" ? (GIFKEY ? 1 : 0) : howMany(x) ? Math.min(howMany(x), playable(x).length) : playable(x).length, total: x.qs.length, played: G.played.includes(x.id),
        c1: x.c1 || "", timer: timerFor(x), extra: !!x.extra })),
      queue: G.queue.slice(), surprise: G.surprise, phones: phoneIds().length, lastLabel: G.lastKey && G.scored[G.lastKey] ? G.lastLabel : "",
      pro: pro(), saves: saves.filter(x => x.id !== G.code), backups: canBackup, themes: THEME_ORDER.map(k => ({ id: k, name: THEMES[k].name, emoji: THEMES[k].emoji })), muted: SFX.muted, music: SFX.musicOn,
      hasMusic: SFX.has("music_lobby") || SFX.has("music_think")
    }));
  }
  /* Heartbeat, so a phone that joined late or dropped a message catches up. */
  setInterval(() => { if (Date.now() - lastPub >= 5000) pub(); }, 1000);

  /* ---------- game flow ---------- */
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function makeChoices(r, q) {
    let opts;
    if (r.years) {
      const y = +q[1], set = new Set([y]);
      while (set.size < 4) set.add(y + (Math.floor(Math.random() * 4) + 1) * (Math.random() < 0.5 ? -1 : 1));
      opts = [...set].map(String);
    } else opts = [q[1], ...q[2]];
    shuffle(opts);
    return { choices: opts, correct: opts.indexOf(String(q[1])) };
  }
  const defaultPool = () => TR().filter(r => (G.kid ? r.kind === "kid" : r.kind === "feature" || r.kind === "media") && !r.extra && !G.played.includes(r.id) && playable(r).length);
  const surprisePool = () => TR().filter(r => (G.kid ? r.kind === "kid" : r.kind === "alarm") && !G.played.includes(r.id) && !G.queue.includes(r.id));

  const drawSecs = r => (G.kid ? Math.max(120, r.drawSec || 90) : r.drawSec || 90);
  /* A short message on the TV, for things that can't start (and why). */
  let notice = "", noticeT = 0;
  function tell(msg) { notice = msg; clearTimeout(noticeT); noticeT = setTimeout(() => { notice = ""; render(); }, 6000); render(); }
  const needsPhones = r => ["draw", "gif", "fib"].includes(r.kind);
  /* Pick `want` of a round's questions with the same mix of easy, medium and hard as the whole round,
     so every game feels equally tough. Within each level, questions this TV hasn't asked yet come first;
     once a level runs out, that level starts over. */
  function pickMix(r, order, want) {
    const seen = asked[r.id] || [], levels = {};
    order.forEach(i => (levels[toughOf(r, i)] = levels[toughOf(r, i)] || []).push(i));
    const keys = Object.keys(levels), quota = {};
    let used = 0;
    keys.map(k => { const exact = levels[k].length * want / order.length; quota[k] = Math.floor(exact); used += quota[k]; return [k, exact - quota[k] + Math.random() * 1e-6]; })
      .sort((a, b) => b[1] - a[1]).forEach(([k]) => { if (used < want && quota[k] < levels[k].length) { quota[k]++; used++; } });
    const out = [], reset = new Set();
    keys.forEach(k => {
      const fresh = shuffle(levels[k].filter(i => !seen.includes(i))), old = shuffle(levels[k].filter(i => seen.includes(i)));
      if (fresh.length < quota[k]) reset.add(k);
      out.push(...fresh.concat(old).slice(0, quota[k]));
    });
    asked[r.id] = seen.filter(i => !reset.has(String(toughOf(r, i))) && !out.includes(i)).concat(out);
    return out;
  }
  function pick(id) {
    const r = byId[id]; if (!r) return;
    if (needsPhones(r) && !phoneIds().length) return tell(`${r.title} needs players on their phones. Scan the QR code to join, then try again.`);
    if (r.kind === "draw") return startDraw(r);
    if (r.kind === "gif") return startGif(r);
    if (r.kind === "fib") return startFib(r);
    let order = playable(r); if (!order.length) return;
    /* Play a random handful of a round's questions, using ones not asked before first, so replays feel new. */
    const want = howMany(r);
    if (want && order.length > want) { order = pickMix(r, order, want); saveAsked(); }
    /* Easy first, building to hard; questions of the same difficulty come in a new random order every time. */
    if (r.kind !== "media" && !r.pick && !r.keepOrder) {
      const luck = Object.fromEntries(order.map(i => [i, Math.random()]));
      order.sort((x, y) => toughOf(r, x) - toughOf(r, y) || luck[x] - luck[y]);
    }
    stopMedia();
    G.rid = id; G.order = order; G.qi = 0; G.showScores = false; G.ans = {}; G.res = null; G.tEnd = 0;
    G.golden = order.length > 4 ? 1 + Math.floor(Math.random() * (order.length - 1)) : -1;
    G.queue = G.queue.filter(x => x !== id);
    if (!G.played.includes(id)) G.played.push(id);
    noteRound(id);
    G.roundStart = Object.fromEntries(Object.entries(G.players).map(([k, p]) => [k, p.score]));
    G.lastKind = r.kind;
    if (r.kind === "alarm") { G.phase = "alarm"; G.alarmAt = Date.now(); G.stepAt = Date.now() + HOLD.alarm; SFX.alarm(r.id, r.sfx); clearTimeout(alarmT); alarmT = setTimeout(render, 2300); }
    else { G.phase = "intro"; G.stepAt = Date.now() + HOLD.intro; SFX.play("round_intro"); }
  }
  let alarmT = 0;
  /* Draw the Halls: everybody gets three movies, picks one and draws it. Then the drawings become questions. */
  function startDraw(r) {
    const ps = active().filter(id => !isLocal(id)).length ? active().filter(id => !isLocal(id)) : phoneIds();
    if (!ps.length) return tell(`${r.title} needs players on their phones. Scan the QR code to join, then try again.`);
    stopMedia();
    let pool = shuffle(promptsFor(DRAW_PROMPTS).map(x => x.t));
    const drawings = {};
    ps.forEach(pid => {
      if (pool.length < 3) pool = shuffle(DRAW_PROMPTS.filter(inTheme).map(x => x.t));
      drawings[pid] = { opts: pool.splice(0, 3), pick: -1, strokes: null };
    });
    G.rid = r.id; G.order = []; G.qi = 0; G.golden = -1; G.ans = {}; G.res = null; G.tEnd = 0; G.showScores = false; G.hold = false;
    G.drawings = drawings; G.drawSeq++;
    G.queue = G.queue.filter(x => x !== r.id);
    if (!G.played.includes(r.id)) G.played.push(r.id);
    G.roundStart = Object.fromEntries(Object.entries(G.players).map(([k, p]) => [k, p.score]));
    G.lastKind = r.kind;
    G.phase = "drawpick"; G.stepAt = Date.now() + HOLD.drawpick; SFX.play("round_intro");
  }
  /* GIF Wrapped: a few prompts; for each, everyone picks a Christmas GIF, then everyone votes. */
  const gifSecs = (r, k) => (G.kid ? Math.max(k === "pickSec" ? 90 : 35, r[k]) : r[k]);
  function startGif(r) {
    if (!GIFKEY) return;
    stopMedia();
    const prompts = shuffle(promptsFor(GIF_PROMPTS).map(x => x.t)).slice(0, r.prompts || 4);
    G.rid = r.id; G.order = []; G.qi = 0; G.golden = -1; G.ans = {}; G.res = null; G.tEnd = 0; G.showScores = false; G.hold = false;
    G.gif = { seq: (G.gif ? G.gif.seq : 0) + 1, prompts, pi: -1, subs: {}, votes: {}, order: [], res: null };
    G.queue = G.queue.filter(x => x !== r.id);
    if (!G.played.includes(r.id)) G.played.push(r.id);
    G.roundStart = Object.fromEntries(Object.entries(G.players).map(([k, p]) => [k, p.score]));
    G.lastKind = r.kind;
    G.phase = "intro"; G.stepAt = Date.now() + HOLD.intro; SFX.play("round_intro");
  }
  function gifOpen() {
    const r = cur(), g = G.gif;
    g.pi++; g.subs = {}; g.votes = {}; g.order = []; g.res = null; G.qi = g.pi;
    G.phase = "gifpick"; G.tLimit = gifSecs(r, "pickSec"); G.tEnd = Date.now() + G.tLimit * 1000; G.stepAt = G.tEnd + 2500; lastSec = -1;
    SFX.play("question");
  }
  function gifToVote() {
    const r = cur(), g = G.gif;
    g.order = shuffle(Object.keys(g.subs).filter(k => G.players[k]));
    if (g.order.length < 2) return gifResult();
    G.phase = "gifvote"; G.tLimit = gifSecs(r, "voteSec"); G.tEnd = Date.now() + G.tLimit * 1000; G.stepAt = G.tEnd; lastSec = -1;
    SFX.play("question");
  }
  function gifResult() {
    const r = cur(), g = G.gif;
    if (!g.order.length) g.order = Object.keys(g.subs).filter(k => G.players[k]);
    const count = {}; g.order.forEach(k => { count[k] = 0; });
    Object.values(g.votes).forEach(k => { if (k in count) count[k]++; });
    const top = Math.max(0, ...Object.values(count));
    const res = {};
    g.order.forEach(k => { const best = top > 0 && count[k] === top; res[k] = { votes: count[k], best, d: count[k] * (r.perVote || 100) + (best ? r.best || 200 : 0) }; });
    Object.entries(res).forEach(([k, x]) => { G.players[k].score += x.d; st(k).laughs = (st(k).laughs || 0) + x.votes; });
    g.res = res; G.phase = "gifresult"; G.tEnd = 0; G.stepAt = Date.now() + 12000;
    SFX.play("correct"); if (top > 0) SFX.play("award", 0.8);
  }
  /* Fa-La-La Lies: everyone writes a fake answer, then everyone hunts for the truth among the fakes. */
  const fibSecs = (r, k) => (G.kid ? Math.max(k === "writeSec" ? 90 : 35, r[k]) : r[k]);
  function startFib(r) {
    stopMedia();
    const prompts = shuffle(promptsFor(FIB_PROMPTS)).slice(0, r.prompts || 4);
    G.rid = r.id; G.order = []; G.qi = 0; G.golden = -1; G.ans = {}; G.res = null; G.tEnd = 0; G.showScores = false; G.hold = false;
    G.fib = { seq: (G.fib ? G.fib.seq : 0) + 1, prompts, pi: -1, subs: {}, oops: {}, opts: [], votes: {}, res: null };
    G.queue = G.queue.filter(x => x !== r.id);
    if (!G.played.includes(r.id)) G.played.push(r.id);
    G.roundStart = Object.fromEntries(Object.entries(G.players).map(([k, p]) => [k, p.score]));
    G.lastKind = r.kind;
    G.phase = "intro"; G.stepAt = Date.now() + HOLD.intro; SFX.play("round_intro");
  }
  function fibOpen() {
    const r = cur(), f = G.fib;
    f.pi++; f.subs = {}; f.oops = {}; f.opts = []; f.votes = {}; f.res = null; G.qi = f.pi;
    G.phase = "fibwrite"; G.tLimit = fibSecs(r, "writeSec"); G.tEnd = Date.now() + G.tLimit * 1000; G.stepAt = G.tEnd + 2500; lastSec = -1;
    SFX.play("question");
  }
  function fibToVote() {
    const r = cur(), f = G.fib, P = f.prompts[f.pi];
    const opts = [{ t: P.a, real: true, authors: [] }], byNorm = {};
    Object.entries(f.subs).forEach(([pid, x]) => {
      if (!G.players[pid]) return;
      if (byNorm[x.n]) byNorm[x.n].authors.push(pid);
      else { byNorm[x.n] = { t: x.t, authors: [pid] }; opts.push(byNorm[x.n]); }
    });
    const taken = new Set(opts.map(o => norm(o.t)));
    for (const h of shuffle(P.h.slice())) { if (opts.length >= 4) break; if (!taken.has(norm(h))) { opts.push({ t: h, house: true, authors: [] }); taken.add(norm(h)); } }
    f.opts = shuffle(opts);
    G.phase = "fibvote"; G.tLimit = fibSecs(r, "voteSec"); G.tEnd = Date.now() + G.tLimit * 1000; G.stepAt = G.tEnd; lastSec = -1;
    SFX.play("question");
  }
  function fibResult() {
    const r = cur(), f = G.fib, res = {};
    const x = pid => (res[pid] = res[pid] || { d: 0, truth: false, fooled: 0, fell: -1 });
    Object.entries(f.votes).forEach(([voter, i]) => {
      const o = f.opts[i]; if (!o || !G.players[voter]) return;
      if (o.real) { x(voter).truth = true; x(voter).d += r.truth || 300; }
      else { x(voter).fell = i; o.authors.forEach(a => { if (G.players[a]) { x(a).fooled++; x(a).d += r.fooled || 150; } }); }
    });
    Object.entries(res).forEach(([pid, v]) => { G.players[pid].score += v.d; st(pid).fibs = (st(pid).fibs || 0) + v.fooled; });
    f.res = res; G.phase = "fibresult"; G.tEnd = 0; G.stepAt = Date.now() + 13000;
    SFX.play("correct");
  }
  function fibAfter() { const f = G.fib; if (f.pi + 1 < f.prompts.length) fibOpen(); else endRound(); }
  function gifAfter() { const g = G.gif; if (g.pi + 1 < g.prompts.length) gifOpen(); else endRound(); }
  function startDrawing() {
    const r = cur();
    Object.values(G.drawings).forEach(d => { if (d.pick < 0) d.pick = Math.floor(Math.random() * 3); });
    G.phase = "drawing"; G.tLimit = drawSecs(r); G.tEnd = Date.now() + G.tLimit * 1000; G.stepAt = G.tEnd + 4000; lastSec = -1;
    SFX.play("question");
  }
  function startGuessing() {
    const all = DRAW_PROMPTS.map(x => x.t);
    Object.values(G.drawings).forEach(d => {
      const others = d.opts.filter((_, i) => i !== d.pick);
      const extra = shuffle(all.filter(t => !d.opts.includes(t)))[0];
      d.decoys = [...others, extra];
    });
    G.order = shuffle(Object.keys(G.drawings).filter(k => G.drawings[k].strokes && G.drawings[k].strokes.length && G.players[k]));
    G.qi = 0; G.tEnd = 0;
    if (!G.order.length) return endRound();
    openReady();
  }
  function surpriseNow(id) {
    let r = id && byId[id];
    if (!r) { let pool = surprisePool(); if (!pool.length) pool = TR().filter(x => x.kind === (G.kid ? "kid" : "alarm")); r = pool[Math.floor(Math.random() * pool.length)]; }
    if (r) pick(r.id);
  }
  function startFromQueue() {
    /* Play Now ends with the finale ceremony once its playlist is used up. */
    if (!G.queue.length && G.playNow) { G.playNow = false; return startFinale(); }
    const pool = surprisePool();
    if (G.surprise && pool.length && G.lastKind !== "alarm" && Math.random() < 0.3) return pick(pool[Math.floor(Math.random() * pool.length)].id);
    while (G.queue.length) { const id = G.queue[0]; if (byId[id] && ((byId[id].kind === "draw" && phoneIds().length) || (byId[id].kind === "fib" && phoneIds().length) || (byId[id].kind === "gif" && GIFKEY && phoneIds().length) || playable(byId[id]).length)) return pick(id); G.queue.shift(); }
    if (!pro()) return playNow(); /* free version: another 4-round game */
    const f = defaultPool()[0]; if (f) pick(f.id);
  }
  function openReady() {
    const r = cur(), q = curQ();
    Object.assign(G, makeChoices(r, q));
    G.ans = {}; G.res = null; G.phase = "ready"; G.epoch++; G.tEnd = 0;
    const m = q[4] || {}, words = String(q[0]).split(/\s+/).length;
    G.readMs = m.draw ? 4500 : m.tune || m.audio || m.video ? 1800 : Math.min(6500, Math.max(2500, 1200 + words * 230)) + (G.kid ? 1500 : 0);
    G.stepAt = Date.now() + G.readMs;
    rollMedia(q); startMedia(q, true);
    SFX.play("question");
    if (G.qi === G.golden) SFX.play("golden", 0.35);
  }
  function openQuestion() {
    const r = cur();
    G.phase = "question"; G.tLimit = timerFor(r); G.qOpenAt = Date.now(); G.tEnd = G.qOpenAt + G.tLimit * 1000; G.stepAt = G.tEnd;
    lastSec = -1;
  }
  function lock() {
    G.phase = "locked"; G.tEnd = 0; G.stepAt = Date.now() + HOLD.land;
    SFX.play("timeup"); if (Object.keys(G.ans).length) SFX.play("land", 0.55);
  }
  function reveal() {
    const r = cur(), qi = qIndex(), q = curQ(), key = r.id + ":" + (r.kind === "draw" ? G.drawSeq + ":" : "") + qi, artist = artistNow();
    const prev = G.scored[key];
    if (prev) {
      Object.entries(prev.d || {}).forEach(([pid, d]) => { if (G.players[pid]) G.players[pid].score -= d; });
      Object.entries(prev.s || {}).forEach(([pid, s]) => { if (G.players[pid]) G.players[pid].streak = s; });
    }
    const base = TOUGH[toughOf(r, qi)].pts * (r.mult || 1), golden = G.qi === G.golden, limit = G.tLimit * 1000;
    const leader = sorted()[0];
    const res = {}, oldStreak = {};
    Object.entries(G.players).forEach(([pid, p]) => {
      oldStreak[pid] = p.streak || 0;
      if (pid === artist) return;
      const a = G.ans[pid];
      if (!a) { p.streak = 0; return; }
      const ok = a.c === G.correct, x = { c: a.c, ok, d: 0 };
      if (ok) {
        const frac = Math.max(0, Math.min(1, 1 - (a.t - G.qOpenAt) / limit));
        x.base = base; x.speed = Math.round((base * frac) / 10) * 10;
        x.d = x.base + x.speed;
        if (golden) { x.golden = true; x.d *= 2; }
        p.streak = (p.streak || 0) + 1; x.streak = p.streak;
        if (p.streak >= 3) { x.sb = Math.min(250, 50 * (p.streak - 2)); x.d += x.sb; }
      } else { p.streak = 0; if (r.wrong) { x.d -= r.wrong; x.lost = r.wrong; } }
      if (r.everyone) { x.d += r.everyone; x.everyone = r.everyone; }
      res[pid] = x;
    });
    if (r.first) {
      const oks = Object.entries(res).filter(([, x]) => x.ok).sort((a, b) => G.ans[a[0]].t - G.ans[b[0]].t);
      if (oks[0]) { oks[0][1].d += r.first; oks[0][1].first = r.first; }
    }
    if (r.steal && leader && leader.score > 0) {
      let loss = 0;
      Object.entries(res).forEach(([pid, x]) => { if (x.ok && pid !== leader.id) { x.d += r.steal; x.stole = r.steal; loss += r.steal; } });
      loss = Math.min(loss, leader.score + ((res[leader.id] && res[leader.id].d) || 0));
      if (loss > 0) { res[leader.id] = res[leader.id] || { c: -1, ok: false, d: 0 }; res[leader.id].d -= loss; res[leader.id].robbed = loss; }
    }
    if (artist && G.players[artist]) {
      const fans = Object.values(res).filter(x => x.ok).length;
      res[artist] = { c: -1, ok: false, d: fans * (r.artist || 100), artist: fans };
    }
    const deltas = {};
    Object.entries(res).forEach(([pid, x]) => { if (r.kind === "kid") x.d = Math.max(0, x.d); G.players[pid].score += x.d; deltas[pid] = x.d; });
    if (!prev) tally(res, artist);
    G.scored[key] = { d: deltas, s: oldStreak }; G.lastKey = key; G.lastLabel = `${r.title}, question ${G.qi + 1}`; G.res = res; G.phase = "reveal"; G.tEnd = 0;
    G.stepAt = Date.now() + HOLD.reveal + (q[3] ? HOLD.note : 0);
    SFX.play("correct");
    if (Object.values(res).some(x => x.streak >= 3)) SFX.play("streak", 1.1);
  }
  function advanceQ() {
    const r = cur();
    if (G.qi + 1 >= G.order.length) return endRound();
    G.qi++;
    if (r.sillies && r.sillies.length && G.qi % 4 === 0) {
      G.silly = r.sillies[(G.qi / 4 - 1) % r.sillies.length]; G.phase = "silly"; G.stepAt = Date.now() + HOLD.silly; stopMedia(); SFX.play("silly");
    } else openReady();
  }
  function next() {
    switch (G.phase) {
      case "lobby": case "menu":
        /* Space / A in the lobby with nothing queued opens "Pick your trivia"; pressing it again starts. */
        if (G.phase === "lobby" && !G.queue.length && THEME_ORDER.length > 1 && !showStart) { showStart = true; startGroup = ""; break; }
        showStart = false; G.hold = false;
        if (G.phase === "lobby" && G.queue.length && Object.keys(G.players).length && !(ED && ED.id === "office")) { startOpening(); break; }
        startFromQueue(); if (G.phase === "lobby") toMenu(); break;
      case "opening": openingNext(); break;
      case "intro": if (cur() && cur().kind === "gif") gifOpen(); else if (cur() && cur().kind === "fib") fibOpen(); else openReady(); break;
      case "fibwrite": fibToVote(); break;
      case "fibvote": fibResult(); break;
      case "fibresult": fibAfter(); break;
      case "alarm": case "silly": openReady(); break;
      case "gifpick": gifToVote(); break;
      case "gifvote": gifResult(); break;
      case "gifresult": gifAfter(); break;
      case "drawpick": startDrawing(); break;
      case "drawing": startGuessing(); break;
      case "finale": finaleNext(); break;
      case "ready": openQuestion(); break;
      case "question": lock(); break;
      case "locked": reveal(); break;
      case "reveal": advanceQ(); break;
      case "roundend": toMenu(); break;
    }
  }
  function prev() {
    const r = cur(); if (!r) { if (G.phase === "menu") { G.phase = "lobby"; G.stepAt = 0; } return; }
    if (QPHASES.includes(G.phase) && r.kind === "draw" && G.qi === 0 && (G.phase === "ready" || G.phase === "question")) { stopMedia(); startDrawing(); }
    else if (QPHASES.includes(G.phase)) {
      if (G.phase !== "ready" && G.phase !== "question") openReady();
      else if (G.qi > 0) { G.qi--; openReady(); }
      else { stopMedia(); G.phase = r.kind === "alarm" ? "alarm" : "intro"; G.alarmAt = 0; G.tEnd = 0; G.stepAt = Date.now() + HOLD.intro; }
    } else if (G.phase === "silly") openReady();
    else if (G.phase === "roundend") { G.qi = G.order.length - 1; openReady(); }
    else if (G.phase === "intro" || G.phase === "alarm" || G.phase === "drawpick" || G.phase.startsWith("gif") || G.phase.startsWith("fib")) toMenu();
    else if (G.phase === "drawing") { G.phase = "drawpick"; G.tEnd = 0; G.stepAt = Date.now() + HOLD.drawpick; }
  }
  /* Running totals for the finale awards. */
  const st = pid => (G.stats[pid] = G.stats[pid] || { a: 0, ok: 0, wr: 0, bl: 0, t: 0, best: 0, gold: 0, fans: 0, lost: 0, quick: 0, round: 0, worst: 0 });
  function tally(res, artist) {
    const fastest = Object.keys(res).filter(id => res[id].ok).sort((a, b) => G.ans[a].t - G.ans[b].t)[0];
    Object.keys(G.players).forEach(pid => {
      if (pid === artist) { st(pid).fans += (res[pid] && res[pid].artist) || 0; return; }
      const x = res[pid], s = st(pid);
      if (!x || x.c < 0) { s.bl++; if (x && x.robbed) s.lost += x.robbed; return; }
      s.a++; s.t += Math.max(0, G.ans[pid].t - G.qOpenAt);
      if (x.ok) { s.ok++; if (x.golden) s.gold++; } else s.wr++;
      s.best = Math.max(s.best, G.players[pid].streak || 0);
      s.lost += (x.lost || 0) + (x.robbed || 0);
    });
    if (fastest) st(fastest).quick++;
  }
  function endRound() {
    stopMedia();
    Object.entries(G.players).forEach(([pid, p]) => { const s = st(pid); s.round = Math.max(s.round, p.score - (G.roundStart[pid] ?? p.score)); });
    sorted().forEach((p, i) => { const s = st(p.id); s.worst = Math.max(s.worst || 0, i + 1); }); /* lowest place, for the Comeback award */
    G.phase = "roundend"; G.tEnd = 0; G.stepAt = Date.now() + HOLD.roundend;
    SFX.play("round_end");
  }
  /* ---------- Finale ceremony: silly awards, then the podium ---------- */
  function makeAwards() {
    const ids = Object.keys(G.players), S = id => st(id), nm = n => n === 1 ? "" : "s";
    const avg = id => (S(id).a ? S(id).t / S(id).a / 1000 : 99);
    /* Award names and jokes for each theme. The stat that wins each one is the same in every theme. */
    let A = {
      xmas: { quick: ["🧝", "The Quickest Elf", "Buddy would be proud."], streak: ["❄️", "Snowball Fight Champion", "That snowball got huge."],
        round: ["💡", "The Clark Griswold", "Lit up the whole neighborhood."], gold: ["🌟", "Golden Ornament Collector", ""],
        laugh: ["🤣", "The Jester of Whoville", "The Whos are still laughing."], fib: ["🤥", "The Bad Santa", "Shameless."],
        art: ["🎨", "The Picasso Elf", "Straight to the fridge."], oops: ["🚐", "The Cousin Eddie", "Merry Christmas, Clark!"],
        blank: ["🏠", "The Kevin McCallister", "Left them home alone."], lost: ["💚", "The Grinch", "Heart still two sizes too small."],
        last: ["🩼", "The Tiny Tim", "Dead last, but God bless us, every one!"],
        sharp: ["🎯", "The Know-It-All Elf", "Santa checked the list twice. So did they."], first: ["🔔", "First Bell Ringer", "Every time a bell rings…"],
        comeback: ["⛄", "The Frosty Comeback", "Happy birthday! Back from a puddle."], slow: ["🦌", "The Slowest Reindeer", "Fashionably late, like Santa."],
        close: ["🍪", "Almost Santa’s Favorite", "So close you could smell the cookies."] },
      movies: { quick: ["⚡", "The Speed Demon", "Faster than the Millennium Falcon."], streak: ["🔥", "The Franchise", "Sequel after sequel after sequel."],
        round: ["💰", "The Box Office Smash", "Biggest opening of the night."], gold: ["🎟️", "Golden Ticket Holder", ""],
        laugh: ["🤣", "The Comic Relief", "Stole every scene."], fib: ["🎭", "Best Actor in a Lie", "And the Oscar goes to…"],
        art: ["🎨", "The Storyboard Artist", "A future Pixar legend."], oops: ["💥", "The Blooper Reel", "Roll the outtakes!"],
        blank: ["📵", "The Phone Checker", "Were you texting during the movie?"], lost: ["🦹", "The Villain", "Every story needs one."],
        last: ["🐢", "The Underdog", "Dead last, but everybody loves an underdog story."],
        sharp: ["🎯", "The Critic’s Pick", "Two thumbs way up."], first: ["🎬", "First Take", "Nailed it in one."],
        comeback: ["📈", "The Comeback Kid", "The sequel was better than the original."], slow: ["🍿", "The Director’s Cut", "Took their time. Worth it."],
        close: ["🥈", "The Photo Finish", "Robbed! Demand a recount."] }
    };
    /* Awards added later fall back to these when a theme doesn’t name its own. */
    const MORE = { sharp: ["🎯", "The Sharpshooter", "Barely missed a thing."], first: ["🔔", "First on the Buzzer", "Always first in line."],
      comeback: ["📈", "The Comeback Kid", "Never count them out."], slow: ["🐌", "The Deep Thinker", "Took their time. Worth it."],
      close: ["🥈", "So Close", "Demand a recount!"] }; A = Object.assign({}, A.movies, MORE, A[T().look] || {}, A[T().id] || {}, T().awards || {});
    const nth = n => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
    const place = id => sorted().findIndex(p => p.id === id) + 1;
    const pct = id => (S(id).a ? S(id).ok / S(id).a : 0);
    const aw = (k, pick, line) => ({ e: A[k][0], title: A[k][1], pick, line: id => (line(id) + " " + A[k][2]).trim() });
    const defs = [
      aw("quick", () => ids.filter(id => S(id).a >= 3).sort((a, b) => avg(a) - avg(b))[0], id => `Answered in ${avg(id).toFixed(1)} seconds on average.`),
      aw("streak", () => ids.filter(id => S(id).best >= 3).sort((a, b) => S(b).best - S(a).best)[0], id => `${S(id).best} right answers in a row.`),
      aw("sharp", () => ids.filter(id => S(id).a >= 6 && pct(id) >= 0.7).sort((a, b) => pct(b) - pct(a))[0], id => `Got ${Math.round(pct(id) * 100)}% of their answers right.`),
      aw("round", () => ids.filter(id => S(id).round > 0).sort((a, b) => S(b).round - S(a).round)[0], id => `+${S(id).round} points in one round.`),
      aw("comeback", () => (ids.length >= 4 ? ids.filter(id => (S(id).worst || 0) - place(id) >= 2).sort((a, b) => (S(b).worst - place(b)) - (S(a).worst - place(a)))[0] : null), id => `Climbed from ${nth(S(id).worst)} place to ${nth(place(id))}.`),
      aw("gold", () => ids.filter(id => S(id).gold > 0).sort((a, b) => S(b).gold - S(a).gold)[0], id => `Nailed ${S(id).gold} ${T().gold.toLowerCase()} question${nm(S(id).gold)}.`),
      aw("laugh", () => ids.filter(id => S(id).laughs > 0).sort((a, b) => S(b).laughs - S(a).laughs)[0], id => `${S(id).laughs} vote${nm(S(id).laughs)} for the funniest GIF.`),
      aw("fib", () => ids.filter(id => S(id).fibs > 0).sort((a, b) => S(b).fibs - S(a).fibs)[0], id => `Fooled ${S(id).fibs} ${S(id).fibs === 1 ? "person" : "people"} with made-up answers.`),
      aw("art", () => ids.filter(id => S(id).fans > 0).sort((a, b) => S(b).fans - S(a).fans)[0], id => `${S(id).fans} correct guess${S(id).fans === 1 ? "" : "es"} on their drawing.`),
      aw("first", () => ids.filter(id => S(id).quick >= 2).sort((a, b) => S(b).quick - S(a).quick)[0], id => `First with the right answer ${S(id).quick} times.`),
      aw("oops", () => ids.filter(id => S(id).wr >= 3).sort((a, b) => S(b).wr - S(a).wr)[0], id => `${S(id).wr} wrong answers, and still having the best time.`),
      aw("slow", () => (ids.length >= 3 ? ids.filter(id => S(id).a >= 4 && avg(id) >= 5).sort((a, b) => avg(b) - avg(a))[0] : null), id => `Took ${avg(id).toFixed(1)} seconds on average.`),
      aw("blank", () => ids.filter(id => S(id).bl >= 2).sort((a, b) => S(b).bl - S(a).bl)[0], id => `Left ${S(id).bl} questions unanswered.`),
      aw("lost", () => ids.filter(id => S(id).lost >= 100).sort((a, b) => S(b).lost - S(a).lost)[0], id => `Lost ${S(id).lost} points to penalties and thieves.`),
      aw("close", () => { const ps = sorted(); if (ps.length < 3 || ps[0].score <= 0) return null; const gap = ps[0].score - ps[1].score; return gap > 0 && gap <= Math.max(200, ps[0].score * 0.08) ? ps[1].id : null; },
        id => `Finished just ${sorted()[0].score - G.players[id].score} points behind first place.`),
      aw("last", () => (ids.length >= 4 ? sorted()[ids.length - 1].id : null), () => "")
    ];
    const used = new Set(), out = [];
    for (const d of defs) {
      if (out.length >= 8) break;
      const id = d.pick(); if (!id || used.has(id)) continue;
      used.add(id); out.push({ e: d.e, title: d.title, pid: id, line: d.line(id) });
    }
    return out;
  }
  const finaleSteps = () => ["intro", ...G.finale.awards.map((_, i) => "award" + i), "p3", "p2", "p1", "end"].filter(k => k !== "p3" || sorted().length >= 3).filter(k => k !== "p2" || sorted().length >= 2);
  function startFinale() {
    if (!Object.keys(G.players).length) return;
    stopMedia();
    G.rid = null; G.showScores = false; G.hold = false; G.tEnd = 0;
    G.finale = { awards: makeAwards(), i: 0 };
    G.phase = "finale"; finaleStep();
  }
  function finaleStep() {
    const steps = finaleSteps(), k = steps[G.finale.i];
    G.finale.k = k;
    G.stepAt = k === "end" ? 0 : Date.now() + (k === "intro" ? 6000 : k === "p1" ? 9000 : k.startsWith("p") ? 6000 : 8000);
    if (k === "intro" || k.startsWith("p")) SFX.play("drumroll");
    if (k.startsWith("award")) SFX.play("award", 0.2);
    if (k.startsWith("p")) SFX.play(k === "p1" ? "fanfare" : "award", 2.6);
  }
  function finaleNext() { if (G.finale.k === "end") return toMenu(); G.finale.i++; finaleStep(); }

  /* Switch themes. Rounds from the other theme come off the playlist. */
  function setTheme(id) {
    if (!THEMES[id] || !THEME_ORDER.includes(id) || id === G.theme) return;
    if (!freeTheme(id)) return upsell() ? openUpgrade() : tell(`🔒 ${THEMES[id].name} is a PRO theme pack.`);
    /* A PRO pack comes from the server: if it hasn't arrived (slow or no internet), say so and ask again. */
    if (!R.some(r => (r.theme || "xmas") === id)) {
      if (window.RewindPro) RewindPro.check();
      return tell(`⏳ The ${THEMES[id].name} pack is still loading. Check the internet connection, then try again in a few seconds.`);
    }
    G.theme = id; G.queue = G.queue.filter(x => byId[x] && inTheme(byId[x])); G.playNow = false;
    if (!kidOk()) G.kid = false;
    if (G.rid && !inTheme(cur())) toMenu();
  }
  /* Play Now: no host needed. Builds a playlist for the theme, turns on the autopilot, and ends with the finale. */
  function buildPlaylist() {
    const ok = r => !G.played.includes(r.id) && enough(r);
    const n = phoneIds().length; // party games need phones
    if (!pro()) { /* free version: 4 random rounds, the last one the double-points finale */
      if (G.kid) return freshFirst(TR().filter(r => r.kind === "kid" && ok(r))).slice(0, 4).map(r => r.id);
      const fin = TR().find(r => r.kind === "feature" && r.mult && !r.extra && ok(r));
      return freshFirst(TR().filter(r => r.kind === "feature" && !r.extra && !r.mult && ok(r))).slice(0, fin ? 3 : 4).concat(fin ? [fin] : []).map(r => r.id);
    }
    if (G.kid) {
      const kids = freshFirst(TR().filter(r => r.kind === "kid" && ok(r))).slice(0, 4);
      const draw = n >= 2 ? TR().find(r => r.kind === "draw") : null;
      return [kids[0], kids[1], draw, kids[2], kids[3]].filter(Boolean).map(r => r.id);
    }
    const feats = TR().filter(r => r.kind === "feature" && !r.extra && !r.mult && !r.speed && ok(r));
    const finale = TR().find(r => r.kind === "feature" && r.mult && !r.extra && ok(r));
    const speed = TR().find(r => r.kind === "feature" && r.speed && ok(r));
    const media = freshFirst(TR().filter(r => r.kind === "media" && ok(r) && playable(r).length >= 5));
    const party = freshFirst(TR().filter(r => (r.kind === "fib" || r.kind === "draw" || (r.kind === "gif" && GIFKEY)) && !G.played.includes(r.id)));
    const picked = freshFirst(feats).slice(0, 4);
    const list = [picked[0], media[0] || picked[4], picked[1], n >= 3 ? party[0] : null, picked[2], speed, picked[3], n >= 3 ? party[1] : null, finale];
    return list.filter(Boolean).map(r => r.id).filter((id, i, a) => a.indexOf(id) === i);
  }
  function playNow() {
    const fresh = G.phase === "lobby";
    G.queue = buildPlaylist();
    if (G.queue.length < (pro() ? 1 : 4)) { G.played = []; G.queue = buildPlaylist(); }
    G.playNow = true; G.auto = true; G.hold = false; if (!G.kid) G.surprise = pro();
    if (fresh && Object.keys(G.players).length && !(ED && ED.id === "office")) return startOpening();
    toMenu(); G.stepAt = Date.now() + Math.max(15, Math.min(G.breakSec, 30)) * 1000;
  }
  /* ---------- Opening ceremony: welcome, how it works, tonight's lineup. Runs by itself; Skip jumps to the first round. ---------- */
  const openingSteps = () => ["welcome", "rules"].concat(G.queue.length ? ["lineup"] : []);
  function startOpening() {
    stopMedia(); G.rid = null; G.showScores = false; G.tEnd = 0;
    G.opening = { i: 0, k: "welcome" }; G.phase = "opening"; openingStep();
  }
  function openingStep() {
    const k = G.opening.k = openingSteps()[G.opening.i];
    G.stepAt = Date.now() + (k === "welcome" ? 6500 : k === "rules" ? 12000 : 8000 + Math.max(0, G.queue.length - 5) * 700);
    SFX.play(k === "welcome" ? "fanfare" : "award", 0.2);
  }
  function openingNext() { if (G.opening && ++G.opening.i < openingSteps().length) return openingStep(); openingDone(); }
  function openingDone() {
    G.opening = null; G.phase = "menu"; G.stepAt = 0; G.hold = false;
    startFromQueue(); if (G.phase === "menu" || G.phase === "lobby") toMenu();
  }

  function toMenu() { stopMedia(); G.phase = "menu"; G.rid = null; G.showScores = false; G.tEnd = 0; G.stepAt = 0; arm(); }
  /* In the menu, the autopilot starts the next round on its own when something is queued. */
  function arm(reset) {
    if (G.phase !== "menu") return;
    if (G.auto && (G.queue.length || G.playNow) && !G.hold) { if (!G.stepAt || reset) G.stepAt = Date.now() + G.breakSec * 1000; }
    else G.stepAt = 0;
  }
  function setPaused(on) {
    if (on === G.paused) return;
    if (on) { G.paused = true; G.pausedAt = Date.now(); if (media.el && media.el.pause) media.el.pause(); if (media.audio) media.audio.pause(); }
    else {
      const d = Date.now() - G.pausedAt;
      G.paused = false;
      if (G.stepAt) G.stepAt += d;
      if (G.tEnd) G.tEnd += d;
      if (G.qOpenAt) G.qOpenAt += d;
      Object.values(G.ans).forEach(a => { a.t += d; });
      if (media.el && media.el.play && G.phase !== "reveal") media.el.play().catch(() => {});
      if (media.audio) media.audio.play().catch(() => {});
    }
  }
  function kick(pid) { if (!G.players[pid]) return; delete G.players[pid]; delete G.ans[pid]; delete photos[pid]; savePhotos(); G.kicked.push(pid); }

  /* ---------- media on the TV ---------- */
  const media = { epoch: -1, el: null, audio: null, kind: "" };
  function startMedia(q, play) {
    stopMedia();
    const m = q && q[4]; if (!m) return;
    media.epoch = G.epoch;
    if (m.draw) {
      const d = G.drawings[m.draw], cv = document.createElement("canvas"); cv.width = cv.height = 720; cv.className = "media-draw";
      const ctx = cv.getContext("2d"), t0 = performance.now(), len = play ? 3800 : 0;
      const step = () => { const k = len ? Math.min(1, (performance.now() - t0) / len) : 1; drawStrokes(ctx, (d && d.strokes) || [], 720, k); if (k < 1 && media.el === cv) requestAnimationFrame(step); };
      media.el = cv; media.kind = "draw"; step();
    }
    else if (m.tune) { media.kind = "tune"; if (play) SFX.tune(m.tune, m.bpm || 120); }
    else if (m.img) { const im = new Image(); im.src = srcFor(m.img); im.alt = ""; im.className = "media-img fx-" + (m.fx || "none"); media.el = im; media.kind = "img"; }
    else if (m.audio) { const a = new Audio(srcFor(m.audio)); a.muted = SFX.muted; if (play) a.play().catch(() => {}); media.audio = a; media.kind = "audio"; }
    else if (m.video) {
      const v = document.createElement("video");
      v.src = srcFor(m.video) + (m.start || m.end ? `#t=${m.start || 0}${m.end ? "," + m.end : ""}` : ""); v.playsInline = true; v.muted = SFX.muted; v.className = "media-video";
      if (play) v.play().catch(() => {});
      media.el = v; media.kind = "video";
    }
  }
  function stopMedia() {
    SFX.stopTune();
    if (media.audio) { media.audio.pause(); media.audio = null; }
    if (media.el && media.el.pause) media.el.pause();
    media.el = null; media.kind = ""; media.epoch = -1;
  }
  function replayMedia() {
    const q = curQ(), m = q && q[4]; if (!m || !QPHASES.includes(G.phase)) return;
    if (m.tune) SFX.tune(m.tune, m.bpm || 120);
    else if (media.audio) { media.audio.currentTime = 0; media.audio.play().catch(() => {}); }
    else if (media.el && media.el.play) { media.el.currentTime = m.start || 0; media.el.play().catch(() => {}); }
    else if (m.draw) startMedia(q, true);
  }
  /* Put the media element into its slot. The same element is reused across re-renders so video keeps playing. */
  function attachMedia() {
    const slot = $("#mslot"), q = curQ();
    if (!slot || !q || !q[4]) return;
    if (media.epoch !== G.epoch) startMedia(q, false);
    if (media.kind === "tune" || media.kind === "audio") return;
    const el = media.el; if (!el) return;
    if (el.parentNode !== slot) slot.appendChild(el);
    if (el.tagName === "IMG") {
      const clear = G.phase === "locked" || G.phase === "reveal";
      el.classList.toggle("start", G.phase === "ready");
      el.classList.toggle("run", G.phase === "question");
      el.classList.toggle("clear", clear);
      if (G.phase === "question") { el.style.animationDuration = G.tLimit + "s"; el.style.animationDelay = -((G.paused ? G.pausedAt : Date.now()) - G.qOpenAt) / 1000 + "s"; }
    }
  }

  /* ---------- clock ---------- */
  let lastSec = -1, lastAnsAt = 0, musicT = 0;
  setInterval(() => {
    const now = Date.now();
    if (now - musicT > 1000) { musicT = now; music(); }
    renderChip();
    if (G.paused) return;
    if (G.phase === "question" && G.tEnd) {
      const s = Math.max(0, Math.ceil((G.tEnd - now) / 1000));
      if (s !== lastSec) { lastSec = s; if (s <= 5 && s > 0) SFX.play("tick"); const el = $("#timer"); if (el) el.textContent = s; }
      const act = active();
      if (act.length && act.every(id => G.ans[id]) && now - lastAnsAt > 900) { lock(); save(); render(); publish(); return; }
    }
    if (G.phase === "drawing" && G.tEnd) {
      const s = Math.max(0, Math.ceil((G.tEnd - now) / 1000));
      if (s !== lastSec) { lastSec = s; if (s <= 5 && s > 0) SFX.play("tick"); const el = $("#timer"); if (el) el.textContent = s; }
    }
    const ds = Object.keys(G.drawings), drawWho = ds.filter(k => active().includes(k) || G.drawings[k].strokes);
    if (G.phase === "drawpick" && drawWho.length && drawWho.every(k => G.drawings[k].pick >= 0) && now - lastAnsAt > 1500) { lastAnsAt = now; next(); save(); render(); publish(); return; }
    if (G.phase === "drawing" && drawWho.length && drawWho.every(k => G.drawings[k].strokes)) { next(); save(); render(); publish(); return; }
    if ((G.phase === "fibwrite" || G.phase === "fibvote") && G.tEnd) {
      const s = Math.max(0, Math.ceil((G.tEnd - now) / 1000));
      if (s !== lastSec) { lastSec = s; if (s <= 5 && s > 0) SFX.play("tick"); const el = $("#timer"); if (el) el.textContent = s; }
      const act = phoneIds().filter(live), f = G.fib;
      const done = G.phase === "fibwrite" ? act.every(k => f.subs[k]) : act.every(k => k in f.votes);
      if (act.length && done && now - lastAnsAt > 1500) { next(); save(); render(); publish(); return; }
    }
    if ((G.phase === "gifpick" || G.phase === "gifvote") && G.tEnd) {
      const s = Math.max(0, Math.ceil((G.tEnd - now) / 1000));
      if (s !== lastSec) { lastSec = s; if (s <= 5 && s > 0) SFX.play("tick"); const el = $("#timer"); if (el) el.textContent = s; }
      const act = phoneIds().filter(live), g = G.gif;
      const done = G.phase === "gifpick" ? act.every(k => g.subs[k]) : act.every(k => g.votes[k] || (g.order.length === 1 && g.order[0] === k));
      if (act.length && done && now - lastAnsAt > 1500) { next(); save(); render(); publish(); return; }
    }
    if (G.stepAt && now >= G.stepAt && (G.auto || TIMED.includes(G.phase))) { next(); save(); render(); publish(); }
  }, 200);
  function music() {
    const ph = G.phase, busy = media.kind === "tune" || media.kind === "audio" || media.kind === "video";
    let want = "";
    if (G.paused || ["lobby", "menu", "roundend", "intro"].includes(ph)) want = "music_lobby";
    else if ((QPHASES.includes(ph) && !busy) || ["drawpick", "drawing", "gifpick", "gifvote", "gifresult", "fibwrite", "fibvote", "fibresult"].includes(ph)) want = "music_think";
    SFX.music(want);
  }

  /* ---------- rendering ---------- */
  const pad = (n, w = 2) => String(n).padStart(w, "0");
  function theme() {
    const r = cur(), on = r && (r.kind === "alarm" || r.kind === "kid") && r.c1;
    document.documentElement.style.setProperty("--theme", on ? (r.c1 === "#ffd166" ? "#c98c06" : r.c1) : "var(--cran)");
    document.body.classList.toggle("kid", !!G.kid);
    applyTheme(G.theme, "Big Screen");
    $("#tv").classList.toggle("paused", !!G.paused);
  }
  function mast() {
    const r = cur(), inQ = r && QPHASES.includes(G.phase);
    const mid = r ? `<div class="mast-round"><span class="label">${r.kind === "alarm" ? "SURPRISE ROUND" : r.kind === "kid" ? "KID ROUND" : "NOW PLAYING"}</span><b>${esc(r.title)}</b>
        ${inQ ? `<span class="qn">Question ${G.qi + 1} of ${G.order.length}</span>${toughMeter(toughOf(r, qIndex()), r.mult)}` : ""}</div>`
      : `<div class="mast-round"><span class="label">${esc(T().name.toUpperCase())}</span><b>${G.phase === "lobby" ? esc(T().doors || "Doors open!") : G.phase === "finale" ? "The Grand Finale" : G.phase === "opening" ? "Showtime!" : "Intermission"}</b></div>`;
    return `${brandBox(T())}${G.kid ? `<span class="kid-badge">🧸 Kids</span>` : ""}${mid}
      ${G.phase !== "lobby" ? `<div class="join-tag">${qr(joinUrl()) ? `<img src="${qr(joinUrl())}" alt="QR code to join">` : ""}<div class="lines"><span>JOIN AT</span><b>${esc(shortJoin())}</b><span>CODE</span><span class="code">${G.code}</span></div></div>` : ""}`;
  }
  function race(title, withDelta) {
    const ps = sorted().slice(0, 10), top = Math.max(1, ...ps.map(p => p.score));
    const pos = s => (Math.max(0, s) / top) * 100;
    const lanes = ps.map((p, i) => {
      const from = withDelta ? G.roundStart[p.id] ?? 0 : p.score, d = p.score - from;
      return `<li class="lane${i === 0 && p.score > 0 ? " top" : ""}"><span class="rk">${i + 1}</span>
        <span class="track"><span class="sled" style="--from:${pos(from).toFixed(1)};--to:${pos(p.score).toFixed(1)}">${ornament(pl(p.id))}<span class="sleigh">${T().racer}</span></span></span>
        <span class="nm">${esc(p.name)}${p.streak >= 3 ? ` <i class="hot">${T().streakIcon}${p.streak}</i>` : ""}</span>
        ${withDelta ? `<span class="delta${d < 0 ? " neg" : ""}">${d > 0 ? "+" : ""}${d}</span>` : ""}<span class="sc">${p.score}</span></li>`;
    }).join("");
    return `<div class="race doily"><h2>${esc(title)}</h2><ol>${lanes || `<li class="empty">Nobody here yet. Scan the code to join!</li>`}</ol><div class="finish">${esc(T().finish)}</div></div>`;
  }
  function vLobby() {
    const ps = sorted(), img = qr(joinUrl());
    return `<section class="lobby${ps.length ? " busy" : ""}">
      <div class="frame"><div class="mat"><p class="script">Scan to join!</p>${img ? `<img src="${img}" alt="QR code to join the game">` : ""}
        <p class="small">${esc(shortJoin())}</p><p class="code-line">CODE <span class="code">${G.code}</span></p></div></div>
      <div class="lobby-side">
        <h1>${esc(T().lobbyH)}</h1>
        <p>Scan the code, pick a name and ${esc(T().faceShort)}. Every phone is one player.</p>
        <ul class="hanging${ps.length > 6 ? " many" : ""}">${ps.map(p => `<li>${ornament(pl(p.id))}<span>${esc(p.name)}</span></li>`).join("")}</ul>
        <p class="count">${ps.length ? T().count(ps.length) : "Nobody yet. Be the first!"}${upsell() && ps.length >= maxPlayers() - 2 ? ` <span class="cap">· ${ps.length}/${maxPlayers()} · PRO: up to 50</span>` : ""}</p>
        ${THEME_ORDER.length < 2 ? oneThemeLobby() : lobbyButtons()}
      </div></section>`;
  }
  /* Lobby buttons kept to a minimum: Start game (then "Pick your trivia"), the host controller and, on the free
     version, Upgrade to PRO. */
  function lobbyButtons() {
    return `<div class="lobby-actions"><button class="btn red" data-k="start">▶ Start game</button>${pro() ? `<button class="btn" data-k="hostqr">Host controller</button>` : `<button class="btn locked" data-k="hostqr">🔒 Host controller</button>`}${upsell() ? `<button class="btn gold" data-k="unlock">⭐ ${UPGRADE}</button>` : ""}</div>
        <div class="lobby-actions local-row">${localIds().length < LOCAL_MAX ? `<button class="btn small-btn" data-k="localjoin">🎮 ${localIds().length ? "Add a screen player" : "No phones? Play on this screen"}</button>` : ""}${localIds().length ? `<button class="btn small-btn" data-k="localdrop">− Remove one</button>` : ""}<button class="btn small-btn" data-k="howto">❓ How to play</button></div>
        ${ED && ED.beta ? `<p class="beta-note">${pro() ? `⭐ PRO is unlocked on this TV${ED.proUntil ? ` until ${esc(new Date(ED.proUntil).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }))} (travel pass)` : ""}. <button class="linkish" data-k="unlock">Manage</button>` : `Free version: up to 8 players, 4-round games. ${freeNow()}`} <a class="linkish" href="about.html" target="_blank">About &amp; feedback</a></p>` : ""}
        ${localIds().length || pads ? `<p class="lobby-hint">${localIds().length ? localHelp() : "🎮 Controller ready: move with the D-pad, press A to choose."}</p>` : ""}`;
  }
  /* Single-theme editions (the office party) keep the lobby they had: everything on one screen. */
  function oneThemeLobby() {
    return `<div class="lobby-actions"><button class="btn red" data-k="playnow">▶ Play now</button><button class="btn" data-k="picker">Choose rounds</button><button class="btn" data-k="hostqr">Host controller</button></div>
        <div class="lobby-actions local-row">${localIds().length < LOCAL_MAX ? `<button class="btn" data-k="localjoin">🎮 ${localIds().length ? "Add a screen player" : "Play on this screen"}</button>` : ""}${localIds().length ? `<button class="btn" data-k="localdrop">− Remove one</button>` : ""}</div>
        ${kidOk() ? `<div class="lobby-opts"><span class="seg tvseg"><button data-k="kid" class="${G.kid ? "on" : ""}">🧸 Kid mode ${G.kid ? "on" : "off"}</button></span></div>` : ""}
        <p class="lobby-hint">${localIds().length ? localHelp() : pads ? "🎮 Controller ready: move with the D-pad, press A to choose." : "Play now runs a whole game by itself, no host needed. Or pick rounds yourself, or use the host phone."}</p>`;
  }
  const localHelp = () => `🎮 Answer with A B X Y, one controller per player${pads ? "" : " (none plugged in yet)"}. Player 1 can also press 1–4 or click.`;
  /* A cozy brick fireplace. Drop assets/media/fireplace.mp4 in to show your own crackling-fire video instead. */
  function fireplace() {
    if ((T().look || T().id) === "movies") return `<div class="cinema"><div class="crt"><span class="osd l">PLAY ▶</span><span class="osd r">SP</span><b>INTERMISSION</b><span class="counter">0:${String(new Date().getMinutes()).padStart(2, "0")}:00</span></div></div>`;
    return `<div class="hearth"><div class="mantel"><span class="clock-orn">🕰️</span><span class="candle">🕯️</span><span class="candle">🕯️</span></div>
      <div class="stockings">${["🧦", "🧦", "🧦", "🧦", "🧦"].map((x, i) => `<span style="animation-delay:-${i * 0.7}s">${x}</span>`).join("")}</div>
      <div class="firebox">${fireOk ? `<video src="assets/media/fireplace.mp4" autoplay muted loop playsinline></video>`
        : `<div class="glow"></div><div class="flames">${"<i></i>".repeat(7)}</div><div class="logs"><i></i><i></i></div>`}</div></div>`;
  }
  function vOpening() {
    const o = G.opening || { k: "welcome", i: 0 }, k = o.k, steps = openingSteps(), ps = sorted();
    const dots = `<div class="open-dots">${steps.map((x, i) => `<i class="${i === o.i ? "on" : ""}"></i>`).join("")}</div>`;
    const skip = `<button class="btn small-btn open-skip" data-k="skipopen">Skip intro ⏭</button>`;
    let body;
    if (k === "welcome") body = `<div class="rain">${emojiRain(T().finaleRain, 18)}</div><p class="label">TONIGHT ON ${esc(brandName().toUpperCase())}</p>
      <div class="open-emoji">${T().emoji}</div><h1>Welcome to ${esc(T().brand === "Trivia" ? brandName() + " Trivia" : T().brand)}!</h1>
      <ul class="hanging${ps.length > 6 ? " many" : ""}">${ps.slice(0, 16).map(p => `<li>${ornament(pl(p.id))}<span>${esc(p.name)}</span></li>`).join("")}</ul>
      <p class="script sub">${esc(T().count(ps.length))}${G.kid ? " · 🧸 Kid mode" : ""}</p>`;
    else if (k === "rules") {
      const local = localIds().length && !phoneIds().length;
      const cards = [
        [local ? "🎮" : "📱", local ? "Answer with your controller" : "Answer on your phone", local ? "A B X Y pick the answers. Watch the timer!" : "The question is on the TV. Tap your answer on your phone before time runs out."],
        ["⚡", "Fast and right wins", G.kid ? "Every right answer scores. Wrong answers never lose points." : "Easy 100, medium 200, hard 300. Answer fast for up to double."],
        [T().streakIcon || "🔥", "Build a streak", "Three right in a row starts a streak bonus. Keep it going!"],
        G.kid ? ["🤪", "Silly breaks", "Every few questions, everybody gets up and gets silly."]
          : G.surprise ? ["🚨", "Watch for surprises", "Surprise rounds can pop up anytime: steals, double points, lightning speed…"]
          : [T().goldIcon || "⭐", `The ${T().gold.toLowerCase()}`, "One question each round is worth double. Nobody knows which!"]
      ];
      body = `<p class="label">HOW IT WORKS</p><h1>Here’s the deal</h1>
        <div class="open-cards">${cards.map(c => `<div class="doily"><span class="e">${c[0]}</span><b>${esc(c[1])}</b><p>${esc(c[2])}</p></div>`).join("")}</div>`;
    } else {
      const ic = r => r.mult && r.kind === "feature" ? "🏆" : r.speed ? "⚡" : r.kind === "draw" ? "🎨" : r.kind === "gif" ? "😂" : r.kind === "fib" ? "🤥" : r.kind === "kid" ? "🧸" : r.kind === "media" ? "🎬" : "🎞️";
      const rs = G.queue.map(id => byId[id]).filter(Boolean);
      body = `<p class="label">${rs.length} ROUND${rs.length === 1 ? "" : "S"}</p><h1>Tonight’s lineup</h1>
        <ol class="open-lineup${rs.length > 6 ? " many" : ""}">${rs.map((r, i) => `<li style="--d:${(i * 0.12).toFixed(2)}s"><span class="n">${i + 1}</span><span class="e">${ic(r)}</span><span><b>${esc(r.title)}</b><small>${esc(r.sub || "")}</small></span></li>`).join("")}</ol>
        ${G.surprise ? `<p class="script sub">…plus a surprise or two along the way.</p>` : ""}`;
    }
    return `<section class="intro opening open-${k}">${body}<div class="open-foot">${dots}${skip}</div></section>`;
  }
  function vFinale() {
    const f = G.finale, k = f.k || "intro", ps = sorted();
    if (k === "intro") return `<section class="intro finale"><div class="rain">${emojiRain(T().finaleRain, 22)}</div><p class="label">THE GRAND FINALE</p>
      <h1>And the awards go to…</h1><p class="script sub">${esc(T().finaleSub)}</p><div class="drum">🥁</div></section>`;
    if (k.startsWith("award")) {
      const a = f.awards[+k.slice(5)], p = G.players[a.pid];
      return `<section class="intro finale award" style="--n:${k}"><p class="label">AWARD ${+k.slice(5) + 1} OF ${f.awards.length}</p>
        <div class="trophy">${a.e}</div><h1>${esc(a.title)}</h1>
        <div class="winner">${ornament(pl(a.pid), "big")}<b>${esc(p ? p.name : "")}</b></div><p class="rule doily">${esc(a.line)}</p></section>`;
    }
    const shown = { p3: 1, p2: 2, p1: 3, end: 3 }[k];
    const spot = (place, cls) => {
      const p = ps[place - 1]; if (!p) return "";
      const on = shown >= 4 - place;
      return `<div class="step s${place}${on ? " on" : ""}">${on ? `<div class="who">${place === 1 ? '<span class="crown">👑</span>' : ""}${ornament(pl(p.id), "big")}<b>${esc(p.name)}</b><span>${p.score.toLocaleString()} pts</span></div>` : `<div class="who mystery">?</div>`}
        <div class="block ${cls}">${place}</div></div>`;
    };
    return `<section class="podium-wrap${k === "end" ? " end" : ""}">${k === "p1" || k === "end" ? `<div class="rain">${emojiRain(T().winRain, 34)}</div>` : ""}
      <h1>${k === "end" ? esc(T().finaleEnd) : k === "p1" ? "Our trivia champion!" : T().id === "xmas" ? "The winners’ mantel" : "The winners’ circle"}</h1>
      <div class="podium">${spot(2, "silver")}${spot(1, "gold")}${spot(3, "bronze")}</div>
      ${k === "end" ? race("Final standings", false) : ""}
      ${k === "end" ? `<div class="end-actions"><button class="btn red" data-k="rematch">▶ Play again</button>${upsell() ? `<button class="btn gold" data-k="unlock">⭐ Liked it? PRO has full-length games and every pack</button>` : ""}</div>` : ""}</section>`;
  }
  const giphyTag = `<span class="giphy-tag">Powered by GIPHY</span>`;
  function vGifPick() {
    const g = G.gif, now = G.paused ? G.pausedAt : Date.now();
    return `<section class="gif-pick"><p class="label">${esc(((cur() || {}).title || "GIF Wrapped").toUpperCase())} · PROMPT ${g.pi + 1} OF ${g.prompts.length}</p>
      <div class="prompt doily">${esc(g.prompts[g.pi])}</div>
      <div class="gif-row"><div class="clock"><span class="cap"></span><b id="timer">${Math.max(0, Math.ceil((G.tEnd - now) / 1000))}</b><small>seconds</small></div>
        <p class="script sub">Find the perfect ${esc(T().gifWord)} GIF on your phone.<br>Add a caption if you’re feeling funny.</p></div>${giphyTag}</section>`;
  }
  function vGifBoard() {
    const g = G.gif, res = G.phase === "gifresult" ? g.res : null, n = g.order.length, now = G.paused ? G.pausedAt : Date.now();
    const cols = n <= 2 ? n : n <= 4 ? 2 : n <= 6 ? 3 : n <= 12 ? 4 : 5;
    const voters = k => Object.keys(g.votes).filter(v => g.votes[v] === k && G.players[v]);
    const cards = g.order.map((k, i) => {
      const sub = g.subs[k], x = res && res[k], p = G.players[k];
      return `<figure class="gif-card${x && x.best ? " best" : ""}"><span class="num">${i + 1}</span>
        <img src="${esc(sub.b)}" alt="">${sub.cap ? `<figcaption>${esc(sub.cap)}</figcaption>` : ""}
        ${x ? `<div class="by">${ornament(pl(k), "tiny")}<b>${esc(p ? p.name : "")}</b><span class="gain">+${x.d}</span></div>
          <div class="landed sm">${voters(k).map((v, j) => `<span class="drop" style="animation-delay:${j * 90}ms">${ornament(pl(v))}</span>`).join("")}</div>` : ""}
        ${x && x.best ? `<span class="stamp">🏆 Best in Show</span>` : ""}</figure>`;
    }).join("");
    return `<section class="gif-board"><div class="gif-top"><p class="prompt-small">${esc(g.prompts[g.pi])}</p>
        ${G.phase === "gifvote" ? `<div class="clock mini"><b id="timer">${Math.max(0, Math.ceil((G.tEnd - now) / 1000))}</b></div><p class="label">VOTE ON YOUR PHONE FOR THE FUNNIEST</p>` : `<p class="label">THE VOTES ARE IN!</p>`}</div>
      ${n ? `<div class="gif-grid${res ? " res" : ""}" style="--cols:${cols};--rows:${Math.ceil(n / cols)}">${cards}</div>` : `<p class="waiting">Nobody picked a GIF! ${T().id === "xmas" ? "Bah, humbug." : "Tough crowd."}</p>`}${giphyTag}</section>`;
  }
  const blankify = q => esc(q).replace("____", `<span class="blank">______</span>`);
  function vFibWrite() {
    const f = G.fib, now = G.paused ? G.pausedAt : Date.now();
    return `<section class="gif-pick fib"><p class="label">${esc(((cur() || {}).title || "Fa-La-La Lies").toUpperCase())} · ${f.pi + 1} OF ${f.prompts.length}</p>
      <div class="prompt doily">${blankify(f.prompts[f.pi].q)}</div>
      <div class="gif-row"><div class="clock"><span class="cap"></span><b id="timer">${Math.max(0, Math.ceil((G.tEnd - now) / 1000))}</b><small>seconds</small></div>
        <p class="script sub">Type a FAKE answer on your phone.<br>Make it believable enough to fool everyone!</p></div></section>`;
  }
  function vFibBoard() {
    const f = G.fib, res = G.phase === "fibresult", now = G.paused ? G.pausedAt : Date.now();
    const voters = i => Object.keys(f.votes).filter(v => f.votes[v] === i && G.players[v]);
    const tiles = f.opts.map((o, i) => {
      const who = voters(i);
      let tag = "";
      if (res) tag = o.real ? `<span class="truth">✓ THE TRUTH</span>` : o.house ? `<span class="fibber">${T().houseIcon} ${esc(T().house)}</span>`
        : `<span class="fibber">${o.authors.map(a => `${ornament(pl(a), "tiny")} ${esc(G.players[a] ? G.players[a].name : "")}${who.length ? ` <b>+${who.length * (cur().fooled || 150)}</b>` : ""}`).join(" · ")}</span>`;
      return `<li class="ch ch-${i % 4} fib-opt${res ? (o.real ? " right" : " wrong") : ""}" style="animation-delay:${res && !o.real ? 0 : i * 80}ms">
        <span class="letter">${i + 1}</span><span class="ctext">${esc(o.t)}</span>
        ${res ? `<div class="landed sm">${tag}${who.map((v, j) => `<span class="drop" style="animation-delay:${j * 90}ms">${ornament(pl(v))}</span>`).join("")}</div>` : ""}</li>`;
    }).join("");
    return `<section class="fib-board"><div class="gif-top"><p class="prompt-small">${blankify(f.prompts[f.pi].q)}</p>
        ${!res ? `<div class="clock mini"><b id="timer">${Math.max(0, Math.ceil((G.tEnd - now) / 1000))}</b></div><p class="label">WHICH ONE IS TRUE? VOTE ON YOUR PHONE</p>` : `<p class="label">THE TRUTH IS OUT!</p>`}</div>
      <ol class="choices fib-list" style="--cols:${f.opts.length > 6 ? 3 : 2}">${tiles}</ol></section>`;
  }
  function vMenu() {
    const q = G.queue.map(id => byId[id]).filter(Boolean);
    const status = G.hold ? "Taking a break. The host will start the next round." : !q.length ? (G.playNow ? "Last round done. The finale is next!" : "Pick the next round, or let Play now take over.") : !G.auto ? "Waiting for the host to start it." : "";
    return `<section class="menu">
      <div class="cozy">${fireplace()}
        <div class="marquee doily"><p class="label">${G.hold ? "INTERMISSION" : "COMING UP NEXT"}</p>
          ${q.length ? `<ol class="upnext">${q.slice(0, 3).map((r, i) => `<li${i === 0 ? ' class="first"' : ""}><b>${esc(r.title)}${betaTag(r)}</b><span>${esc(r.sub || "")}</span></li>`).join("")}</ol>` : ""}
          ${status ? `<p class="waiting">${status}</p>` : ""}
          ${G.surprise && !G.hold ? `<p class="hint">Careful: a surprise round could sneak in at any time.</p>` : ""}</div></div>
      <div class="menu-right">${race(T().race, false)}
        <div class="menu-actions">${q.length && !G.auto ? `<button class="btn red" data-k="next">Start it ▶</button>` : ""}${pro() ? `<button class="btn" data-k="picker">Choose a round</button>` : ""}${!q.length ? `<button class="btn red" data-k="playnow">▶ Play now</button>` : ""}<button class="btn gold" data-k="finale">🏆 Finale</button></div></div></section>`;
  }
  function vDrawPick() {
    const r = cur();
    return `<section class="intro draw"><div class="rain">${emojiRain(r.emoji, 16)}</div><p class="label">${esc(r.title.toUpperCase())}</p><h1>Check your phone!</h1>
      <p class="script sub">Pick one of your three movies. Keep it secret!</p><p class="rule doily">${esc(r.rule)}</p>
      <div class="chips"><span>🖍️ ${drawSecs(r)} seconds to draw</span><span>🚫 No letters or numbers</span><span>🎨 Then everyone guesses</span></div></section>`;
  }
  function vDrawing() {
    const now = G.paused ? G.pausedAt : Date.now();
    return `<section class="intro draw drawing"><p class="label">${esc(((cur() || {}).title || "Draw the Halls").toUpperCase())}</p><h1>Everybody’s drawing…</h1>
      <div class="crayons"><span>🖍️</span><span>✏️</span><span>🎨</span><span>🖌️</span></div>
      <div class="clock"><span class="cap"></span><b id="timer">${Math.max(0, Math.ceil((G.tEnd - now) / 1000))}</b><small>seconds</small></div>
      <p class="script sub">No peeking at your neighbor’s phone!</p></section>`;
  }
  const artCache = {};
  function artUrl(pid) {
    const k = G.drawSeq + ":" + pid; if (artCache[k]) return artCache[k];
    const d = G.drawings[pid]; if (!d || !d.strokes) return "";
    const cv = document.createElement("canvas"); cv.width = cv.height = 360; drawStrokes(cv.getContext("2d"), d.strokes, 360, 1);
    return (artCache[k] = cv.toDataURL("image/png"));
  }
  function vFridge() {
    const items = G.order.filter(pid => G.drawings[pid] && G.players[pid]);
    return `<section class="fridge-wrap"><div class="fridge-head"><p class="label">${esc(T().fridgeLabel)}</p><h1>${esc(T().fridge)}</h1></div>
      <div class="fridge">${items.map((pid, i) => { const d = G.drawings[pid]; return `<figure class="art" style="--tilt:${((i * 37) % 9) - 4}deg">
        <span class="magnet m${i % 4}"></span><img src="${artUrl(pid)}" alt=""><figcaption><b>${esc(d.opts[d.pick])}</b>by ${esc(G.players[pid].name)}</figcaption></figure>`; }).join("")}</div></section>`;
  }
  function chips(r) {
    return `<div class="chips"><span>⏱ ${timerFor(r)} seconds a question</span><span>🎁 ${G.order.length} questions</span><span>⚡ Faster answers score more</span>${r.mult > 1 ? "<span>✨ Double points</span>" : ""}</div>`;
  }
  function vIntro() {
    const r = cur();
    return `<section class="intro${r.kind === "kid" ? " kid" : ""}">${r.kind === "kid" ? `<div class="rain">${emojiRain(r.emoji, 18)}</div>` : ""}
      <p class="label">${r.kind === "kid" ? "KID ROUND" : r.kind === "media" ? "SPECIAL FEATURE" : "NEXT ROUND"}</p>
      <h1>${esc(r.title)}${betaTag(r)}</h1><p class="script sub">${esc(r.sub || "")}</p>
      ${r.rule ? `<p class="rule doily">${esc(r.rule)}</p>` : ""}${chips(r)}</section>`;
  }
  function vSilly() {
    const r = cur();
    return `<section class="silly"><div class="rain">${emojiRain(r.emoji || T().sillyEmoji, 24)}</div>
      <h1 class="jiggle">${esc(T().silly)}</h1><p class="script">Everybody, right now…</p><p class="dare doily">${esc(G.silly)}</p></section>`;
  }
  function mediaBlock(q) {
    const m = q[4]; if (!m) return "";
    if (m.tune) return `<div class="musicbox"><span class="box">🎶</span><span class="notes"><i>♪</i><i>♫</i><i>♪</i><i>♬</i></span><span class="mb-label">${esc(T().musicbox)}</span></div>`;
    if (m.audio) return `<div class="musicbox"><span class="box">📻</span><span class="notes"><i>♪</i><i>♫</i><i>♪</i><i>♬</i></span><span class="mb-label">Listen closely…</span></div>`;
    return `<div class="media-slot" id="mslot"></div>`;
  }
  function vReady() {
    const r = cur(), q = curQ(), dark = r.dark, m = q[4];
    return `<section class="ready${m ? " has-media" : ""}">
      ${G.qi === G.golden ? `<div class="golden-banner">${T().goldIcon} ${esc(T().gold.toUpperCase())}! This one’s worth double! ${T().goldIcon}</div>` : ""}
      ${r.lead && !dark ? `<p class="lead script">${esc(r.lead)}</p>` : ""}
      ${dark ? `<h2 class="qtext dark">Lights out! Look at your phones…</h2>` : m ? "" : `<h2 class="qtext${r.big ? " emoji" : ""}">${esc(q[0])}</h2>`}
      ${mediaBlock(q)}
      <div class="getready"><span>Get ready…</span><i style="animation-duration:${G.readMs}ms"></i></div></section>`;
  }
  function dropOrn(pid, k, gain) {
    const x = G.res && G.res[pid], p = G.players[pid];
    return `<span class="drop" style="animation-delay:${Math.min(k * 70, 1400)}ms">${ornament(pl(pid))}
      ${gain && x ? `<b class="gain">+${x.d}</b>` : ""}${gain && p && p.streak >= 3 ? `<i class="hot">${T().streakIcon}${p.streak}</i>` : ""}${x && x.golden ? `<i class="gold">${T().goldIcon}</i>` : ""}</span>`;
  }
  function vQuestion() {
    const r = cur(), q = curQ(), ph = G.phase, landed = ph === "locked" || ph === "reveal", rev = ph === "reveal", dark = r.dark && !rev;
    const m = q[4], vis = m && (m.img || m.video);
    /* Pictures and clips fill the screen; the answers are on the phones. Screen players need to see them,
       so then they get a slim row under the picture. The reveal shows just the right answer under it. */
    const full = !!vis, strip = full && !rev && localIds().length > 0;
    const counts = [0, 0, 0, 0];
    Object.values(G.ans).forEach(a => counts[a.c]++);
    const big = Math.max(...counts), sz = big > 14 ? "xs" : big > 7 ? "sm" : "";
    const now = G.paused ? G.pausedAt : Date.now();
    /* With one screen player and no phones, show which answer they picked. */
    const locals = localIds().length, solo = locals === 1 && !phoneIds().length ? localIds()[0] : "";
    const choiceHtml = G.choices.map((c, i) => {
      const who = landed ? Object.entries(G.ans).filter(([pid, a]) => a.c === i && G.players[pid]).sort((a, b) => a[1].t - b[1].t) : [];
      const mine = solo && G.ans[solo] && G.ans[solo].c === i;
      return `<li class="ch ch-${i}${rev ? (i === G.correct ? " right" : " wrong") : ""}${mine ? " mine" : ""}"${locals && ph === "question" ? ` data-k="ans:${i}"` : ""}>
        <span class="letter">${LETTERS[i]}</span>${locals && ph === "question" ? `<span class="padkey pk-${i}">${PADKEYS[i]}</span>` : ""}<span class="ctext">${dark ? "• • •" : esc(c)}</span>
        ${rev && i === G.correct ? `<span class="stamp">Ding ding!</span>` : ""}
        ${landed ? `<div class="landed ${sz}">${who.map(([pid], k) => dropOrn(pid, k, rev && i === G.correct)).join("")}</div>` : ""}</li>`;
    }).join("");
    let side;
    if (ph === "question") {
      const el = (now - G.qOpenAt) / 1000;
      side = `<div class="clock"><span class="cap"></span><b id="timer">${Math.max(0, Math.ceil((G.tEnd - now) / 1000))}</b><small>seconds</small></div>
        <div class="cane"><i style="animation-duration:${G.tLimit}s;animation-delay:-${el.toFixed(2)}s"></i></div>`;
    } else side = `<div class="clock done"><span class="cap"></span><b>${rev ? "✓" : "⏰"}</b><small>${rev ? "the answer" : "time’s up!"}</small></div>`;
    return `<section class="listing${vis ? " visual" : ""}${full ? " full" : ""}">
      <div class="listing-main">
        ${dark ? `<h2 class="qtext dark">Lights out! The question is on your phones.</h2>` : vis ? `<h2 class="qtext small">${esc(q[0])}</h2>` : `<h2 class="qtext${r.big ? " emoji" : ""}${q[0].length > 110 ? " long" : ""}">${esc(q[0])}</h2>`}
        ${m ? mediaBlock(q) : ""}
        ${full && rev ? fullAnswer() : full && !strip ? "" : `<ol class="choices${strip ? " strip" : ""}">${choiceHtml}</ol>`}
        ${rev && q[3] ? `<p class="note">${esc(q[3])}</p>` : ""}
        ${rev ? revealExtras(r) : ""}
      </div>
      <aside class="listing-side">${side}
        <div class="stat"><b id="nAns">${Object.keys(G.ans).length}</b><span>of ${Object.keys(G.players).length - (artistNow() && G.players[artistNow()] ? 1 : 0)} answered</span></div>
        ${G.qi === G.golden ? `<div class="golden-tag">${T().goldIcon}<span>${esc(T().gold)}<br>double points</span></div>` : ""}
      </aside></section>`;
  }
  const PADKEYS = ["A", "B", "X", "Y"];
  /* The reveal under a full-screen picture or clip: the right answer, and everyone who got it. */
  function fullAnswer() {
    const got = Object.entries(G.ans).filter(([pid, a]) => a.c === G.correct && G.players[pid]).sort((a, b) => a[1].t - b[1].t);
    return `<div class="full-answer"><span class="fa-check">✓</span><span class="fa-title">${esc(G.choices[G.correct] || "")}</span>
      <span class="stamp">Ding ding!</span>
      <div class="landed">${got.map(([pid], k) => dropOrn(pid, k, true)).join("")}</div></div>`;
  }
  function names(ids) { return ids.map(id => G.players[id] && esc(G.players[id].name)).filter(Boolean).join(", "); }
  function revealExtras(r) {
    const res = G.res || {};
    const ok = Object.keys(res).filter(id => res[id].ok), bad = Object.keys(res).filter(id => !res[id].ok && res[id].c >= 0);
    const fastest = ok.slice().sort((a, b) => G.ans[a].t - G.ans[b].t)[0];
    let out = `<p class="who">${ok.length ? `${esc(T().quickest)}: <b>${names([fastest])}</b> (+${res[fastest].d})` : esc(T().nobody)}</p>`;
    const first = Object.keys(res).find(id => res[id].first);
    if (first) out += `<p class="who">Turbo bonus: <b>${names([first])}</b> +${res[first].first}</p>`;
    const robbed = Object.keys(res).find(id => res[id].robbed);
    if (robbed) out += `<p class="who miss">${T().id === "xmas" ? "The Grinch stole" : "🦹 The thief took"} <b>${res[robbed].robbed}</b> from <b>${names([robbed])}</b></p>`;
    const hot = ok.filter(id => res[id].streak >= 3);
    if (hot.length) out += `<p class="who">${T().streakIcon} ${esc(T().streak)}: <b>${hot.map(id => `${esc(G.players[id].name)} ×${res[id].streak}`).join(", ")}</b></p>`;
    if (r.squirrel && bad.length) out += `<p class="who miss">Yell SQUIRREL: <b>${names(bad)}</b></p>`;
    else if (r.wrong && bad.length) out += `<p class="who miss">Lose ${r.wrong}: <b>${names(bad)}</b></p>`;
    return out;
  }
  function vRoundEnd() {
    const r = cur();
    if (r.kind === "draw") return vFridge();
    return `<section class="roundend"><div class="wrap"><p class="label">THAT’S A WRAP ON</p><h1>${esc(r.title)}</h1>
      <p class="script">${G.queue.length ? "Next up: " + esc(byId[G.queue[0]] ? byId[G.queue[0]].title : "") : esc(T().breakLine)}</p></div>${race(T().race, true)}</section>`;
  }
  function vAlarm() {
    const r = cur(), revealed = !G.alarmAt || Date.now() - G.alarmAt > 2200;
    return `<div class="alarm" data-fx="${esc(r.fx)}" style="--fx-a:${r.c1};--fx-b:${r.c2};--fx-ink:${r.ink || "#fff"}">
      <div class="beacon"></div><div class="rain">${emojiRain(r.emoji, 30)}</div>
      <div class="alarm-inner">${!revealed
        ? `<div class="uhoh">UH OH…</div><div class="alarm-line">${esc(r.alarm)}</div>`
        : `<div class="uhoh small">UH OH…</div><div class="itsa">it’s a</div><h1 class="alarm-title">${esc(r.title.toUpperCase())}!</h1>
           <p class="tagline">${esc(r.tagline)}</p>
           <div class="alarm-cards"><p><b>House rule</b>${esc(r.rule)}</p></div>`}
      </div></div>`;
  }
  /* The round picker: lets the TV (with a controller, mouse or keyboard) pick rounds without the host phone. */
  function vPicker() {
    const groups = G.kid ? [["Kid rounds 🧸", r => r.kind === "kid"], ["Party games", r => ["draw", "gif", "fib"].includes(r.kind)]]
      : [["Rounds", r => r.kind === "feature" && !r.extra], ["Pictures & sounds", r => r.kind === "media"], ["Party games", r => ["draw", "gif", "fib"].includes(r.kind)], ["Surprise rounds 🚨", r => r.kind === "alarm"]];
    const count = r => needsPhones(r) && !phoneIds().length ? "Needs phone players" : ["draw", "fib"].includes(r.kind) ? "Party" : r.kind === "gif" ? (GIFKEY ? "Party" : "Needs GIPHY key") : `${howMany(r) ? Math.min(howMany(r), playable(r).length) : playable(r).length} Q`;
    const can = r => needsPhones(r) ? phoneIds().length > 0 && (r.kind !== "gif" || !!GIFKEY) : (r.kind === "gif" ? !!GIFKEY : playable(r).length > 0);
    const body = groups.map(([label, f]) => {
      const rs = TR().filter(r => f(r) && (needsPhones(r) || enough(r))); if (!rs.length) return "";
      return `<p class="label">${esc(label)}</p><div class="pick-grid">${rs.map(r => `<button class="pick-card${G.played.includes(r.id) ? " played" : ""}${G.queue.includes(r.id) ? " queued" : ""}" data-k="${can(r) ? "play:" + r.id : "none"}"${can(r) ? "" : " disabled"}>
        <b>${esc(r.title)}${betaTag(r)}</b><span>${esc(count(r))}${G.played.includes(r.id) ? " · played" : ""}${G.queue.includes(r.id) ? " · in playlist" : ""}</span></button>`).join("")}</div>`;
    }).join("");
    return `<div class="modal picker"><div class="modal-card doily"><div class="pick-head"><h2>Choose a round</h2><button class="btn" data-k="closepicker">Close</button></div>
      <p class="small">${pads ? "D-pad to move, A to play it now, B to close." : "Click a round to play it now."} ${esc(T().emoji)} ${esc(T().name)}${G.kid ? " · Kid mode" : ""}</p>${body}
      <div class="pick-foot"><button class="btn red" data-k="playnow">▶ Play now (whole game)</button><button class="btn gold" data-k="finale">🏆 Finale ceremony</button></div></div></div>`;
  }
  function overlay() {
    let html = "";
    if (showPicker) html += vPicker();
    if (G.phase === "alarm" && cur()) html += vAlarm();
    if (G.showScores) html += `<div class="modal"><div class="modal-card">${race(T().race, false)}</div></div>`;
    if (notice) html += `<div class="pause-card doily notice"><b>${notice.startsWith("🔒") ? "🔒 PRO feature" : notice.startsWith("🎉") ? "🎉 Welcome to PRO" : notice.startsWith("⏳") ? "⏳ Travel pass ended" : "Can’t start that yet"}</b><span>${esc(notice.replace(/^(🔒|🎉|⏳)\s*/u, ""))}</span></div>`;
    if (G.paused) html += `<div class="pause-card doily"><b>Paused</b><span>${esc(T().pause)}</span></div>`;
    if (showRestore) {
      const when = t => new Date(t).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
      const list = saves.filter(x => x.id !== G.code);
      html += `<div class="modal"><div class="modal-card doily restore"><h2>Restore a saved game</h2>
        <p>Every game is saved on this computer as you play. Pick one to carry on with its players and scores.
          Players’ phones reconnect by themselves. It starts at intermission.</p>
        ${list.length ? `<div class="restore-list">${list.map(x => `<button class="btn" data-k="restore:${x.id}"><b>Game ${x.id}</b> · ${esc(when(x.when))} · ${x.n} players<br><span class="small">${esc(x.top)}</span></button>`).join("")}</div>`
          : `<p class="small">No other saved games yet.</p>`}
        <button class="btn" data-k="restorelist">Close</button></div></div>`;
    }
    if (showStart && G.phase !== "lobby") showStart = false;
    if (showStart) {
      const tag = k => {
        if (!ED || !ED.beta) return "";
        const w = seasonOf(k), on = holidayOn(k);
        if (pro()) return on && (THEMES[k].holiday || w) ? "🎉 In season" : THEMES[k].pack ? "PRO pack" : "";
        if (k === "xmas") return on ? "Free until Jan 1" : grouped() ? "🔒 Free in December" : "🔒 PRO";
        if (on && w) return `Free through ${md(w.end)}`;
        if (THEMES[k].pack) return THEMES[k].holiday && w ? `🔒 Free ${range(w.start, w.end)}` : "🔒 PRO";
        return "Free";
      };
      const tile = k => `<button class="tile${G.theme === k ? " on" : ""}${freeTheme(k) ? "" : " locked"}" data-k="theme:${k}">
          <span class="te">${THEMES[k].emoji}</span><b>${esc(THEMES[k].name)}</b>${tag(k) ? `<i>${esc(tag(k))}</i>` : ""}</button>`;
      const cols = n => n > 21 ? " c8r" : n > 16 ? " c7r" : n > 14 ? " c8" : n > 12 ? " c7" : n === 9 || n === 10 ? " c5" : n > 5 ? " c4" : "";
      let grid;
      if (startGroup === "hol" && grouped()) {
        const hs = holidaysSorted();
        grid = `<div class="hol-head"><p>${pro() ? "Every holiday, all year." : "Each holiday has a free sample around its big day. PRO plays every holiday, all year."}</p>
          <button class="btn" data-k="holback">← All trivia</button></div>
          <div class="theme-tiles${cols(hs.length)}">${hs.map(tile).join("")}</div>`;
      } else {
        const list = grouped() ? THEME_ORDER.filter(k => !THEMES[k].holiday) : THEME_ORDER;
        let group = "";
        if (grouped()) {
          const now = holidaysSorted().filter(holidayOn), first = now[0];
          const label = first ? (pro() || first === "xmas" || freeTheme(first) ? `${THEMES[first].name}${pro() ? " is on" : " free now"}` : THEMES[first].name) : "All year with PRO";
          group = `<button class="tile group${THEMES[G.theme] && THEMES[G.theme].holiday ? " on" : ""}" data-k="holgroup">
            <span class="te">${first ? THEMES[first].emoji : "🎉"}</span><b>Holidays</b><i>${esc(label)}</i></button>`;
        }
        grid = `<div class="theme-tiles${cols(list.length + (group ? 1 : 0))}">${list.map(tile).join("")}${group}</div>`;
      }
      html += `<div class="modal" data-k="closestart"><div class="modal-card doily start-pick" data-k="none"><h2>${startGroup === "hol" && grouped() ? "🎉 Holidays & events" : "Pick your trivia"}</h2>
        ${grid}
        ${kidOk() ? `<div class="start-opts"><span class="seg tvseg"><button data-k="kid" class="${G.kid ? "on" : ""}">🧸 Kid mode ${G.kid ? "on" : "off"}</button></span></div>` : ""}
        ${upsell() ? `<div class="upsell"><span>⭐ <b>PRO</b> unlocks every pack, the host controller, full-length games and up to 50 players.${ED.price ? ` One-time ${esc(ED.price)}.` : ""}</span><button class="btn gold" data-k="unlock">${UPGRADE}</button></div>` : ""}
        <div class="start-actions"><button class="btn red" data-k="go">▶ Let’s play ${esc(THEMES[G.theme].name)}${pro() ? "" : " (4 rounds)"}</button>${pro() ? `<button class="btn" data-k="pickrounds">Choose the rounds myself</button>` : ""}<button class="btn" data-k="closestart">Back</button></div>
      </div></div>`;
    }
    if (showHow) html += howToPlay();
    if (showHostQr) html += `<div class="modal" data-k="closeqr"><div class="modal-card doily"><h2>Host controller</h2>
      <p>Scan this with <b>your</b> phone. Keep it away from the guests: it has the host PIN.</p>
      ${qr(hostUrl()) ? `<img src="${qr(hostUrl())}" alt="QR code for the host controller">` : ""}
      <p class="small">Game ${G.code} · PIN ${G.pin}</p><button class="btn" data-k="closeqr">Close</button></div></div>`;
    return html;
  }
  /* How to play: joining, controllers, running the game, free vs PRO, and every theme's rounds. */
  function howToPlay() {
    const paid = !!(ED && ED.beta), hol = grouped(), inHol = hol && THEMES[howTab] && THEMES[howTab].holiday;
    const tabs = [["how", "❓ How to play"]].concat(THEME_ORDER.filter(k => !hol || !THEMES[k].holiday).map(k => [k, THEMES[k].emoji + " " + THEMES[k].name]), hol ? [["hol", "🎉 Holidays"]] : []);
    const subTabs = inHol ? holidaysSorted().map(k => [k, THEMES[k].emoji + " " + THEMES[k].name]) : [];
    let body;
    if (howTab === "how" || !THEMES[howTab]) body = `<div class="how-cols">
      <section><h3>📱 Play with phones</h3>
        <p>Scan the QR code on the TV, or go to <b>${esc(shortJoin())}</b> and type the code <b>${esc(G.code)}</b>. Pick a name and a face. Every phone is one player.</p>
        <p>The question shows on the TV and the answers show on your phone. Tap one before the timer runs out.</p></section>
      <section><h3>🎮 No phones? Use controllers</h3>
        <p>Plug in or pair any controller (Xbox, PlayStation, Switch Pro…) and press <b>🎮 Play on this screen</b>. Up to ${LOCAL_MAX} players, one controller each.</p>
        <p><b>A B X Y</b> answer A B C D. Player 1 can also press <b>1–4</b> or click. The D-pad moves around the TV’s buttons. Phones and controllers can play together; the drawing, GIF and fib games need phones.</p></section>
      <section><h3>🏆 Scoring</h3>
        <p>Easy 100, medium 200, hard 300. Answer fast for a speed bonus of up to double. Three right in a row starts a streak bonus, and one question per round is worth double.</p>
        <p>Watch out for surprise rounds: some take points for wrong answers or steal from the leader.</p></section>
      <section><h3>▶ Running the game</h3>
        <p>Press <b>Start game</b>, pick your trivia and press <b>Let’s play</b>. The game runs itself on autopilot: questions, answers, scores, intermissions and the grand finale. No host needed.</p>
        <p>On the keyboard: <b>Space</b> next, <b>←</b> back, <b>P</b> pause, <b>S</b> scores.</p>
        <p><b>🧸 Kid mode</b> (on the Pick your trivia screen) switches to easier kid rounds with longer timers, and never takes points away.</p></section>
      ${paid ? `<section class="how-pro"><h3>⭐ Free and PRO</h3>
        <p><b>Free:</b> up to 8 players and a 4-round game picked for you, run start to finish on autopilot. Movie Time all year, Christmas through December 31${hol ? ", and a free sample of each holiday around its big day" : ""}.</p>
        <p><b>PRO</b>${ED.price ? ` (one-time ${esc(ED.price)})` : ""}: build your own playlist of rounds, full-length games with surprise rounds, and the <b>host controller</b> on your phone to take over from the autopilot: pause, skip, choose what’s next and fix scores. Plus every theme pack and up to 50 players.</p>
        ${pro() ? `<p class="small">⭐ PRO is unlocked on this TV.</p>` : `<button class="btn gold" data-k="unlock">⭐ ${UPGRADE}</button>`}</section>` : ""}</div>`;
    else {
      const t = THEMES[howTab], rs = R.filter(r => (r.theme || "xmas") === howTab && !r.extra);
      const group = (title, f) => { const l = rs.filter(f); return l.length ? `<h3>${title}</h3><ul class="how-rounds">${l.map(r => `<li><b>${esc(r.title)}</b><span>${esc(r.sub || r.rule || r.tagline || "")}</span></li>`).join("")}</ul>` : ""; };
      const locked = paid && !freeTheme(howTab), w = seasonOf(howTab);
      const when = !paid || pro() || howTab === "xmas" || !w ? "" : inSeason(howTab) ? `Free sample on now, through ${md(w.end)}. PRO plays the whole pack, all year.`
        : `Free sample ${range(w.start, w.end)}. PRO plays it all year.`;
      body = `<p class="how-about">${esc(t.about || "")}${locked ? ` <span class="pro-tag">PRO</span>` : ""}</p>${when ? `<p class="how-season">${esc(when)}</p>` : ""}
        ${rs.length ? group("Trivia rounds", r => r.kind === "feature" || r.kind === "media") + group("Party games (phones)", r => ["draw", "gif", "fib"].includes(r.kind))
          + group("Surprise rounds" + (paid ? " (PRO, full-length games)" : ""), r => r.kind === "alarm") + group("Kid rounds 🧸", r => r.kind === "kid")
          : `<p>${t.pack ? "This pack’s rounds load once PRO is unlocked on this TV." : "No rounds here yet."}</p>`}`;
    }
    return `<div class="modal" data-k="closehow"><div class="modal-card doily how" data-k="none"><h2>How to play</h2>
      <div class="how-tabs">${tabs.map(([k, n]) => `<button class="btn small-btn${howTab === k || (k === "hol" && inHol) ? " on" : ""}" data-k="howtab:${k}">${esc(n)}</button>`).join("")}</div>
      ${subTabs.length ? `<div class="how-tabs sub">${subTabs.map(([k, n]) => `<button class="btn small-btn${howTab === k ? " on" : ""}" data-k="howtab:${k}">${esc(n)}</button>`).join("")}</div>` : ""}
      <div class="how-body">${body}</div><button class="btn" data-k="closehow">Close</button></div></div>`;
  }
  function trayHtml() {
    if (G.phase === "fibwrite" || G.phase === "fibvote") {
      const f = G.fib;
      return sorted().map(p => `<span class="t-item${(G.phase === "fibwrite" ? f.subs[p.id] : p.id in f.votes) ? " in" : ""}">${ornament(pl(p.id))}<span>${esc(p.name)}</span></span>`).join("");
    }
    if (G.phase === "gifpick" || G.phase === "gifvote") {
      const g = G.gif;
      return sorted().map(p => `<span class="t-item${(G.phase === "gifpick" ? g.subs[p.id] : g.votes[p.id]) ? " in" : ""}">${ornament(pl(p.id))}<span>${esc(p.name)}</span></span>`).join("");
    }
    if (G.phase === "drawpick" || G.phase === "drawing") {
      return sorted().filter(p => G.drawings[p.id]).map(p => { const d = G.drawings[p.id], ok = G.phase === "drawpick" ? d.pick >= 0 : !!d.strokes;
        return `<span class="t-item${ok ? " in" : ""}">${ornament(pl(p.id))}<span>${esc(p.name)}</span></span>`; }).join("");
    }
    if (!["ready", "question"].includes(G.phase)) return "";
    if (artistNow()) return ""; // the one player not answering would give away who drew it
    const ps = sorted().filter(p => p.id !== artistNow());
    return ps.map(p => `<span class="t-item${G.ans[p.id] ? " in" : ""}">${ornament(pl(p.id))}<span>${esc(p.name)}</span></span>`).join("");
  }
  let showHostQr = false, showPicker = false, showRestore = false, showStart = false, startGroup = "", showHow = false, howTab = "how", resetArmed = false, resetT = 0, soundOn = false, pads = 0;
  const last = {};
  function put(sel, html) { if (last[sel] === html) return false; last[sel] = html; $(sel).innerHTML = html; return true; }
  function renderTray() {
    put("#tray", trayHtml()); $("#tray").hidden = !last["#tray"];
    const n = $("#nAns"); if (n) n.textContent = Object.keys(G.ans).length;
  }
  function renderChip() {
    const el = $("#chip"); if (!el) return;
    let t = "";
    if (G.paused) t = "⏸ Paused";
    else if (G.phase === "menu" && G.hold) t = "☕ Intermission";
    else if (G.phase === "drawpick" && G.stepAt) { const s = Math.ceil((G.stepAt - Date.now()) / 1000); if (s > 0) t = `Pick your movie · ${s}`; }
    else if (G.stepAt && G.auto && !TIMED.includes(G.phase)) { const s = Math.ceil((G.stepAt - Date.now()) / 1000); if (s > 0) t = `▶ ${G.phase === "menu" ? "Next round" : "Autopilot · next"} in ${s >= 60 ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : s}`; }
    else if (!G.auto && ["locked", "reveal", "intro", "alarm", "silly", "roundend"].includes(G.phase)) t = "Waiting for the host";
    if (el.textContent !== t) { el.textContent = t; el.hidden = !t; }
  }
  function renderFoot() {
    const hostOn = Date.now() - hostSeen < 12000;
    put("#foot", `<span><span class="dot${netOk ? " on" : ""}"></span>${netOk ? "Online" : "Connecting…"}</span>
      <span>Game ${G.code}</span><span>${Object.keys(G.players).length} players</span>
      <span><span class="dot${hostOn ? " on" : ""}"></span>${hostOn ? "Host phone connected" : "No host phone"}</span>
      ${G.kid ? "<span>🧸 Kid mode</span>" : ""}
      ${location.protocol === "file:" ? `<span class="warn">Opened from a file: phones can’t join until this is on the web</span>` : ""}
      <span class="right"><span class="keys">${pads ? "🎮 A choose · B close · Start pause · View scores · Y rounds · LB/RB back/next" : pro() ? "Space next · ← back · P pause · S scores · R rounds · A surprise" : "Space next · ← back · P pause · S scores"}</span>
      ${pro() ? `<button data-k="picker">Rounds</button>
      <button data-k="hostqr">Host QR</button>` : ""}<button data-k="mute">${SFX.muted ? "Sound off" : "Sound on"}</button>
      ${canBackup ? `<button data-k="restorelist">Restore</button>` : ""}<button data-k="reset">${resetArmed ? "Click again: new game" : "New game"}</button></span>`);
    markPad();
  }
  function render() {
    theme();
    put("#mast", mast());
    const r = cur();
    const v = { lobby: vLobby, menu: vMenu, intro: vIntro, alarm: vIntro, silly: vSilly, ready: vReady, question: vQuestion, locked: vQuestion, reveal: vQuestion, roundend: vRoundEnd, drawpick: vDrawPick, drawing: vDrawing, finale: vFinale, opening: vOpening, gifpick: vGifPick, gifvote: vGifBoard, gifresult: vGifBoard, fibwrite: vFibWrite, fibvote: vFibBoard, fibresult: vFibBoard }[G.phase] || vLobby;
    put("#stage", r || ["lobby", "menu", "finale", "opening"].includes(G.phase) ? v() : vLobby());
    attachMedia();
    renderTray();
    put("#overlay", overlay());
    renderFoot(); renderChip();
    markPad();
  }

  /* ---------- local controls ---------- */
  function act(k) {
    if (!pro() && k === "hostqr" && upsell()) { showHostQr = false; return openUpgrade(); }
    if (!pro() && ["picker", "hostqr", "alarm", "pickrounds"].includes(k)) { showPicker = false; showHostQr = false; return tell(PRO_MSG); }
    switch (k) {
      case "next": next(); break;
      case "prev": prev(); break;
      case "alarm": surpriseNow(); break;
      case "scores": G.showScores = !G.showScores; break;
      case "pause": setPaused(!G.paused); break;
      case "hostqr": showHostQr = !showHostQr; break;
      case "closeqr": showHostQr = false; break;
      case "picker": showPicker = !showPicker; showHostQr = false; break;
      case "closepicker": showPicker = false; break;
      case "restorelist": showRestore = !showRestore; showPicker = false; showHostQr = false; if (showRestore) loadSaves(); break;
      case "playnow": showPicker = false; showStart = false; playNow(); break;
      /* Start game: pick the trivia type first (straight in when there's only one). */
      case "start": showPicker = false; showHostQr = false; startGroup = ""; if (THEME_ORDER.length < 2) playNow(); else showStart = true; break;
      case "holgroup": startGroup = "hol"; break;
      case "holback": startGroup = ""; break;
      case "go": showStart = false; playNow(); break;
      case "pickrounds": showStart = false; showPicker = true; break;
      case "closestart": showStart = false; break;
      case "howto": showHow = true; howTab = "how"; showStart = false; showHostQr = false; break;
      case "closehow": showHow = false; break;
      case "skipopen": if (G.phase === "opening") openingDone(); break;
      case "finale": showPicker = false; startFinale(); break;
      case "localjoin": addLocal(); break;
      case "localdrop": dropLocal(); break;
      case "kid": G.kid = !G.kid && kidOk(); G.queue = []; G.playNow = false; break;
      case "replay": replayMedia(); break;
      case "close": if (showStart && startGroup) startGroup = ""; else if (showPicker || showHostQr || showRestore || showStart || showHow) { showPicker = false; showHostQr = false; showRestore = false; showStart = false; showHow = false; } else if (G.showScores) G.showScores = false; else return; break;
      case "unlock": openUpgrade(); return;
      case "mute": SFX.setMuted(!SFX.muted); break;
      /* Same players, same code, scores back to zero: straight back to the lobby for another game. */
      case "rematch":
        stopMedia(); backupNow();
        Object.values(G.players).forEach(p => { p.score = 0; p.streak = 0; });
        /* Keep the rounds already played out of the next game, unless that would leave too few to choose from. */
        if (TR().filter(r => r.kind === "feature" && !r.extra && !G.played.includes(r.id)).length < 4) G.played = [];
        Object.assign(G, { phase: "lobby", rid: null, queue: [], playNow: false, stats: {}, finale: null, scored: {}, roundStart: {},
          gif: null, fib: null, drawings: {}, res: null, ans: {}, stepAt: 0, tEnd: 0, showScores: false, hold: false, paused: false });
        break;
      case "reset":
        if (!resetArmed) { resetArmed = true; clearTimeout(resetT); resetT = setTimeout(() => { resetArmed = false; renderFoot(); }, 4000); renderFoot(); return; }
        resetArmed = false; backupNow(); stopMedia(); G = fresh(); photos = {}; savePhotos(); save(); connect(); break;
      default:
        if (k.startsWith("restore:")) { restoreSave(k.slice(8)); return; }
        if (k.startsWith("ans:")) { localAnswer(0, +k.slice(4)); return; }
        if (k.startsWith("theme:")) { setTheme(k.slice(6)); break; }
        if (k.startsWith("howtab:")) { howTab = k.slice(7); if (howTab === "hol") howTab = holidaysSorted()[0] || "how"; render(); return; }
        if (k.startsWith("play:")) { showPicker = false; G.hold = false; pick(k.slice(5)); break; }
        return;
    }
    arm(); save(); render(); publish();
  }
  /* PRO was just unlocked or locked (assets/pro.js): pick up the theme packs it loaded and redraw. */
  /* A travel pass that runs out mid-game waits until the game is over (pro.js asks). */
  /* For assets/cast.js: the Chromecast tells the phone that cast it how to join. */
  window.TV_GAME = () => ({ code: G.code, join: joinUrl() });
  window.RewindBusy = () => G.phase !== "lobby" && !(G.phase === "finale" && G.finale && G.finale.k === "end");
  window.addEventListener("rewind-pro", e => {
    trimRounds(R);
    R.forEach(r => { byId[r.id] = r; });
    G.full = [];
    if (!freeTheme(G.theme)) { G.theme = "movies"; G.queue = []; G.playNow = false; }
    if (G.kid && !kidOk()) G.kid = false;
    if (e.detail && e.detail.fresh) tell("🎉 Unlocked! The host controller, your own rounds, full games and every theme pack are ready.");
    if (e.detail && e.detail.expired) tell("⏳ This TV is back to the free version. Enter the travel pass again for another 8 hours.");
    save(); render(); publish();
  });
  function unlockSound() { if (!soundOn) { soundOn = SFX.unlock(); $("#soundBanner").hidden = true; } }
  /* The TV apps allow sound without a key press first. When the app's opening plays (?intro=1), wait for it to end
     (the app calls mtAppIntroDone) so the lobby music doesn't play over it. */
  if (/MovieTimeApp\//.test(navigator.userAgent) || window.MT_CAST_RX) {
    if (/[?&]intro=1/.test(location.search)) { window.mtAppIntroDone = () => unlockSound(); setTimeout(unlockSound, 12000); }
    else unlockSound();
  }
  document.addEventListener("click", e => {
    unlockSound(); padShow = false; document.querySelectorAll(".pro-modal .pad-focus").forEach(el => el.classList.remove("pad-focus"));
    const b = e.target.closest("[data-k]");
    if (b) act(b.dataset.k);
  });
  document.addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const arrows = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    unlockSound(); guardBack();
    if (isBack(e)) { e.preventDefault(); backKeyAt = Date.now(); goBack(); return; }
    /* The Unlock PRO window: arrows move between its fields and buttons, OK presses or types, Back closes it. */
    if (window.RewindPro && RewindPro.isOpen()) {
      if (e.key === "Escape") return RewindPro.close();
      const typing = document.activeElement && document.activeElement.matches(".pro-modal input");
      if (arrows[e.key] && !(typing && arrows[e.key][0])) { e.preventDefault(); proMove(...arrows[e.key]); }
      return;
    }
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "")) return;
    const color = REMOTE_COLOR[e.key] ?? REMOTE_COLOR[e.keyCode];
    if (color !== undefined && answering()) { e.preventDefault(); localAnswer(0, color); return; }
    const map = { " ": "next", Enter: "next", ArrowRight: "next", PageDown: "next", ArrowLeft: "prev", PageUp: "prev", a: "alarm", A: "alarm", s: "scores", S: "scores", p: "pause", P: "pause", h: "hostqr", H: "hostqr", m: "mute", M: "mute", r: "picker", R: "picker", Escape: "close" };
    const navNow = showPicker || showHostQr || showStart || showHow || showRestore || ["lobby", "menu"].includes(G.phase);
    if (answering() && /^[1-4]$/.test(e.key)) { e.preventDefault(); localAnswer(0, +e.key - 1); return; }
    if (navNow && arrows[e.key]) { e.preventDefault(); padMove(...arrows[e.key]); return; }
    if (navNow && e.key === "Enter" && padShow) { e.preventDefault(); padPress(); return; }
    const k = map[e.key];
    if (!k) return;
    if (document.activeElement && document.activeElement.matches("button") && (e.key === " " || e.key === "Enter")) return;
    e.preventDefault(); act(k);
  });


  /* ---------- TV remotes ----------
     Smart TV browsers send the remote's arrows and OK as arrow keys and Enter. Back is its own key (Samsung 10009,
     LG 461) or turns into "go back a page", which would end the game. The coloured buttons answer for screen player 1
     where the TV's browser passes them on (red A, blue B, green C, yellow D, like the answer buttons). */
  const REMOTE_COLOR = { 403: 0, 406: 1, 404: 2, 405: 3, ColorF0Red: 0, ColorF3Blue: 1, ColorF1Green: 2, ColorF2Yellow: 3 };
  const isBack = e => e.key === "GoBack" || e.key === "BrowserBack" || e.keyCode === 10009 || e.keyCode === 461;
  const somethingOpen = () => showPicker || showHostQr || showRestore || showStart || showHow || G.showScores;
  function goBack() {
    if (window.RewindPro && RewindPro.isOpen()) { RewindPro.close(); return true; }
    if (somethingOpen()) { act("close"); return true; }
    return false;
  }
  /* One extra page in the history, added on the first key or click: Back closes what's open, and in a game with players
     it takes a second Back within 3 seconds to leave. */
  let guarded = false, backKeyAt = 0, leaveAt = 0;
  function guardBack() { if (!guarded && history.pushState) { guarded = true; history.pushState({ mt: 1 }, ""); } }
  /* Back with nothing open: leave straight away with no players, else only on a second Back within 3 seconds. */
  function mayLeave() {
    if (!Object.keys(G.players).length || Date.now() - leaveAt < 3000) return true;
    leaveAt = Date.now(); tell("Press Back again to leave the game."); return false;
  }
  window.addEventListener("popstate", () => {
    if (!guarded) return;
    if (Date.now() - backKeyAt < 600) return history.pushState({ mt: 1 }, ""); /* the Back key already did its job */
    if (goBack()) return history.pushState({ mt: 1 }, "");
    if (mayLeave()) { guarded = false; return history.back(); }
    history.pushState({ mt: 1 }, "");
  });
  /* The Fire TV and Google TV apps send the remote's Back here: "stay" if the page used it, "exit" to close the app. */
  window.mtAppBack = () => { unlockSound(); return goBack() ? "stay" : mayLeave() ? "exit" : "stay"; };
  /* Arrow-key and controller movement inside the Unlock PRO window, which has ordinary fields and buttons. */
  function proMove(dx, dy) {
    const box = document.querySelector(".pro-modal"); if (!box) return;
    const els = [...box.querySelectorAll("input, button")].filter(el => !el.disabled && el.getClientRects().length);
    if (!els.length) return;
    const at = els.includes(document.activeElement) ? document.activeElement : null;
    const next = !at || (!dx && !dy) ? (box.querySelector("input") || els[0]) : nearest(els, at, dx, dy) || at;
    box.querySelectorAll(".pad-focus").forEach(el => el.classList.remove("pad-focus"));
    next.focus({ preventScroll: false }); next.classList.add("pad-focus"); padShow = true;
  }
  /* The closest element in a direction: far along it, not far off to the side. */
  function nearest(els, at, dx, dy) {
    const a = at.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bestScore = Infinity;
    for (const el of els) {
      if (el === at) continue;
      const b = el.getBoundingClientRect(), ddx = b.left + b.width / 2 - ax, ddy = b.top + b.height / 2 - ay;
      const along = dx ? ddx * dx : ddy * dy; if (along <= 4) continue;
      const score = along + (dx ? Math.abs(ddy) : Math.abs(ddx)) * 2.5;
      if (score < bestScore) { bestScore = score; best = el; }
    }
    return best;
  }

  /* ---------- Game controller and arrow-key navigation ----------
     Works with any standard gamepad the browser sees (Xbox, PlayStation, Switch Pro, 8BitDo…).
     D-pad or left stick moves a highlight between the big screen's buttons; A presses it. */
  let padKey = "", padIx = 0, padShow = false;
  const padPrev = {}, padNext = {}, padFace = {};
  const navTargets = () => {
    const modal = document.querySelector("#overlay .modal:not(.alarm-wrap)");
    const scope = modal || document;
    return [...scope.querySelectorAll("[data-k]")].filter(el => !el.disabled && el.dataset.k !== "none" && !el.classList.contains("modal") && el.getClientRects().length);
  };
  const padEl = () => { const same = navTargets().filter(el => el.dataset.k === padKey); return same[padIx] || same[0]; };
  function markPad() {
    document.querySelectorAll(".pad-focus").forEach(el => el.classList.remove("pad-focus"));
    if (!padShow) return;
    const el = padEl(); if (el) { el.classList.add("pad-focus"); el.scrollIntoView({ block: "nearest", inline: "nearest" }); }
  }
  const setPad = el => { const same = navTargets().filter(x => x.dataset.k === el.dataset.k); padKey = el.dataset.k; padIx = Math.max(0, same.indexOf(el)); };
  function padMove(dx, dy) {
    const els = navTargets(); if (!els.length) return;
    const was = padShow; padShow = true;
    const at = padEl();
    if (!at || !was) { setPad(at || els.find(e => e.matches(".pick-card:not(.played)")) || els.find(e => e.matches(".btn.red")) || els[0]); return markPad(); }
    const best = nearest(els, at, dx, dy);
    if (best) setPad(best);
    markPad();
  }
  function padPress() { const el = padShow && padEl(); if (el) act(el.dataset.k); else act("next"); }
  const PADS = { 0: "a", 1: "b", 2: "x", 3: "y", 4: "lb", 5: "rb", 8: "view", 9: "start", 12: "up", 13: "down", 14: "left", 15: "right" };
  function padFire(k) {
    unlockSound(); guardBack();
    if (window.RewindPro && RewindPro.isOpen()) {
      const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
      if (dirs[k]) return proMove(...dirs[k]);
      if (k === "a") { const el = document.activeElement; if (el && el.matches(".pro-modal button")) el.click(); else proMove(0, 0); return; }
      if (k === "b") return RewindPro.close();
      return;
    }
    switch (k) {
      case "up": return padMove(0, -1);
      case "down": return padMove(0, 1);
      case "left": return padMove(-1, 0);
      case "right": return padMove(1, 0);
      case "a": return padPress();
      case "b": return act("close");
      case "x": return act("replay");
      case "y": return act("picker");
      case "start": return act("pause");
      case "view": return act("scores");
      case "lb": return act("prev");
      case "rb": return act("next");
    }
  }
  function pollPads() {
    const list = navigator.getGamepads ? [...navigator.getGamepads()].filter(g => g && g.connected) : [];
    if (list.length !== pads) { pads = list.length; render(); }
    if (list.length) {
      const now = performance.now(), down = {}, ans = answering();
      list.sort((a, b) => a.index - b.index).forEach((gp, j) => {
        /* Each controller answers for its own screen player: A B X Y = answers A B C D. */
        const prev = padFace[gp.index] || (padFace[gp.index] = []);
        for (let i = 0; i < 4; i++) {
          const on = !!gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5);
          if (on && !prev[i] && ans) localAnswer(j, i);
          prev[i] = on;
        }
      });
      for (const gp of list) {
        gp.buttons.forEach((b, i) => { if (PADS[i] && (b.pressed || b.value > .5)) down[PADS[i]] = true; });
        const x = gp.axes[0] || 0, y = gp.axes[1] || 0;
        if (x < -.6) down.left = true; if (x > .6) down.right = true; if (y < -.6) down.up = true; if (y > .6) down.down = true;
      }
      for (const k of Object.values(PADS)) {
        if (ans && ["a", "b", "x", "y"].includes(k)) { padPrev[k] = !!down[k]; continue; }
        if (down[k] && !padPrev[k]) { padFire(k); padNext[k] = now + 420; }
        else if (down[k] && ["up", "down", "left", "right"].includes(k) && now >= padNext[k]) { padFire(k); padNext[k] = now + 140; }
        padPrev[k] = !!down[k];
      }
    }
    requestAnimationFrame(pollPads);
  }
  window.addEventListener("gamepadconnected", () => { pads = -1; });
  requestAnimationFrame(pollPads);

  $("#lightsTop").innerHTML = stringLights(28);
  connect(); loadSaves(); setInterval(loadSaves, 60000);
  loadMediaList().then(probeMedia);
  let fireOk = false;
  if (!window.NO_MEDIA) { const v = document.createElement("video"); v.preload = "metadata"; v.onloadedmetadata = () => { fireOk = true; render(); }; v.src = "assets/media/fireplace.mp4"; }
  render();
})();
