package com.gtman.browser;

import android.os.Bundle;
import android.webkit.WebView;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/** GT 튜브: 자기 프로세스 + 자기 웹 저장소 → 브라우저·뮤직과 기록이 섞이지 않고, 홈 가도 계속 재생 */
public class TubeActivity extends MainActivity {
    private static boolean dirSet = false;

    @Override
    protected void onCreate(Bundle saved) {
        if (!dirSet) {
            dirSet = true;
            carryOverOldData();
            try {
                WebView.setDataDirectorySuffix("tube");
            } catch (Exception ignored) {
            }
        }
        super.onCreate(saved);
    }

    /**
     * 튜브가 처음 자기 저장소로 옮겨올 때 한 번만: 예전에 같이 쓰던 저장소(쿠키·기록)를 복사해
     * 로그인 안 한 유튜브의 본 기록·추천이 초기화되지 않게 함. 이미 튜브 저장소가 있으면 아무것도 안 함.
     */
    private void carryOverOldData() {
        try {
            File base = getDataDir();
            File src = new File(base, "app_webview");
            File dst = new File(base, "app_webview_tube");
            if (dst.exists() || !src.isDirectory()) return;
            File tmp = new File(base, "app_webview_tube_copying");
            deleteAll(tmp);
            copyDir(src, tmp);
            if (!tmp.renameTo(dst)) deleteAll(tmp);
        } catch (Exception ignored) {
        }
    }

    private static boolean skip(String name) {
        return name.equals("Cache") || name.equals("Code Cache") || name.equals("GPUCache")
                || name.equals("webview_data.lock") || name.endsWith("-lock");
    }

    private static void copyDir(File src, File dst) throws Exception {
        if (!dst.mkdirs() && !dst.isDirectory()) throw new Exception("mkdir");
        File[] list = src.listFiles();
        if (list == null) return;
        for (File f : list) {
            if (skip(f.getName())) continue;
            File out = new File(dst, f.getName());
            if (f.isDirectory()) {
                copyDir(f, out);
            } else {
                try (InputStream in = new FileInputStream(f); OutputStream os = new FileOutputStream(out)) {
                    byte[] buf = new byte[65536];
                    int n;
                    while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
                }
            }
        }
    }

    private static void deleteAll(File f) {
        if (!f.exists()) return;
        File[] list = f.listFiles();
        if (list != null) for (File c : list) deleteAll(c);
        f.delete();
    }

    @Override
    protected String mode() {
        return "tube";
    }
}
