# Movie Time for Fire TV and Google TV

A small Android TV app that opens the live game (movietimetriviatime.com) full screen. The game is the website,
so website updates reach the app without a new release. The app only adds what a TV browser can't do:

- the Studio IV opening on launch (`app/src/main/assets/intro.html`, about 4.5 seconds; any button skips it; open it
  in a browser to preview)
- a tile on the TV's home screen (`app/src/main/res/drawable-*/banner.png`, drawn from `art/banner.html`)
- sound without pressing a button first, and no screensaver during a game
- the remote's Back button (the page closes what's open; a game with players asks before leaving)
- the remote's colored buttons (answer A–D for the "play on this screen" player) and play/pause, fast-forward, rewind
- a "Can't reach the game" screen with Try again when there's no internet
- only movietimetriviatime.com pages open; other sites don't

The two builds differ only in the tag they add to the browser's user agent: `MovieTimeApp/1.0 (firetv)` for Amazon
and `(googletv)` for Google Play. The website sees it and hides the price and the Stripe checkout (store apps
can't sell PRO that way). PRO is unlocked with a code bought on the website or a screener pass: the TV shows a QR
code for `link.html`, the phone enters the email and restore code, and the TV unlocks by itself. In a normal browser,
`movietimetriviatime.com/?app=firetv` shows the same app version of the page for testing.

## Test builds

GitHub builds the app whenever `tv-app/` changes and puts two test builds on the
[tv-app-test pre-release](https://github.com/chaunceyhoyt/christmas-trivia/releases/tag/tv-app-test).
They install as "Movie Time (test)", next to the store version.

**Fire TV:**
1. Settings → My Fire TV → About: select the device name 7 times to turn on Developer options.
2. Install **Downloader** (by AFTVnews) from the Amazon Appstore.
3. Settings → My Fire TV → Developer options → Install unknown apps → turn on Downloader.
4. In Downloader, enter
   `https://github.com/chaunceyhoyt/christmas-trivia/releases/download/tv-app-test/movie-time-firetv-test.apk`
   and install.

**Google TV (Chromecast with Google TV, Google TV Streamer, Sony, TCL, Hisense...):**
1. Settings → System → About: select "Android TV OS build" 7 times to turn on developer mode.
2. Install **Downloader** from Google Play.
3. Settings → Apps → Security & restrictions → Unknown sources → turn on Downloader.
4. In Downloader, enter
   `https://github.com/chaunceyhoyt/christmas-trivia/releases/download/tv-app-test/movie-time-googletv-test.apk`

**What to check on the TV:** arrows and OK on every screen, Back (closes windows; asks before leaving a game with
players), sound starts without a button press, no screensaver during a long question, a full game with two phones,
"play on this screen" with the remote's colored buttons and with a game controller, Unlock PRO with your phone, and
turning Wi-Fi off and on (Try again).

## Store builds and the upload key

Store builds are signed with an upload key that only the owner keeps. Losing it means the app can't be updated
(Google can reset an upload key; Amazon can't), so keep a backup with your other secrets.

1. Make the key once, on your PC (Java's `keytool` comes with Android Studio or any JDK):
   ```
   keytool -genkeypair -v -keystore movie-time-upload.jks -alias movietime -keyalg RSA -keysize 2048 -validity 10000
   ```
2. In GitHub: the repository → Settings → Secrets and variables → Actions → New repository secret. Add:
   - `TV_KEYSTORE_BASE64`: the key file as base64 (PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("movie-time-upload.jks"))`)
   - `TV_KEYSTORE_PASSWORD`, `TV_KEY_ALIAS` (`movietime`), `TV_KEY_PASSWORD`
3. Run the "Build TV app" workflow (Actions tab → Build TV app → Run workflow). The run's **store-builds**
   download has `movie-time-firetv.apk` for Amazon and `movie-time-googletv.aab` for Google Play.

For each new store release, raise `versionCode` (and `versionName`) in `app/build.gradle.kts`.

## Building on your own computer

Open `tv-app/` in Android Studio, or run `gradlew assembleAmazonDebug assembleGoogleDebug`. The test builds use the
`debug.keystore` in this folder (a throwaway key, so each test build installs over the last one).
