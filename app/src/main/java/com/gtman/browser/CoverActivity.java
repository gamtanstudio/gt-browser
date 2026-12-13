package com.gtman.browser;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.File;
import java.io.FileInputStream;

/** GT 커버 — 플립 커버 화면용 카드 화면 (성구·연구 / 오늘 촬영 / 새 소식 / 전화 / 튜브 / 뮤직) */
public class CoverActivity extends Activity {
    private WebView web;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().setStatusBarColor(Color.parseColor("#0E1116"));
        getWindow().setNavigationBarColor(Color.parseColor("#0E1116"));
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0E1116"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setTextZoom(100);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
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
        web.loadUrl("file:///android_asset/cover.html");
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.evaluateJavascript("window.onShow&&onShow()", null);
    }

    private void openUrl(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (Exception ignored) {
        }
    }

    private Class<?> svc(String target) {
        return "music".equals(target) ? MusicPlaybackService.class : TubePlaybackService.class;
    }

    public class Bridge {
        /** 튜브·뮤직 재생 조작: c = play / pause / next / prev */
        @JavascriptInterface
        public void cmd(String target, String c) {
            runOnUiThread(() -> {
                try {
                    startService(new Intent(CoverActivity.this, svc(target)).setAction("cmd").putExtra("c", c));
                } catch (Exception ignored) {
                }
            });
        }

        /** 튜브·뮤직 화면 열기 */
        @JavascriptInterface
        public void open(String target) {
            runOnUiThread(() -> {
                try {
                    Class<?> c = "music".equals(target) ? MusicActivity.class : TubeActivity.class;
                    startActivity(new Intent(CoverActivity.this, c).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                } catch (Exception ignored) {
                }
            });
        }

        /** 지금 재생 중인 곡/영상 ({"t","a","p","ts"}) */
        @JavascriptInterface
        public String now(String target) {
            try {
                File f = new File(getFilesDir(), "now_" + ("music".equals(target) ? "music" : "tube") + ".json");
                if (!f.exists()) return "";
                byte[] b = new byte[(int) f.length()];
                try (FileInputStream in = new FileInputStream(f)) {
                    int n = 0;
                    while (n < b.length) {
                        int r = in.read(b, n, b.length - n);
                        if (r < 0) break;
                        n += r;
                    }
                }
                return new String(b, "UTF-8");
            } catch (Exception e) {
                return "";
            }
        }

        @JavascriptInterface
        public void url(String u) {
            runOnUiThread(() -> openUrl(u));
        }

        /** JW 봉사 앱 열기 */
        @JavascriptInterface
        public void jw() {
            runOnUiThread(() -> {
                try {
                    Intent i = getPackageManager().getLaunchIntentForPackage("com.gtman.jwservice");
                    if (i != null) startActivity(i);
                } catch (Exception ignored) {
                }
            });
        }

        /** 전화 걸기 화면 */
        @JavascriptInterface
        public void dial(String num) {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_DIAL, Uri.parse("tel:" + num)));
                } catch (Exception ignored) {
                }
            });
        }
    }
}
