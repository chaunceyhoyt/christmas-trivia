/* Beta edition (beta.html): the test link for the paid version.
   Free by default. PRO (host controller, choosing rounds, full-length games, every theme pack) is switched on
   for testing with beta.html?pro=1 and back off with ?pro=0. The real unlock (a purchase) will replace this switch.
   No picture, sound or video rounds (no media files on GitHub Pages). Loaded by beta.html after the question files. */
(() => {
  const KEY = "rewind-beta-pro";
  const flag = new URLSearchParams(location.search).get("pro");
  try { if (flag === "1") localStorage.setItem(KEY, "1"); else if (flag === "0") localStorage.removeItem(KEY); } catch (e) {}
  let on = false; try { on = localStorage.getItem(KEY) === "1"; } catch (e) {}
  window.EDITION = { id: "beta", theme: "movies", beta: true, price: "$4.99", pro: on };
  window.THEME_ORDER = ["movies", "xmas", "scifi", "heroes", "toons"];
  const usesFiles = q => q && q[4] && (q[4].img || q[4].audio || q[4].video);
  window.ROUNDS = window.ROUNDS.filter(r => r.kind !== "media" && !(r.qs || []).some(usesFiles));
})();
