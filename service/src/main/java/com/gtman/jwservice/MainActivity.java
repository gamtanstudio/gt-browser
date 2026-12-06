package com.gtman.jwservice;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** JW 봉사 — 봉사 도구 화면 (GT 홈과 같은 svc.js 사용) */
public class MainActivity extends Activity {

    private WebView web;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().setStatusBarColor(Color.parseColor("#0E1116"));
        getWindow().setNavigationBarColor(Color.parseColor("#0E1116"));

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0E1116"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        web.setVerticalScrollBarEnabled(false);
        web.addJavascriptInterface(new Bridge(), "GT");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                openUrl(r.getUrl().toString());
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/service.html");
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) Updater.check(this);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (web != null) web.evaluateJavascript("window.onAppPause&&window.onAppPause()", null);
    }

    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript("window.onBack?window.onBack():''", v -> {
            if (!"\"1\"".equals(v)) moveTaskToBack(true);
        });
    }

    /** GT 브라우저가 있으면 거기서, 없으면 기본 브라우저로 */
    private void openUrl(String url) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            i.setClassName("com.gtman.browser", "com.gtman.browser.MainActivity");
            startActivity(i);
        } catch (Exception e) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (Exception ignored) {
            }
        }
    }

    public class Bridge {
        @JavascriptInterface
        public void open(String url) {
            runOnUiThread(() -> openUrl(url));
        }

        @JavascriptInterface
        public void openExt(String url) {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Exception e) {
                    openUrl(url);
                }
            });
        }

        @JavascriptInterface
        public void keepAwake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** JW Library로 열기 — 안 되면 브라우저로 */
        @JavascriptInterface
        public void openJW(String jwl, String fallback) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(jwl));
                    i.setPackage("org.jw.jwlibrary.mobile");
                    startActivity(i);
                } catch (Exception e) {
                    openUrl(fallback);
                }
            });
        }
    }
}
