package com.gtman.jwservice;

import android.app.Notification;
import android.app.PendingIntent;
import android.app.RemoteInput;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;

/**
 * 카카오톡 알림 가운데 "고른 한 사람" 것만 서재에 보여 주기 위한 알림 듣기.
 * · 고른 이름과 맞는 1:1 메시지만 이 기기 안(SharedPreferences)에 최근 80개 보관 — 서버로 보내지 않음
 * · 다른 사람 알림은 내용 저장 안 함 (이름 고르기용으로 보낸 사람 이름만 메모리에 잠깐)
 */
public class KakaoListener extends NotificationListenerService {
    static final String KAKAO = "com.kakao.talk";
    static final String PREF = "kk";
    static final int KEEP = 80;

    static final ArrayList<String> recentNames = new ArrayList<>();   // 이름 고르기용 (메모리만)
    static Notification.Action replyAction = null;                     // 고른 사람의 가장 최근 알림에 붙은 "답장"
    static PendingIntent openIntent = null;                            // 그 대화방 열기
    static String lastKey = "";

    static SharedPreferences sp(Context c) {
        return c.getSharedPreferences(PREF, Context.MODE_PRIVATE);
    }

    static String name(Context c) {
        return sp(c).getString("name", "");
    }

    static synchronized String list(Context c) {
        return sp(c).getString("msgs", "[]");
    }

    static synchronized void add(Context c, String who, String text, long when, boolean me) {
        try {
            JSONArray a = new JSONArray(list(c));
            if (a.length() > 0) {                       // 같은 알림이 두 번 올라오는 것 거르기
                JSONObject last = a.getJSONObject(a.length() - 1);
                if (last.optString("m").equals(text) && last.optBoolean("me") == me
                        && Math.abs(last.optLong("t") - when) < 4000) return;
            }
            JSONObject o = new JSONObject();
            o.put("n", who);
            o.put("m", text);
            o.put("t", when);
            if (me) o.put("me", true);
            a.put(o);
            JSONArray b = a;
            if (a.length() > KEEP) {
                b = new JSONArray();
                for (int i = a.length() - KEEP; i < a.length(); i++) b.put(a.get(i));
            }
            sp(c).edit().putString("msgs", b.toString()).apply();
        } catch (Throwable ignored) {
        }
    }

    static synchronized void clear(Context c) {
        sp(c).edit().putString("msgs", "[]").apply();
        replyAction = null;
        openIntent = null;
    }

    /** 서재에서 쓴 답장을 카카오톡 알림의 "답장"으로 보냄. 보낼 길이 없으면 false */
    static boolean send(Context c, String text) {
        try {
            Notification.Action act = replyAction;
            if (act == null || act.actionIntent == null) return false;
            RemoteInput[] ris = act.getRemoteInputs();
            if (ris == null || ris.length == 0) return false;
            Intent i = new Intent();
            Bundle b = new Bundle();
            for (RemoteInput ri : ris) b.putCharSequence(ri.getResultKey(), text);
            RemoteInput.addResultsToIntent(ris, i, b);
            act.actionIntent.send(c, 0, i);
            add(c, "나", text, System.currentTimeMillis(), true);
            return true;
        } catch (Throwable e) {
            return false;
        }
    }

    private static Notification.Action findReply(Notification n) {
        try {
            if (n.actions != null) {
                for (Notification.Action a : n.actions) {
                    RemoteInput[] r = a.getRemoteInputs();
                    if (r != null && r.length > 0) return a;
                }
            }
            for (Notification.Action a : new Notification.WearableExtender(n).getActions()) {
                RemoteInput[] r = a.getRemoteInputs();
                if (r != null && r.length > 0) return a;
            }
        } catch (Throwable ignored) {
        }
        return null;
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        try {
            if (sbn == null || !KAKAO.equals(sbn.getPackageName())) return;
            Notification n = sbn.getNotification();
            if (n == null || (n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;
            Bundle x = n.extras;
            if (x == null) return;
            CharSequence title = x.getCharSequence(Notification.EXTRA_TITLE);
            CharSequence text = x.getCharSequence(Notification.EXTRA_TEXT);
            if (title == null || text == null) return;
            String who = title.toString().trim(), msg = text.toString();
            if (who.length() == 0 || msg.length() == 0) return;
            // 단체방은 넘김: 카카오톡은 단체방이면 방 이름을 subText(또는 대화 제목)에 넣음
            CharSequence sub = x.getCharSequence(Notification.EXTRA_SUB_TEXT);
            CharSequence conv = x.getCharSequence(Notification.EXTRA_CONVERSATION_TITLE);
            boolean group = x.getBoolean(Notification.EXTRA_IS_GROUP_CONVERSATION, false)
                    || (sub != null && sub.length() > 0) || (conv != null && conv.length() > 0);

            if (!group) {
                synchronized (recentNames) {
                    recentNames.remove(who);
                    recentNames.add(0, who);
                    while (recentNames.size() > 12) recentNames.remove(recentNames.size() - 1);
                }
            }
            String want = name(this);
            if (group || want.length() == 0 || !who.equals(want)) return;

            String key = sbn.getKey() + "|" + msg + "|" + sbn.getPostTime();
            if (key.equals(lastKey)) return;
            lastKey = key;
            Notification.Action ra = findReply(n);
            if (ra != null) replyAction = ra;
            if (n.contentIntent != null) openIntent = n.contentIntent;
            add(this, who, msg, sbn.getPostTime(), false);
        } catch (Throwable ignored) {
        }
    }
}
