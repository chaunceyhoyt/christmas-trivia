/* The public, paid edition (index.html; beta.html redirects there).
   Free by default. PRO (host controller, choosing rounds, full-length games, every theme pack) is a one-time
   purchase: see assets/pro.js.
   Picture rounds use the small JPGs in assets/frames (put there by tools/publish_pictures.py); no sound or video rounds.
   Loaded by index.html after the question files. */
(() => {
  /* pro starts false; assets/pro.js turns it on for TVs that bought PRO (and loads the theme packs). */
  try { localStorage.removeItem("rewind-beta-pro"); } catch (e) {} /* old test switch */
  window.EDITION = { id: "beta", theme: "movies", beta: true, price: "$3.99", pro: false };
  window.THEME_ORDER = ["movies", "xmas", "scifi", "heroes", "toons", "anime", "horror", "romance", "rings", "wizards", "starwars", "theoffice", "friends", "southpark"];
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
