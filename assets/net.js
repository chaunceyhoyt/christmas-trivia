/* Thin wrapper around Supabase Realtime broadcast channels, plus small helpers shared by all three pages. */
/* "Busy, try again": when the live game service is full (the free plan's limit on connections or messages), say so
   plainly instead of freezing. Supabase keeps retrying by itself; the notice goes away once a connection is back
   and nothing has said "full" for 10 seconds. Each busy spell is counted (MT_TRACK "busy" and "busy_end") so the
   dashboard shows how often it happens. Not on the office edition, which stays as it is. */
var Busy = (() => {
  const office = /office\.html$/.test(location.pathname);
  let since = 0, last = 0, why = "", box = null, timer = 0;
  const page = /play\.html$/.test(location.pathname) ? "phone" : /host\.html$/.test(location.pathname) ? "host" : "tv";
  function reason(msg) {
    if (/too_many_connections|ConnectionRateLimit/i.test(msg)) return "connections";
    if (/too_many_joins|ClientJoinRateLimit|ChannelRateLimit/i.test(msg)) return "joins";
    if (/too_many_channels/i.test(msg)) return "channels";
    if (/tenant_events|rate.?limit|too many/i.test(msg)) return "messages";
    return "";
  }
  function show() {
    if (office || box) return;
    if (!document.getElementById("busy-css")) {
      const st = document.createElement("style"); st.id = "busy-css";
      st.textContent = `.busy-note{position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);z-index:999;
        width:min(560px,calc(100% - 24px));background:#fff6e4;color:#2a1420;border-radius:16px;padding:14px 18px;
        box-shadow:0 10px 30px rgba(0,0,0,.5);font:400 1rem/1.4 Nunito,system-ui,sans-serif;display:flex;gap:12px;align-items:flex-start}
        .busy-note b{display:block;font-weight:900;font-size:1.08rem;margin-bottom:2px}.busy-note .ic{font-size:1.8rem;line-height:1}
        .busy-note button{margin-top:8px;border:0;border-radius:10px;background:#d23a2b;color:#fff;font:800 .95rem Nunito,sans-serif;padding:8px 14px}
        .busy-note .dots::after{content:"";animation:busydots 1.5s steps(4) infinite}
        @keyframes busydots{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}`;
      document.head.appendChild(st);
    }
    box = document.createElement("div"); box.className = "busy-note"; box.setAttribute("role", "status");
    box.innerHTML = page === "tv"
      ? `<span class="ic">🍿</span><div><b>Movie Time is packed right now</b>So many parties are playing that the game servers are full.
         Keep this screen open: the game picks up by itself as soon as there’s room, usually within a minute or two<span class="dots"></span></div>`
      : `<span class="ic">🍿</span><div><b>Hang tight, it’s busy</b>The game servers are full for a moment. Keep this page open and
         you’ll be back in by yourself<span class="dots"></span><br><button type="button">Try again now</button></div>`;
    const btn = box.querySelector("button");
    if (btn) btn.addEventListener("click", () => location.reload());
    (document.body || document.documentElement).appendChild(box);
  }
  function hide() { if (box) { box.remove(); box = null; } }
  function hit(w) {
    last = Date.now();
    if (!since) {
      since = last; why = w;
      if (window.MT_TRACK) MT_TRACK("busy", { x: { why: w } });
      show();
    }
    clearTimeout(timer); timer = setTimeout(maybeEnd, 10500);
  }
  function maybeEnd() {
    if (!since || Date.now() - last < 10000 || !okAt || okAt < last) return;
    if (window.MT_TRACK) MT_TRACK("busy_end", { x: { why, sec: Math.min(36000, Math.round((Date.now() - since) / 1000)) } });
    since = 0; hide();
  }
  let okAt = 0;
  return {
    check: msg => { const w = reason(msg); if (w) hit(w); },
    hit,
    ok: () => { okAt = Date.now(); if (since) { clearTimeout(timer); timer = setTimeout(maybeEnd, Math.max(0, 10000 - (okAt - last)) + 200); } },
    on: () => !!since,
  };
})();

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
    ch.subscribe((status, err) => {
      if (status === "SUBSCRIBED") Busy.ok();
      else if (err) Busy.check(String(err && (err.message || err)));
      onStatus && onStatus(status);
    });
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
    }).then(r => { clearTimeout(t); if (r.status === 429) Busy.hit("http"); else if (r.ok) Busy.ok(); if (!r.ok) throw new Error("broadcast " + r.status); });
  }
  return { open, post, busy: () => Busy.on(), _busy: why => Busy.hit(why || "test") };
})();

/* For now: GIF rounds and video-clip questions are switched off, and the drawing, picture and sound rounds are marked beta.
   Runs on the round list in place, in every edition. */
window.trimRounds = list => {
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i], qs = r.qs || [];
    if (r.kind === "gif") { list.splice(i, 1); continue; }
    qs.forEach(q => { if (Array.isArray(q) && q[4] && q[4].video) q.skip = true; });
    if (qs.length && qs.every(q => q.skip) && (r.kind === "media" || r.kind === "kid")) { list.splice(i, 1); continue; }
    const files = qs.filter(q => Array.isArray(q) && q[4] && (q[4].img || q[4].audio)).length;
    if (r.kind === "draw" || (qs.length && files >= qs.length / 2)) r.beta = true;
  }
};
window.betaTag = r => (r && r.beta ? ` <span class="beta-tag">BETA</span>` : "");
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
      last: ["🛰️", "The Last Probe", "Dead last, but still sending signals."],
      sharp: ["🎯", "The Vulcan Mind", "Highly logical."], first: ["📡", "First Contact", "Always first to make contact."],
      comeback: ["🌀", "The Wormhole Jump", "Came out of nowhere."], slow: ["🐌", "Light-Years Behind", "Took the scenic route through space."],
      close: ["🥈", "The Near Miss", "Just one parsec short."] }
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
      last: ["🐢", "The Origin Story", "Dead last, but every hero starts somewhere."],
      sharp: ["🎯", "The Hawkeye", "Never misses."], first: ["🔔", "First Responder", "First on the scene, every time."],
      comeback: ["📈", "The Rise of the Hero", "Down but never out."], slow: ["🐢", "The Secret Identity", "Took their time changing in the phone booth."],
      close: ["🥈", "The Sidekick", "So close to top billing."] }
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
      last: ["🐢", "The Tortoise", "Dead last, but slow and steady."],
      sharp: ["🎯", "The Know-It-Owl", "Wise beyond their years."], first: ["🔔", "First in Line", "Up before the cartoons started."],
      comeback: ["📈", "The Plot Twist", "Didn’t see that coming!"], slow: ["🐌", "The Sloth", "Why. Rush. It?"],
      close: ["🥈", "So Close", "Foiled again!"] }
  },
  anime: {
    id: "anime", look: "movies", pack: true, name: "Anime", brand: "Anime Trivia", emoji: "⚡", doors: "Be Kind, Rewind",
    about: "Studio Ghibli, Pokémon, Dragon Ball, Naruto, One Piece and today’s biggest hits.",
    avatars: ["⚡", "🍥", "🍜", "🍙", "🥷", "🐉", "🦊", "🐱", "🌸", "🗡️", "👒", "🏯", "🎏", "🌙", "🐼", "🤖", "🔥", "🌀", "🍡", "🐸", "👾", "🌊", "⭐", "🗻"],
    defaultAv: "⚡", face: "Pick your anime face", faceShort: "an anime face",
    lobbyH: "Grab your ramen, the next episode is starting!", count: n => `${n} in the party`,
    race: "The Power Level Race", racer: "⚡", finish: "🏁 FINAL FORM",
    pause: "Filler episode. Grab a snack.", phonePause: "The host hit pause. Training arc!",
    breakLine: "Stretch it out, the training arc is over!", silly: "POWER UP!", sillyEmoji: "⚡🍥🤪",
    quickest: "Faster than a bullet train", nobody: "Nobody got this one! To be continued…",
    fridgeLabel: "THAT’S A WRAP ON MANGA SKETCHES", fridge: "The Manga Wall", house: "The rival’s fib", houseIcon: "😼",
    musicbox: "The opening song is playing…", gifWord: "anime", gifPrefix: "anime",
    gifChips: ["funny", "Pokémon", "Naruto", "Dragon Ball", "One Piece", "Ghibli", "shocked", "dancing", "fail"],
    finaleRain: "✨🏆⚡🌸", winRain: "🎉✨⚡🍥🌸🏆", finaleSub: "This isn’t even our final form.",
    gold: "Golden Dragon Ball", goldIcon: "🐉", streak: "Power streak", streakIcon: "🔥",
    finaleEnd: "See you, space cowboy…", wrap: "That’s a wrap! See you next episode.", medal: "⚡",
    awards: { quick: ["⚡", "The Flash Step", "Too fast to see."], streak: ["🔥", "The Super Saiyan", "Power level over 9000."],
      round: ["🗡️", "The Final Boss", "Won a whole arc."], gold: ["🐉", "Dragon Ball Collector", ""],
      laugh: ["🤣", "The Comic Relief", "Every crew needs one."], fib: ["😼", "Team Rocket", "Prepare for trouble."],
      art: ["🎨", "The Mangaka", "Ready for Shonen Jump."], oops: ["💫", "The Filler Episode", "Didn’t move the plot forward."],
      blank: ["🥷", "The Silent Ninja", "Never saw them coming. Or answering."], lost: ["😈", "The Villain Arc", "Everyone needs a rival."],
      last: ["🐢", "The Underdog", "Dead last, but the training arc starts now."],
      sharp: ["🎯", "The Strategist", "Saw every move coming."], first: ["🚄", "The Bullet Train", "First every time."],
      comeback: ["📈", "The Power of Friendship", "Came back from nowhere."], slow: ["💭", "The Inner Monologue", "Thought about it for three episodes."],
      close: ["🥈", "The Eternal Rival", "So close. Next season for sure."] }
  },
  horror: {
    id: "horror", look: "movies", pack: true, name: "Horror", brand: "Horror Trivia", emoji: "🎃", doors: "Be Kind, Rewind",
    about: "Slashers, monsters, haunted houses, Stephen King and spooky laughs.",
    avatars: ["🎃", "👻", "💀", "🧛", "🧟", "🧙", "🦇", "🕷️", "🐺", "🔪", "🕯️", "🪦", "👹", "🤡", "🧌", "🕸️", "🐈‍⬛", "🌕", "🩸", "🪓", "🦉", "👁️", "🧪", "🏚️"],
    defaultAv: "🎃", face: "Pick your monster face", faceShort: "a monster face",
    lobbyH: "Lock the doors, the late show is starting!", count: n => `${n} brave souls inside`,
    race: "The Escape", racer: "🏃", finish: "🏁 GET OUT",
    pause: "Intermission. Don’t go in the basement.", phonePause: "The host hit pause. Don’t look behind you!",
    breakLine: "Stretch your legs, but stay together!", silly: "BOO!", sillyEmoji: "🎃👻🤪",
    quickest: "Fastest to run away", nobody: "Nobody got this one! It’s still out there…",
    fridgeLabel: "THAT’S A WRAP ON CREEPY SKETCHES", fridge: "The Haunted Gallery", house: "The ghost’s fib", houseIcon: "👻",
    musicbox: "Something is playing in the attic…", gifWord: "spooky", gifPrefix: "horror",
    gifChips: ["funny", "scared", "scream", "ghost", "zombie", "Halloween", "shocked", "running", "fail"],
    finaleRain: "✨🏆🎃🦇", winRain: "🎉✨🎃👻🦇🏆", finaleSub: "Only one of you makes it out alive.",
    gold: "Golden pumpkin", goldIcon: "🎃", streak: "Killer streak", streakIcon: "🔪",
    finaleEnd: "Sweet dreams…", wrap: "That’s a wrap! Sleep with the lights on.", medal: "🎃",
    awards: { quick: ["⚡", "The Final Girl", "Fastest one out the door."], streak: ["🔪", "The Unstoppable", "Just. Kept. Coming."],
      round: ["🪓", "The Last One Standing", "Survived a whole round."], gold: ["🎃", "Golden Pumpkin Collector", ""],
      laugh: ["🤡", "The Creepy Clown", "Laughing in the dark."], fib: ["🎭", "The Masked Killer", "Never trust the mask."],
      art: ["🎨", "The Haunted Painter", "Its eyes follow you."], oops: ["🚪", "The One Who Went Upstairs", "Never split up."],
      blank: ["🕯️", "The Ghost", "Here, but not really here."], lost: ["👹", "The Monster", "Every story needs one."],
      last: ["🧟", "The Slow Zombie", "Dead last, but still shuffling along."],
      sharp: ["🎯", "The Know-It-All", "Knew the killer all along."], first: ["🏃", "First Out the Door", "Survived by being first."],
      comeback: ["🧟", "Back From the Dead", "Just when you thought it was over."], slow: ["🐌", "The Slow Walker", "Somehow still caught up."],
      close: ["🥈", "The Sequel Bait", "Almost. There’s always a part two."] }
  },
  romance: {
    id: "romance", look: "movies", pack: true, name: "Rom-Coms", brand: "Rom-Com Trivia", emoji: "💘", doors: "Be Kind, Rewind",
    about: "Rom-coms, epic love stories, teen crushes and TV’s favorite couples.",
    avatars: ["💘", "🌹", "💌", "💍", "💋", "🍫", "🥂", "💐", "🦢", "🕯️", "🎻", "🍷", "👠", "🎀", "🧁", "🐶", "🌙", "✨", "🌷", "💃", "🕺", "🍓", "☕", "🗼"],
    defaultAv: "💘", face: "Pick your love-struck face", faceShort: "a love-struck face",
    lobbyH: "Grab the popcorn and the tissues!", count: n => `${n} hopeless romantics`,
    race: "The Run to the Airport", racer: "🏃", finish: "🏁 HAPPILY EVER AFTER",
    pause: "Intermission. Refill the popcorn.", phonePause: "The host hit pause. Grab the tissues!",
    breakLine: "Stretch your legs, the slow dance is next!", silly: "SWOON!", sillyEmoji: "💘😍🤪",
    quickest: "Love at first sight", nobody: "Nobody got this one! It’s complicated.",
    fridgeLabel: "THAT’S A WRAP ON LOVE SKETCHES", fridge: "The Love Letters", house: "The heartbreaker’s fib", houseIcon: "💔",
    musicbox: "Our song is playing…", gifWord: "rom-com", gifPrefix: "romantic",
    gifChips: ["funny", "swoon", "love", "kiss", "heart eyes", "Bridgerton", "shocked", "dancing", "fail"],
    finaleRain: "✨🏆💘🌹", winRain: "🎉✨💘🌹💍🏆", finaleSub: "Every great love story needs a big finish.",
    gold: "Golden rose", goldIcon: "🌹", streak: "Hot streak", streakIcon: "🔥",
    finaleEnd: "And they all lived happily ever after.", wrap: "That’s a wrap! You had us at hello.", medal: "💘",
    awards: { quick: ["⚡", "Love at First Sight", "Didn’t need a second look."], streak: ["🔥", "The Hopeless Romantic", "Couldn’t stop falling."],
      round: ["💍", "The Grand Gesture", "Won a whole round."], gold: ["🌹", "Golden Rose Collector", ""],
      laugh: ["🤣", "The Funny Best Friend", "Steals every scene."], fib: ["💔", "The Heartbreaker", "Lied right to your face."],
      art: ["🎨", "The Love Letter", "Drew it from the heart."], oops: ["☕", "The Meet-Cute", "Spilled coffee on everything."],
      blank: ["🙈", "Too Shy to Say", "Left it all unsaid."], lost: ["😈", "The Ex", "Every rom-com has one."],
      last: ["🐢", "The Slow Burn", "Dead last, but love takes time."],
      sharp: ["🎯", "Mr. or Ms. Right", "Right, again and again."], first: ["💘", "Love at First Bite", "Always first to say it."],
      comeback: ["📈", "The Second Chance", "Love always finds a way."], slow: ["💭", "The Overthinker", "Wrote three drafts of every answer."],
      close: ["🥈", "The Runner-Up Bouquet", "Always a bridesmaid…"] }
  },
  /* Film-series packs: the Movie Time wording, with their own faces and a few lines of their own. */
  rings: Object.assign({}, window.THEMES.movies, {
    id: "rings", look: "movies", pack: true, name: "Lord of the Rings", brand: "Lord of the Rings Trivia", emoji: "💍",
    about: "The Lord of the Rings movie trilogy: The Fellowship of the Ring, The Two Towers and The Return of the King.",
    avatars: ["💍", "🧙‍♂️", "🧝", "🧔", "🏹", "🗡️", "🪓", "🛡️", "🐴", "🦅", "🌋", "🏔️", "🌳", "🍄", "🥔", "🍺", "🕷️", "👁️", "🔥", "🗺️", "🌙", "⭐", "🏰", "🐉"],
    defaultAv: "💍", face: "Pick your Fellowship face", faceShort: "a Fellowship face",
    lobbyH: "Pull up a chair at the Prancing Pony!", count: n => `${n} in the Fellowship`,
    race: "The Road to Mordor", racer: "🧙‍♂️", finish: "🌋 MOUNT DOOM",
    pause: "Second breakfast. Back in a moment.", phonePause: "The host hit pause. Time for second breakfast!",
    breakLine: "Stretch your legs, it’s a long walk to Mordor!", silly: "FLY, YOU FOOLS!", sillyEmoji: "🧙‍♂️💍🤪",
    quickest: "Swift as Shadowfax", nobody: "Nobody got this one! Fool of a Took!",
    finaleRain: "✨🏆💍⭐", winRain: "🎉✨💍🧙‍♂️⭐🏆", finaleSub: "Gather round, the tale is nearly told.",
    gold: "Golden ring", goldIcon: "💍", finaleEnd: "There and back again.", wrap: "That’s a wrap! You bow to no one.", medal: "💍"
  }),
  wizards: Object.assign({}, window.THEMES.movies, {
    id: "wizards", look: "movies", pack: true, name: "Harry Potter", brand: "Harry Potter Trivia", emoji: "🪄",
    about: "All eight Harry Potter movies: spells, potions, Quidditch, Hogwarts and the Battle of Hogwarts.",
    avatars: ["⚡", "🧙", "🦉", "🪄", "🧹", "📚", "🐈‍⬛", "🦌", "🐍", "🦁", "🦡", "🦅", "🔮", "🧪", "🍫", "🐸", "🎩", "🗝️", "🏰", "🐉", "🧣", "🍭", "🌙", "👓"],
    defaultAv: "🪄", face: "Pick your wizard face", faceShort: "a wizard face",
    lobbyH: "Grab your wand, the feast is about to begin!", count: n => `${n} young wizards`,
    race: "The Quidditch Cup", racer: "🧹", finish: "🏆 THE HOUSE CUP",
    pause: "Off to Honeydukes. Back in a moment.", phonePause: "The host hit pause. Grab a Chocolate Frog!",
    breakLine: "Stretch your legs, grab a Butterbeer!", silly: "MISCHIEF MANAGED!", sillyEmoji: "⚡🪄🤪",
    quickest: "Fastest Seeker", nobody: "Nobody got this one! Ten points from everyone.",
    finaleRain: "✨🏆⚡⭐", winRain: "🎉✨⚡🪄⭐🏆", finaleSub: "The House Cup is about to be awarded.",
    gold: "Golden Snitch", goldIcon: "🟡", finaleEnd: "Mischief managed.", wrap: "That’s a wrap! Mischief managed.", medal: "⚡"
  }),
  starwars: Object.assign({}, window.THEMES.movies, {
    id: "starwars", look: "movies", pack: true, name: "Star Wars", brand: "Star Wars Trivia", emoji: "🌌",
    about: "The Skywalker saga, the spin-offs and the shows. Deep cuts for real fans.",
    avatars: ["🌌", "⭐", "🪐", "🚀", "🛸", "🤖", "👽", "🐸", "🐻", "🦍", "👸", "🧔", "⚔️", "🌑", "🌅", "🏜️", "❄️", "🌲", "🦎", "🐉", "🪖", "👑", "🔥", "🥛"],
    defaultAv: "🌌", face: "Pick your galaxy face", faceShort: "a galaxy face",
    lobbyH: "Pull up a stool, the cantina band is playing!", count: n => `${n} in the Rebellion`,
    race: "The Kessel Run", racer: "🚀", finish: "🏁 UNDER 12 PARSECS",
    pause: "Dropping out of hyperspace. Back in a moment.", phonePause: "The host hit pause. The hyperdrive is out again!",
    breakLine: "Stretch your legs, the Death Star can wait!", silly: "IT’S A TRAP!", sillyEmoji: "🐟🚨🤪",
    quickest: "Faster than the Falcon", nobody: "Nobody got this one! I have a bad feeling about this.",
    finaleRain: "✨🏆⭐🌌", winRain: "🎉✨⭐🚀🌌🏆", finaleSub: "The final battle for the galaxy.",
    gold: "Medal of Yavin", goldIcon: "🏅", finaleEnd: "May the Force be with you.", wrap: "That’s a wrap! The Force is strong with this one.", medal: "⭐"
  }),
  theoffice: Object.assign({}, window.THEMES.movies, {
    id: "theoffice", look: "movies", pack: true, name: "The Office", brand: "The Office Trivia", emoji: "📎",
    about: "All nine seasons of the American Office. Grown-ups only, superfans only.",
    avatars: ["📎", "🗂️", "🖨️", "☕", "🍩", "🥨", "🐻", "🌱", "🏆", "🎤", "📞", "💼", "👔", "🍔", "🐈", "🕶️", "🦉", "🌽", "🎂", "🍪", "🔥", "📺", "🏢", "🥘"],
    defaultAv: "📎", face: "Pick your desk face", faceShort: "a desk face",
    lobbyH: "Grab a seat, the meeting is about to start!", count: n => `${n} in the conference room`,
    race: "The Rabies Fun Run", racer: "🏃", finish: "🏁 RACE FOR THE CURE",
    pause: "Coffee break. Back in a moment.", phonePause: "The host hit pause. Somebody refill the coffee!",
    breakLine: "Stretch your legs, it’s Pretzel Day!", silly: "THAT’S WHAT SHE SAID!", sillyEmoji: "😏📎🤪",
    quickest: "World’s Best Boss", nobody: "Nobody got this one! No, God, please, no!",
    finaleRain: "✨🏆📎⭐", winRain: "🎉✨📎🏆☕⭐", finaleSub: "Welcome to the Dundies!",
    gold: "Dundie", goldIcon: "🏆", finaleEnd: "And the Dundie goes to…", wrap: "That’s a wrap! See you at next year’s Dundies.", medal: "🏆"
  }),
  friends: Object.assign({}, window.THEMES.movies, {
    id: "friends", look: "movies", pack: true, name: "Friends", brand: "Friends Trivia", emoji: "☕",
    about: "All ten seasons of Friends. Could these questions BE any harder?",
    avatars: ["☕", "🛋️", "🦃", "🐵", "🦆", "🐣", "🎸", "🦖", "🍕", "🍝", "🥪", "🧁", "🗽", "🍰", "🎄", "🦞", "🤵", "👰", "🍷", "💃", "🎹", "🐱", "📺", "🐧"],
    defaultAv: "☕", face: "Pick your couch face", faceShort: "a couch face",
    lobbyH: "Grab a spot on the big orange couch!", count: n => `${n} on the couch`,
    race: "PIVOT! PIVOT!", racer: "🛋️", finish: "🏁 APARTMENT 20",
    pause: "Coffee break. Back in a moment.", phonePause: "The host hit pause. We were on a break!",
    breakLine: "Stretch your legs, the coffee’s on!", silly: "PIVOT!", sillyEmoji: "🛋️😱🤪",
    quickest: "Unagi: total awareness", nobody: "Nobody got this one! Oh. My. God.",
    finaleRain: "✨🏆☕⭐", winRain: "🎉✨☕🛋️⭐🏆", finaleSub: "The one with the big finale.",
    gold: "Geller Cup", goldIcon: "🏆", finaleEnd: "The one where somebody wins.", wrap: "That’s a wrap! Could this BE any more fun?", medal: "☕"
  }),
  southpark: Object.assign({}, window.THEMES.movies, {
    id: "southpark", look: "movies", pack: true, name: "South Park", brand: "South Park Trivia", emoji: "🏔️",
    about: "Twenty-plus seasons of South Park. Grown-ups only, and only the real fans.",
    avatars: ["🏔️", "❄️", "⛄", "🚌", "🧢", "🍗", "🐔", "👽", "🛸", "🐷", "🦃", "🎸", "🧀", "🌭", "🍟", "🐻", "🐮", "🎃", "🎄", "🌲", "☕", "🦝", "🤖", "🐹"],
    defaultAv: "🏔️", face: "Pick your mountain-town face", faceShort: "a mountain-town face",
    lobbyH: "Everybody to the bus stop!", count: n => `${n} at the bus stop`,
    race: "The Bus Stop Dash", racer: "🚌", finish: "🏁 SOUTH PARK ELEMENTARY",
    pause: "Recess. Back in a moment.", phonePause: "The host hit pause. Go grab some Cheesy Poofs!",
    breakLine: "Stretch your legs, it’s recess!", silly: "RESPECT MY AUTHORITAH!", sillyEmoji: "👮🤪🍗",
    quickest: "Fastest kid in town", nobody: "Nobody got this one! Oh my God, they killed it!",
    finaleRain: "✨🏆❄️⭐", winRain: "🎉✨❄️🏔️⭐🏆", finaleSub: "You know, I learned something today…",
    gold: "Gold star", goldIcon: "⭐", finaleEnd: "I learned something today.", wrap: "That’s a wrap! Screw you guys, I’m going home.", medal: "⭐"
  }),
  gilmore: Object.assign({}, window.THEMES.movies, {
    id: "gilmore", look: "movies", pack: true, name: "Gilmore Girls", brand: "Gilmore Girls Trivia", emoji: "📚",
    about: "All seven seasons of Gilmore Girls, plus A Year in the Life. Fast talkers and superfans only.",
    avatars: ["📚", "☕", "🍂", "⭐", "🐕", "🥁", "🍩", "🥧", "🍕", "🍿", "❄️", "⛄", "🏡", "🎓", "☂️", "🛥️", "🌼", "🧁", "🎸", "📰", "🦃", "🍔", "🐱", "🌙"],
    defaultAv: "📚", face: "Pick your Stars Hollow face", faceShort: "a Stars Hollow face",
    lobbyH: "Grab a booth at Luke’s, the town meeting is about to start!", count: n => `${n} at Luke’s`,
    race: "The Dance Marathon", racer: "💃", finish: "🏁 THE GAZEBO",
    pause: "Coffee break. Back in a moment.", phonePause: "The host hit pause. Oy with the poodles already!",
    breakLine: "Stretch your legs, Taylor called a town meeting!", silly: "OY WITH THE POODLES ALREADY!", sillyEmoji: "🐩☕🤪",
    quickest: "Fastest talker in Stars Hollow", nobody: "Nobody got this one! I smell snow… and defeat.",
    finaleRain: "✨🏆☕⭐", winRain: "🎉✨☕📚⭐🏆", finaleSub: "Friday night dinner is served.",
    gold: "Valedictorian", goldIcon: "🎓", finaleEnd: "And the valedictorian is…", wrap: "That’s a wrap! Where you lead, I will follow.", medal: "☕"
  }),
  simpsons: Object.assign({}, window.THEMES.movies, {
    id: "simpsons", look: "movies", pack: true, name: "The Simpsons", brand: "Simpsons Trivia", emoji: "🍩",
    about: "The golden age and beyond: the family, Springfield, the voices and the deep cuts. For real fans.",
    avatars: ["🍩", "🍺", "🛹", "🎷", "👶", "🐕", "🐈", "☢️", "🤡", "🐘", "🚝", "🎃", "👽", "🐟", "🍔", "🚀", "🥃", "📺", "🏒", "🎸", "🦎", "🐷", "⚾", "🌭"],
    defaultAv: "🍩", face: "Pick your Springfield face", faceShort: "a Springfield face",
    lobbyH: "Grab a seat on the couch, the show’s about to start!", count: n => `${n} on the couch`,
    race: "The Soapbox Derby", racer: "🛹", finish: "🏁 742 EVERGREEN",
    pause: "Donut break. Back in a moment.", phonePause: "The host hit pause. Mmm… donuts.",
    breakLine: "Stretch your legs, Moe’s is still open!", silly: "D’OH!", sillyEmoji: "🍩😵🤪",
    quickest: "Fastest in Springfield", nobody: "Nobody got this one! D’oh!",
    finaleRain: "✨🏆🍩⭐", winRain: "🎉✨🍩📺⭐🏆", finaleSub: "Excellent. Time for the final round.",
    gold: "Golden donut", goldIcon: "🍩", finaleEnd: "And the winner is… woo-hoo!", wrap: "That’s a wrap! Thank you, come again!", medal: "🍩"
  }),
  seinfeld: Object.assign({}, window.THEMES.movies, {
    id: "seinfeld", look: "movies", pack: true, name: "Seinfeld", brand: "Seinfeld Trivia", emoji: "🥣",
    about: "Jerry, George, Elaine and Kramer: nine seasons of nothing. Tough questions for true fans.",
    avatars: ["🥣", "🍲", "🥨", "🧁", "🍪", "⛳", "🐋", "📬", "🏴‍☠️", "🎳", "⚾", "🚕", "🗽", "🍫", "🥖", "🦸", "🎤", "🧥", "🐶", "🍗", "☕", "👟", "📺", "🎩"],
    defaultAv: "🥣", face: "Pick your Monk’s Café face", faceShort: "a Monk’s Café face",
    lobbyH: "Grab a booth at Monk’s, it’s a game about nothing!", count: n => `${n} at Monk’s`,
    race: "The Contest", racer: "🚕", finish: "🏁 APARTMENT 5A",
    pause: "Serenity now. Back in a moment.", phonePause: "The host hit pause. Serenity now!",
    breakLine: "Stretch your legs. Giddy up!", silly: "GIDDY UP!", sillyEmoji: "🥣🤪🎉",
    quickest: "Master of their domain", nobody: "Nobody got this one! No points for you!",
    finaleRain: "✨🏆🥣⭐", winRain: "🎉✨🥣🗽⭐🏆", finaleSub: "Festivus is here. Time for the Feats of Strength.",
    gold: "Black and white cookie", goldIcon: "🍪", finaleEnd: "And the winner is… Hello, champion.", wrap: "That’s a wrap! Yada yada yada.", medal: "🥣"
  }),
  parks: Object.assign({}, window.THEMES.movies, {
    id: "parks", look: "movies", pack: true, name: "Parks and Rec", brand: "Parks and Rec Trivia", emoji: "🧇",
    about: "Pawnee, Indiana, and everyone in it. Waffles, Li’l Sebastian and very tough questions.",
    avatars: ["🧇", "🥓", "🐴", "🎷", "🌳", "🥃", "🪵", "🎸", "🐶", "🥋", "🍕", "🏛️", "🍩", "🥩", "🎲", "🧊", "📺", "🍬", "🐍", "🏕️", "🦅", "🌭", "🌽", "🎤"],
    defaultAv: "🧇", face: "Pick your Pawnee face", faceShort: "a Pawnee face",
    lobbyH: "Grab a waffle, the town meeting is about to start!", count: n => `${n} in Pawnee`,
    race: "The Harvest Festival Race", racer: "🐴", finish: "🏁 JJ’S DINER",
    pause: "Waffle break. Back in a moment.", phonePause: "The host hit pause. Treat yo’ self!",
    breakLine: "Stretch your legs, it’s a public forum!", silly: "TREAT YO’ SELF!", sillyEmoji: "🧇🎉🤪",
    quickest: "Fastest in Pawnee", nobody: "Nobody got this one! Bye bye, Li’l Sebastian.",
    finaleRain: "✨🏆🧇⭐", winRain: "🎉✨🧇🐴⭐🏆", finaleSub: "One last ride.",
    gold: "Golden waffle", goldIcon: "🧇", finaleEnd: "And the winner is…", wrap: "That’s a wrap! I’m a simple man. I like breakfast food.", medal: "🧇"
  }),
  breakingbad: Object.assign({}, window.THEMES.movies, {
    id: "breakingbad", look: "movies", pack: true, name: "Breaking Bad", brand: "Breaking Bad Trivia", emoji: "🧪",
    about: "Walt, Jesse and the whole Albuquerque mess. Deep cuts for people who watched it twice.",
    avatars: ["🧪", "⚗️", "🚐", "🎩", "🍗", "🔔", "🐢", "🌵", "💰", "🍕", "🪰", "🧸", "🚗", "💎", "🥽", "📞", "⚖️", "🔬", "🥼", "🪨", "🍺", "🏜️", "🦺", "🧲"],
    defaultAv: "🧪", face: "Pick your Albuquerque face", faceShort: "an Albuquerque face",
    lobbyH: "Suit up, the cook is about to start!", count: n => `${n} in the lab`,
    race: "The Desert Run", racer: "🚐", finish: "🏁 TO’HAJIILEE",
    pause: "Cook paused. Back in a moment.", phonePause: "The host hit pause. Better call Saul.",
    breakLine: "Stretch your legs. Yeah, science!", silly: "YEAH, SCIENCE!", sillyEmoji: "🧪💥🤪",
    quickest: "Fastest in Albuquerque", nobody: "Nobody got this one! Say my name… anyone?",
    finaleRain: "✨🏆🧪⭐", winRain: "🎉✨🧪💰⭐🏆", finaleSub: "Say my name.",
    gold: "Blue crystal", goldIcon: "💎", finaleEnd: "And the one who knocks is…", wrap: "That’s a wrap! Better call Saul.", medal: "🧪"
  }),
  eighties: Object.assign({}, window.THEMES.movies, {
    id: "eighties", look: "movies", pack: true, name: "80s Movies", brand: "80s Movie Trivia", emoji: "📻",
    about: "Ghostbusters to The Goonies, Top Gun to The Breakfast Club. A totally rad trip back.",
    avatars: ["📼", "🕹️", "👻", "🚗", "👽", "🏴‍☠️", "🥋", "✈️", "🎸", "🦖", "🧜‍♀️", "🐉", "🐰", "🎤", "🛹", "📻", "🍕", "🦈", "🤖", "🧊", "💾", "🎧", "🌈", "⚡"],
    defaultAv: "📼", face: "Pick your totally rad face", faceShort: "a totally rad face",
    lobbyH: "Grab your tape, the 80s are calling!", count: n => `${n} at the video store`,
    race: "The Race to 88 MPH", racer: "🚗", finish: "🏁 88 MPH",
    pause: "Paused. Be kind, rewind.", phonePause: "The host hit pause. Be kind, rewind!",
    breakLine: "Stretch your legs, the tape is rewinding!", silly: "TOTALLY RAD!", sillyEmoji: "📼😎🤪",
    quickest: "Faster than a DeLorean", nobody: "Nobody got this one! Totally bogus.",
    finaleRain: "✨🏆📼⭐", winRain: "🎉✨📼🕹️⭐🏆", finaleSub: "Roads? Where we’re going, we don’t need roads.",
    gold: "Golden tape", goldIcon: "📼", finaleEnd: "And the winner is… totally tubular!", wrap: "That’s a wrap! Be kind, rewind.", medal: "📼"
  }),
  musicals: Object.assign({}, window.THEMES.movies, {
    id: "musicals", look: "movies", pack: true, name: "Musicals", brand: "Musicals Trivia", emoji: "🎭",
    about: "Broadway, movie musicals and Disney songs. Showstoppers, lyrics and the stories behind the curtain.",
    avatars: ["🎭", "🎤", "🎶", "🎹", "🎻", "🎩", "👠", "🧙‍♀️", "🦁", "☂️", "🐱", "👻", "🌹", "👑", "💃", "🕺", "🎪", "🌈", "❄️", "🧜‍♀️", "🥁", "🎷", "⭐", "🌟"],
    defaultAv: "🎭", face: "Pick your stage face", faceShort: "a stage face",
    lobbyH: "Places, everyone! The curtain is about to rise!", count: n => `${n} in the cast`,
    race: "The Race to Opening Night", racer: "💃", finish: "🏁 CURTAIN CALL",
    pause: "Intermission. Back in a moment.", phonePause: "The host hit pause. It’s intermission!",
    breakLine: "Stretch your legs, it’s intermission!", silly: "BREAK A LEG!", sillyEmoji: "🎭🎤🤪",
    quickest: "Fastest on Broadway", nobody: "Nobody got this one! Cue the sad trombone.",
    finaleRain: "✨🏆🎭⭐", winRain: "🎉✨🎭🎶⭐🏆", finaleSub: "The big finale. Hit your marks.",
    gold: "Tony Award", goldIcon: "🏆", finaleEnd: "And the Tony goes to…", wrap: "That’s a wrap! Take a bow.", medal: "🎭"
  }),
  /* Mario: a PRO pack that's also free for a week around MAR10 Day (March 10). */
  mario: Object.assign({}, window.THEMES.movies, {
    id: "mario", look: "movies", pack: true, name: "Super Mario", brand: "Super Mario Trivia", emoji: "🍄",
    about: "Mario, Luigi, Peach, Bowser and the whole Mushroom Kingdom: the games, the karts, the movies and the music. Free the week of MAR10 Day.",
    avatars: ["🍄", "⭐", "🐢", "🦖", "👑", "🪙", "🔥", "🌸", "🏎️", "🍌", "👻", "🐒", "🐧", "🌵", "🎩", "🧢", "🥸", "🔨", "💣", "🌈", "🏰", "🍋", "🦔", "🐙"],
    defaultAv: "🍄", face: "Pick your racer", faceShort: "a racer",
    lobbyH: "Let’s-a go! Grab a controller (or a phone).", count: n => `${n} in the kart lineup`,
    race: "The Grand Prix", racer: "🏎️", finish: "🏁 RAINBOW ROAD",
    pause: "Game paused. Go grab a Super Mushroom.", phonePause: "The host hit pause. Press Start when you’re ready!",
    breakLine: "Stretch your thumbs, refill the snacks!", silly: "WAHOO!", sillyEmoji: "🍄⭐🤪",
    quickest: "Fastest kart", nobody: "Nobody got this one! Thank you, but your answer is in another castle.",
    finaleRain: "⭐🪙🍄🏆", winRain: "🎉⭐🪙🍄🏆👑", finaleSub: "Final lap. Don’t hit the banana.",
    gold: "Power Star", goldIcon: "⭐", finaleEnd: "Thank you for playing!", wrap: "Game over! Thanks for playing!", medal: "🍄",
    fx: { e: "⭐🪙🍄", mode: "fall" }
  }),

  /* ---------- Holidays & events ----------
     PRO packs with a holiday window (supabase/functions/_shared/seasons.ts): during it, TVs without PRO get a free sample.
     holiday: listed under 🎉 Holidays in the picker. fx: the moving background (fall, rise or fireworks). */
  newyear: Object.assign({}, window.THEMES.movies, {
    id: "newyear", look: "movies", pack: true, holiday: true, name: "New Year’s", brand: "New Year’s Trivia", emoji: "🎆",
    about: "Countdowns, resolutions and auld lang syne: New Year’s traditions around the world, the ball drop, and New Year’s Eve on screen.",
    avatars: ["🥂", "🍾", "🎆", "🎇", "🎉", "🎊", "🕛", "🎩", "👑", "🪩", "✨", "🥳", "🎈", "🍇", "🐉", "🌍", "📅", "🗽", "💃", "🕺", "🎺", "🍀", "🐷", "⭐"],
    defaultAv: "🥳", face: "Pick your party face", faceShort: "a party face",
    lobbyH: "Grab a party hat, the countdown’s on!", count: n => `${n} at the party`,
    race: "The Race to Midnight", racer: "🍾", finish: "🏁 MIDNIGHT",
    pause: "Time out! Top off the bubbly.", phonePause: "The host hit pause. Top off your glass!",
    breakLine: "Stretch your legs, refill the snacks!", silly: "HAPPY NEW YEAR!", sillyEmoji: "🎉🥳🎆",
    quickest: "First to midnight", nobody: "Nobody got this one! Add it to next year’s resolutions.",
    finaleRain: "🎆✨🥂⭐", winRain: "🎉🎊🎆🥂✨🏆", finaleSub: "Ten… nine… eight… Here comes the big finish.",
    gold: "Golden party hat", goldIcon: "🎩", finaleEnd: "Happy New Year!", wrap: "That’s a wrap! Happy New Year!", medal: "🥂",
    fx: { mode: "fireworks" }
  }),
  valentines: Object.assign({}, window.THEMES.movies, {
    id: "valentines", look: "movies", pack: true, holiday: true, name: "Valentine’s", brand: "Valentine’s Trivia", emoji: "💘",
    about: "Famous couples, love songs, rom-com moments, chocolates and candy hearts. Fun for couples, friends and Galentine’s.",
    avatars: ["💘", "💖", "💌", "🌹", "🍫", "🧸", "💐", "💍", "🦢", "🐧", "🦩", "🍓", "🥂", "🕯️", "💋", "😍", "🥰", "💑", "🏹", "👼", "🍰", "🧁", "🐝", "🦋"],
    defaultAv: "💘", face: "Pick your sweetheart face", faceShort: "a sweetheart face",
    lobbyH: "Love is in the air, and so is trivia!", count: n => `${n} sweethearts`,
    race: "The Race for Love", racer: "💘", finish: "🏁 HAPPILY EVER AFTER",
    pause: "Take five. Share a chocolate.", phonePause: "The host hit pause. Grab a chocolate!",
    breakLine: "Stretch your legs, grab a chocolate!", silly: "BE MINE!", sillyEmoji: "💘😍🤪",
    quickest: "Love at first sight", nobody: "Nobody got this one! It’s not you, it’s the question.",
    finaleRain: "💖✨💘⭐", winRain: "🎉💖💘🌹✨🏆", finaleSub: "The big finale. Will you accept this rose?",
    gold: "Golden rose", goldIcon: "🌹", finaleEnd: "Happy Valentine’s Day!", wrap: "That’s a wrap! Happy Valentine’s Day!", medal: "💘",
    fx: { e: "💖💕❤️💘", mode: "rise" }
  }),
  stpatricks: Object.assign({}, window.THEMES.movies, {
    id: "stpatricks", look: "movies", pack: true, holiday: true, name: "St. Patrick’s", brand: "St. Patrick’s Day Trivia", emoji: "☘️",
    about: "Shamrocks, leprechauns and a whole lot of green: Irish history and legends, parades, music and Ireland on screen.",
    avatars: ["☘️", "🍀", "🌈", "🪙", "🎩", "🧔", "🍺", "🥔", "🐑", "🏰", "🎻", "🪕", "🥁", "🐍", "🦊", "🌿", "💚", "🧚", "🐎", "⛰️", "🌊", "🥧", "🧀", "🐇"],
    defaultAv: "🍀", face: "Pick your lucky face", faceShort: "a lucky face",
    lobbyH: "Pull up a stool, the luck of the Irish is with you!", count: n => `${n} at the pub`,
    race: "The Race to the Rainbow", racer: "🌈", finish: "🏁 POT OF GOLD",
    pause: "Time out! Go find a four-leaf clover.", phonePause: "The host hit pause. Go find a four-leaf clover!",
    breakLine: "Stretch your legs, it’s a jig break!", silly: "SLÁINTE!", sillyEmoji: "☘️🍀🤪",
    quickest: "Luck of the Irish", nobody: "Nobody got this one! Blame the leprechaun.",
    finaleRain: "☘️✨🪙⭐", winRain: "🎉☘️🍀🪙🌈🏆", finaleSub: "The big finale. Fingers crossed, clovers out.",
    gold: "Pot of gold", goldIcon: "🪙", finaleEnd: "Sláinte! Happy St. Patrick’s Day!", wrap: "That’s a wrap! Happy St. Patrick’s Day!", medal: "☘️",
    fx: { e: "☘️🍀", mode: "fall" }
  }),
  oscars: Object.assign({}, window.THEMES.movies, {
    id: "oscars", look: "movies", pack: true, holiday: true, name: "Oscar Night", brand: "Oscar Night Trivia", emoji: "🏆",
    about: "The Academy Awards: Best Picture history, record-breakers, famous speeches, memorable moments, and this year’s race.",
    avatars: ["🏆", "🎬", "🎥", "⭐", "🌟", "🎞️", "🍿", "🥂", "👗", "🤵", "💎", "📸", "🎤", "🎻", "🎭", "🌹", "👑", "🕶️", "💃", "🕺", "✉️", "🎟️", "🎩", "🦄"],
    defaultAv: "🏆", face: "Pick your red-carpet face", faceShort: "a red-carpet face",
    lobbyH: "Walk the red carpet, the envelopes are sealed!", count: n => `${n} nominees`,
    race: "The Race for Gold", racer: "🏆", finish: "🏁 BEST PICTURE",
    pause: "We’ll be right back after these messages.", phonePause: "The host hit pause. Commercial break!",
    breakLine: "Commercial break! Refill the popcorn.", silly: "AND THE OSCAR GOES TO…", sillyEmoji: "🏆🎬🤪",
    quickest: "Fastest acceptance speech", nobody: "Nobody got this one! Cue the play-off music.",
    finaleRain: "✨🏆🎬⭐", winRain: "🎉✨🏆🌟🎬💎", finaleSub: "The envelope, please…",
    gold: "Golden statue", goldIcon: "🏆", finaleEnd: "And the winner is…", wrap: "That’s a wrap! Goodnight, Hollywood!", medal: "🏆",
    fx: { e: "✨⭐", mode: "fall" }
  }),
  easter: Object.assign({}, window.THEMES.movies, {
    id: "easter", look: "movies", pack: true, holiday: true, name: "Easter", brand: "Easter Trivia", emoji: "🐣",
    about: "Bunnies, eggs, chocolate and spring: Easter traditions around the world, candy, and springtime fun for the whole family.",
    avatars: ["🐣", "🐰", "🐇", "🥚", "🐥", "🌷", "🌸", "🌼", "🦋", "🐑", "🧺", "🍫", "🍬", "🥕", "🐝", "🌈", "🐞", "🦆", "🐸", "☀️", "🌻", "🍭", "🎀", "🐿️"],
    defaultAv: "🐰", face: "Pick your spring face", faceShort: "a spring face",
    lobbyH: "Hop on in, the egg hunt starts soon!", count: n => `${n} in the egg hunt`,
    race: "The Bunny Hop", racer: "🐇", finish: "🏁 THE GOLDEN EGG",
    pause: "Time out! Go find a hidden egg.", phonePause: "The host hit pause. Go find an egg!",
    breakLine: "Stretch your legs, grab a jelly bean!", silly: "HOPPY EASTER!", sillyEmoji: "🐰🐣🤪",
    quickest: "Quickest bunny", nobody: "Nobody got this one! Must be hidden in the grass.",
    finaleRain: "🌸✨🥚⭐", winRain: "🎉🌷🐣🥚🌸🏆", finaleSub: "The big finale. Baskets ready!",
    gold: "Golden egg", goldIcon: "🥚", finaleEnd: "Hoppy Easter!", wrap: "That’s a wrap! Happy Easter!", medal: "🐣",
    fx: { e: "🌸🌷🥚🌼", mode: "fall" }
  }),
  july4: Object.assign({}, window.THEMES.movies, {
    id: "july4", look: "movies", pack: true, holiday: true, name: "Fourth of July", brand: "Fourth of July Trivia", emoji: "🎇",
    about: "Fireworks, flags and the founding: American history, presidents, landmarks, cookouts and the big summer blockbusters.",
    avatars: ["🎇", "🎆", "🇺🇸", "🦅", "🗽", "🌭", "🍔", "🍉", "🥧", "🌽", "🎺", "🥁", "🏈", "⚾", "🧢", "🔔", "🚀", "🏖️", "🌞", "🍦", "🎈", "⭐", "🦬", "🐎"],
    defaultAv: "🎇", face: "Pick your cookout face", faceShort: "a cookout face",
    lobbyH: "Fire up the grill, the fireworks start soon!", count: n => `${n} at the cookout`,
    race: "The Parade Route", racer: "🎺", finish: "🏁 THE FIREWORKS",
    pause: "Time out! Flip the burgers.", phonePause: "The host hit pause. Grab another hot dog!",
    breakLine: "Stretch your legs, grab a popsicle!", silly: "LET FREEDOM RING!", sillyEmoji: "🎆🦅🤪",
    quickest: "Fastest sparkler", nobody: "Nobody got this one! Must’ve been the fireworks.",
    finaleRain: "🎆✨🎇⭐", winRain: "🎉🎆🎇⭐✨🏆", finaleSub: "Grand finale time. Light it up!",
    gold: "Gold star", goldIcon: "⭐", finaleEnd: "Happy Fourth of July!", wrap: "That’s a wrap! Happy Fourth!", medal: "🎇",
    fx: { mode: "fireworks" }
  }),
  halloween: Object.assign({}, window.THEMES.movies, {
    id: "halloween", look: "movies", pack: true, holiday: true, name: "Halloween", brand: "Halloween Trivia", emoji: "🎃",
    about: "Costumes, candy, haunted houses and spooky movies, with kid rounds full of friendly ghosts. Scary fun for the whole family.",
    avatars: ["🎃", "👻", "🦇", "🕷️", "🧛", "🧟", "🧙", "🧙‍♀️", "💀", "🕸️", "🐈‍⬛", "🍬", "🍭", "🍫", "🌕", "🦉", "🐺", "🧌", "👽", "🤖", "🦄", "🧚", "🏴‍☠️", "🪦"],
    defaultAv: "🎃", face: "Pick your costume", faceShort: "a costume",
    lobbyH: "Grab your candy bag, the haunted house is open!", count: n => `${n} trick-or-treaters`,
    race: "The Haunted Hayride", racer: "🧹", finish: "🏁 THE HAUNTED HOUSE",
    pause: "Time out! Check your candy.", phonePause: "The host hit pause. Check your candy bag!",
    breakLine: "Stretch your legs, trade some candy!", silly: "BOO!", sillyEmoji: "👻🎃🤪",
    quickest: "Quickest broomstick", nobody: "Nobody got this one! Spooky.",
    finaleRain: "🎃✨🦇⭐", winRain: "🎉🎃👻🍬🦇🏆", finaleSub: "The big finale. Don’t look behind you.",
    gold: "Full-size candy bar", goldIcon: "🍫", finaleEnd: "Happy Halloween!", wrap: "That’s a wrap! Happy Halloween!", medal: "🎃",
    fx: { e: "🦇🍂🕸️🍂", mode: "fall" }
  }),
  thanksgiving: Object.assign({}, window.THEMES.movies, {
    id: "thanksgiving", look: "movies", pack: true, holiday: true, name: "Thanksgiving", brand: "Thanksgiving Trivia", emoji: "🦃",
    about: "Turkey, pie and the parade: Thanksgiving history and food, football, the big balloons, and the best Thanksgiving episodes on TV.",
    avatars: ["🦃", "🥧", "🌽", "🍗", "🥔", "🍠", "🍂", "🍁", "🏈", "🎈", "🍎", "🥖", "🧀", "🫘", "🍷", "🧑‍🍳", "🛋️", "🐿️", "🦉", "🌾", "🎃", "🍯", "☕", "🙏"],
    defaultAv: "🦃", face: "Pick your dinner-table face", faceShort: "a dinner-table face",
    lobbyH: "Pull up a chair, dinner’s almost ready!", count: n => `${n} at the table`,
    race: "The Parade Route", racer: "🎈", finish: "🏁 DESSERT",
    pause: "Time out! Loosen your belt.", phonePause: "The host hit pause. Go get seconds!",
    breakLine: "Stretch your legs, go get seconds!", silly: "GOBBLE GOBBLE!", sillyEmoji: "🦃🥧🤪",
    quickest: "First to the pie", nobody: "Nobody got this one! Pass the gravy.",
    finaleRain: "🍂✨🥧⭐", winRain: "🎉🍂🦃🥧🍁🏆", finaleSub: "The big finale. Save room for dessert.",
    gold: "The wishbone", goldIcon: "🦴", finaleEnd: "Happy Thanksgiving!", wrap: "That’s a wrap! Happy Thanksgiving!", medal: "🦃",
    fx: { e: "🍂🍁", mode: "fall" }
  })
});
/* Christmas sits under 🎉 Holidays too (where there are other holidays to group it with). */
window.THEMES.xmas.holiday = true;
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
  seasonFx(t);
  return t;
};
/* A theme's moving background (t.fx): emoji drifting down (fall) or up (rise), or fireworks. One layer behind
   everything, built once per theme so redraws don't restart it. Off for people who ask for less motion. */
let fxTheme = null;
function seasonFx(t) {
  const want = t.fx ? t.id : "";
  if (want === fxTheme) return;
  fxTheme = want;
  let el = document.getElementById("seasonFx");
  if (!t.fx) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "seasonFx"; el.setAttribute("aria-hidden", "true"); document.body.prepend(el); }
  el.className = "season-fx " + (t.fx.mode || "fall") + " fx-" + t.id;
  if (t.fx.mode === "fireworks") {
    el.innerHTML = Array.from({ length: 7 }, (_, i) =>
      `<i style="left:${8 + ((i * 29) % 84)}%;top:${10 + ((i * 17) % 45)}%;animation-delay:-${(i * 0.83).toFixed(2)}s;--s:${(2.2 + (i % 3) * 0.6).toFixed(2)}" class="c${i % 3}"></i>`).join("");
    return;
  }
  const set = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(t.fx.e)].map(s => s.segment) : Array.from(t.fx.e);
  el.innerHTML = Array.from({ length: 16 }, (_, i) =>
    `<span style="left:${(i * 41 + 7) % 100}%;animation-duration:${14 + (i % 6) * 2}s;animation-delay:-${((i * 2.3) % 20).toFixed(1)}s;font-size:${1.3 + (i % 4) * 0.45}rem">${esc(set[i % set.length])}</span>`).join("");
}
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
