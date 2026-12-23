package com.movietimetriviatime.tv;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * Movie Time on the TV: the live game website, full screen.
 *
 * The game itself is the website, so website updates reach the app with no new release. The app adds what a TV
 * browser can't: a home-screen tile, sound without a key press, no screensaver mid-game, the remote's Back,
 * colored and media buttons passed to the page, and a friendly screen when there's no internet.
 *
 * On launch the Studio IV opening (assets/intro.html) plays on top while the game loads underneath, then fades away.
 * Any button skips it; Back during it closes the app. The game holds its sound until the opening is over.
 *
 * The page knows it's in the app from the user agent ("MovieTimeApp/1.0 (firetv)" or "(googletv)"): it then hides
 * the price and the checkout, which store apps can't use, and offers "unlock with your phone" instead.
 */
public class MainActivity extends Activity {
    private static final String HOST = "movietimetriviatime.com";
    private static final String START = "https://" + HOST + "/?app=" + BuildConfig.APP_TAG;
    private static final int BG = Color.rgb(0x1a, 0x0a, 0x10);

    private WebView web;
    private View offline;
    private Button retry;
    private boolean failed, pageReady;
    private FrameLayout root;
    private WebView intro;          // the opening, while it's on screen
    private boolean introOver;
    private final Handler handler = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        root = new FrameLayout(this);
        root.setBackgroundColor(BG);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);                 // keeps PRO unlocked between visits, like a browser
        s.setMediaPlaybackRequiresUserGesture(false); // sound and clips play without a key press first
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(false);           // links that open a new tab open here instead
        s.setUserAgentString(s.getUserAgentString() + " MovieTimeApp/" + BuildConfig.VERSION_NAME.replaceAll("[^0-9.]", "")
                + " (" + BuildConfig.APP_TAG + ")");
        web.setBackgroundColor(BG);
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new WebChromeClient());
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        offline = buildOffline();
        offline.setVisibility(View.GONE);
        root.addView(offline, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        if (state == null) {
            startIntro();
            web.loadUrl(START + "&intro=1");
        } else if (web.restoreState(state) == null) web.loadUrl(START);
        web.requestFocus();
    }

    /* ---------- the opening ---------- */

    private void startIntro() {
        intro = new WebView(this);
        WebSettings s = intro.getSettings();
        s.setJavaScriptEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        intro.setBackgroundColor(Color.BLACK);
        intro.setFocusable(false);
        intro.setWebViewClient(new WebViewClient() {
            /** The opening ends by going to "intro:done". */
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if ("intro".equals(r.getUrl().getScheme())) { introOver = true; maybeEndIntro(); }
                return true;
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError err) {
                if (r.isForMainFrame()) endIntro();
            }
        });
        root.addView(intro, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        intro.loadUrl("file:///android_asset/intro.html");
        /* Safety nets: the opening is 4.5 seconds; never hold the game back much longer than that. */
        handler.postDelayed(() -> { introOver = true; maybeEndIntro(); }, 6500);
        handler.postDelayed(this::endIntro, 12000);
    }

    /** The opening is over and the game has loaded (or couldn't): fade the opening away. Its last frame is black,
     *  so the game fades in out of the black. */
    private void maybeEndIntro() {
        if (intro != null && introOver && (pageReady || failed)) endIntro();
    }

    private void endIntro() {
        if (intro == null) return;
        final WebView v = intro;
        intro = null;
        v.animate().alpha(0f).setDuration(450).withEndAction(() -> { root.removeView(v); v.destroy(); });
        web.evaluateJavascript("window.mtAppIntroDone&&mtAppIntroDone()", null); // the game turns its sound on
        if (failed) showOffline(true);
        else web.requestFocus();
    }

    /* ---------- the remote ---------- */

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        boolean press = e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0;
        if (intro != null) {   // during the opening: Back closes the app, anything else skips to the game
            if (press && k == KeyEvent.KEYCODE_BACK) finish();
            else if (press) { introOver = true; intro.evaluateJavascript("window.skipIntro&&skipIntro()", null); maybeEndIntro(); }
            return true;
        }
        if (k == KeyEvent.KEYCODE_BACK) {
            if (press) back();
            return true;
        }
        String js = pageKey(k);
        if (js != null) {
            if (press && offline.getVisibility() != View.VISIBLE) web.evaluateJavascript(js, null);
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    /** Back closes what's open in the game; in a game with players a second Back leaves. The page decides. */
    private void back() {
        if (offline.getVisibility() == View.VISIBLE) { finish(); return; }
        web.evaluateJavascript("(function(){try{return window.mtAppBack?mtAppBack():'none'}catch(e){return 'none'}})()", r -> {
            String a = r == null ? "" : r;
            if (a.contains("stay")) return;
            if (a.contains("none") && web.canGoBack()) { web.goBack(); return; }
            finish();
        });
    }

    /** Buttons a TV browser often doesn't pass to the page, sent as the keys the game already listens for. */
    private static String pageKey(int k) {
        switch (k) {
            case KeyEvent.KEYCODE_PROG_RED: return key("ColorF0Red", 403);       // answer A
            case KeyEvent.KEYCODE_PROG_BLUE: return key("ColorF3Blue", 406);     // answer B
            case KeyEvent.KEYCODE_PROG_GREEN: return key("ColorF1Green", 404);   // answer C
            case KeyEvent.KEYCODE_PROG_YELLOW: return key("ColorF2Yellow", 405); // answer D
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
            case KeyEvent.KEYCODE_MEDIA_PLAY:
            case KeyEvent.KEYCODE_MEDIA_PAUSE: return key("p", 80);              // pause
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD:
            case KeyEvent.KEYCODE_MEDIA_NEXT: return key("PageDown", 34);        // next
            case KeyEvent.KEYCODE_MEDIA_REWIND:
            case KeyEvent.KEYCODE_MEDIA_PREVIOUS: return key("PageUp", 33);      // back a step
            default: return null;
        }
    }

    private static String key(String name, int code) {
        return "document.dispatchEvent(new KeyboardEvent('keydown',{key:'" + name + "',keyCode:" + code + ",bubbles:true}))";
    }

    /* ---------- pages and errors ---------- */

    private class Client extends WebViewClient {
        /** The game's own pages open here. Other sites don't: many TVs have no browser, and the stores don't want
         *  the app sending people off to pay. */
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            String h = u.getHost();
            return !("https".equals(u.getScheme()) && h != null && (h.equals(HOST) || h.equals("www." + HOST)));
        }

        @Override
        public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError err) {
            if (r.isForMainFrame()) { failed = true; showOffline(true); maybeEndIntro(); }
        }

        @Override
        public void onPageFinished(WebView v, String url) {
            if (!failed) { pageReady = true; showOffline(false); }
            maybeEndIntro();
        }

        /** The browser engine crashed or was stopped to free memory: start fresh instead of closing the app. */
        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            recreate();
            return true;
        }
    }

    private View buildOffline() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackgroundColor(BG);
        TextView title = text(getString(R.string.offline_title), 40, Color.rgb(0xff, 0x5a, 0x1f));
        TextView body = text(getString(R.string.offline_text), 22, Color.rgb(0xf4, 0xec, 0xd8));
        retry = new Button(this);
        retry.setText(R.string.offline_retry);
        retry.setTextSize(TypedValue.COMPLEX_UNIT_SP, 22);
        retry.setAllCaps(false);
        retry.setFocusable(true);
        retry.setOnClickListener(v -> {
            failed = false;
            showOffline(false);
            web.loadUrl(START);
        });
        LinearLayout.LayoutParams gap = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        gap.topMargin = dp(24);
        box.addView(title);
        box.addView(body, gap);
        box.addView(retry, gap);
        return box;
    }

    private TextView text(String s, int sp, int color) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        t.setPadding(dp(48), 0, dp(48), 0);
        return t;
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private void showOffline(boolean show) {
        offline.setVisibility(show ? View.VISIBLE : View.GONE);
        if (intro != null) return;   // the opening is still on top; focus moves when it ends
        if (show) retry.requestFocus();
        else web.requestFocus();
    }

    /* ---------- lifecycle ---------- */

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        if (intro != null) intro.destroy();
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
