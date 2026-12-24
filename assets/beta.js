/* The public, paid edition (index.html; beta.html redirects there).
   Free by default. PRO (host controller, choosing rounds, full-length games, every theme pack) is a one-time
   purchase: see assets/pro.js.
   Picture rounds use the small JPGs in assets/frames (put there by tools/publish_pictures.py); no sound or video rounds.
   Loaded by index.html after the question files. */
(() => {
  /* pro starts false; assets/pro.js turns it on for TVs that bought PRO (and loads the theme packs). */
  try { localStorage.removeItem("rewind-beta-pro"); } catch (e) {} /* old test switch */
  /* Inside the Fire TV or Google TV app (its browser adds "MovieTimeApp/1.0 (firetv)" to the user agent; ?app=firetv
     does the same in a normal browser for testing). Store apps can't sell PRO with our own checkout, so the page
     hides the price and the checkout and offers only "unlock with your phone" for PRO bought elsewhere. */
  const app = (() => {
    const m = navigator.userAgent.match(/MovieTimeApp\/[\d.]+ \((\w+)\)/);
    let a = m ? m[1] : "";
    try { const q = new URLSearchParams(location.search).get("app"); if (q) sessionStorage.setItem("mt-app", q); a = a || sessionStorage.getItem("mt-app") || ""; } catch (e) {}
    return /^[a-z]{2,12}$/.test(a) ? a : "";
  })();
  if (app) document.documentElement.classList.add("in-app");
  window.EDITION = { id: "beta", theme: "movies", beta: true, price: app ? "" : "$3.99", pro: false, app };
  window.THEME_ORDER = ["movies", "xmas", "scifi", "heroes", "toons", "anime", "horror", "romance", "eighties", "musicals", "rings", "wizards", "starwars", "theoffice", "friends", "southpark", "gilmore", "simpsons", "seinfeld", "parks", "breakingbad", "mario",
    /* Holidays & events (with Christmas, under 🎉 Holidays in the picker) */
    "newyear", "valentines", "stpatricks", "oscars", "easter", "july4", "halloween", "thanksgiving"];
  window.MEDIA_BASE = "assets/frames/"; window.MEDIA_LIST_URL = "assets/frames/index.json";
  const pic = q => Array.isArray(q) && q[4] && q[4].img;
  window.ROUNDS = window.ROUNDS.filter(r => {
    const qs = r.qs || [], hasFiles = qs.some(q => Array.isArray(q) && q[4] && (q[4].img || q[4].audio || q[4].video));
    if (!hasFiles) return true;
    if (!qs.some(pic)) return false;            /* sound or video rounds */
    qs.forEach(q => { if (Array.isArray(q) && !pic(q)) q.skip = true; });
    return true;
  });
})();
