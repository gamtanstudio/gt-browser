package com.gtman.browser;

import android.os.Bundle;
import android.webkit.WebView;

/** GT 튜브: 자기 프로세스 + 자기 웹 저장소 → 브라우저·뮤직과 기록이 섞이지 않고, 홈 가도 계속 재생 */
public class TubeActivity extends MainActivity {
    private static boolean dirSet = false;

    @Override
    protected void onCreate(Bundle saved) {
        if (!dirSet) {
            dirSet = true;
            try {
                WebView.setDataDirectorySuffix("tube");
            } catch (Exception ignored) {
            }
        }
        super.onCreate(saved);
    }

    @Override
    protected String mode() {
        return "tube";
    }
}
