package com.gtman.flip;

import android.annotation.SuppressLint;
import android.app.Activity;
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
import android.provider.MediaStore;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.util.List;

/** KL 홈 — 플립7 홈 화면 (오늘의 성구 · 다음 촬영 · 방금 전화 · 새 예약 · 자주 쓰는 앱) */
public class HomeActivity extends Activity {
    private static final String GTB = "com.gtman.browser";
    private static final String ICON = "https://appicon.local/";
    private WebView web;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        int bg = Color.parseColor("#0B0D12");
        // 사진이 맨 위(시계·배터리)부터 맨 아래까지 꽉 차게
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);

        web = new WebView(this);
        web.setBackgroundColor(bg);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setTextZoom(100);
        web.setVerticalScrollBarEnabled(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Bridge(), "GT");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                view(r.getUrl().toString(), null);
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (!u.startsWith(ICON)) return null;
                if (u.startsWith(ICON + "__bg.jpg")) {
                    File f = new File(getFilesDir(), "bg.jpg");
                    try {
                        return new WebResourceResponse("image/jpeg", null, new java.io.FileInputStream(f));
                    } catch (Exception e) {
                        return null;
                    }
                }
                byte[] png = icon(Uri.decode(u.substring(ICON.length()).replace(".png", "")));
                if (png == null) return null;
                return new WebResourceResponse("image/png", null, new ByteArrayInputStream(png));
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/home.html");
        // 예전에 고른 배경에 사람 오림이 아직 없으면 만들어 둠
        if (new File(getFilesDir(), "bg.jpg").exists() && !new File(getFilesDir(), "fg4").exists()) {
            new Thread(() -> {
                Bitmap b = android.graphics.BitmapFactory.decodeFile(new File(getFilesDir(), "bg.jpg").getPath());
                if (b == null) return;
                Bitmap t = trim(b);
                if (t != b) {
                    try (FileOutputStream out = new FileOutputStream(new File(getFilesDir(), "bg.jpg"))) {
                        t.compress(Bitmap.CompressFormat.JPEG, 90, out);
                    } catch (Exception ignored) { }
                    runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.setBg&&setBg()", null); });
                }
                if (makeFg(t)) runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.setBg&&setBg()", null); });
            }).start();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.evaluateJavascript("window.onShow&&onShow()", null);
    }

    /** 홈 버튼을 또 누르면 서랍 닫기 */
    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (web != null) web.evaluateJavascript("window.onHome&&onHome()", null);
    }

    @Override
    public void onBackPressed() {
        if (web != null) web.evaluateJavascript("window.onHome&&onHome()", null);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) Updater.check(this);
    }

    /** 갤러리에서 고른 사진 → 앱 안에만 저장 (bg.jpg) */
    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != 7 || res != RESULT_OK || data == null || data.getData() == null) return;
        Uri src = data.getData();
        new Thread(() -> {
            try {
                android.graphics.BitmapFactory.Options o = new android.graphics.BitmapFactory.Options();
                o.inJustDecodeBounds = true;
                try (InputStream in = getContentResolver().openInputStream(src)) {
                    android.graphics.BitmapFactory.decodeStream(in, null, o);
                }
                int s = 1;
                while (Math.max(o.outWidth, o.outHeight) / s > 1800) s *= 2;
                o = new android.graphics.BitmapFactory.Options();
                o.inSampleSize = s;
                Bitmap b;
                try (InputStream in = getContentResolver().openInputStream(src)) {
                    b = android.graphics.BitmapFactory.decodeStream(in, null, o);
                }
                if (b == null) throw new Exception("사진을 읽지 못했어요");
                // 폰 카메라 사진은 눕혀 저장되고 '돌림 정보'만 붙어 있음 → 똑바로 세우기
                int deg = 0;
                try (InputStream in = getContentResolver().openInputStream(src)) {
                    int ori = new android.media.ExifInterface(in).getAttributeInt(
                            android.media.ExifInterface.TAG_ORIENTATION, android.media.ExifInterface.ORIENTATION_NORMAL);
                    if (ori == android.media.ExifInterface.ORIENTATION_ROTATE_90 || ori == android.media.ExifInterface.ORIENTATION_TRANSPOSE) deg = 90;
                    else if (ori == android.media.ExifInterface.ORIENTATION_ROTATE_180 || ori == android.media.ExifInterface.ORIENTATION_FLIP_VERTICAL) deg = 180;
                    else if (ori == android.media.ExifInterface.ORIENTATION_ROTATE_270 || ori == android.media.ExifInterface.ORIENTATION_TRANSVERSE) deg = 270;
                } catch (Exception ignored) { }
                if (deg != 0) {
                    android.graphics.Matrix mx = new android.graphics.Matrix();
                    mx.postRotate(deg);
                    b = Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), mx, true);
                }
                b = trim(b);
                try (FileOutputStream out = new FileOutputStream(new File(getFilesDir(), "bg.jpg"))) {
                    b.compress(Bitmap.CompressFormat.JPEG, 85, out);
                }
                new File(getFilesDir(), "fg.png").delete();
                new File(getFilesDir(), "fg4").delete();
                // 바로 '사진 맞추기' 화면 → 사람 오리기는 뒤에서 하고 끝나면 붙임
                runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.newBg&&newBg()", null); });
                makeFg(b);
                runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.setBg&&setBg()", null); });
            } catch (Exception e) {
                runOnUiThread(() -> toast("배경 사진을 못 넣었어요: " + e.getMessage()));
            }
        }).start();
    }

    /** 사진에서 사람만 오려 fg.png 로 저장 (입체 효과: 글씨 카드 앞에 사람) */
    private boolean makeFg(Bitmap src) {
        try {
            int max = 1400;
            float k = Math.min(1f, (float) max / Math.max(src.getWidth(), src.getHeight()));
            Bitmap b = k < 1f ? Bitmap.createScaledBitmap(src, Math.round(src.getWidth() * k), Math.round(src.getHeight() * k), true) : src;
            java.nio.FloatBuffer cm = subject(b);
            if (cm != null && cm.capacity() >= b.getWidth() * b.getHeight()) {
                saveFg(b, b.getWidth(), b.getHeight(), cm);
                new File(getFilesDir(), "fg4").createNewFile();
                return true;
            }
            com.google.mlkit.vision.segmentation.Segmenter seg = com.google.mlkit.vision.segmentation.Segmentation.getClient(
                    new com.google.mlkit.vision.segmentation.selfie.SelfieSegmenterOptions.Builder()
                            .setDetectorMode(com.google.mlkit.vision.segmentation.selfie.SelfieSegmenterOptions.SINGLE_IMAGE_MODE)
                            .build());
            com.google.mlkit.vision.segmentation.SegmentationMask m = com.google.android.gms.tasks.Tasks.await(
                    seg.process(com.google.mlkit.vision.common.InputImage.fromBitmap(b, 0)));
            seg.close();
            int w = m.getWidth(), h = m.getHeight();
            java.nio.ByteBuffer buf = m.getBuffer();
            buf.rewind();
            Bitmap sb = (w == b.getWidth() && h == b.getHeight()) ? b : Bitmap.createScaledBitmap(b, w, h, true);
            saveFg(sb, w, h, buf.asFloatBuffer());
            new File(getFilesDir(), "fg4").createNewFile();
            return true;
        } catch (Exception e) {
            runOnUiThread(() -> toast("사람 오리기 실패: " + e.getMessage()));
            return false;
        }
    }

    /** 더 깔끔한 오리기 (구글 Play 서비스 사물 오리기) — 처음엔 모델 내려받느라 잠깐 기다림 */
    private java.nio.FloatBuffer subject(Bitmap b) {
        com.google.mlkit.vision.segmentation.subject.SubjectSegmenter seg =
                com.google.mlkit.vision.segmentation.subject.SubjectSegmentation.getClient(
                        new com.google.mlkit.vision.segmentation.subject.SubjectSegmenterOptions.Builder()
                                .enableForegroundConfidenceMask().build());
        try {
            for (int t = 0; t < 8; t++) {
                try {
                    com.google.mlkit.vision.segmentation.subject.SubjectSegmentationResult r = com.google.android.gms.tasks.Tasks.await(
                            seg.process(com.google.mlkit.vision.common.InputImage.fromBitmap(b, 0)));
                    java.nio.FloatBuffer fg = r.getForegroundConfidenceMask();
                    if (fg != null) fg.rewind();
                    return fg;
                } catch (Exception e) {
                    if (t == 0) runOnUiThread(() -> toast("사람 오리기 준비 중… (처음 한 번만)"));
                    Thread.sleep(5000);
                }
            }
        } catch (Exception ignored) {
        } finally {
            try { seg.close(); } catch (Exception ignored) { }
        }
        return null;
    }

    /** 오림 경계: 확신도 → 부드러운 알파(조금 안쪽) → 살짝 번지기, 가장자리 색은 사람 안쪽 색으로 (벽 색 번짐 제거) */
    private void saveFg(Bitmap b, int w, int h, java.nio.FloatBuffer cm) throws Exception {
        cm.rewind();
        int n = w * h;
        float[] conf = new float[n], a = new float[n], wt = new float[n];
        for (int i = 0; i < n; i++) {
            float c = cm.get();
            conf[i] = c;
            float x = (c - 0.5f) / 0.3f;
            x = x < 0 ? 0 : (x > 1 ? 1 : x);
            a[i] = x * x * (3 - 2 * x);
            wt[i] = c > 0.9f ? 1f : 0f;
        }
        a = blur(blur(a, w, h, 1, true), w, h, 1, false);
        int[] px = new int[n];
        b.getPixels(px, 0, w, 0, 0, w, h);
        float[] rr = new float[n], gg = new float[n], bb = new float[n];
        for (int i = 0; i < n; i++) {
            rr[i] = ((px[i] >> 16) & 255) * wt[i];
            gg[i] = ((px[i] >> 8) & 255) * wt[i];
            bb[i] = (px[i] & 255) * wt[i];
        }
        int R = 4;
        float[] dw = blur(blur(wt, w, h, R, true), w, h, R, false);
        rr = blur(blur(rr, w, h, R, true), w, h, R, false);
        gg = blur(blur(gg, w, h, R, true), w, h, R, false);
        bb = blur(blur(bb, w, h, R, true), w, h, R, false);
        for (int i = 0; i < n; i++) {
            int al = Math.round(a[i] * 255);
            if (al < 4) { px[i] = 0; continue; }
            int c = px[i];
            if (a[i] < 0.98f && dw[i] > 0.02f) {
                int r = Math.min(255, Math.round(rr[i] / dw[i])), g = Math.min(255, Math.round(gg[i] / dw[i])), bl = Math.min(255, Math.round(bb[i] / dw[i]));
                c = (r << 16) | (g << 8) | bl;
            }
            px[i] = (al << 24) | (c & 0x00FFFFFF);
        }
        Bitmap out = Bitmap.createBitmap(px, w, h, Bitmap.Config.ARGB_8888);
        try (FileOutputStream o = new FileOutputStream(new File(getFilesDir(), "fg.png"))) {
            out.compress(Bitmap.CompressFormat.PNG, 100, o);
        }
    }

    private static float[] blur(float[] s, int w, int h, int r, boolean horiz) {
        float[] d = new float[s.length];
        int n = horiz ? w : h, m = horiz ? h : w;
        for (int j = 0; j < m; j++) {
            float sum = 0; int cnt = 0;
            for (int i = -r; i <= r; i++) { int q = Math.min(n - 1, Math.max(0, i)); sum += s[horiz ? j * w + q : q * w + j]; cnt++; }
            for (int i = 0; i < n; i++) {
                d[horiz ? j * w + i : i * w + j] = sum / cnt;
                int add = Math.min(n - 1, i + r + 1), sub = Math.max(0, i - r);
                sum += s[horiz ? j * w + add : add * w + j] - s[horiz ? j * w + sub : sub * w + j];
            }
        }
        return d;
    }

    /** 캡처 화면처럼 사진 위아래·양옆에 검은 띠(상태바 글씨 포함)가 있으면 사진 부분만 남김 */
    private static Bitmap trim(Bitmap b) {
        int w = b.getWidth(), h = b.getHeight();
        int[] px = new int[w * h];
        b.getPixels(px, 0, w, 0, 0, w, h);
        float[] row = new float[h];
        for (int y = 0; y < h; y++) row[y] = lit(px, w, 0, y, 2, 0, w / 2);
        int top = edge(row, false), bot = edge(row, true);
        if (top < 0 || bot <= top) return b;
        float[] col = new float[w];
        for (int x = 0; x < w; x++) col[x] = lit(px, w, x, top, 0, 2, (bot - top) / 2);
        int left = edge(col, false), right = edge(col, true);
        if (left < 0 || right <= left) { left = 0; right = w - 1; }
        if (top < 4 && h - 1 - bot < 4 && left < 4 && w - 1 - right < 4) return b;
        top += 2; bot -= 2;
        if (left >= 4) left += 2;
        if (w - 1 - right >= 4) right -= 2;
        if (bot - top < h / 3 || right - left < w / 3) return b;
        return Bitmap.createBitmap(b, left, top, right - left + 1, bot - top + 1);
    }

    /** 한 줄(가로 또는 세로)에서 어둡지 않은 점의 비율 */
    private static float lit(int[] px, int w, int x, int y, int dx, int dy, int count) {
        int on = 0;
        for (int k = 0; k < count; k++) {
            int c = px[(y + dy * k) * w + (x + dx * k)];
            if (((c >> 16) & 255) >= 26 || ((c >> 8) & 255) >= 26 || (c & 255) >= 26) on++;
        }
        return count == 0 ? 0 : (float) on / count;
    }

    /** 사진이 시작되는 곳: 절반 넘게 밝은 줄이 8줄 이어지는 첫 자리 (가장자리 1/3 안에서만) */
    private static int edge(float[] f, boolean fromEnd) {
        int n = f.length;
        for (int k = 0; k <= n / 3; k++) {
            int i = fromEnd ? n - 1 - k : k;
            boolean ok = true;
            for (int t = 0; t < 8 && ok; t++) {
                int j = fromEnd ? i - t : i + t;
                if (j < 0 || j >= n || f[j] <= 0.5f) ok = false;
            }
            if (ok) return i;
        }
        return fromEnd ? n - 1 : 0;
    }

    private String dataUrl(String name, String mime) {
        File f = new File(getFilesDir(), name);
        if (!f.exists()) return "";
        try (java.io.FileInputStream in = new java.io.FileInputStream(f)) {
            byte[] buf = new byte[(int) f.length()];
            int n = 0;
            while (n < buf.length) {
                int r = in.read(buf, n, buf.length - n);
                if (r < 0) break;
                n += r;
            }
            return "data:" + mime + ";base64," + android.util.Base64.encodeToString(buf, 0, n, android.util.Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }

    private void toast(String m) {
        android.widget.Toast.makeText(this, m, android.widget.Toast.LENGTH_SHORT).show();
    }

    private boolean start(Intent i) {
        try {
            startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private void view(String url, String pkg) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        if (pkg != null && start(new Intent(i).setPackage(pkg))) return;
        start(i);
    }

    private byte[] icon(String pkg) {
        try {
            Drawable d = getPackageManager().getApplicationIcon(pkg);
            int n = 144;
            Bitmap b = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888);
            Canvas c = new Canvas(b);
            d.setBounds(0, 0, n, n);
            d.draw(c);
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            b.compress(Bitmap.CompressFormat.PNG, 100, o);
            return o.toByteArray();
        } catch (Exception e) {
            return null;
        }
    }

    public class Bridge {
        /** 앱 열기 (패키지 이름) */
        @JavascriptInterface
        public boolean open(String pkg) {
            Intent i = getPackageManager().getLaunchIntentForPackage(pkg);
            return i != null && start(i);
        }

        /** JW 봉사 — 오늘 개인 연구 원고 바로 열기 */
        @JavascriptInterface
        public void study() {
            Intent i = getPackageManager().getLaunchIntentForPackage("com.gtman.jwservice");
            if (i != null) start(i.putExtra("kl", "study"));
        }

        /** 배경 사진 주소 (없으면 "") */
        @JavascriptInterface
        public String bgUrl() {
            return dataUrl("bg.jpg", "image/jpeg");
        }

        /** 사람만 오린 사진 (없으면 "") */
        @JavascriptInterface
        public String fgUrl() {
            return dataUrl("fg.png", "image/png");
        }

        /** 위(상태바)·아래(내비) 여백, dp — "위,아래" */
        @JavascriptInterface
        public String insets() {
            float d = getResources().getDisplayMetrics().density;
            int top = 0, bot = 0;
            try {
                android.view.WindowInsets w = getWindow().getDecorView().getRootWindowInsets();
                if (w != null) { top = w.getSystemWindowInsetTop(); bot = w.getSystemWindowInsetBottom(); }
            } catch (Exception ignored) { }
            if (top == 0) {
                int id = getResources().getIdentifier("status_bar_height", "dimen", "android");
                if (id > 0) top = getResources().getDimensionPixelSize(id);
            }
            return Math.round(top / d) + "," + Math.round(bot / d);
        }

        /** 배경 사진 고르기 — 갤러리 열기 */
        @JavascriptInterface
        public void pickBg() {
            runOnUiThread(() -> {
                try {
                    startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).setType("image/*"), 7);
                } catch (Exception ignored) {
                }
            });
        }

        /** KL 브라우저의 튜브·뮤직 화면 */
        @JavascriptInterface
        public void gtb(String which) {
            boolean m = "music".equals(which);
            if (!start(new Intent(Intent.ACTION_MAIN).setComponent(new ComponentName(GTB, GTB + (m ? ".MusicActivity" : ".TubeActivity")))))
                open(GTB);
        }

        /** 감탄 CRM — 로그인된 웨일로 (q: "?c=번호" / "?call=번호" / "") */
        @JavascriptInterface
        public void crm(String q) {
            view("https://gamtanstudio.github.io/gamtan-crm/" + (q == null ? "" : q), "com.naver.whale");
        }

        @JavascriptInterface
        public void url(String u) {
            runOnUiThread(() -> view(u, null));
        }

        /** JW Library 앱 열기 (첫 화면에 오늘의 성구) */
        @JavascriptInterface
        public void jwDaily(String lang) {
            runOnUiThread(() -> {
                PackageManager pm = getPackageManager();
                Intent q = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
                ResolveInfo hit = null;
                for (ResolveInfo r : pm.queryIntentActivities(q, 0)) {
                    String p = r.activityInfo.packageName, l = String.valueOf(r.loadLabel(pm));
                    if (p.equals("org.jw.jwlibrary.mobile")) { hit = r; break; }
                    if (hit == null && (p.toLowerCase().contains("jwlibrary") || l.toLowerCase().contains("jw library"))) hit = r;
                }
                if (hit == null) { toast("JW Library 앱을 찾지 못했어요"); return; }
                Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
                        .setComponent(new ComponentName(hit.activityInfo.packageName, hit.activityInfo.name))
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
                try {
                    startActivity(i);
                } catch (Exception e) {
                    toast("JW Library 열기 실패: " + e.getMessage());
                }
            });
        }

        @JavascriptInterface
        public void dial() {
            start(new Intent(Intent.ACTION_DIAL));
        }

        @JavascriptInterface
        public void camera() {
            if (!start(new Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA)))
                start(new Intent(MediaStore.ACTION_IMAGE_CAPTURE));
        }

        /** 깔린 앱 목록 [{p,l}] — 이름순 */
        @JavascriptInterface
        public String apps() {
            JSONArray a = new JSONArray();
            try {
                PackageManager pm = getPackageManager();
                List<ResolveInfo> l = pm.queryIntentActivities(
                        new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0);
                l.sort((x, y) -> String.valueOf(x.loadLabel(pm)).compareToIgnoreCase(String.valueOf(y.loadLabel(pm))));
                java.util.HashSet<String> seen = new java.util.HashSet<>();
                for (ResolveInfo r : l) {
                    String p = r.activityInfo.packageName;
                    if (p.equals(getPackageName()) || !seen.add(p)) continue;
                    long t = 0;
                    try { t = pm.getPackageInfo(p, 0).firstInstallTime; } catch (Exception ignored) { }
                    a.put(new JSONObject().put("p", p).put("l", String.valueOf(r.loadLabel(pm))).put("t", t));
                }
            } catch (Exception ignored) {
            }
            return a.toString();
        }

        /** CRM 로그인 열쇠 — KL 커버에서 빌려 옴 (없으면 "") */
        @JavascriptInterface
        public String crmToken() {
            try {
                Bundle b = getContentResolver().call(Uri.parse("content://com.gtman.cover.token"), "crm", null, null);
                return b == null ? "" : b.getString("tok", "");
            } catch (Exception e) {
                return "";
            }
        }
    }
}
