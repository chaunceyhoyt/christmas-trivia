/* Office edition: Christmas only, and no picture, sound or video rounds (no media files needed),
   so it runs from GitHub Pages on any computer. Loaded by office.html after questions.js. */
(() => {
  window.EDITION = { id: "office", theme: "xmas", brandName: "Rewind" };
  document.documentElement.classList.add("ed-office");
  window.THEME_ORDER = ["xmas"];
  const usesFiles = q => q && q[4] && (q[4].img || q[4].audio || q[4].video);
  window.ROUNDS = window.ROUNDS.filter(r => (r.theme || "xmas") === "xmas" && !(r.qs || []).some(usesFiles));
  /* Keep it work-friendly: skip questions with swearing in them. */
  const salty = /\b(bitch|shit\w*|damn|hell|ass|crap)\b/i;
  window.ROUNDS.forEach(r => (r.qs || []).forEach(q => { if (Array.isArray(q) && salty.test([q[0], q[1], ...(q[2] || []), q[3] || ""].join(" "))) q.skip = true; }));
})();
