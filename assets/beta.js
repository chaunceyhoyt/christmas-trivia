/* Beta edition (beta.html): the test link for the paid version. Everything a paying host would get is unlocked:
   the host controller and every theme pack. No picture, sound or video rounds (no media files on GitHub Pages).
   Loaded by beta.html after all the question files. */
(() => {
  window.EDITION = { id: "beta", theme: "movies", beta: true, price: "$4.99" };
  window.THEME_ORDER = ["movies", "xmas", "scifi", "heroes", "toons"];
  const usesFiles = q => q && q[4] && (q[4].img || q[4].audio || q[4].video);
  window.ROUNDS = window.ROUNDS.filter(r => r.kind !== "media" && !(r.qs || []).some(usesFiles));
})();
