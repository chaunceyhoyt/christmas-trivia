/* Google Cast: play on a Chromecast or Google TV without a laptop.
   - Sender (index.html in Chrome on a phone or computer): a "Cast to TV" button. Once casting, this page turns into a
     remote (arrows, OK, Back) and offers "Join the game" for the phone's own player.
   - Receiver (the same index.html, opened by the Chromecast with ?cast=1): the normal big screen, plus the Cast
     receiver SDK, which keeps the app open and passes the remote's keys to the game as key presses.
   Needs a Cast app ID (TRIVIA_CONFIG.castAppId), registered at https://cast.google.com/publish with the receiver URL
   https://movietimetriviatime.com/index.html?cast=1. With no ID the button never shows. Loaded before screen.js. */
(() => {
  const NS = "urn:x-cast:com.movietimetrivia.remote";
  const appId = ((window.TRIVIA_CONFIG || {}).castAppId || "").trim();
  const isReceiver = /[?&]cast=1\b/.test(location.search) || /CrKey/.test(navigator.userAgent);
  const load = src => { const s = document.createElement("script"); s.src = src; document.head.appendChild(s); };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  /* ---------- receiver: the Chromecast ---------- */
  if (isReceiver) {
    window.MT_CAST_RX = true;  /* screen.js turns sound on straight away: there's no key to press first */
    document.documentElement.classList.add("cast-rx");
    const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "Escape", " ", "s", "p", "m", "r", "h", "a", "1", "2", "3", "4"];
    let ctx = null, last = "";
    const game = () => (window.TV_GAME ? window.TV_GAME() : null);
    const tell = (to, msg) => { try { ctx.sendCustomMessage(NS, to, msg); } catch (e) {} };
    /* Senders learn the game code and join link, and hear again whenever they change (new game, moved game). */
    setInterval(() => {
      const g = game(), k = g ? JSON.stringify(g) : "";
      if (ctx && k && k !== last) { last = k; tell(undefined, Object.assign({ t: "game" }, g)); }
    }, 1500);
    window.addEventListener("load", () => {
      load("https://www.gstatic.com/cast/sdk/libs/caf_receiver/v3/cast_receiver_framework.js");
      const wait = setInterval(() => {
        if (!(window.cast && cast.framework && cast.framework.CastReceiverContext)) return;
        clearInterval(wait);
        ctx = cast.framework.CastReceiverContext.getInstance();
        ctx.addCustomMessageListener(NS, ev => {
          const m = ev.data || {};
          if (m.t === "key" && keys.includes(m.key)) document.dispatchEvent(new KeyboardEvent("keydown", { key: m.key, bubbles: true, cancelable: true }));
          if (m.t === "hello" && game()) tell(ev.senderId, Object.assign({ t: "game" }, game()));
        });
        const opts = new cast.framework.CastReceiverOptions();
        opts.disableIdleTimeout = true;  /* a quiz has no video playing; without this the Chromecast closes the app */
        opts.customNamespaces = { [NS]: cast.framework.system.MessageType.JSON };
        try { ctx.start(opts); } catch (e) {}
      }, 200);
    });
    return;
  }

  /* ---------- sender: the phone or computer that casts ---------- */
  /* No Cast in the Fire TV and Google TV apps: they already are the TV. */
  if (!appId || document.documentElement.classList.contains("in-app")) return;
  let state = "NO_DEVICES_AVAILABLE", g = null, ready = false;
  const btns = [];
  function addButtons() {
    const note = document.querySelector(".phone-note p:last-child");
    const mk = cls => { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = "📺 Cast to TV"; b.addEventListener("click", start); btns.push(b); return b; };
    if (note) note.prepend(mk("btn red cast-btn"));
    document.body.appendChild(mk("cast-float"));
  }
  const ctx = () => cast.framework.CastContext.getInstance();
  const session = () => ctx().getCurrentSession();
  /* The button always shows. Where casting can't work, it says why instead of doing nothing. */
  function start() {
    if (ready) { ctx().requestSession().catch(() => {}); return; }
    const ua = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1))
      alert("iPhones and iPads can’t cast from a web page. Use Chrome on an Android phone or a computer, or AirPlay this screen to an Apple TV.");
    else if (!/Chrome\//.test(ua) || /Edg\/|OPR\/|SamsungBrowser|Firefox|FxiOS/.test(ua))
      alert("Casting works in Google Chrome. Open movietimetriviatime.com in Chrome and tap Cast again.");
    else alert("Casting is still starting up. Wait a few seconds and tap Cast again. If it keeps saying this, make sure Chrome is up to date.");
  }
  function send(m) { const s = session(); if (s) s.sendMessage(NS, m).catch(() => {}); }

  let remote = null;
  function showRemote(on) {
    document.documentElement.classList.toggle("casting", on);
    if (!on) { if (remote) remote.hidden = true; return; }
    if (!remote) {
      remote = document.createElement("div");
      remote.className = "cast-remote";
      document.body.appendChild(remote);
      remote.addEventListener("click", e => {
        const b = e.target.closest("[data-key],[data-do]");
        if (!b) return;
        if (b.dataset.key) { send({ t: "key", key: b.dataset.key }); if (navigator.vibrate) navigator.vibrate(15); }
        if (b.dataset.do === "stop") { const s = session(); if (s) s.endSession(true); }
      });
    }
    remote.hidden = false;
    drawRemote();
  }
  function drawRemote() {
    if (!remote) return;
    const dev = session() && session().getCastDevice();
    remote.innerHTML = `
      <div class="cr-top"><span>📺 Casting to <b>${esc(dev ? dev.friendlyName : "your TV")}</b></span><button class="cr-stop" data-do="stop">Stop</button></div>
      ${g && g.code ? `<a class="btn red cr-join" href="${esc(g.join || "play.html?g=" + g.code)}">🎮 Join the game · ${esc(g.code)}</a>` : `<p class="cr-wait">Starting the game on your TV…</p>`}
      <div class="cr-pad">
        <button data-key="ArrowUp" class="u" aria-label="Up">▲</button>
        <button data-key="ArrowLeft" class="l" aria-label="Left">◀</button>
        <button data-key="Enter" class="ok">OK</button>
        <button data-key="ArrowRight" class="r" aria-label="Right">▶</button>
        <button data-key="ArrowDown" class="d" aria-label="Down">▼</button>
      </div>
      <div class="cr-row">
        <button data-key="Escape">↩ Back</button>
        <button data-key="s">🏆 Scores</button>
        <button data-key="p">⏸ Pause</button>
      </div>
      <p class="cr-tip">Use the arrows and OK to pick on the TV. Everyone else scans the QR code on the TV to join.</p>`;
  }

  window.__onGCastApiAvailable = ok => {
    if (!ok || !window.cast || !cast.framework) return;
    ctx().setOptions({ receiverApplicationId: appId, autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED });
    ready = true;
    const E = cast.framework.CastContextEventType;
    ctx().addEventListener(E.CAST_STATE_CHANGED, e => {
      state = e.castState;
    });
    ctx().addEventListener(E.SESSION_STATE_CHANGED, e => {
      const S = cast.framework.SessionState;
      if (e.sessionState === S.SESSION_STARTED || e.sessionState === S.SESSION_RESUMED) {
        g = null;
        session().addMessageListener(NS, (ns, raw) => {
          try { const m = JSON.parse(raw); if (m.t === "game") { g = m; drawRemote(); } } catch (err) {}
        });
        showRemote(true);
        window.MT_TRACK && MT_TRACK("cast", { once: true });
        send({ t: "hello" });
      } else if (e.sessionState === S.SESSION_ENDED) { g = null; showRemote(false); }
    });
  };
  /* The floating button is for the lobby only: during a game it would sit on top of the answers. */
  setInterval(() => document.documentElement.classList.toggle("cast-busy", !!(window.RewindBusy && window.RewindBusy())), 1000);
  if (document.body) addButtons(); else document.addEventListener("DOMContentLoaded", addButtons);
  load("https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1");
})();
