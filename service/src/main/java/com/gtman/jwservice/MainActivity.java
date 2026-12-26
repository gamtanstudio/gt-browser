package com.gtman.jwservice;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.location.Location;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** JW 봉사 — 봉사 도구 화면 (GT 홈과 같은 svc.js 사용) */
public class MainActivity extends Activity {

    private static final int PICK = 7;
    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private boolean loaded = false;
    private boolean pendingStudy = false;
    private boolean pendingField = false;
    private boolean fromKl = false;   // KL 서재에서 바로 들어온 화면 — 뒤로 한 번에 서재로
    private String pendingShare = null;
    private boolean askedLoc = false;   // 위치 허락은 한 번 켤 때 한 번만 물어봄

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        /* 위아래 바를 화면과 같은 민트색으로 (글씨·아이콘은 어둡게) */
        getWindow().setStatusBarColor(Color.parseColor("#BFE3D3"));
        getWindow().setNavigationBarColor(Color.parseColor("#A2D0BD"));
        getWindow().getDecorView().setSystemUiVisibility(android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#A9D6C4"));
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
        web.setWebChromeClient(new WebChromeClient() {
            /** 서재 액자 사진 고르기 */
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
                if (u.startsWith("file:///android_asset/")) return false;   // 앱 안 화면(서재 등)은 그대로 열기
                openUrl(u);
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                loaded = true;
                flushShare();
                flushStudy();
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/service.html");
        takeShare(getIntent());
        takeStudy(getIntent());
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != PICK || fileCb == null) return;
        fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data));
        fileCb = null;
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        takeShare(intent);
        takeStudy(intent);
    }

    /** KL 홈에서 성구를 누르면 → 오늘 개인 연구 원고 */
    private void takeStudy(Intent in) {
        if (in == null) return;
        String k = in.getStringExtra("kl");
        if (!"study".equals(k) && !"field".equals(k)) {
            fromKl = false;
            return;
        }
        fromKl = true;
        in.removeExtra("kl");
        if ("field".equals(k)) pendingField = true;
        else pendingStudy = true;
        flushStudy();
    }

    private void flushStudy() {
        if (!loaded || web == null) return;
        if (pendingStudy) {
            pendingStudy = false;
            web.evaluateJavascript("window.klGo?klGo('study'):(window.openTodayStudy&&openTodayStudy())", null);
        }
        if (pendingField) {
            pendingField = false;
            web.evaluateJavascript("window.klGo?klGo('field'):(window.openFld&&openFld())", null);
        }
    }

    /** 다른 앱(Claude 등)에서 「공유 → JW 봉사」로 보낸 글 → 원고함 */
    private void takeShare(Intent in) {
        if (in == null || !Intent.ACTION_SEND.equals(in.getAction())) return;
        CharSequence t = in.getCharSequenceExtra(Intent.EXTRA_TEXT);
        if (t == null || t.length() == 0) return;
        pendingShare = t.toString();
        in.setAction(Intent.ACTION_MAIN);
        flushShare();
    }

    private void flushShare() {
        if (!loaded || pendingShare == null || web == null) return;
        String q = org.json.JSONObject.quote(pendingShare);
        pendingShare = null;
        web.evaluateJavascript("window.studyIncoming&&studyIncoming(" + q + ")", null);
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
        if (fromKl) {
            fromKl = false;
            web.evaluateJavascript("try{window.closeStudy&&closeStudy()}catch(e){}", null);
            moveTaskToBack(true);
            return;
        }
        web.evaluateJavascript("window.onBack?window.onBack():''", v -> {
            if (!"\"1\"".equals(v)) moveTaskToBack(true);
        });
    }

    /** GT 브라우저가 있으면 거기서, 없으면 기본 브라우저로 */
    private void openUrl(String url) {
        if (!url.startsWith("http")) {   // ntfy:// 같은 다른 앱 주소는 그 앱으로
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (Exception ignored) {
            }
            return;
        }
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
        /* ---------- 서재 카톡: 고른 한 사람의 카카오톡 알림만 보여 주고 답장 ---------- */
        @JavascriptInterface
        public boolean kkOn() {
            try {
                String s = android.provider.Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
                return s != null && s.contains(getPackageName() + "/");
            } catch (Throwable e) {
                return false;
            }
        }

        @JavascriptInterface
        public void kkAsk() {
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(android.provider.Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));
                } catch (Throwable ignored) {
                }
            });
        }

        @JavascriptInterface
        public String kkName() {
            return KakaoListener.name(MainActivity.this);
        }

        @JavascriptInterface
        public void kkSetName(String n) {
            String v = n == null ? "" : n.trim();
            if (!v.equals(KakaoListener.name(MainActivity.this))) KakaoListener.clear(MainActivity.this);
            KakaoListener.sp(MainActivity.this).edit().putString("name", v).apply();
        }

        @JavascriptInterface
        public String kkNames() {
            org.json.JSONArray a = new org.json.JSONArray();
            synchronized (KakaoListener.recentNames) {
                for (String n : KakaoListener.recentNames) a.put(n);
            }
            return a.toString();
        }

        @JavascriptInterface
        public String kkList() {
            return KakaoListener.list(MainActivity.this);
        }

        @JavascriptInterface
        public boolean kkCanReply() {
            return KakaoListener.replyAction != null;
        }

        @JavascriptInterface
        public boolean kkSend(String text) {
            if (text == null || text.trim().length() == 0) return false;
            return KakaoListener.send(MainActivity.this, text);
        }

        @JavascriptInterface
        public void kkOpen() {
            runOnUiThread(() -> {
                try {
                    if (KakaoListener.openIntent != null) {
                        KakaoListener.openIntent.send();
                        return;
                    }
                } catch (Throwable ignored) {
                }
                try {
                    Intent i = getPackageManager().getLaunchIntentForPackage("com.kakao.talk");
                    if (i != null) startActivity(i);
                } catch (Throwable ignored) {
                }
            });
        }

        /** 서재 창밖 날씨용: 지금 있는 곳 "위도,경도" (허락 전이거나 모르면 빈 글자) */
        @JavascriptInterface
        public String loc() {
            try {
                String perm = android.Manifest.permission.ACCESS_COARSE_LOCATION;
                if (checkSelfPermission(perm) != PackageManager.PERMISSION_GRANTED) {
                    if (!askedLoc) {
                        askedLoc = true;
                        runOnUiThread(() -> {
                            try { requestPermissions(new String[]{perm}, 9); } catch (Throwable ignored) { }
                        });
                    }
                    return "";
                }
                LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
                if (lm == null) return "";
                Location best = null;
                for (String p : lm.getProviders(true)) {
                    Location l = lm.getLastKnownLocation(p);
                    if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
                }
                return best == null ? "" : best.getLatitude() + "," + best.getLongitude();
            } catch (Throwable e) {
                return "";
            }
        }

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

        /** Claude 앱으로 열기 — 없으면 인터넷 창 */
        @JavascriptInterface
        public void openClaude(String url) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    i.setPackage("com.anthropic.claude");
                    startActivity(i);
                    return;
                } catch (Exception ignored) {
                }
                try {
                    Intent l = getPackageManager().getLaunchIntentForPackage("com.anthropic.claude");
                    if (l != null) {
                        startActivity(l);
                        return;
                    }
                } catch (Exception ignored) {
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (Exception e) {
                    openUrl(url);
                }
            });
        }

        /** 복사해 둔 글 읽기 */
        @JavascriptInterface
        public String getClip() {
            try {
                android.content.ClipboardManager cm = (android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                if (cm == null || !cm.hasPrimaryClip()) return "";
                android.content.ClipData c = cm.getPrimaryClip();
                if (c == null || c.getItemCount() == 0) return "";
                CharSequence t = c.getItemAt(0).coerceToText(MainActivity.this);
                return t == null ? "" : t.toString();
            } catch (Exception e) {
                return "";
            }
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
