package com.gtman.score;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ContentResolver;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.os.Bundle;
import android.os.ParcelFileDescriptor;
import android.provider.DocumentsContract;
import android.view.WindowManager;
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
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.channels.FileChannel;
import java.nio.charset.Charset;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** GT 악보 — 태블릿에서 기타 악보(사진·PDF)를 목록·검색하고 크게 보기 */
public class MainActivity extends Activity {

    private static final int PICK = 7;
    private WebView web;
    private SharedPreferences prefs;

    // 지금 보고 있는 PDF 하나만 열어 둠
    private String pdfId = null;
    private ParcelFileDescriptor pdfFd = null;
    private PdfRenderer pdf = null;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        prefs = getSharedPreferences("score", MODE_PRIVATE);
        getWindow().setStatusBarColor(Color.parseColor("#111417"));
        getWindow().setNavigationBarColor(Color.parseColor("#111417"));

        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#111417"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        web.setVerticalScrollBarEnabled(false);
        web.addJavascriptInterface(new Bridge(), "GT");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!"s.local".equals(u.getHost())) return null;
                try {
                    return serve(u);
                } catch (Throwable e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found",
                            null, new ByteArrayInputStream(new byte[0]));
                }
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/score.html");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.goBack&&goBack()", v -> {
            if (!"true".equals(v)) MainActivity.super.onBackPressed();
        });
    }

    @Override
    protected void onDestroy() {
        closePdf();
        super.onDestroy();
    }

    // ---------- 폴더 ----------

    private Uri tree() {
        String t = prefs.getString("tree", null);
        return t == null ? null : Uri.parse(t);
    }

    private Uri docUri(String id) {
        return DocumentsContract.buildDocumentUriUsingTree(tree(), id);
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != PICK || res != RESULT_OK || data == null || data.getData() == null) return;
        Uri t = data.getData();
        try {
            getContentResolver().takePersistableUriPermission(t,
                    Intent.FLAG_GRANT_READ_URI_PERMISSION);
        } catch (Exception ignored) {
        }
        prefs.edit().putString("tree", t.toString()).apply();
        web.evaluateJavascript("window.onFolder&&onFolder()", null);
    }

    private void scan(ContentResolver cr, Uri t, String docId, String path, JSONArray out, int depth)
            throws Exception {
        if (depth > 6) return;
        Uri kids = DocumentsContract.buildChildDocumentsUriUsingTree(t, docId);
        String[] cols = {DocumentsContract.Document.COLUMN_DOCUMENT_ID,
                DocumentsContract.Document.COLUMN_DISPLAY_NAME,
                DocumentsContract.Document.COLUMN_MIME_TYPE,
                DocumentsContract.Document.COLUMN_SIZE};
        try (Cursor c = cr.query(kids, cols, null, null, null)) {
            if (c == null) return;
            while (c.moveToNext()) {
                String id = c.getString(0), name = c.getString(1), mime = c.getString(2);
                long size = c.isNull(3) ? 0 : c.getLong(3);
                if (name == null || name.startsWith(".")) continue;
                if (DocumentsContract.Document.MIME_TYPE_DIR.equals(mime)) {
                    scan(cr, t, id, path.isEmpty() ? name : path + "/" + name, out, depth + 1);
                    continue;
                }
                String low = name.toLowerCase();
                if (low.endsWith(".zip")) {
                    try {
                        readZip(cr, id, out);
                    } catch (Exception ignored) {
                    }
                    continue;
                }
                String kind = low.endsWith(".pdf") ? "pdf"
                        : (low.matches(".*\\.(jpe?g|png|gif|webp|bmp|heic)$") ? "img" : null);
                if (kind == null || size < 2048) continue;
                JSONObject o = new JSONObject();
                o.put("id", id);
                o.put("n", name);
                o.put("f", path);
                o.put("k", kind);
                out.put(o);
            }
        }
    }

    // ---------- 묶음(zip, 압축 없이 저장된 것) 읽기 ----------

    private static String kindOf(String low) {
        if (low.endsWith(".pdf")) return "pdf";
        if (low.matches(".*\\.(jpe?g|png|gif|webp|bmp)$")) return "img";
        return null;
    }

    private ByteBuffer readAt(FileChannel ch, long pos, int len) throws Exception {
        ByteBuffer b = ByteBuffer.allocate(len).order(ByteOrder.LITTLE_ENDIAN);
        while (b.hasRemaining()) {
            int r = ch.read(b, pos + b.position());
            if (r < 0) break;
        }
        b.flip();
        return b;
    }

    private void readZip(ContentResolver cr, String docId, JSONArray out) throws Exception {
        try (ParcelFileDescriptor pfd = cr.openFileDescriptor(docUri(docId), "r");
             FileInputStream fin = new FileInputStream(pfd.getFileDescriptor())) {
            FileChannel ch = fin.getChannel();
            long size = ch.size();
            int tail = (int) Math.min(size, 65557);
            ByteBuffer t = readAt(ch, size - tail, tail);
            int eocd = -1;
            for (int i = tail - 22; i >= 0; i--) {
                if (t.getInt(i) == 0x06054b50) { eocd = i; break; }
            }
            if (eocd < 0) return;
            long cdSize = t.getInt(eocd + 12) & 0xffffffffL;
            long cdOff = t.getInt(eocd + 16) & 0xffffffffL;
            ByteBuffer cd = readAt(ch, cdOff, (int) cdSize);
            Charset kr = Charset.forName("EUC-KR"), u8 = Charset.forName("UTF-8");
            int p = 0;
            while (p + 46 <= cd.limit() && cd.getInt(p) == 0x02014b50) {
                int flag = cd.getShort(p + 8) & 0xffff;
                int method = cd.getShort(p + 10) & 0xffff;
                long csize = cd.getInt(p + 20) & 0xffffffffL;
                int nl = cd.getShort(p + 28) & 0xffff, el = cd.getShort(p + 30) & 0xffff, kl = cd.getShort(p + 32) & 0xffff;
                long loc = cd.getInt(p + 42) & 0xffffffffL;
                byte[] nb = new byte[nl];
                for (int i = 0; i < nl; i++) nb[i] = cd.get(p + 46 + i);
                String full = new String(nb, (flag & 0x800) != 0 ? u8 : kr);
                p += 46 + nl + el + kl;
                if (method != 0 || full.endsWith("/")) continue;
                int sl = full.lastIndexOf('/');
                String name = sl >= 0 ? full.substring(sl + 1) : full;
                String folder = sl >= 0 ? full.substring(0, sl) : "";
                String kind = kindOf(name.toLowerCase());
                if (kind == null || name.startsWith(".")) continue;
                JSONObject o = new JSONObject();
                o.put("id", docId + "\n" + loc + "\n" + csize);
                o.put("n", name);
                o.put("f", folder);
                o.put("k", kind);
                out.put(o);
            }
        }
    }

    /** 파일 하나의 내용: 일반 파일이면 그대로, 묶음 안 파일이면 그 부분만 */
    private InputStream openItem(String id) throws Exception {
        if (!id.contains("\n")) return getContentResolver().openInputStream(docUri(id));
        return new ByteArrayInputStream(zipBytes(id));
    }

    private byte[] zipBytes(String id) throws Exception {
        String[] a = id.split("\n");
        long loc = Long.parseLong(a[1]);
        int len = Integer.parseInt(a[2]);
        try (ParcelFileDescriptor pfd = getContentResolver().openFileDescriptor(docUri(a[0]), "r");
             FileInputStream fin = new FileInputStream(pfd.getFileDescriptor())) {
            FileChannel ch = fin.getChannel();
            ByteBuffer h = readAt(ch, loc, 30);
            int nl = h.getShort(26) & 0xffff, el = h.getShort(28) & 0xffff;
            ByteBuffer d = readAt(ch, loc + 30 + nl + el, len);
            byte[] out = new byte[d.remaining()];
            d.get(out);
            return out;
        }
    }

    private static String mimeOf(byte[] head) {
        if (head.length > 3 && (head[0] & 0xff) == 0x89 && head[1] == 'P') return "image/png";
        if (head.length > 3 && head[0] == 'G' && head[1] == 'I') return "image/gif";
        if (head.length > 1 && head[0] == 'B' && head[1] == 'M') return "image/bmp";
        return "image/jpeg";
    }

    // ---------- 파일 내보내기 (https://s.local/...) ----------

    private WebResourceResponse serve(Uri u) throws Exception {
        String p = u.getPath(), id = u.getQueryParameter("id");
        ContentResolver cr = getContentResolver();
        Map<String, String> h = new HashMap<>();
        h.put("Access-Control-Allow-Origin", "*");
        h.put("Cache-Control", "max-age=86400");
        if ("/f".equals(p)) { // 사진 원본
            if (id.contains("\n")) {
                byte[] b = zipBytes(id);
                return new WebResourceResponse(mimeOf(b), null, 200, "OK", h, new ByteArrayInputStream(b));
            }
            InputStream in = cr.openInputStream(docUri(id));
            String mime = cr.getType(docUri(id));
            return new WebResourceResponse(mime == null ? "image/jpeg" : mime, null, 200, "OK", h, in);
        }
        if ("/t".equals(p)) { // 사진 작은 미리보기
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            try (InputStream in = openItem(id)) {
                BitmapFactory.decodeStream(in, null, o);
            }
            int ss = 1;
            while (o.outWidth / (ss * 2) >= 360) ss *= 2;
            o = new BitmapFactory.Options();
            o.inSampleSize = ss;
            Bitmap b;
            try (InputStream in = openItem(id)) {
                b = BitmapFactory.decodeStream(in, null, o);
            }
            return png(b, h, Bitmap.CompressFormat.JPEG);
        }
        if ("/p".equals(p)) { // PDF 쪽 그림
            int n = Integer.parseInt(u.getQueryParameter("n"));
            int w = Integer.parseInt(u.getQueryParameter("w"));
            Bitmap b;
            synchronized (this) {
                openPdf(id);
                PdfRenderer.Page pg = pdf.openPage(Math.min(n, pdf.getPageCount() - 1));
                int pw = pg.getWidth(), ph = pg.getHeight();
                w = Math.max(200, Math.min(w, 2600));
                int hh = Math.round((float) w * ph / pw);
                b = Bitmap.createBitmap(w, hh, Bitmap.Config.ARGB_8888);
                b.eraseColor(Color.WHITE);
                pg.render(b, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
                pg.close();
            }
            return png(b, h, w <= 400 ? Bitmap.CompressFormat.JPEG : Bitmap.CompressFormat.PNG);
        }
        return null;
    }

    private WebResourceResponse png(Bitmap b, Map<String, String> h, Bitmap.CompressFormat f) {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        b.compress(f, 85, bo);
        b.recycle();
        return new WebResourceResponse(f == Bitmap.CompressFormat.PNG ? "image/png" : "image/jpeg",
                null, 200, "OK", h, new ByteArrayInputStream(bo.toByteArray()));
    }

    private void openPdf(String id) throws Exception {
        if (id.equals(pdfId) && pdf != null) return;
        closePdf();
        if (id.contains("\n")) {
            File f = new File(getCacheDir(), "cur.pdf");
            try (FileOutputStream fo = new FileOutputStream(f)) {
                fo.write(zipBytes(id));
            }
            pdfFd = ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
        } else pdfFd = getContentResolver().openFileDescriptor(docUri(id), "r");
        pdf = new PdfRenderer(pdfFd);
        pdfId = id;
    }

    private void closePdf() {
        try {
            if (pdf != null) pdf.close();
        } catch (Exception ignored) {
        }
        try {
            if (pdfFd != null) pdfFd.close();
        } catch (Exception ignored) {
        }
        pdf = null;
        pdfFd = null;
        pdfId = null;
    }

    // ---------- 화면과 연결 ----------

    class Bridge {
        @JavascriptInterface
        public boolean hasFolder() {
            return tree() != null;
        }

        @JavascriptInterface
        public void pickFolder() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION
                        | Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                try {
                    startActivityForResult(i, PICK);
                } catch (Exception e) {
                    web.evaluateJavascript("toast('폴더 고르기 화면을 열 수 없어요')", null);
                }
            });
        }

        @JavascriptInterface
        public void list() {
            new Thread(() -> {
                String json;
                try {
                    Uri t = tree();
                    JSONArray out = new JSONArray();
                    scan(getContentResolver(), t, DocumentsContract.getTreeDocumentId(t), "", out, 0);
                    json = out.toString();
                } catch (Exception e) {
                    json = "null";
                }
                final String j = json;
                runOnUiThread(() -> web.evaluateJavascript("onList(" + j + ")", null));
            }).start();
        }

        @JavascriptInterface
        public int pages(String id) {
            synchronized (MainActivity.this) {
                try {
                    openPdf(id);
                    return pdf.getPageCount();
                } catch (Exception e) {
                    return 0;
                }
            }
        }

        @JavascriptInterface
        public void keepOn(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) Updater.check(this);
    }
}
