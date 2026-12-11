package com.gtman.score;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** 새 버전 확인 → 알림 → 내려받아 설치 화면 열기 (설치 버튼만 누르면 됨) */
public final class Updater {

    private static final String BASE = "https://github.com/gamtanstudio/gt-browser/releases/download/latest/";
    private static final long EVERY = 6L * 60 * 60 * 1000;   // 6시간에 한 번 확인
    private static final long LATER = 24L * 60 * 60 * 1000;  // "나중에" 누르면 하루 쉼
    private static boolean busy = false;

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("gt_update", Context.MODE_PRIVATE);
    }

    private static int myCode(Context c) {
        try {
            android.content.pm.PackageInfo pi = c.getPackageManager().getPackageInfo(c.getPackageName(), 0);
            return Build.VERSION.SDK_INT >= 28 ? (int) pi.getLongVersionCode() : pi.versionCode;
        } catch (Exception e) {
            return 0;
        }
    }

    static void check(Activity a) {
        if (busy) return;
        SharedPreferences p = prefs(a);
        long now = System.currentTimeMillis();
        if (now - p.getLong("checked", 0) < EVERY) return;
        if (now < p.getLong("snooze", 0)) return;
        p.edit().putLong("checked", now).apply();
        busy = true;
        new Thread(() -> {
            int latest = 0;
            String name = "";
            try {
                JSONObject o = new JSONObject(get(BASE + "gt-score.json"));
                latest = o.optInt("code", 0);
                name = o.optString("name", "");
            } catch (Exception ignored) {
            }
            busy = false;
            final int code = latest;
            final String ver = name;
            if (code > myCode(a)) {
                new Handler(Looper.getMainLooper()).post(() -> ask(a, ver));
            }
        }).start();
    }

    private static void ask(Activity a, String ver) {
        if (a.isFinishing() || a.isDestroyed()) return;
        try {
            new AlertDialog.Builder(a)
                    .setTitle("새 버전이 있어요")
                    .setMessage("GT 악보 " + (ver.isEmpty() ? "" : ver + " ") + "업데이트할까요?")
                    .setPositiveButton("업데이트", (d, w) -> install(a))
                    .setNegativeButton("나중에", (d, w) ->
                            prefs(a).edit().putLong("snooze", System.currentTimeMillis() + LATER).apply())
                    .show();
        } catch (Exception ignored) {
        }
    }

    private static void install(Activity a) {
        Context app = a.getApplicationContext();
        Toast.makeText(app, "새 버전 받는 중…", Toast.LENGTH_SHORT).show();
        new Thread(() -> {
            String err = null;
            try {
                PackageInstaller pi = app.getPackageManager().getPackageInstaller();
                PackageInstaller.SessionParams sp =
                        new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                int id = pi.createSession(sp);
                try (PackageInstaller.Session s = pi.openSession(id)) {
                    HttpURLConnection c = open(BASE + "gt-score.apk");
                    try (InputStream in = c.getInputStream(); OutputStream out = s.openWrite("gt", 0, -1)) {
                        byte[] buf = new byte[65536];
                        int n;
                        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
                        s.fsync(out);
                    } finally {
                        c.disconnect();
                    }
                    Intent cb = new Intent(app, Done.class);
                    int fl = PendingIntent.FLAG_UPDATE_CURRENT
                            | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    PendingIntent pint = PendingIntent.getBroadcast(app, id, cb, fl);
                    s.commit(pint.getIntentSender());
                }
            } catch (Exception e) {
                err = "업데이트 실패 — 인터넷을 확인해 주세요";
            }
            if (err != null) {
                final String m = err;
                new Handler(Looper.getMainLooper()).post(() -> Toast.makeText(app, m, Toast.LENGTH_LONG).show());
            }
        }).start();
    }

    /** 설치기가 "설치할까요?" 화면을 띄우라고 하면 띄워 줌 */
    public static class Done extends BroadcastReceiver {
        @Override
        public void onReceive(Context c, Intent i) {
            int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent confirm = i.getParcelableExtra(Intent.EXTRA_INTENT);
                if (confirm != null) {
                    confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    try {
                        c.startActivity(confirm);
                    } catch (Exception ignored) {
                    }
                }
            } else if (st != PackageInstaller.STATUS_SUCCESS) {
                String msg = i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE);
                if (st != PackageInstaller.STATUS_FAILURE_ABORTED)
                    Toast.makeText(c, "업데이트 실패" + (msg == null ? "" : " (" + msg + ")"), Toast.LENGTH_LONG).show();
            }
        }
    }

    private static HttpURLConnection open(String u) throws Exception {
        for (int i = 0; i < 5; i++) {
            HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(10000);
            c.setReadTimeout(30000);
            int code = c.getResponseCode();
            if (code >= 300 && code < 400) {
                u = c.getHeaderField("Location");
                c.disconnect();
                continue;
            }
            if (code != 200) throw new Exception("http " + code);
            return c;
        }
        throw new Exception("too many redirects");
    }

    private static String get(String u) throws Exception {
        HttpURLConnection c = open(u);
        try (InputStream in = c.getInputStream()) {
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
            return b.toString("UTF-8");
        } finally {
            c.disconnect();
        }
    }

    private Updater() {
    }
}
