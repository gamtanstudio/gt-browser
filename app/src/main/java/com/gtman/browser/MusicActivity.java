package com.gtman.browser;

import android.os.Bundle;
import android.webkit.WebView;

/** GT 뮤직: 자기 프로세스 + 자기 웹 저장소 → GT 튜브와 기록·추천이 섞이지 않음 */
public class MusicActivity extends MainActivity {
    private static boolean dirSet = false;

    @Override
    protected void onCreate(Bundle saved) {
        if (!dirSet) {
            dirSet = true;
            try {
                WebView.setDataDirectorySuffix("music");
            } catch (Exception ignored) {
            }
        }
        super.onCreate(saved);
    }

    @Override
    protected String mode() {
        return "music";
    }
}
