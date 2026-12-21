# Movie Time Trivia

The brand is **Movie Time**. Each theme adds its own line: "Movie Time Trivia" (the VCR look), "Movie Time: Christmas Trivia",
"Movie Time: Sci-Fi Trivia" and so on. The office edition (`office.html`) keeps its old name, "Rewind".

A Christmas movie trivia night styled like Grandma’s over-decorated living room.

**Run it from your own computer** (media on your own drive, phones join from any network): see [LOCAL-SETUP.md](LOCAL-SETUP.md).

It has three screens:

| Screen | Who uses it | Page |
| --- | --- | --- |
| Big screen | The laptop connected to the TV. It shows questions, keeps score, runs the autopilot and plays the sounds. | `screen.html` |
| Player | Every guest's phone. They scan the QR code, pick a name and a Christmas avatar (or snap their own face) and tap answers. | `play.html` |
| Host controller | Your phone. Builds the round playlist, pauses, skips and fixes scores. | `host.html` |

There are 395 questions in 28 rounds: 12 regular rounds, a 5-second speed round, Grandma’s Music Box (name the carol), 8 surprise rounds, 3 kid rounds, and 3 picture/sound/video rounds that use files you add.

## Put it on GitHub Pages (one time)

1. Sign in at [github.com](https://github.com) and click **New repository**. Name it `christmas-trivia` and make it **Public**. Don't add a README.
2. Upload the files. Pick one way:
   - **Drag and drop:** on the new repo's page, click **uploading an existing file**. Drag in everything from this folder, including the `assets` folder. Then click **Commit changes**.
   - **Git:** this folder is already a git repository with a commit. Run:
     ```bash
     git remote add origin https://github.com/YOUR-USERNAME/christmas-trivia.git
     git push -u origin main
     ```
3. In the repo, go to **Settings → Pages**. Under **Branch**, pick `main` and `/ (root)`, then click **Save**.
4. Wait about a minute. Your game will be at `https://YOUR-USERNAME.github.io/christmas-trivia/`.

## Office party edition (Christmas only, runs from any browser)

`office.html` is a work-friendly version for a company party:

- Christmas theme only (no Movie Night, no theme switch).
- No picture, sound or video rounds, so it needs no media files or party computer.
- A few questions with swearing are left out.
- It keeps its own game, separate from the home game, even in the same browser.

Open it on the computer hooked up to the screen. Nothing to install:

**https://chaunceyhoyt.github.io/christmas-trivia/office.html**

Guests scan the QR code on the screen with their phones (company Wi-Fi or their own data both work). The host scans **Host QR**. Everything else works like the home version: Play now, the host controller, surprise rounds, party games and the finale.

Test it on the company computer a day before. It needs to reach `github.io`, `supabase.co` (the live connection between the screen and the phones), `fonts.googleapis.com`, and `giphy.com` for GIF Wrapped. If a company firewall blocks Supabase, the screen shows **Connecting…** at the bottom and phones can't join.

## The public site (paid edition) and theme packs

The home page (`index.html`) is the TV lobby of the public, paid edition: **https://movietimetriviatime.com/** (the old github.io address forwards there)
The old `beta.html` link forwards there. `screen.html` is the family home edition (everything unlocked, picture and video
rounds from your own media) and `office.html` stays exactly as it was.

- Five themes: Movie Time, Christmas, plus six add-on packs marked **PRO**: 🚀 Sci-Fi, 🦸 Superheroes, 🎨 Animation, ⚡ Anime, 🎃 Horror, 💘 Rom-Coms.
- The lobby has just **▶ Start game**, **Host controller** and (free) **⭐ Upgrade to PRO**. Start game opens
  **Pick your trivia** (theme tiles and Kid mode). Locked themes and the locked host controller open the upgrade window.
- **Free** (the default): up to **8 players**, Movie Night all year, Christmas during December, 4-round games (the last
  one the double-points finale, then the awards). No host controller, no choosing rounds. Extra phones see "This game is full".
- **PRO** (one-time $3.99): up to **50 players**, host controller, choosing rounds, full-length games, surprise rounds,
  every pack. Bought with **⭐ Upgrade to PRO**; see "Selling PRO (Stripe)" below.
- No picture, sound or video rounds (there are no media files on GitHub Pages). Its saved game is kept apart from the home game.
- Each pack has the same lineup as Movie Night: 8 topic rounds, quotes, emoji, Name That Year, Lightning Round,
  a double-points finale, Sudden Death tiebreakers, 5 surprise rounds, 2 kid rounds and the 3 party games
  (draw, GIF, fibs), with about 280 questions. Every round plays 10 random questions, so games stay fresh.
- The pack questions are **not in this repo**: they live in the `rewind_packs` table in Supabase and are sent only
  to unlocked TVs (`assets/pro.js` loads them). Each row is the pack's JavaScript (same format as `questions-movies.js`).
  Pack wording (lobby lines, awards, avatars) lives in `THEMES` in `assets/net.js`; pack colors are the
  `body.pack-<id>` rules in `assets/style.css`.
- Extra questions for the Christmas and Movie Night rounds are in `assets/questions-more.js` (more variety, same rounds).

## Selling PRO (Stripe)

How it works:
1. In the beta lobby, **⭐ Upgrade to PRO** shows a QR code. The buyer scans it and pays on their phone (Stripe Checkout:
   Apple Pay, Google Pay or a card).
2. Stripe tells the `rewind-stripe-webhook` function, which records the purchase under the buyer's email. The TV checks
   every 3 seconds and unlocks by itself. If the webhook is late or misconfigured, the TV's check also asks Stripe directly
   (every ~12 seconds), so a buyer is never left waiting. The phone lands on `unlocked.html`, which shows the **restore code**
   (it's also on the Stripe receipt).
3. On another TV: **⭐ Upgrade to PRO → Already bought it?** with the email and restore code.
4. One purchase works on **5 TVs**. A 6th pushes out the one used least recently (nobody gets locked out).
   **Manage → Lock this TV** frees a spot.

Server parts (Supabase project `movie-time`, `jxmekwjkfwigbrdjqruq`, its own free project, separate from other apps):
- Edge functions (code in `supabase/functions/`): `rewind-pro` (checkout, unlock check, restore, packs),
  `rewind-stripe-webhook` (Stripe calls it), `rewind-admin` (owner tools: upload a pack, give a free unlock).
- Tables, all private to the functions: `rewind_purchases`, `rewind_checkouts`, `rewind_devices`, `rewind_packs`,
  `rewind_restore_fails` (8 wrong restore tries per email per hour), `rewind_admin_keys`.

Switching payments on (do it in **test mode** first):
1. Stripe dashboard → **Product catalog → Add product**: "Movie Time Trivia PRO", one-time, $3.99. Copy the **price ID** (`price_…`).
2. **Developers → Webhooks → Add endpoint**:
   `https://jxmekwjkfwigbrdjqruq.supabase.co/functions/v1/rewind-stripe-webhook`, events
   `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Copy its **signing secret** (`whsec_…`).
3. Supabase dashboard → **Edge Functions → Secrets**, add: `STRIPE_SECRET_KEY` (`sk_test_…`, from Developers → API keys),
   `STRIPE_WEBHOOK_SECRET` (`whsec_…`) and `STRIPE_PRICE_ID` (`price_…`). Never put these in the repo.
4. Stripe → **Settings → Customer emails**: turn on **Successful payments**, so buyers get the receipt with their restore code.
5. Test with card `4242 4242 4242 4242`, any future date, any CVC. When it works, repeat 1–3 with the live-mode values.

Giving someone PRO for free: make a promotion code in Stripe (checkout accepts them), or a "comp" purchase with the
`rewind-admin` function (`{"action":"comp","email":"…"}`), which returns a restore code.

## About page and contact form

`about.html` explains where the game came from and has a form for suggestions and bug reports. It's linked from the
landing page, the free-version note on the big screen and the phone footer.

Messages go to the `rewind-feedback` edge function. Bots are filtered with a hidden field and a limit of 6 messages an hour per
connection. Every message is saved in the `rewind_feedback` table (Supabase → Table Editor), so nothing is lost.

To also get each message by email (one time, about 5 minutes):
1. Make a free account at resend.com → **API Keys → Create API key**.
2. Supabase dashboard → **Edge Functions → Secrets**, add:
   - `RESEND_API_KEY`: the key from step 1
   - `FEEDBACK_TO`: the email address that should receive the messages
3. That's it. Replies go straight to the sender when they left their email. Without your own domain, Resend only delivers to
   the address you signed up with, so use that one for `FEEDBACK_TO`.

## Players who lose their place

If a phone forgets who it is (private tab, QR-scanner browser, iPhone clearing storage), the player used to come back as a new
person, so their points were split across several copies of their name. Now the phone keeps its identity in four places
(local storage, session storage, a cookie and the page address), and if someone joins with a name that's already in the game,
the phone asks "Is that you?". "Yes, that's me" takes over the old player, points and all; otherwise they pick another name.

## Big games and Supabase limits

Every game runs over Supabase Realtime, and every message counts against the project's plan
(Free: 100 messages/second and 200 connections for the whole project; Pro: 500/s and 500; Pro without spend cap: 2,500/s and 10,000).
- Phones send to the TV's inbox (`xmas-CODE-in`) with an HTTP request, so an answer is delivered once instead of to every phone.
  If that request fails, the phone falls back to its live connection.
- The TV spaces out routine updates as the game grows (every 120 ms with a few players, up to every 2 s with 50); a new
  question, phase or round always goes out at once. A heartbeat goes out every 5 s.
- Measured with 50 players: about 13 messages/s idle in the lobby and about 80–105/s at the busiest moment of a question
  (it was 340/s and 1,400/s before).

## Party night

1. On the TV laptop, open `https://YOUR-USERNAME.github.io/christmas-trivia/screen.html`. Click once anywhere to turn on sound, then press F11 for full screen.
2. Click **Host controller** on the big screen and scan that QR code with **your** phone. It contains the host PIN, so close it before guests look.
3. Guests scan the big QR code on the TV, type a name and pick an avatar. Their ornament shows up on the TV.
4. On your phone, tap rounds to add them to the **playlist** (or **Add all unplayed**), then tap **Start the show**.
5. With **Autopilot** on, the game runs itself: round intro, reading time, 20-second timer, avatars land on their answers, reveal, next question, scoreboard, next round in the playlist. Go refill the eggnog. **Pause** freezes everything.
6. With Autopilot off, the big red button moves things along (the timers still lock answers on their own).

Turn on **Surprise rounds** and a surprise round sneaks in between playlist rounds now and then. **Kid mode** gives everything at least 30 seconds, shows the kid rounds first, and the kid rounds have silly “Jingle Jiggle” breaks.

Each round plays a random 10 of its questions (picture, sound and clip rounds play 12), easiest first. The game remembers what it has asked, even across new games, so replaying a round brings new questions until its set runs out.

If the TV laptop reloads, the game picks up where it left off. **New game** at the bottom of the big screen starts over. Keyboard on the TV laptop: Space next, ← back, P pause, S scores, A surprise round, H host QR, M mute.

## Scoring

- Every question shows its difficulty: **Easy** 100, **Medium** 200, **Hard** 300.
- **Speed bonus:** answer instantly and you double it. It shrinks to nothing as the timer runs out.
- **Snowball streak:** 3 right in a row adds +50, 4 adds +100, up to +250 a question. A miss melts it.
- **Golden ornament:** one random question per round is worth double.
- The Final Reel and Yippee-Ki-Yay are double points. Rudolph and Wet Bandits take points for wrong answers, the Grinch steals from the leader, Turbo Time gives the fastest right answer +200, Snow Day pays 25 just for answering. Kid rounds never take points away.
- Use **−100 / +100** next to any player on the host controller for dares, ties or arguments.

### Fixing scores and saved games

- **Change a score:** on the host controller, use **−100 / +100**, or tap a player’s score to type a new one.
- **Undo the last question:** “Undo the points from …” takes back everything the last question gave or took (for a wrong answer key or a glitch).
- **Reset everyone’s score to 0:** keeps the players, clears the points. Tap twice to confirm.
- **Saved games:** the big screen keeps the game in its browser, so a refresh or a browser crash loses nothing. When you run it with `Start party.bat`, the party computer also keeps a copy of every game in `party/saves` (the last 20). If the browser loses everything or someone clicks **New game** by mistake, use **Restore** at the bottom of the big screen, or **Saved games** on the host controller. The game comes back at intermission with the same code, so phones reconnect by themselves, and the host controller follows it.

## Themes, Play now and game controllers

**Themes.** The lobby (and the host phone) has a theme switch: **🎬 Movie Night**, all kinds of movies, and **🎄 Christmas**. The theme changes the questions, the party games, the surprise rounds, the kid rounds, the avatars, the GIF searches and the whole look. Movie Night questions are in `assets/questions-movies.js`. Christmas questions are in `assets/questions.js`. A new theme is a new questions file, one entry in `THEMES` in `assets/net.js`, and a few lines of CSS under `body.theme-<name>`.

**Play now.** Press **▶ Play now** in the lobby (or on the host phone) and the game builds a whole night by itself: a mix of trivia rounds, a picture/sound/clip round if you have the files, a speed round, party games when 3 or more people are playing, surprise rounds, and the final round. Then the finale ceremony. No host needed. In kid mode it picks kid rounds and a drawing game.

**Choose rounds on the TV.** **Choose rounds** in the lobby, **Choose a round** at intermission, the **Rounds** button at the bottom, or the **R** key opens a list of every round. Pick one to play it now.

**Game controller.** Plug in or pair any standard controller (Xbox, PlayStation, Switch Pro, 8BitDo…) with the computer running the big screen and press a button once so the browser notices it.

| Button | Does |
| --- | --- |
| D-pad or left stick | Move the highlight between buttons on the TV |
| A (✕ on PlayStation) | Press the highlighted button (or "next" if nothing is highlighted) |
| B (○) | Close the round list or scores |
| Y (△) | Open the round list |
| Start / Options | Pause or resume |
| View / Share | Show or hide scores |
| LB / RB | Back / next |

**Play on this screen (no phones).** If nobody joins, press **🎮 Play on this screen** in the lobby. Each press adds a screen player, up to 4 (**− Remove one** takes the last one off). Player 1 uses controller 1, the keys **1–4**, or a mouse click on an answer. Players 2–4 use controllers 2–4. During a question, **A B X Y** (✕ ○ □ △ on PlayStation) pick answers **A B C D**; the other buttons work as usual. Screen players and phone players can play together. Drawing, GIF and fib games need phones, so Play now leaves them out when only screen players are in.
| X (□) | Replay the sound or clip |

The arrow keys and Enter do the same in the lobby, at intermission and in the round list.

## Party games and the finale

- **Draw the Halls:** everyone picks one of three Christmas movies on their phone and draws it. The TV replays each drawing and everyone guesses. Artists get 100 for each correct guess. Ends with Grandma’s Fridge.
- **GIF Wrapped:** everyone answers a funny prompt with a Christmas GIF (plus an optional caption), then votes for the funniest. 100 points per vote, +200 for Best in Show. Searches are locked to Christmas GIFs and rated PG (G in kid mode).
- **Fa-La-La Lies:** an obscure Christmas movie fact appears with a blank. Everyone types a believable fake answer, then everyone tries to pick the real one. Find the truth: +300. Every person your fib fools: +150.
- **Finale ceremony:** silly awards for the night, then the podium. Start it from the host controller after your last round.

### Turn on GIF Wrapped (one time, about 5 minutes)

1. Go to [developers.giphy.com/dashboard](https://developers.giphy.com/dashboard/) and sign up (free).
2. Click **Create an App**, choose **API**, and give it any name and description.
3. Copy the **API key** it shows you.
4. On GitHub, open `assets/config.js`, click the pencil to edit, and paste the key between the quotes on the `giphyKey: ""` line. Commit the change.

The key is meant to be used from web pages, like the Supabase key. Until it's added, GIF Wrapped shows "needs GIPHY key" on the host controller.

## Sounds, music, pictures and video

Every sound has a built-in stand-in. To use real Christmas sound effects and background music, drop MP3s into `assets/sounds/` with the names in [assets/sounds/README.md](assets/sounds/README.md).

The Frame Game, Soundbites and Clip Show rounds need your own files in `assets/media/`. See [assets/media/README.md](assets/media/README.md) for the file names. Grandma’s Music Box needs nothing: the TV plays the carols itself.

## How it works

The pages are static files. Live play goes through Supabase Realtime broadcast channels on your Supabase project. Nothing is written to its database. The connection settings are in `assets/config.js`. That key is the public "anon" key, which is designed to be visible in web pages. Your database tables are protected by row level security, not by keeping this key secret. Photo avatars are shrunk to a small circle on the phone and only kept on the big screen.

To change questions, edit `assets/questions.js`. Each question is `[question, right answer, [three wrong answers], optional note]`, and each round has a `tough` string with one digit (1–3) per question.
