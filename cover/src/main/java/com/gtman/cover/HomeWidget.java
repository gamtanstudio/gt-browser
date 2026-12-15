package com.gtman.cover;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TimeZone;

/** 홈 화면 GT 위젯 — 오늘의 성구(한·중) + 다음 촬영 · 방금 전화 · 새 예약 */
public class HomeWidget extends AppWidgetProvider {
    static final String REFRESH = "com.gtman.cover.WREFRESH";
    static final String CRM_U = "https://kpznjpyovlkcstzvqdtb.supabase.co";
    static final String CRM_K = "sb_publishable_vwhSzLw9E0cbEBXvP3s78Q_OokdDj00";
    static final String CRM_PAGE = "https://gamtanstudio.github.io/gamtan-crm/";
    static final Object LOCK = new Object();
    static final TimeZone KST = TimeZone.getTimeZone("Asia/Seoul");
    static final String DOW = "일월화수목금토";

    /** 앱 쪽에서 로그인·새로고침 뒤 위젯도 고치게 */
    static void poke(Context c) {
        c.sendBroadcast(new Intent(c, HomeWidget.class).setAction(REFRESH));
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        run(c);
    }

    @Override
    public void onReceive(Context c, Intent i) {
        if (REFRESH.equals(i.getAction())) run(c);
        else super.onReceive(c, i);
    }

    private void run(Context c) {
        final PendingResult pr = goAsync();
        final Context ac = c.getApplicationContext();
        new Thread(() -> {
            try {
                push(ac, load(ac));
            } catch (Throwable ignored) {
            } finally {
                pr.finish();
            }
        }).start();
    }

    /* ---------------- 그리기 ---------------- */
    static class Data {
        String ko = "", koRef = "", zh = "", zhRef = "";
        String shoot = "", shoot2 = "", shootQ = "";
        String call = "", call2 = "", callQ = "";
        String rsv = "", rsv2 = "";
    }

    static void push(Context c, Data d) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, HomeWidget.class));
        if (ids == null || ids.length == 0) return;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_home);
        Calendar now = Calendar.getInstance(KST);
        v.setTextViewText(R.id.w_date, (now.get(Calendar.MONTH) + 1) + "/" + now.get(Calendar.DAY_OF_MONTH)
                + "(" + DOW.charAt(now.get(Calendar.DAY_OF_WEEK) - 1) + ")");
        v.setTextViewText(R.id.w_ko, d.ko.isEmpty() ? "오늘 성구를 불러오지 못했어요" : d.ko);
        v.setTextViewText(R.id.w_ko_ref, d.koRef);
        v.setTextViewText(R.id.w_zh, d.zh);
        v.setTextViewText(R.id.w_zh_ref, d.zhRef);
        v.setTextViewText(R.id.w_shoot, d.shoot);
        v.setTextViewText(R.id.w_shoot2, d.shoot2);
        v.setTextViewText(R.id.w_calls, d.call);
        v.setTextViewText(R.id.w_calls2, d.call2);
        v.setTextViewText(R.id.w_rsv, d.rsv);
        v.setTextViewText(R.id.w_rsv2, d.rsv2);

        int fl = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent jw = c.getPackageManager().getLaunchIntentForPackage("com.gtman.jwservice");
        if (jw == null) jw = new Intent(c, MainActivity.class);
        jw.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        v.setOnClickPendingIntent(R.id.w_verse, PendingIntent.getActivity(c, 1, jw, fl));
        v.setOnClickPendingIntent(R.id.w_date, PendingIntent.getBroadcast(c, 2,
                new Intent(c, HomeWidget.class).setAction(REFRESH), fl));
        v.setOnClickPendingIntent(R.id.w_p1, PendingIntent.getActivity(c, 3, crm(d.shootQ), fl));
        v.setOnClickPendingIntent(R.id.w_p2, PendingIntent.getActivity(c, 4, crm(d.callQ), fl));
        v.setOnClickPendingIntent(R.id.w_p3, PendingIntent.getActivity(c, 5, crm(""), fl));
        m.updateAppWidget(ids, v);
    }

    static Intent crm(String q) {
        return new Intent(Intent.ACTION_VIEW, Uri.parse(CRM_PAGE + (q == null ? "" : q)))
                .setPackage("com.naver.whale").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    }

    /* ---------------- 불러오기 ---------------- */
    static Data load(Context c) {
        Data d = new Data();
        SharedPreferences sp = c.getSharedPreferences("w", Context.MODE_PRIVATE);
        String today = ymd(0);
        String[] ko = verse(sp, today, "ko", "https://wol.jw.org/ko/wol/h/r8/lp-ko/");
        String[] zh = verse(sp, today, "zh", "https://wol.jw.org/cmn-Hans/wol/h/r23/lp-chs/");
        d.ko = ko[0]; d.koRef = ko[1]; d.zh = zh[0]; d.zhRef = zh[1];

        String tok = token(c);
        if (tok == null) {
            d.shoot = "로그인 필요"; d.shoot2 = "GT 커버에서 CRM 로그인";
            d.call = "—"; d.rsv = "—";
            return d;
        }
        try { shoot(tok, d, today); } catch (Exception e) { d.shoot = "불러오기 실패"; d.shoot2 = ""; }
        try { calls(tok, d, today); } catch (Exception e) { d.call = "—"; d.call2 = ""; }
        try { rsv(tok, d); } catch (Exception e) { d.rsv = "—"; d.rsv2 = ""; }
        return d;
    }

    static SimpleDateFormat kst(String f) {
        SimpleDateFormat s = new SimpleDateFormat(f, Locale.KOREA);
        s.setTimeZone(KST);
        return s;
    }

    static void shoot(String tok, Data d, String today) throws Exception {
        JSONArray rs = new JSONArray(get(tok, "schedules?select=customer_no,kind,date,start_time,state&date=gte." + today
                + "&date=lte." + ymd(10) + "&canceled_at=is.null&order=date,start_time"));
        String hm = kst("HH:mm").format(new Date());
        JSONObject nx = null;
        for (int i = 0; i < rs.length(); i++) {
            JSONObject r = rs.getJSONObject(i);
            String st = r.optString("state", "");
            if ("취소".equals(st) || "연기".equals(st) || "완료".equals(st)) continue;
            if (!"shoot".equals(r.optString("kind", "shoot"))) continue;
            String t = r.optString("start_time", "");
            if (today.equals(r.optString("date")) && t.length() >= 5 && t.substring(0, 5).compareTo(hm) < 0) continue;
            nx = r;
            break;
        }
        if (nx == null) { d.shoot = "10일 안 없음"; d.shoot2 = ""; return; }
        String date = nx.optString("date"), t = nx.optString("start_time", "");
        String day = date.equals(today) ? "오늘" : date.equals(ymd(1)) ? "내일" : md(date);
        d.shoot = day + " " + (t.length() >= 5 ? t.substring(0, 5) : "");
        long no = nx.optLong("customer_no", 0);
        d.shootQ = no > 0 ? "?c=" + no : "";
        d.shoot2 = "";
        if (no > 0) {
            JSONArray cs = new JSONArray(get(tok, "customers?select=name&customer_no=eq." + no));
            if (cs.length() > 0) d.shoot2 = cs.getJSONObject(0).optString("name", "") + "님";
        }
    }

    static void calls(String tok, Data d, String today) throws Exception {
        JSONArray rs = new JSONArray(get(tok, "calls?select=at,num&order=at.desc&limit=30"));
        if (rs.length() == 0) { d.call = "없음"; d.call2 = ""; return; }
        SimpleDateFormat day = kst("yyyy-MM-dd");
        int n = 0;
        for (int i = 0; i < rs.length(); i++)
            if (today.equals(day.format(new Date(parseIso(rs.getJSONObject(i).optString("at")))))) n++;
        JSONObject last = rs.getJSONObject(0);
        String num = last.optString("num", "").replaceAll("\\D", "");
        String ph = fmtPh(num);
        JSONArray cs = new JSONArray(get(tok, "customers?select=customer_no,name&or="
                + enc("(phone.eq." + ph + ",phone2.eq." + ph + ")") + "&limit=1"));
        if (cs.length() > 0) {
            JSONObject cu = cs.getJSONObject(0);
            d.call = cu.optString("name", "") + "님";
            d.callQ = "?c=" + cu.optLong("customer_no");
        } else {
            d.call = "모르는 번호";
            d.callQ = "?call=" + num;
        }
        d.call2 = kst("HH:mm").format(new Date(parseIso(last.optString("at")))) + " · 오늘 " + n + "통";
    }

    static void rsv(String tok, Data d) throws Exception {
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("UTC"));
        String since = f.format(new Date(System.currentTimeMillis() - 2L * 86400000L));
        JSONArray rs = new JSONArray(get(tok, "reservations?select=naver_booking_no,event_type,customer_name&created_at=gte."
                + since + "&order=created_at.desc&limit=30"));
        JSONArray ack = new JSONArray(get(tok, "naver_ack?select=naver_booking_no"));
        Set<String> done = new HashSet<>();
        for (int i = 0; i < ack.length(); i++) done.add(ack.getJSONObject(i).optString("naver_booking_no"));
        List<JSONObject> open = new ArrayList<>();
        for (int i = 0; i < rs.length(); i++) {
            JSONObject r = rs.getJSONObject(i);
            if (!done.contains(r.optString("naver_booking_no"))) open.add(r);
        }
        if (open.isEmpty()) { d.rsv = "없음"; d.rsv2 = "다 처리됨"; return; }
        d.rsv = open.size() + "건";
        JSONObject r = open.get(0);
        d.rsv2 = r.optString("customer_name", "") + "님 " + r.optString("event_type", "");
    }

    /* ---------------- 성구 (wol.jw.org, 날마다 한 번) ---------------- */
    static String[] verse(SharedPreferences sp, String today, String lang, String base) {
        String k = "v_" + lang + "_" + today;
        String c = sp.getString(k, null);
        if (c != null) {
            int i = c.indexOf('\n');
            if (i > 0) return new String[]{c.substring(0, i), c.substring(i + 1)};
        }
        try {
            String[] p = today.split("-");
            String html = http("GET", base + p[0] + "/" + Integer.parseInt(p[1]) + "/" + Integer.parseInt(p[2]),
                    null, null, null);
            int a = html.indexOf("data-date=\"" + today);
            if (a < 0) a = 0;
            int b = html.indexOf("themeScrp", a);
            if (b < 0) throw new Exception();
            b = html.indexOf('>', b) + 1;
            int e = html.indexOf("</p>", b);
            String t = unesc(html.substring(b, e).replaceAll("<[^>]+>", "")).replaceAll("\\s+", " ").trim();
            String s = t, r = "";
            int dash = t.lastIndexOf('—');
            if (dash > 0) {
                s = t.substring(0, dash).replaceAll("[—\\s]+$", "").trim();
                r = t.substring(dash + 1).replaceAll("[.。\\s]+$", "").trim();
            }
            SharedPreferences.Editor ed = sp.edit();
            for (String key : sp.getAll().keySet()) if (key.startsWith("v_" + lang + "_")) ed.remove(key);
            ed.putString(k, s + "\n" + r).apply();
            return new String[]{s, r};
        } catch (Exception ex) {
            return new String[]{"", ""};
        }
    }

    static String unesc(String s) {
        s = s.replace("&nbsp;", " ").replace("&quot;", "\"").replace("&#39;", "'")
                .replace("&lt;", "<").replace("&gt;", ">");
        StringBuilder o = new StringBuilder();
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("&#(x?)([0-9a-fA-F]+);").matcher(s);
        int last = 0;
        while (m.find()) {
            o.append(s, last, m.start());
            try { o.appendCodePoint(Integer.parseInt(m.group(2), m.group(1).isEmpty() ? 10 : 16)); }
            catch (Exception e) { o.append(m.group()); }
            last = m.end();
        }
        o.append(s.substring(last));
        return o.toString().replace("&amp;", "&");
    }

    /* ---------------- 로그인 (GT 커버와 같은 자리) ---------------- */
    static String token(Context c) {
        synchronized (LOCK) {
            SharedPreferences sp = c.getSharedPreferences("auth", Context.MODE_PRIVATE);
            String ref = sp.getString("crm_ref", "");
            if (ref.isEmpty()) return null;
            long exp = 0;
            try { exp = Long.parseLong(sp.getString("crm_exp", "0")); } catch (Exception ignored) { }
            String tok = sp.getString("crm_tok", "");
            if (exp > System.currentTimeMillis() && !tok.isEmpty()) return tok;
            try {
                JSONObject j = new JSONObject(http("POST", CRM_U + "/auth/v1/token?grant_type=refresh_token",
                        CRM_K, CRM_K, new JSONObject().put("refresh_token", ref).toString()));
                sp.edit().putString("crm_tok", j.getString("access_token"))
                        .putString("crm_ref", j.getString("refresh_token"))
                        .putString("crm_exp", String.valueOf(System.currentTimeMillis() + j.optLong("expires_in", 3600) * 1000 - 60000))
                        .commit();
                return j.getString("access_token");
            } catch (HttpErr e) {
                if (e.code < 500) sp.edit().remove("crm_ref").remove("crm_tok").commit();
                return null;
            } catch (Exception e) {
                return null;
            }
        }
    }

    static class HttpErr extends Exception {
        final int code;
        HttpErr(int c) { code = c; }
    }

    static String get(String tok, String path) throws Exception {
        return http("GET", CRM_U + "/rest/v1/" + path, CRM_K, tok, null);
    }

    static String http(String method, String url, String key, String bearer, String body) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        h.setRequestMethod(method);
        h.setConnectTimeout(12000);
        h.setReadTimeout(15000);
        h.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) GTCover");
        if (key != null) h.setRequestProperty("apikey", key);
        if (bearer != null) h.setRequestProperty("Authorization", "Bearer " + bearer);
        if (body != null) {
            h.setDoOutput(true);
            h.setRequestProperty("Content-Type", "application/json");
            try (OutputStream o = h.getOutputStream()) { o.write(body.getBytes("UTF-8")); }
        }
        int code = h.getResponseCode();
        if (code >= 400) { h.disconnect(); throw new HttpErr(code); }
        try (InputStream in = h.getInputStream()) {
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
            return bo.toString("UTF-8");
        } finally {
            h.disconnect();
        }
    }

    /* ---------------- 작은 도구 ---------------- */
    static String ymd(int plusDays) {
        Calendar c = Calendar.getInstance(KST);
        c.add(Calendar.DAY_OF_MONTH, plusDays);
        return String.format(Locale.US, "%04d-%02d-%02d", c.get(Calendar.YEAR), c.get(Calendar.MONTH) + 1, c.get(Calendar.DAY_OF_MONTH));
    }

    static String md(String ymd) {
        try {
            String[] p = ymd.split("-");
            Calendar c = Calendar.getInstance(KST);
            c.set(Integer.parseInt(p[0]), Integer.parseInt(p[1]) - 1, Integer.parseInt(p[2]));
            return Integer.parseInt(p[1]) + "/" + Integer.parseInt(p[2]) + "(" + DOW.charAt(c.get(Calendar.DAY_OF_WEEK) - 1) + ")";
        } catch (Exception e) { return ymd; }
    }

    static long parseIso(String s) {
        try {
            String x = s.replaceAll("\\.\\d+", "");
            if (x.endsWith("Z")) x = x.substring(0, x.length() - 1) + "+0000";
            else x = x.replaceAll("([+-]\\d\\d):(\\d\\d)$", "$1$2");
            return new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ssZ", Locale.US).parse(x).getTime();
        } catch (Exception e) { return 0; }
    }

    static String fmtPh(String n) {
        if (n.length() == 11) return n.substring(0, 3) + "-" + n.substring(3, 7) + "-" + n.substring(7);
        if (n.length() == 10) return n.substring(0, 3) + "-" + n.substring(3, 6) + "-" + n.substring(6);
        return n;
    }

    static String enc(String s) {
        try { return URLEncoder.encode(s, "UTF-8"); } catch (Exception e) { return s; }
    }
}
