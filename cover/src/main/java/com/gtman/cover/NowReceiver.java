package com.gtman.cover;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import org.json.JSONObject;

/** GT 브라우저(튜브·뮤직)가 보내 주는 "지금 재생 중" 소식을 저장 */
public class NowReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        String w = i.getStringExtra("w");
        if (!"tube".equals(w) && !"music".equals(w)) return;
        try {
            JSONObject o = new JSONObject();
            o.put("t", i.getStringExtra("t"));
            o.put("a", i.getStringExtra("a"));
            o.put("p", i.getBooleanExtra("p", false));
            o.put("ts", i.getLongExtra("ts", System.currentTimeMillis()));
            c.getSharedPreferences("now", Context.MODE_PRIVATE).edit().putString(w, o.toString()).apply();
            MainActivity.ping();
        } catch (Exception ignored) {
        }
    }
}
