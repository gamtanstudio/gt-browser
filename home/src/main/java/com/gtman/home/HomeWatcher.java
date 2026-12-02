package com.gtman.home;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.graphics.PixelFormat;
import android.graphics.drawable.GradientDrawable;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.widget.LinearLayout;
import android.widget.TextView;

public class HomeWatcher extends AccessibilityService {

    private long last = 0;
    private WindowManager wm;
    private LinearLayout bar;
    private WindowManager.LayoutParams lp;
    private boolean fullscreen = false;
    private boolean tempHidden = false;
    private final Handler h = new Handler(Looper.getMainLooper());

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        try {
            addBar();
        } catch (Exception ignored) {
        }
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private TextView button(String text, float size, View.OnClickListener click) {
        TextView b = new TextView(this);
        b.setText(text);
        b.setTextColor(0xEEFFFFFF);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, size);
        b.setGravity(Gravity.CENTER);
        b.setPadding(dp(26), 0, dp(26), 0);
        b.setOnClickListener(click);
        b.setOnLongClickListener(v -> {
            hideFor(20000);
            return true;
        });
        return b;
    }

    private void addBar() {
        wm = (WindowManager) getSystemService(WINDOW_SERVICE);
        bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        GradientDrawable bg = new GradientDrawable();
        bg.setColor(0x8C000000);
        bg.setCornerRadius(dp(22));
        bar.setBackground(bg);

        LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(-2, -1);
        bar.addView(button("◀", 16, v -> performGlobalAction(GLOBAL_ACTION_BACK)), p);
        bar.addView(button("●", 18, v -> goHome()), new LinearLayout.LayoutParams(-2, -1));
        bar.addView(button("■", 14, v -> performGlobalAction(GLOBAL_ACTION_RECENTS)), new LinearLayout.LayoutParams(-2, -1));

        lp = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.WRAP_CONTENT, dp(42),
                WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                        | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                        | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                PixelFormat.TRANSLUCENT);
        lp.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
        lp.y = dp(8);

        bar.setOnSystemUiVisibilityChangeListener(vis -> {
            fullscreen = (vis & View.SYSTEM_UI_FLAG_FULLSCREEN) != 0;
            update();
        });
        wm.addView(bar, lp);
    }

    private void hideFor(long ms) {
        tempHidden = true;
        update();
        h.removeCallbacksAndMessages(null);
        h.postDelayed(() -> {
            tempHidden = false;
            update();
        }, ms);
    }

    private void update() {
        if (bar == null || wm == null) return;
        boolean hide = fullscreen || tempHidden;
        bar.setVisibility(hide ? View.INVISIBLE : View.VISIBLE);
        if (hide) lp.flags |= WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE;
        else lp.flags &= ~WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE;
        try {
            wm.updateViewLayout(bar, lp);
        } catch (Exception ignored) {
        }
    }

    private void goHome() {
        try {
            Intent i = new Intent(this, HomeActivity.class);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
            startActivity(i);
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent e) {
        if (e == null || e.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return;
        CharSequence p = e.getPackageName();
        if (p == null || !"com.amazon.firelauncher".contentEquals(p)) return;
        long now = SystemClock.elapsedRealtime();
        if (now - last < 400) return;
        last = now;
        goHome();
    }

    @Override
    public void onInterrupt() {
    }

    @Override
    public void onDestroy() {
        try {
            if (bar != null && wm != null) wm.removeView(bar);
        } catch (Exception ignored) {
        }
        super.onDestroy();
    }
}
