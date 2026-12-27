/* Rewind Trivia PRO (index.html): buying, unlocking and restoring PRO on this TV, and loading the paid theme packs.
   The packs aren't in this repo: the server sends them only to unlocked TVs.
   - Buy: the TV shows a Stripe checkout QR code. Once the phone pays, this TV unlocks by itself.
   - Restore: email + restore code (on the Stripe receipt) unlocks another TV. One purchase covers up to 5 TVs.
   - In the Fire TV and Google TV apps (EDITION.app) there's no price and no checkout: the TV shows a QR code for
     link.html, where a phone enters the email and restore code, and the TV unlocks by itself.
   - Travel pass: a login whose TVs stay PRO for a few hours, then lock again by themselves (a game that's
     already running finishes first).
   - Holidays: a free sample of each holiday pack for a week or so around the day (see season() below). */
(() => {
  const C = window.TRIVIA_CONFIG || {}, ED = window.EDITION || {};
  const API = (C.supabaseUrl || "") + "/functions/v1/rewind-pro";
  const TK = "rewind-pro-token", DK = "rewind-device", UK = "rewind-pro-until";
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const del = k => { try { localStorage.removeItem(k); } catch (e) {} };

  let device = get(DK);
  if (!/^[\w-]{8,64}$/.test(device || "")) {
    device = (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2, "0")).join(""));
    set(DK, device);
  }
  const call = body => fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: C.supabaseKey, Authorization: "Bearer " + C.supabaseKey },
    body: JSON.stringify(Object.assign({ device }, body)),
  }).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok && !j.error) j.error = "http" + r.status; return j; });

  /* A TV that was unlocked before starts as PRO straight away (so it works offline too); the server check follows.
     A travel pass that ran out while the page was closed locks straight away, online or not. */
  const untilMs = () => Date.parse(get(UK) || "") || 0;
  if (untilMs() && untilMs() <= Date.now()) { del(TK); del(UK); }
  ED.pro = !!get(TK);
  ED.proUntil = ED.pro ? untilMs() : 0;
  let expT = 0;
  /* At the end of a travel pass: wait for a game in progress to finish (screen.js says when it's busy), then lock. */
  function armExpiry() {
    clearTimeout(expT);
    const ms = ED.pro && untilMs();
    if (!ms) return;
    expT = setTimeout(function lockIfIdle() {
      if (window.RewindBusy && window.RewindBusy()) { expT = setTimeout(lockIfIdle, 60000); return; }
      del(TK); del(UK); ED.pro = false; ED.proUntil = 0; changed(false, true);
    }, Math.max(1000, Math.min(ms - Date.now(), 2147483000)));
  }
  /* theme -> "free" (a holiday's free sample) or "full" (the whole pack, PRO). */
  const loaded = new Map();
  const changed = (fresh, expired) => window.dispatchEvent(new CustomEvent("rewind-pro", { detail: { fresh: !!fresh, expired: !!expired } }));
  /* Take a theme's rounds and prompts out again (a free sample, before the whole pack replaces it). In place: screen.js holds these lists. */
  function unload(theme) {
    const R = window.ROUNDS;
    for (let i = R.length - 1; i >= 0; i--) if (R[i].theme === theme) R.splice(i, 1);
    ["DRAW_PROMPTS", "FIB_PROMPTS"].forEach(k => { const l = window[k]; if (Array.isArray(l)) for (let i = l.length - 1; i >= 0; i--) if (l[i] && l[i].theme === theme) l.splice(i, 1); });
  }
  function loadPacks(packs, kind) {
    kind = kind || "full";
    (packs || []).forEach(p => {
      const have = loaded.get(p.theme);
      if (have === "full" || have === kind) return;
      if (have) unload(p.theme);
      try { new Function(p.source)(); loaded.set(p.theme, kind); } catch (e) { console.error("Theme pack failed to load:", p.theme, e); }
    });
  }

  /* ---------- holidays and events ----------
     Every TV asks for the calendar: each holiday's open or next window (ED.season, kept for next time so the labels
     show straight away). TVs without PRO also get the free samples of the holidays that are on right now. The server
     decides what's open by its own clock. Asks again every 3 hours, for TVs left on across a holiday's first day. */
  const SK = "mt-season";
  const setSeason = ws => { ED.season = {}; (ws || []).forEach(w => { if (w && w.theme) ED.season[w.theme] = w; }); };
  try { setSeason(JSON.parse(get(SK) || "[]")); } catch (e) { setSeason([]); }
  async function season() {
    let j; try { j = await call({ action: "season", packs: ED.pro ? 0 : 1 }); } catch (e) { return; }
    if (!j || !Array.isArray(j.windows)) return;
    setSeason(j.windows); set(SK, JSON.stringify(j.windows));
    if (!ED.pro) loadPacks(j.packs, "free");
    changed(false);
  }
  setInterval(season, 3 * 3600_000);
  async function check(fresh) {
    const token = get(TK);
    if (!token) return;
    let j; try { j = await call({ action: "status", token, packs: 1 }); } catch (e) { return; } /* offline: keep what we had */
    if (j.pro) { if (j.until) set(UK, j.until); else del(UK); ED.proUntil = untilMs(); loadPacks(j.packs); ED.pro = true; armExpiry(); changed(fresh); }
    else if (j.pro === false) { del(TK); del(UK); ED.pro = false; ED.proUntil = 0; changed(false, !!j.expired); }
  }
  function unlockedWith(token) { set(TK, token); del(UK); del(CK); checkout = null; stopPoll(); close(); check(true); }

  /* ---------- polling a checkout until it's paid ---------- */
  /* The open checkout is kept in storage too, so a TV page that reloads while someone pays still unlocks by itself. */
  const CK = "rewind-pro-checkout";
  let checkout = null, pollT = 0, pollUntil = 0, pollN = 0;
  try { const c = JSON.parse(get(CK) || "null"); if (c && c.id && Date.now() - c.at < 30 * 60000) checkout = c; else del(CK); } catch (e) { del(CK); }
  function stopPoll() { clearTimeout(pollT); pollT = 0; }
  function poll() {
    stopPoll();
    if (!checkout || Date.now() > pollUntil) { if (checkout && Date.now() - checkout.at > 30 * 60000) del(CK); return; }
    pollT = setTimeout(async () => {
      /* n: every few checks the server also asks Stripe directly, in case its payment notice is late. */
      try { const j = await call({ action: "poll", checkout: checkout.id, n: pollN++ }); if (j.token) { window.MT_TRACK && MT_TRACK("paid", { x: { checkout: checkout.id } }); return unlockedWith(j.token); } } catch (e) {}
      poll();
    }, 3000);
  }

  /* ---------- the Unlock PRO window ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ERR = {
    not_configured: "Payments aren’t switched on yet. Check back soon!",
    stripe_error: "Couldn’t reach the payment page. Try again in a moment.",
    no_match: "That email and restore code don’t match a purchase. Check your receipt and try again.",
    too_many: "Too many tries. Wait an hour, then try again.",
    bad_request: "Enter the email you paid with and the 8-character restore code.",
  };
  const errText = e => ERR[e] || "Something went wrong. Check the internet connection and try again.";
  let box = null;
  const isOpen = () => !!box;
  function close() { if (box) { box.remove(); box = null; } }
  function open() {
    close();
    if (!ED.pro) window.MT_TRACK && MT_TRACK("upgrade_open");
    box = document.createElement("div");
    box.className = "modal pro-modal";
    if (ED.pro) {
      box.innerHTML = `<div class="modal-card doily"><h2>PRO is unlocked</h2>
        <p>This TV has PRO: up to 50 players, the host controller, your own rounds, full-length games and every theme pack.</p>
        ${ED.proUntil ? `<p><b>Travel pass:</b> this TV stays PRO until ${esc(new Date(ED.proUntil).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }))}, then locks again by itself. Leaving early? Lock it now.</p>`
          : `<p class="small">One purchase works on up to 5 TVs. Locking this one frees its spot.</p>`}
        <div class="pro-actions"><button class="btn" data-pro="close">Close</button><button class="btn" data-pro="forget">Lock this TV</button></div></div>`;
    } else if (ED.app) {
      box.innerHTML = `<div class="modal-card doily"><h2>Unlock PRO</h2>
        <p>PRO adds up to 50 players, the host controller, picking your own rounds, full-length games,
          every theme pack (${PACKS}), all year, Christmas included.</p>
        <div class="pro-cols">
          <div class="pro-buy"><h3>Unlock with your phone</h3><div class="pro-qr"><p class="small">Loading…</p></div>
            <p class="small">Scan, then enter the email and restore code from your PRO receipt or pass.<br>This TV unlocks by itself.</p></div>
          ${restoreForm("Or type it here", "The email and restore code from your PRO receipt or pass.")}
        </div>
        <button class="btn" data-pro="close">Close</button></div>`;
      startLink();
    } else {
      box.innerHTML = `<div class="modal-card doily"><h2>Unlock PRO · ${esc(ED.price || "$3.99")}</h2>
        <p>One-time purchase. Up to 50 players, the host controller, picking your own rounds, full-length games,
          every theme pack (${PACKS}), all year, Christmas included.</p>
        <div class="pro-cols">
          <div class="pro-buy"><h3>Buy on your phone</h3><div class="pro-qr"><p class="small">Loading…</p></div>
            <p class="small">Scan, then pay with Apple Pay, Google Pay or a card.<br>This TV unlocks by itself.</p>
            <p class="small pro-link"></p>
            <p class="small pro-fine">Movie Time is a small project that’s still in development. Please try the free version first.
              <a href="about.html#fine-print" target="_blank">The fine print</a></p></div>
          ${restoreForm("Already bought it?", "Use the email you paid with and the restore code from your receipt.")}
        </div>
        <button class="btn" data-pro="close">Close</button></div>`;
      startCheckout();
    }
    const form = box.querySelector("form.pro-restore");
    if (form) form.addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.target, msg = box.querySelector(".pro-msg"), btn = f.querySelector("button");
      btn.disabled = true; msg.textContent = "Checking…";
      try {
        const j = await call({ action: "restore", email: f.email.value, code: f.code.value });
        if (j.token) { msg.textContent = "Unlocked!"; window.MT_TRACK && MT_TRACK("restore"); return unlockedWith(j.token); }
        msg.textContent = errText(j.error);
      } catch (err) { msg.textContent = errText(); }
      btn.disabled = false;
      });
    box.addEventListener("click", async e => {
      const k = e.target.closest("[data-pro]");
      if (e.target === box || (k && k.dataset.pro === "close")) return close();
      if (k && k.dataset.pro === "forget") {
        const token = get(TK); del(TK); del(UK); ED.pro = false; ED.proUntil = 0; clearTimeout(expT); close(); changed();
        try { await call({ action: "forget", token }); } catch (err) {}
      }
    });
    document.body.appendChild(box);
  }
  const PACKS = "Sci-Fi, Superheroes, Animation, Anime, Horror, Rom-Com, 80s Movies, Musicals, Lord of the Rings, Harry Potter, Star Wars, The Office, Friends, South Park, Gilmore Girls, The Simpsons, Seinfeld, Parks and Rec, Breaking Bad, Super Mario and the holidays: New Year’s, Valentine’s, St. Patrick’s, Oscar Night, Easter, Fourth of July, Halloween and Thanksgiving";
  const restoreForm = (title, help) => `<form class="pro-restore" autocomplete="on"><h3>${title}</h3>
            <p class="small">${help}</p>
            <input type="email" name="email" placeholder="Email" required>
            <input name="code" placeholder="Restore code (ABCD-1234)" maxlength="12" required autocapitalize="characters">
            <button class="btn red" type="submit">Unlock this TV</button>
            <p class="small pro-msg" role="status"></p>
            <p class="small">One PRO works on up to 5 TVs.</p></form>`;

  /* ---------- unlock with your phone (the TV apps) ---------- */
  let link = null, linkT = 0;
  async function startLink() {
    const here = box, qrBox = here.querySelector(".pro-qr");
    /* Reuse a link that still has 5 minutes left, so reopening the window doesn't make a new one each time. */
    if (!link || Date.now() > link.until - 5 * 60000) {
      link = null;
      let j; try { j = await call({ action: "link" }); } catch (e) { j = {}; }
      if (!j.id) { if (box === here) qrBox.innerHTML = `<p class="small">${esc(errText(j.error))}</p>`; return; }
      link = { id: j.id, url: new URL("link.html?l=" + j.id, location.href).href, until: Date.now() + (j.ms || 20 * 60000) };
    }
    pollLink();
    if (box !== here) return;
    qrBox.innerHTML = "";
    if (window.QRCode) new QRCode(qrBox, { text: link.url, width: 320, height: 320, colorDark: "#3a1420", colorLight: "#fff8ea", correctLevel: QRCode.CorrectLevel.L });
  }
  /* Keeps checking while the code is good, even if the window is closed, so a phone that's slow to finish still unlocks the TV. */
  function pollLink() {
    clearTimeout(linkT);
    if (!link || Date.now() > link.until) { link = null; return; }
    const mine = link;
    linkT = setTimeout(async () => {
      try {
        const j = await call({ action: "linkpoll", link: mine.id });
        if (j.token) { link = null; return unlockedWith(j.token); }
        if (j.error === "expired" || j.error === "not_found") { if (link === mine) link = null; return; }
      } catch (e) {}
      pollLink();
    }, 3000);
  }

  async function startCheckout() {
    const here = box, qrBox = here.querySelector(".pro-qr");
    /* Reuse a checkout from the last 20 minutes, so reopening the window doesn't start a new one each time. */
    if (!checkout || Date.now() - checkout.at > 20 * 60000) {
      checkout = null;
      let j; try { j = await call({ action: "checkout" }); } catch (e) { j = {}; }
      if (!j.url) { if (box === here) qrBox.innerHTML = `<p class="small">${esc(errText(j.error))}</p>`; return; }
      checkout = { id: j.id, url: j.url, at: Date.now() };
      window.MT_TRACK && MT_TRACK("checkout", { x: { checkout: j.id } });
      set(CK, JSON.stringify(checkout));
    }
    pollUntil = Date.now() + 30 * 60000; poll();
    if (box !== here) return;
    qrBox.innerHTML = "";
    if (window.QRCode) new QRCode(qrBox, { text: checkout.url, width: 320, height: 320, colorDark: "#3a1420", colorLight: "#fff8ea", correctLevel: QRCode.CorrectLevel.L });
    here.querySelector(".pro-link").innerHTML = `On a computer? <a href="${esc(checkout.url)}" target="_blank" rel="noopener">Pay here instead</a>.`;
  }

  window.RewindPro = { open, close, isOpen, check: () => { check(); season(); } };
  armExpiry();
  check();
  season();
  /* Picked up a checkout from before a reload: keep watching it until it's paid or 30 minutes have passed. */
  if (checkout && !ED.pro) { pollUntil = checkout.at + 30 * 60000; poll(); }
})();
