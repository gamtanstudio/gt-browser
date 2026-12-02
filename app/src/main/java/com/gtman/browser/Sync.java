package com.gtman.browser;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** GT 뮤직 보관함 공유 서버 (음악 전용 Supabase — 노래 목록만 있음). 비어 있으면 공유 꺼짐. */
final class Sync {

    static final String BASE = "https://ysinqyoymtqvkqvfhlzx.supabase.co";
    static final String KEY = "sb_publishable_AfgbAjXv8JCbFdDj0d4E_w_n7_Re0rL";

    interface Done {
        void done(int code, String text);
    }

    private static final ExecutorService POOL = Executors.newSingleThreadExecutor();

    static boolean ready() {
        return !BASE.isEmpty() && !KEY.isEmpty();
    }

    static void call(String method, String path, String body, Done cb) {
        if (!ready() || path == null || !path.startsWith("/rest/v1/gt_music_")) {
            cb.done(0, "");
            return;
        }
        POOL.execute(() -> {
            int code = 0;
            String text = "";
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL(BASE + path).openConnection();
                c.setConnectTimeout(8000);
                c.setReadTimeout(8000);
                c.setRequestMethod(method);
                c.setRequestProperty("apikey", KEY);
                c.setRequestProperty("Authorization", "Bearer " + KEY);
                c.setRequestProperty("Accept", "application/json");
                if ("POST".equals(method)) c.setRequestProperty("Prefer", "resolution=merge-duplicates,return=minimal");
                if (body != null && !body.isEmpty()) {
                    c.setDoOutput(true);
                    c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                    try (OutputStream o = c.getOutputStream()) {
                        o.write(body.getBytes("UTF-8"));
                    }
                }
                code = c.getResponseCode();
                InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
                if (in != null) {
                    ByteArrayOutputStream b = new ByteArrayOutputStream();
                    byte[] buf = new byte[4096];
                    int n;
                    while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
                    in.close();
                    text = b.toString("UTF-8");
                }
            } catch (Exception e) {
                code = 0;
            } finally {
                if (c != null) c.disconnect();
            }
            cb.done(code, text);
        });
    }

    private Sync() {
    }
}
