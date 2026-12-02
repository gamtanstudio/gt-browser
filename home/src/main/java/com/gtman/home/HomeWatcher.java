package com.gtman.home;

import android.accessibilityservice.AccessibilityService;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.HapticFeedbackConstants;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.widget.TextView;

public class HomeWatcher extends AccessibilityService {

    private static final String FIRE = "com.amazon.firelauncher";

    private long last = 0;
    private WindowManager wm;
    private TextView dot;
    private WindowManager.LayoutParams lp;
    private boolean onHome = false;
    private final Handler h = new Handler(Looper.getMainLooper());

    private boolean longPressed = false;
    private boolean dragging = false;
    private boolean pendingTap = false;
    private float downX, downY;
    private int startX, startY;

    private final Runnable longPressRun = () -> {
        longPressed = true;
        if (dot != null) dot.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS);
    };
    private final Runnable singleTapRun = () -> {
        pendingTap = false;
        goHome();
    };

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        try {
            addDot();
        } catch (Exception ignored) {
        }
    }

    private int dp(int v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    private SharedPreferences prefs() {
        return getSharedPreferences("gtdot", MODE_PRIVATE);
    }

    private void addDot() {
        wm = (WindowManager) getSystemService(WINDOW_SERVICE);
        dot = new TextView(this);
        GradientDrawable g = new GradientDrawable();
        g.setShape(GradientDrawable.OVAL);
        g.setColor(0x55000000);
        g.setStroke(dp(1), 0x88FFFFFF);
        dot.setBackground(g);
        dot.setText("GT");
        dot.setTypeface(Typeface.DEFAULT_BOLD);
        dot.setTextSize(10);
        dot.setTextColor(0xAAFFFFFF);
        dot.setGravity(Gravity.CENTER);
        dot.setAlpha(0.6f);

        int size = dp(40);
        lp = new WindowManager.LayoutParams(size, size,
                WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                        | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN
                        | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
                PixelFormat.TRANSLUCENT);
        lp.gravity = Gravity.TOP | Gravity.LEFT;
        int sh = getResources().getDisplayMetrics().heightPixels;
        lp.x = prefs().getInt("x", dp(16));
        lp.y = prefs().getInt("y", sh - dp(140));

        final int slop = ViewConfiguration.get(this).getScaledTouchSlop();
        dot.setOnTouchListener((v, e) -> {
            switch (e.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    downX = e.getRawX();
                    downY = e.getRawY();
                    startX = lp.x;
                    startY = lp.y;
                    longPressed = false;
                    dragging = false;
                    h.postDelayed(longPressRun, 500);
                    return true;
                case MotionEvent.ACTION_MOVE:
                    float dx = e.getRawX() - downX, dy = e.getRawY() - downY;
                    if (!dragging && (Math.abs(dx) > slop || Math.abs(dy) > slop)) {
                        dragging = true;
                        h.removeCallbacks(longPressRun);
                    }
                    if (dragging) {
                        lp.x = startX + Math.round(dx);
                        lp.y = startY + Math.round(dy);
                        try {
                            wm.updateViewLayout(dot, lp);
                        } catch (Exception ignored) {
                        }
                    }
                    return true;
                case MotionEvent.ACTION_UP:
                    h.removeCallbacks(longPressRun);
                    if (dragging) {
                        prefs().edit().putInt("x", lp.x).putInt("y", lp.y).apply();
                    } else if (longPressed) {
                        performGlobalAction(GLOBAL_ACTION_RECENTS);
                    } else if (pendingTap) {
                        h.removeCallbacks(singleTapRun);
                        pendingTap = false;
                        performGlobalAction(GLOBAL_ACTION_BACK);
                    } else {
                        pendingTap = true;
                        h.postDelayed(singleTapRun, 280);
                    }
                    return true;
                case MotionEvent.ACTION_CANCEL:
                    h.removeCallbacks(longPressRun);
                    return true;
            }
            return false;
        });
        wm.addView(dot, lp);
    }

    private void showDot(boolean show) {
        if (dot == null || wm == null) return;
        dot.setVisibility(show ? View.VISIBLE : View.INVISIBLE);
        if (show) lp.flags &= ~WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE;
        else lp.flags |= WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE;
        try {
            wm.updateViewLayout(dot, lp);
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
        CharSequence cs = e.getPackageName();
        if (cs == null) return;
        String p = cs.toString();
        if (p.equals(FIRE)) {
            long now = SystemClock.elapsedRealtime();
            if (now - last < 400) return;
            last = now;
            goHome();
            return;
        }
        if (p.equals("com.android.systemui") || p.contains("inputmethod") || p.contains("keyboard")) return;
        boolean home = false;
        if (p.equals(getPackageName())) {
            CharSequence cls = e.getClassName();
            if (cls == null || !cls.toString().endsWith("HomeActivity")) return;
            home = true;
        }
        if (home != onHome || (dot != null && (dot.getVisibility() == View.VISIBLE) == home)) {
            onHome = home;
            showDot(!home);
        }
    }

    @Override
    public void onInterrupt() {
    }

    @Override
    public void onDestroy() {
        try {
            if (dot != null && wm != null) wm.removeView(dot);
        } catch (Exception ignored) {
        }
        super.onDestroy();
    }
}
