package com.gtman.cover;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;

/** KL 홈 등 같은 서명 앱에게 CRM 로그인 열쇠를 빌려 줌 (로그인은 KL 커버 한 곳에서만) */
public class TokenProvider extends ContentProvider {
    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public Bundle call(String method, String arg, Bundle extras) {
        Bundle b = new Bundle();
        if (getContext() == null || getContext().checkCallingPermission("com.gtman.browser.CONTROL")
                != PackageManager.PERMISSION_GRANTED) return b;
        if ("crm".equals(method)) {
            String t = HomeWidget.token(getContext());
            b.putString("tok", t == null ? "" : t);
        }
        return b;
    }

    @Override
    public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }

    @Override
    public String getType(Uri u) { return null; }

    @Override
    public Uri insert(Uri u, ContentValues v) { return null; }

    @Override
    public int delete(Uri u, String s, String[] a) { return 0; }

    @Override
    public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
