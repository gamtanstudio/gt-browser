package com.gtman.home;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.admin.DevicePolicyManager;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class HomeActivity extends Activity {

    private WebView web;
    private final Map<String, String> iconCache = new HashMap<>();

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.parseColor("#0E1116"));
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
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
        web.loadUrl("file:///android_asset/home.html");
        applyOwner();
    }

    private static final String FIRE = "com.amazon.firelauncher";

    private SharedPreferences prefs() {
        return getSharedPreferences("gthome", MODE_PRIVATE);
    }

    private ComponentName admin() {
        return new ComponentName(this, GTAdmin.class);
    }

    private boolean isOwner() {
        DevicePolicyManager dpm = (DevicePolicyManager) getSystemService(DEVICE_POLICY_SERVICE);
        return dpm != null && dpm.isDeviceOwnerApp(getPackageName());
    }

    private void applyOwner() {
        if (!isOwner()) return;
        DevicePolicyManager dpm = (DevicePolicyManager) getSystemService(DEVICE_POLICY_SERVICE);
        try {
            IntentFilter f = new IntentFilter(Intent.ACTION_MAIN);
            f.addCategory(Intent.CATEGORY_HOME);
            f.addCategory(Intent.CATEGORY_DEFAULT);
            dpm.addPersistentPreferredActivity(admin(), f, new ComponentName(this, HomeActivity.class));
        } catch (Exception ignored) {
        }
        try {
            boolean hide = prefs().getBoolean("hideFire", true);
            dpm.setApplicationHidden(admin(), FIRE, hide);
        } catch (Exception ignored) {
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.evaluateJavascript("window.onHomeResume&&window.onHomeResume()", null);
        Updater.check(this);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (web != null) web.evaluateJavascript("window.onHomePressed&&window.onHomePressed()", null);
    }

    @Override
    public void onBackPressed() {
        if (web != null) web.evaluateJavascript("window.onHomePressed&&window.onHomePressed()", null);
    }

    private void openUrl(String url) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            i.setClassName("com.gtman.browser", "com.gtman.browser.MainActivity");
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (Exception e) {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (Exception ignored) {
            }
        }
    }

    private String iconFor(ResolveInfo ri, PackageManager pm, String key) {
        String c = iconCache.get(key);
        if (c != null) return c;
        try {
            Drawable d = ri.loadIcon(pm);
            int size = 144;
            Bitmap b = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
            Canvas cv = new Canvas(b);
            d.setBounds(0, 0, size, size);
            d.draw(cv);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            b.compress(Bitmap.CompressFormat.PNG, 100, out);
            c = "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) {
            c = "";
        }
        iconCache.put(key, c);
        return c;
    }

    public class Bridge {
        @JavascriptInterface
        public String apps() {
            JSONArray arr = new JSONArray();
            try {
                PackageManager pm = getPackageManager();
                Intent main = new Intent(Intent.ACTION_MAIN);
                main.addCategory(Intent.CATEGORY_LAUNCHER);
                List<ResolveInfo> list = pm.queryIntentActivities(main, 0);
                for (ResolveInfo ri : list) {
                    String pkg = ri.activityInfo.packageName;
                    if (pkg.equals(getPackageName())) continue;
                    String key = pkg + "/" + ri.activityInfo.name;
                    JSONObject o = new JSONObject();
                    o.put("key", key);
                    o.put("pkg", pkg);
                    o.put("label", String.valueOf(ri.loadLabel(pm)));
                    o.put("icon", iconFor(ri, pm, key));
                    arr.put(o);
                }
            } catch (Exception ignored) {
            }
            return arr.toString();
        }

        @JavascriptInterface
        public void launch(String key) {
            runOnUiThread(() -> {
                try {
                    String[] p = key.split("/", 2);
                    Intent i = new Intent(Intent.ACTION_MAIN);
                    i.addCategory(Intent.CATEGORY_LAUNCHER);
                    i.setComponent(new ComponentName(p[0], p[1]));
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
                    startActivity(i);
                } catch (Exception e) {
                    try {
                        String pkg = key.split("/", 2)[0];
                        Intent i = getPackageManager().getLaunchIntentForPackage(pkg);
                        if (i != null) {
                            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                            startActivity(i);
                        }
                    } catch (Exception ignored) {
                    }
                }
            });
        }

        @JavascriptInterface
        public void open(String url) {
            runOnUiThread(() -> openUrl(url));
        }

        /** Claude 앱 등 바깥 앱으로 열기 */
        @JavascriptInterface
        public void openExt(String url) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception e) {
                    openUrl(url);
                }
            });
        }

        /** 연습·실전 때 화면 꺼지지 않게 */
        @JavascriptInterface
        public void keepAwake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** JW Library로 열기 — 안 되면 GT 브라우저로 fallback 주소 열기 */
        @JavascriptInterface
        public void openJW(String jwl, String fallback) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(jwl));
                    i.setPackage("org.jw.jwlibrary.mobile");
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception e) {
                    openUrl(fallback);
                }
            });
        }

        @JavascriptInterface
        public String ownerState() {
            if (!isOwner()) return "none";
            return prefs().getBoolean("hideFire", true) ? "hidden" : "shown";
        }

        @JavascriptInterface
        public void setFireHidden(boolean hide) {
            runOnUiThread(() -> {
                prefs().edit().putBoolean("hideFire", hide).apply();
                applyOwner();
            });
        }

        @JavascriptInterface
        public void releaseOwner() {
            runOnUiThread(() -> {
                try {
                    DevicePolicyManager dpm = (DevicePolicyManager) getSystemService(DEVICE_POLICY_SERVICE);
                    if (isOwner()) {
                        try { dpm.setApplicationHidden(admin(), FIRE, false); } catch (Exception ignored) { }
                        try { dpm.clearPackagePersistentPreferredActivities(admin(), getPackageName()); } catch (Exception ignored) { }
                        dpm.clearDeviceOwnerApp(getPackageName());
                    }
                } catch (Exception ignored) {
                }
            });
        }

        @JavascriptInterface
        public void appInfo(String pkg) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                            Uri.parse("package:" + pkg));
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception ignored) {
                }
            });
        }
    }
}
