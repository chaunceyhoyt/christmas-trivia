/* Thin wrapper around Supabase Realtime broadcast channels, plus small helpers shared by all three pages. */
window.Net = (() => {
  let client = null;
  function getClient() {
    if (!client) {
      const cfg = window.TRIVIA_CONFIG;
      client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
        auth: { persistSession: false },
        realtime: { params: { eventsPerSecond: 20 } }
      });
    }
    return client;
  }
  /* open("xmas-abcd", {eventName: handler}, onStatus) -> {send(event, payload), close()} */
  function open(name, handlers, onStatus) {
    const ch = getClient().channel(name, { config: { broadcast: { self: false } } });
    Object.entries(handlers).forEach(([ev, fn]) => ch.on("broadcast", { event: ev }, msg => fn(msg.payload)));
    ch.subscribe(status => onStatus && onStatus(status));
    return {
      send: (event, payload) => ch.send({ type: "broadcast", event, payload }).catch(() => {}),
      close: () => getClient().removeChannel(ch)
    };
  }
  /* Phones send to the TV with an HTTP request instead of over their live connection. A message sent over the
     live connection is copied to every phone in the game (so 50 players answering would be 2,500 messages);
     this way each answer is delivered once, to the TV, which keeps big games under Supabase's message limits. */
  function post(topic, event, payload) {
    const cfg = window.TRIVIA_CONFIG, ctl = window.AbortController ? new AbortController() : null;
    const t = ctl && setTimeout(() => ctl.abort(), 6000);
    return fetch(cfg.supabaseUrl + "/realtime/v1/api/broadcast", {
      method: "POST", signal: ctl ? ctl.signal : undefined,
      headers: { apikey: cfg.supabaseKey, Authorization: "Bearer " + cfg.supabaseKey, "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ topic, event, payload }] })
    }).then(r => { clearTimeout(t); if (!r.ok) throw new Error("broadcast " + r.status); });
  }
  return { open, post };
})();

window.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Falling emoji confetti. Positions are deterministic so re-renders don't jump. */
window.emojiRain = (emoji, count) => {
  const src = emoji || "🎄";
  const set = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(src)].map(s => s.segment) : Array.from(src);
  return Array.from({ length: count }, (_, i) =>
    `<span style="left:${(i * 37) % 100}%;animation-duration:${4 + (i % 5)}s;animation-delay:-${((i * 0.61) % 5).toFixed(2)}s;font-size:${2 + (i % 4)}rem">${esc(set[i % set.length])}</span>`).join("");
};

/* Themes. Every bit of wording and decoration that changes with the theme lives here, so adding a theme later
   means adding one entry (plus its questions file and a few lines of CSS under body.theme-<id>). */
window.THEMES = {
  movies: {
    id: "movies", name: "Movie Time", brand: "Trivia", emoji: "📼", doors: "Be Kind, Rewind",
    about: "Every kind of movie: blockbusters, classics, famous quotes, franchises, scary movies and Oscar night.",
    avatars: ["🎬", "🍿", "🎥", "🎟️", "🦖", "👽", "🤖", "🦸", "🧙", "🧛", "🤠", "🏴‍☠️", "🦈", "🦁", "🐼", "🦍", "👻", "🚀", "🧜‍♀️", "🕷️", "🥷", "🧞", "🐉", "🦄"],
    defaultAv: "🍿", face: "Pick your movie star", faceShort: "a movie face",
    lobbyH: "Grab your popcorn, the show’s about to start!", count: n => `${n} in the audience`,
    race: "The Box Office Race", racer: "🎞️", finish: "🏁 OPENING WEEKEND",
    pause: "Intermission. Go refill the popcorn.", phonePause: "The host hit pause. Grab some popcorn!",
    breakLine: "Stretch your legs, hit the snack bar!", silly: "ACTION!", sillyEmoji: "🎬🍿🤪",
    quickest: "Fastest draw", nobody: "Nobody got this one! Roll the blooper reel.",
    fridgeLabel: "THAT’S A WRAP ON DOODLE THEATER", fridge: "The Gallery Wall", house: "The usher’s fib", houseIcon: "🎟️",
    musicbox: "The organ is playing…", gifWord: "movie", gifPrefix: "movie",
    gifChips: ["funny", "Star Wars", "Marvel", "Disney", "The Office", "shocked", "dancing", "applause", "fail"],
    finaleRain: "✨🏆🎬⭐", winRain: "🎉✨🍿🎬⭐🏆", finaleSub: "Everybody grab some popcorn and settle in.",
    gold: "Golden ticket", goldIcon: "🎟️", streak: "Hot streak", streakIcon: "🔥",
    finaleEnd: "That’s a wrap, folks!", wrap: "That’s a wrap! Thanks for coming!", medal: "🎬"
  },
  xmas: {
    id: "xmas", name: "Christmas", brand: "Christmas Trivia", emoji: "🎄",
    about: "Christmas movies old and new, holiday songs and traditions.",
    avatars: ["🎅", "🤶", "🧝", "🦌", "⛄", "🐧", "🎄", "🎁", "🍪", "🔔", "⭐", "🧸", "🐻‍❄️", "🦊", "🍭", "🧦", "🛷", "❄️", "🕯️", "🥧", "🐿️", "🦉", "🎺", "🍩"],
    defaultAv: "🎄", face: "Pick your Christmas face", faceShort: "a Christmas face",
    lobbyH: "Pull up a chair, the cocoa’s hot!", count: n => `${n} on the nice list`,
    race: "The Sleigh Race", racer: "🛷", finish: "🏁 NORTH POLE",
    pause: "Go grab a cookie. We’ll wait.", phonePause: "The host hit pause. Grab a cookie!",
    breakLine: "Stretch your legs, refill the eggnog!", silly: "JINGLE JIGGLE!", sillyEmoji: "🤪🎄⛄",
    quickest: "Quickest elf", nobody: "Nobody got this one! Bah, humbug.",
    fridgeLabel: "THAT’S A WRAP ON DRAW THE HALLS", fridge: "Grandma’s Fridge", house: "Grandma’s fib", houseIcon: "👵",
    musicbox: "Grandma’s music box is playing…", gifWord: "Christmas", gifPrefix: "christmas",
    gifChips: ["funny", "Elf", "Home Alone", "Grinch", "Santa", "Christmas Vacation", "shocked", "dancing", "fail"],
    finaleRain: "✨🏆🎄⭐", winRain: "🎉✨❄️🎄⭐🎁", finaleSub: "Everybody grab a cookie and settle in.",
    gold: "Golden ornament", goldIcon: "🌟", streak: "Snowball streak", streakIcon: "❄️",
    finaleEnd: "Merry Christmas, ya filthy animals!", wrap: "That’s a wrap! Merry Christmas!", medal: "🎄"
  }
};
/* Theme packs (add-ons). They borrow the Movie Night look (look:"movies") and recolor it with body.pack-<id>.
   They only show up on pages that list them in THEME_ORDER (index.html, the paid edition). */
Object.assign(window.THEMES, {
  scifi: {
    id: "scifi", look: "movies", pack: true, name: "Sci-Fi", brand: "Sci-Fi Trivia", emoji: "🚀", doors: "Be Kind, Rewind",
    about: "Space operas, time travel, robots, aliens and the classics of science fiction.",
    avatars: ["🚀", "👽", "🤖", "🛸", "🪐", "🌌", "👾", "🧑‍🚀", "🛰️", "☄️", "🔭", "🦾", "🧬", "⚡", "🌠", "🌑", "🐙", "🦖", "🧪", "💫", "🕹️", "🔋", "🧠", "🌍"],
    defaultAv: "🚀", face: "Pick your space face", faceShort: "a space face",
    lobbyH: "Strap in, we’re cleared for launch!", count: n => `${n} aboard the ship`,
    race: "The Space Race", racer: "🚀", finish: "🏁 LIGHT SPEED",
    pause: "Docking for repairs. Grab a snack.", phonePause: "The host hit pause. Grab some space food!",
    breakLine: "Stretch your legs, the artificial gravity is still on!", silly: "BEAM ME UP!", sillyEmoji: "🚀👽🤪",
    quickest: "Fastest in the galaxy", nobody: "Nobody got this one! Lost in space.",
    fridgeLabel: "THAT’S A WRAP ON SPACE SKETCHES", fridge: "The Star Map", house: "The robot’s fib", houseIcon: "🤖",
    musicbox: "The ship’s computer is playing…", gifWord: "sci-fi", gifPrefix: "sci-fi",
    gifChips: ["funny", "Star Trek", "Star Wars", "aliens", "robots", "space", "shocked", "dancing", "fail"],
    finaleRain: "✨🏆🚀⭐", winRain: "🎉✨🚀👽⭐🏆", finaleSub: "All hands, brace for the final jump.",
    gold: "Golden meteor", goldIcon: "☄️", streak: "Warp streak", streakIcon: "⚡",
    finaleEnd: "Live long and prosper!", wrap: "That’s a wrap! See you in the stars.", medal: "🚀",
    awards: { quick: ["⚡", "The Warp Drive", "Faster than light."], streak: ["🔥", "The Supernova", "Burning bright."],
      round: ["🪐", "The Planet Conqueror", "Claimed a whole round."], gold: ["☄️", "Meteor Collector", ""],
      laugh: ["🤣", "The Space Clown", "Funny in any galaxy."], fib: ["🤖", "The Rogue AI", "Never trust the computer."],
      art: ["🎨", "The Star Mapper", "Drew it light-years better."], oops: ["💥", "The Red Shirt", "Didn’t make it back to the ship."],
      blank: ["📡", "Lost Signal", "Houston, we have a problem."], lost: ["👾", "The Invader", "Every story needs one."],
      last: ["🛰️", "The Last Probe", "Dead last, but still sending signals."] }
  },
  heroes: {
    id: "heroes", look: "movies", pack: true, name: "Superheroes", brand: "Superhero Trivia", emoji: "🦸", doors: "Be Kind, Rewind",
    about: "Marvel, DC and every hero and villain in between.",
    avatars: ["🦸", "🦹", "🦸‍♀️", "🕷️", "🦇", "⚡", "🛡️", "🔨", "💪", "🐜", "🧲", "🔥", "❄️", "🌀", "🐾", "🧤", "👊", "💥", "🌩️", "🎯", "🏹", "🧙", "🐆", "🤖"],
    defaultAv: "🦸", face: "Pick your hero face", faceShort: "a hero face",
    lobbyH: "Suit up, the city needs you!", count: n => `${n} heroes assembled`,
    race: "The Hero Race", racer: "🦸", finish: "🏁 SAVE THE DAY",
    pause: "Even heroes need a break.", phonePause: "The host hit pause. Catch your breath, hero!",
    breakLine: "Stretch those capes!", silly: "HERO POSE!", sillyEmoji: "🦸💥🤪",
    quickest: "Faster than a speeding bullet", nobody: "Nobody got this one! The villain wins this round.",
    fridgeLabel: "THAT’S A WRAP ON COMIC SKETCHES", fridge: "The Comic Wall", house: "The villain’s fib", houseIcon: "🦹",
    musicbox: "The theme music is playing…", gifWord: "superhero", gifPrefix: "superhero",
    gifChips: ["funny", "Marvel", "Batman", "Spider-Man", "Avengers", "Deadpool", "shocked", "dancing", "fail"],
    finaleRain: "✨🏆🦸💥", winRain: "🎉✨🦸💥⭐🏆", finaleSub: "Assemble for the final showdown.",
    gold: "Golden shield", goldIcon: "🛡️", streak: "Power streak", streakIcon: "⚡",
    finaleEnd: "Excelsior!", wrap: "That’s a wrap! Thanks for saving the day.", medal: "🦸",
    awards: { quick: ["⚡", "The Speedster", "Faster than the Flash."], streak: ["🔥", "The Unstoppable", "Nobody could slow them down."],
      round: ["💥", "The Heavy Hitter", "Smashed a whole round."], gold: ["🛡️", "Golden Shield Bearer", ""],
      laugh: ["🤣", "The Merc with a Mouth", "Never stops joking."], fib: ["🦹", "The Master of Disguise", "Shape-shifted the truth."],
      art: ["🎨", "The Comic Artist", "Ready for the next issue."], oops: ["🍌", "The Sidekick", "Tripped over the cape."],
      blank: ["🦇", "The Silent Knight", "Lurking in the shadows."], lost: ["🦹", "The Arch-Villain", "Every hero needs one."],
      last: ["🐢", "The Origin Story", "Dead last, but every hero starts somewhere."] }
  },
  toons: {
    id: "toons", look: "movies", pack: true, name: "Animation", brand: "Cartoon Trivia", emoji: "🎨", doors: "Be Kind, Rewind",
    about: "Disney, Pixar, DreamWorks, Saturday-morning cartoons and more.",
    avatars: ["🐭", "🦁", "🐠", "🤠", "🐼", "🧞", "🐉", "🧜‍♀️", "👸", "🦆", "🐰", "🐶", "🐱", "🐸", "🐻", "🧸", "🍄", "🐌", "🦖", "🐷", "🦊", "🐵", "⛄", "🤖"],
    defaultAv: "🐭", face: "Pick your cartoon face", faceShort: "a cartoon face",
    lobbyH: "Grab the cereal, Saturday-morning cartoons are on!", count: n => `${n} toons on set`,
    race: "The Cartoon Chase", racer: "🐰", finish: "🏁 THAT’S ALL FOLKS",
    pause: "Commercial break! Grab a snack.", phonePause: "The host hit pause. Commercial break!",
    breakLine: "Stretch your legs, it’s a commercial break!", silly: "TOON TIME!", sillyEmoji: "🎨🐭🤪",
    quickest: "Quickest draw", nobody: "Nobody got this one! Back to the drawing board.",
    fridgeLabel: "THAT’S A WRAP ON THE SKETCHBOOK", fridge: "The Animation Cel Wall", house: "The cartoon’s fib", houseIcon: "🐰",
    musicbox: "The theme song is playing…", gifWord: "cartoon", gifPrefix: "cartoon",
    gifChips: ["funny", "SpongeBob", "Disney", "Pixar", "Looney Tunes", "Simpsons", "shocked", "dancing", "fail"],
    finaleRain: "✨🏆🎨⭐", winRain: "🎉✨🐭🎨⭐🏆", finaleSub: "Pour another bowl of cereal and settle in.",
    gold: "Golden pencil", goldIcon: "✏️", streak: "Toon streak", streakIcon: "🔥",
    finaleEnd: "Th-th-that’s all, folks!", wrap: "That’s a wrap! Thanks for watching.", medal: "🎨",
    awards: { quick: ["⚡", "The Road Runner", "Meep meep!"], streak: ["🔥", "The Binge Watcher", "One more episode."],
      round: ["🏰", "The Happily Ever After", "Won a whole round."], gold: ["✏️", "Golden Pencil Collector", ""],
      laugh: ["🤣", "The Class Clown", "Funnier than a cartoon pratfall."], fib: ["🐺", "The Big Bad Wolf", "Huffed and puffed the truth."],
      art: ["🎨", "The Lead Animator", "Pixar is calling."], oops: ["🔨", "The Anvil Magnet", "Coyote luck."],
      blank: ["📺", "Static", "Someone unplugged the TV."], lost: ["🦹", "The Cartoon Villain", "Curses! Foiled again!"],
      last: ["🐢", "The Tortoise", "Dead last, but slow and steady."] }
  }
});
window.THEME_ORDER = ["movies", "xmas"];
/* The brand: "Movie Time". Each theme adds its own line: "Movie Time: Christmas Trivia", "Movie Time: Sci-Fi Trivia".
   The office party edition keeps its original name (EDITION.brandName = "Rewind"). Phones learn it from the TV. */
window.brandName = () => (window.EDITION && EDITION.brandName) || window.TV_BRAND || "Movie Time";
window.brandTitle = t => {
  const b = brandName();
  if (b === "Rewind") return `Rewind ${t.brand === "Trivia" ? "Movie Trivia" : t.brand}`;
  return t.brand === "Trivia" ? `${b} Trivia` : `${b}: ${t.brand}`;
};
/* The logo box: brand on top, the theme's line underneath. */
window.brandBox = (t, cls = "sampler") => `<div class="${cls}"><span class="n1">${esc(brandName())}</span><span class="n2">${esc(t.brand === "Trivia" && brandName() === "Rewind" ? "Movie Trivia" : t.brand)}</span></div>`;
window.themeOf = id => THEMES[id] || THEMES.movies;
/* Show the page in a theme: body class (for colors) and the browser tab title. */
window.applyTheme = (id, page) => {
  const t = themeOf(id);
  Object.keys(THEMES).forEach(k => {
    document.body.classList.toggle("theme-" + k, k === (t.look || t.id));
    document.body.classList.toggle("pack-" + k, !!t.look && k === t.id);
  });
  if (page) document.title = `${page} · ${brandTitle(t)}`;
  return t;
};
/* Christmas avatars, kept for older code. Pages use themeOf(theme).avatars. */
window.AVATARS = THEMES.xmas.avatars;

/* An avatar drawn as a glass Christmas ornament. p = {id, av, photo}. */
window.ornament = (p, cls = "") => {
  const id = String((p && p.id) || "");
  let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const inner = p && p.photo ? `<img src="${esc(p.photo)}" alt="">` : `<span class="e">${esc((p && p.av) || "🎄")}</span>`;
  return `<span class="orn o${h % 6} ${cls}"><span class="cap"></span><span class="ball">${inner}</span></span>`;
};

/* Question toughness: 1 easy, 2 medium, 3 hard. */
window.TOUGH = {
  1: { name: "Easy", pts: 100 },
  2: { name: "Medium", pts: 200 },
  3: { name: "Hard", pts: 300 }
};
window.toughMeter = (t, mult) => {
  const T = TOUGH[t] || TOUGH[2];
  return `<span class="tough t${t}"><span class="bulbs">${[1, 2, 3].map(i => `<i class="${i <= t ? "lit" : ""}"></i>`).join("")}</span><b>${esc(T.name)}</b><span class="pts">${T.pts * (mult || 1)} pts${mult > 1 ? " · DOUBLE" : ""}</span></span>`;
};

/* A row of twinkling Christmas lights on a wire. */
window.stringLights = n => `<div class="lights" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="animation-delay:-${((i * 0.37) % 2.4).toFixed(2)}s"></i>`).join("")}</div>`;

/* Drawings are lists of strokes: {c: color index, w: size index, p: [x, y, x, y, ...]} in a 0–1000 square. */
window.PALETTE = ["#2b1d14", "#c9283f", "#1f7a4e", "#e0a020", "#8a5a2b", "#45a6e6", "#e86ab8", "#ffffff"];
window.BRUSH = [8, 18, 40];
/* Draw strokes onto a canvas of size W. progress (0–1) draws only that share of the points, for the replay. */
window.drawStrokes = (ctx, strokes, W, progress = 1) => {
  ctx.fillStyle = "#fffdf6"; ctx.fillRect(0, 0, W, W);
  const k = W / 1000, total = strokes.reduce((n, s) => n + s.p.length / 2, 0);
  let budget = Math.floor(total * progress);
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const s of strokes) {
    if (budget <= 0) break;
    const n = Math.min(s.p.length / 2, budget); budget -= n;
    ctx.strokeStyle = PALETTE[s.c] || PALETTE[0]; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = (BRUSH[s.w] || BRUSH[1]) * k;
    if (n === 1) { ctx.beginPath(); ctx.arc(s.p[0] * k, s.p[1] * k, ctx.lineWidth / 2, 0, 7); ctx.fill(); continue; }
    ctx.beginPath(); ctx.moveTo(s.p[0] * k, s.p[1] * k);
    for (let i = 1; i < n; i++) ctx.lineTo(s.p[i * 2] * k, s.p[i * 2 + 1] * k);
    ctx.stroke();
  }
};
