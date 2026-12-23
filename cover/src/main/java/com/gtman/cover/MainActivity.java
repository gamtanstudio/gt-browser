package com.gtman.cover;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;


/** GT 커버 — 플립 커버 화면용 카드 화면 (성구·연구 / 오늘 촬영 / 새 소식 / 전화 / 튜브 / 뮤직) */
public class MainActivity extends Activity {
    private static final String GTB = "com.gtman.browser";
    private static MainActivity live;
    private static final int PICK = 7;
    private WebView web;
    private ValueCallback<Uri[]> fileCb;

    /** 재생 소식이 오면 화면 바로 고침 */
    static void ping() {
        MainActivity a = live;
        if (a == null || a.web == null) return;
        a.runOnUiThread(() -> a.web.evaluateJavascript("window.loadNow&&loadNow()", null));
    }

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
        web.setWebChromeClient(new WebChromeClient() {
            /** 액자 사진 고르기 */
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try {
                    startActivityForResult(p.createIntent(), PICK);
                } catch (Exception e) {
                    fileCb = null;
                    return false;
                }
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (u.startsWith("file:///android_asset/")) return false;   // 앱 안 화면끼리는 그대로 이동
                openUrl(u);
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/home.html");
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != PICK || fileCb == null) return;
        fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
        fileCb = null;
    }

    /** 뒤로: 열린 목록 닫기 → 앞 화면 → 앱 나가기 */
    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript("window.onBack?window.onBack():''", v -> {
            if ("\"1\"".equals(v)) return;
            if (web.canGoBack()) web.goBack();
            else moveTaskToBack(true);
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        live = this;
        if (web != null) web.evaluateJavascript("window.onShow&&onShow()", null);
    }

    @Override
    protected void onPause() {
        if (live == this) live = null;
        super.onPause();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) Updater.check(this);
    }

    private void openUrl(String url) {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
        } catch (Exception ignored) {
        }
    }

    private ComponentName comp(String target, boolean activity) {
        boolean m = "music".equals(target);
        return new ComponentName(GTB, GTB + (activity ? (m ? ".MusicActivity" : ".TubeActivity")
                : (m ? ".MusicPlaybackService" : ".TubePlaybackService")));
    }

    private void openApp(String target) {
        try {
            startActivity(new Intent(Intent.ACTION_MAIN).setComponent(comp(target, true))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } catch (Exception e) {
            android.widget.Toast.makeText(this, "GT 브라우저를 먼저 업데이트해 주세요", android.widget.Toast.LENGTH_SHORT).show();
        }
    }

    public class Bridge {
        /** 튜브·뮤직 재생 조작: c = play / pause / next / prev */
        @JavascriptInterface
        public void cmd(String target, String c) {
            runOnUiThread(() -> {
                try {
                    startService(new Intent("cmd").setComponent(comp(target, false)).putExtra("c", c));
                } catch (Exception e) {
                    openApp(target);
                }
            });
        }

        /** 튜브·뮤직 화면 열기 */
        @JavascriptInterface
        public void open(String target) {
            runOnUiThread(() -> openApp(target));
        }

        /** 지금 재생 중인 곡/영상 ({"t","a","p","ts"}) */
        @JavascriptInterface
        public String now(String target) {
            return getSharedPreferences("now", Context.MODE_PRIVATE).getString("music".equals(target) ? "music" : "tube", "");
        }

        /** 감탄 CRM 열기 — 로그인된 웨일로, 없으면 기본 브라우저 (q: "?c=고객번호" / "?call=번호" / "") */
        @JavascriptInterface
        public void crm(String q) {
            runOnUiThread(() -> {
                Uri u = Uri.parse("https://gamtanstudio.github.io/gamtan-crm/" + (q == null ? "" : q));
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, u).setPackage("com.naver.whale")
                            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                } catch (Exception e) {
                    openUrl(u.toString());
                }
            });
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

        /** JW 봉사 앱의 정해진 화면 열기 — what: "study"(오늘 개인 연구) / "field"(필드) / ""(첫 화면) */
        @JavascriptInterface
        public void jwGo(String what) {
            runOnUiThread(() -> {
                try {
                    Intent i = getPackageManager().getLaunchIntentForPackage("com.gtman.jwservice");
                    if (i == null) return;
                    if (what != null && !what.isEmpty()) i.putExtra("kl", what);
                    startActivity(i);
                } catch (Exception ignored) {
                }
            });
        }

        /** 로그인 정보 — 홈 위젯과 같은 자리에 둠 */
        @JavascriptInterface
        public String pget(String k) {
            return getSharedPreferences("auth", Context.MODE_PRIVATE).getString(k, null);
        }

        @JavascriptInterface
        public void pset(String k, String v) {
            synchronized (HomeWidget.LOCK) {
                android.content.SharedPreferences.Editor e = getSharedPreferences("auth", Context.MODE_PRIVATE).edit();
                if (v == null || v.isEmpty()) e.remove(k); else e.putString(k, v);
                e.commit();
            }
        }

        /** 홈 위젯 새로 고침 */
        @JavascriptInterface
        public void wpoke() {
            HomeWidget.poke(MainActivity.this);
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
