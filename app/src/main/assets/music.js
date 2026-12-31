// GT 뮤직 전용 화면 · ♥ 보관함 · 반복 · 이어 듣기 (music mode only)
(function () {
  if (window.__gtm) return;
  if (window.__gtMode !== 'music') return;
  try { if (window.top !== window) return; } catch (e) { return; }

  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var SS = {
    get: function (k, d) { try { var v = sessionStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  // ---------- state ----------
  var favs = LS.get('gtm_fav', []);          // [{v,t,a}]
  var rep = LS.get('gtm_rep', 0);            // 0 연관곡(유튜브 뮤직 라디오) 1 한 곡 2 보관함만
  var showVideo = false;
  var queue = SS.get('gtm_q', null);         // {list:[vid], i:n}
  var code = LS.get('gtm_code', '');

  function watchId() {
    if (location.pathname !== '/watch') return '';
    return new URLSearchParams(location.search).get('v') || '';
  }
  var lastWatchV = '';
  function playingElsewhere() {
    var e = document.querySelector('video');
    return !watchId() && !!lastWatchV && !!e && !e.ended && e.currentTime > 0;
  }
  // the song that is playing now (also while browsing search results)
  function vidNow() { return watchId() || (playingElsewhere() ? lastWatchV : ''); }
  function meta() {
    var t = '', a = '';
    try {
      var m = navigator.mediaSession && navigator.mediaSession.metadata;
      if (m) { t = m.title || ''; a = m.artist || ''; }
    } catch (e) {}
    if (!t) t = (document.title || '').replace(/ - YouTube$/, '');
    return { t: t, a: a };
  }
  function listNow() {
    if (location.pathname !== '/watch') return '';
    return new URLSearchParams(location.search).get('list') || '';
  }
  // album items are kept as v = 'list:<playlist>:<first video>'
  function albumOf(f) {
    if (!f || f.v.indexOf('list:') !== 0) return null;
    var p = f.v.split(':');
    return { l: p[1], f: p[2] || '' };
  }
  function hasAlbum(L) { for (var i = 0; i < favs.length; i++) { var a = albumOf(favs[i]); if (a && a.l === L) return favs[i]; } return null; }
  function albumTitle() {
    var e = document.querySelector('.playlist-panel-title, ytm-playlist-panel-header-renderer .title, ytm-playlist-panel-renderer h3, .ytm-playlist-panel-header-title');
    var t = e ? (e.textContent || '').trim() : '';
    return t || ((meta().a || '') + ' 앨범').trim();
  }
  function decode(t) {
    return t.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  }
  var named = {};
  function nameAlbum(f) {
    var al = albumOf(f);
    if (!al || named[al.l]) return;
    named[al.l] = 1;
    fetch('/playlist?list=' + encodeURIComponent(al.l), { credentials: 'include' }).then(function (r) { return r.text(); }).then(function (t) {
      var m = t.match(/<title>([^<]*)<\/title>/);
      var n = m ? decode(m[1]).replace(/\s*-\s*YouTube\s*$/, '').trim() : '';
      if (!n || n === 'YouTube' || n === f.t) return;
      f.t = n; LS.set('gtm_fav', favs);
      if (sbOn()) pushFav(f);
      var lib = document.getElementById('gtm-lib');
      if (lib) openLib();
    }).catch(function () {});
  }
  function fixAlbumNames() {
    for (var i = 0; i < favs.length; i++) {
      var f = favs[i];
      if (albumOf(f) && (!f.t || f.t === '앨범' || / 앨범$/.test(f.t))) nameAlbum(f);
    }
  }
  function toggleAlbum() {
    var L = listNow(), v = watchId();
    if (!L || !v) return;
    var have = hasAlbum(L);
    if (have) {
      favs = favs.filter(function (f) { return f !== have; });
      LS.set('gtm_fav', favs); dropFav(have.v);
      toast('앨범을 보관함에서 뺐어요');
    } else {
      var ar = meta().a || '';
      var f = { v: 'list:' + L + ':' + v, t: albumTitle(), a: ar ? '💿 앨범 · ' + ar : '💿 앨범' };
      favs.push(f); LS.set('gtm_fav', favs);
      nameAlbum(f);
      if (sbOn()) pushFav(f); else { f.pending = true; LS.set('gtm_fav', favs); }
      toast('💿 앨범을 통째로 담았어요');
    }
    paint(true);
  }
  function isFav(v) { for (var i = 0; i < favs.length; i++) if (favs[i].v === v) return true; return false; }
  function fmt(s) {
    if (!isFinite(s) || s < 0) s = 0;
    s = Math.floor(s);
    var m = Math.floor(s / 60), x = s % 60;
    return m + ':' + (x < 10 ? '0' : '') + x;
  }
  function thumb(v, hq) { return 'https://i.ytimg.com/vi/' + v + '/' + (hq ? 'hqdefault' : 'mqdefault') + '.jpg'; }
  function video() { return document.querySelector('video'); }
  function isAd() {
    var pl = document.querySelector('.html5-video-player');
    return !!(pl && (pl.classList.contains('ad-showing') || pl.classList.contains('ad-interrupting')));
  }

  // ---------- server sync (through the app; off until a code is set) ----------
  var cbs = {}, cbn = 0;
  window.__gtSb = function (id, status, text) {
    var f = cbs[id]; delete cbs[id];
    if (f) try { f(status, text); } catch (e) {}
  };
  function sbOn() { try { return !!(code && window.GTBridge && window.GTBridge.sbReady && window.GTBridge.sbReady()); } catch (e) { return false; } }
  function sb(method, path, body, cb) {
    if (!sbOn()) { if (cb) cb(0, ''); return; }
    var id = 'c' + (++cbn);
    cbs[id] = cb || null;
    try { window.GTBridge.sb(id, method, path, body ? JSON.stringify(body) : ''); } catch (e) { delete cbs[id]; if (cb) cb(0, ''); }
  }
  var C = function () { return encodeURIComponent(code); };
  function pullFavs(done) {
    sb('GET', '/rest/v1/gt_music_fav?code=eq.' + C() + '&select=vid,title,artist&order=added_at.asc', null, function (st, txt) {
      if (st === 200) {
        try {
          var rows = JSON.parse(txt), out = [];
          for (var i = 0; i < rows.length; i++) out.push({ v: rows[i].vid, t: rows[i].title || '', a: rows[i].artist || '' });
          // local ones the server never got (added offline) go up now
          var have = {};
          for (var j = 0; j < out.length; j++) have[out[j].v] = 1;
          var up = [];
          for (var k = 0; k < favs.length; k++) if (favs[k].pending && !have[favs[k].v]) { out.push(favs[k]); up.push(favs[k]); }
          favs = out; LS.set('gtm_fav', favs);
          for (var u = 0; u < up.length; u++) pushFav(up[u]);
        } catch (e) {}
      }
      if (done) done(st);
    });
  }
  function pushFav(f) {
    f.pending = true; LS.set('gtm_fav', favs);
    sb('POST', '/rest/v1/gt_music_fav', { code: code, vid: f.v, title: f.t, artist: f.a }, function (st) {
      if (st >= 200 && st < 300) { delete f.pending; LS.set('gtm_fav', favs); }
    });
  }
  function dropFav(v) {
    sb('DELETE', '/rest/v1/gt_music_fav?code=eq.' + C() + '&vid=eq.' + encodeURIComponent(v), null, null);
  }
  var lastPush = 0;
  function pushLast(rec) {
    sb('POST', '/rest/v1/gt_music_last', { code: code, vid: rec.v, title: rec.t, artist: rec.a, pos: rec.p, updated_at: new Date(rec.at).toISOString() }, null);
  }
  function pullLast(done) {
    sb('GET', '/rest/v1/gt_music_last?code=eq.' + C() + '&select=vid,title,artist,pos,updated_at', null, function (st, txt) {
      if (st === 200) {
        try {
          var r = JSON.parse(txt)[0];
          if (r) {
            var at = Date.parse(r.updated_at) || 0, mine = LS.get('gtm_last', null);
            if (!mine || at > mine.at) LS.set('gtm_last', { v: r.vid, t: r.title || '', a: r.artist || '', p: r.pos || 0, at: at });
          }
        } catch (e) {}
      }
      if (done) done();
    });
  }

  // ---------- favorites ----------
  function toggleFav() {
    var v = vidNow();
    if (!v) return;
    if (isFav(v)) {
      favs = favs.filter(function (f) { return f.v !== v; });
      LS.set('gtm_fav', favs);
      dropFav(v);
      toast('보관함에서 뺐어요');
    } else {
      var m = meta(), f = { v: v, t: m.t, a: m.a };
      favs.push(f);
      LS.set('gtm_fav', favs);
      if (sbOn()) pushFav(f); else { f.pending = true; LS.set('gtm_fav', favs); }
      toast('♥ 보관함에 담았어요');
    }
    paint(true);
  }

  // ---------- playing / queue ----------
  function go(v, sec, replace) {
    if (sec) SS.set('gtm_seek', { v: v, t: sec });
    var u = '/watch?v=' + encodeURIComponent(v);
    if (replace && location.pathname === '/watch') location.replace(u); else location.href = u;
  }
  function playList(list, start, shuffle) {
    if (!list.length) return;
    var pick = start >= 0 ? list[start] : null, al = shuffle || !pick ? null : albumOf(pick);
    if (al) {
      queue = null; SS.set('gtm_q', null);
      location.href = '/watch?v=' + encodeURIComponent(al.f) + '&list=' + encodeURIComponent(al.l);
      return;
    }
    var songs = list.filter(function (f) { return !albumOf(f); });
    if (!songs.length) return;
    start = pick ? songs.indexOf(pick) : 0;
    if (start < 0) start = 0;
    var ids = songs.map(function (f) { return f.v; });
    if (shuffle) {
      for (var i = ids.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = ids[i]; ids[i] = ids[j]; ids[j] = x; }
      start = 0;
    }
    queue = { list: ids, i: start || 0 };
    SS.set('gtm_q', queue);
    go(ids[queue.i]);
  }
  function inQueue() {
    var v = vidNow();
    return !!(queue && queue.list && queue.list[queue.i] === v);
  }
  // ---------- 연관곡: 유튜브 뮤직 "라디오" 목록 (2분 미만·15분 넘는 건 뺌) ----------
  var MIN_S = 120, MAX_S = 15 * 60, radioBusy = '';
  function rtxt(o) { return o ? (o.simpleText || (o.runs || []).map(function (x) { return x.text; }).join('')) : ''; }
  function rsec(t) {
    if (!t) return 0;
    var p = t.split(':'), s = 0;
    for (var i = 0; i < p.length; i++) s = s * 60 + (parseInt(p[i], 10) || 0);
    return s;
  }
  function fetchRadio(seed, cb) {
    try {
      var cfg = window.ytcfg && window.ytcfg.get ? window.ytcfg : null;
      var ctx = cfg && cfg.get('INNERTUBE_CONTEXT');
      var key = cfg && cfg.get('INNERTUBE_API_KEY');
      if (!ctx) { cb(null); return; }
      fetch('/youtubei/v1/next?prettyPrint=false' + (key ? '&key=' + encodeURIComponent(key) : ''), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context: ctx, videoId: seed, playlistId: 'RDAMVM' + seed })
      }).then(function (r) { return r.json(); }).then(function (j) {
        var out = [], seen = {};
        (function walk(o) {
          if (!o || typeof o !== 'object') return;
          var p = o.playlistPanelVideoRenderer;
          if (p && p.videoId) {
            var sec = rsec(rtxt(p.lengthText));
            if (!seen[p.videoId] && sec >= MIN_S && sec <= MAX_S) { seen[p.videoId] = 1; out.push(p.videoId); }
            return;
          }
          for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) walk(o[k]);
        })(j);
        cb(out);
      }).catch(function () { cb(null); });
    } catch (e) { cb(null); }
  }
  // 연관곡 모드에서 직접 고른 노래가 나오면, 그 노래 기준 라디오 목록을 받아 다음 곡으로 씀
  function ensureRadio(v) {
    if (rep !== 0 || !v || radioBusy === v || (inQueue() && (queue.radio || queue.keep))) return;
    radioBusy = v;
    fetchRadio(v, function (ids) {
      if (!ids || !ids.length || rep !== 0 || vidNow() !== v || (inQueue() && (queue.radio || queue.keep))) return;
      ids = ids.filter(function (x) { return x !== v; });
      if (!ids.length) return;
      queue = { list: [v].concat(ids), i: 0, radio: v };
      SS.set('gtm_q', queue);
      paint(true);
    });
  }
  function next(auto) {
    var v = video();
    if (auto && rep === 1 && v) { v.currentTime = 0; v.play(); return; }
    // ♥ 보관함만: 보관함 밖의 노래가 끝나면 보관함으로
    if (rep === 2 && (!inQueue() || queue.radio)) {
      if (favs.length) { playList(favs, -1, false); return; }
    }
    if (inQueue()) {
      var n = queue.i + 1;
      if (n >= queue.list.length) {
        if (rep === 0) {
          // 목록 끝: 마지막 곡 기준으로 라디오를 새로 받아 계속
          var last = queue.list[queue.i], had = queue.list.slice();
          fetchRadio(last, function (ids) {
            ids = (ids || []).filter(function (x) { return had.indexOf(x) < 0; });
            if (ids.length) {
              queue = { list: ids, i: 0, radio: last }; SS.set('gtm_q', queue);
              go(ids[0], 0, true);
            } else if (window.__gtCmdOrig) window.__gtCmdOrig('next');
          });
          return;
        }
        if (rep === 2 || !auto) n = 0;
        else { queue = null; SS.set('gtm_q', null); if (v) v.pause(); return; }
      }
      queue.i = n; SS.set('gtm_q', queue);
      go(queue.list[n], 0, true);
      return;
    }
    if (window.__gtCmdOrig) window.__gtCmdOrig('next');
  }
  function prev() {
    var v = video();
    if (v && v.currentTime > 3) { v.currentTime = 0; return; }
    if (inQueue() && queue.i > 0) { queue.i--; SS.set('gtm_q', queue); go(queue.list[queue.i], 0, true); return; }
    if (window.__gtCmdOrig) window.__gtCmdOrig('prev');
  }
  function toggle() {
    var v = video();
    if (!v) return;
    if (v.paused) v.play(); else { wantPlay = false; v.pause(); }
  }

  // notification / earbuds buttons follow the queue too
  function hookCmd() {
    if (!window.__gtCmd || window.__gtCmd.__gtm) return;
    window.__gtCmdOrig = window.__gtCmd;
    var w = function (c) {
      if (c === 'next') next(false);
      else if (c === 'prev') prev();
      else if (c === 'fav') toggleFav();
      else if (c === 'shuffle') playList(favs, -1, true);
      else window.__gtCmdOrig(c);
    };
    w.__gtm = 1;
    window.__gtCmd = w;
  }
  // yt.js asks this before skipping long autoplay videos
  window.__gtmOwns = function (id) { return !!(queue && queue.list && queue.list.indexOf(id) >= 0) || rep === 1 || SS.get('gtm_pick', '') === id; };

  // ---------- UI ----------
  var css = '#gtm,#gtm *,#gtm-lib,#gtm-lib *,#gtm-pill,#gtm-pill *{box-sizing:border-box;font-family:Roboto,"Noto Sans KR",sans-serif;-webkit-tap-highlight-color:transparent}' +
    '#gtm{position:fixed;inset:0;z-index:2147483000;background:#0b0d12;color:#fff;display:flex;flex-direction:column;align-items:center;overflow:hidden}' +
    '#gtm .bg{position:absolute;inset:-40px;background-size:cover;background-position:center;filter:blur(40px) brightness(.35);transform:scale(1.2)}' +
    '#gtm .in{position:relative;width:100%;height:100%;max-width:560px;display:flex;flex-direction:column;align-items:center;padding:14px 22px 22px}' +
    '#gtm .top{width:100%;display:flex;justify-content:space-between;gap:8px}' +
    '#gtm .grp{display:flex;gap:8px}' +
    '#gtm .chip{background:rgba(255,255,255,.12);border:0;color:#fff;border-radius:18px;padding:8px 14px;font-size:14px}' +
    '#gtm .art{flex:1 1 auto;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;padding:16px 0}' +
    '#gtm .art div{width:min(100%,58vh);aspect-ratio:1/1;border-radius:14px;background-size:cover;background-position:center;box-shadow:0 12px 40px rgba(0,0,0,.6)}' +
    '#gtm .ti{width:100%;font-size:19px;font-weight:700;line-height:1.3;max-height:2.6em;overflow:hidden;text-align:center}' +
    '#gtm .ar{width:100%;font-size:14px;opacity:.7;margin-top:4px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#gtm .bar{width:100%;height:28px;display:flex;align-items:center;margin-top:14px;touch-action:none}' +
    '#gtm .bar i{display:block;position:relative;width:100%;height:4px;background:rgba(255,255,255,.25);border-radius:2px}' +
    '#gtm .bar b{position:absolute;left:0;top:0;bottom:0;background:#fff;border-radius:2px}' +
    '#gtm .tm{width:100%;display:flex;justify-content:space-between;font-size:12px;opacity:.6}' +
    '#gtm .ctl{width:100%;display:flex;align-items:center;justify-content:space-between;margin-top:10px}' +
    '#gtm .ctl button{background:none;border:0;color:#fff;font-size:26px;width:52px;height:52px;border-radius:50%;padding:0}' +
    '#gtm .ctl .pp{background:#fff;color:#000;width:68px;height:68px;font-size:30px}' +
    '#gtm .ctl .sm{font-size:26px;opacity:.85}#gtm .ctl .on{opacity:1;color:#ff4d6d}#gtm .ctl .rp.on{color:#4dabff}' +
    '#gtm .rp{position:relative;font-size:28px!important}#gtm .rp small{position:absolute;left:0;right:0;bottom:-2px;font-size:10px;font-weight:700}' +
    '#gtm .alb{margin-top:12px;background:rgba(255,255,255,.12);border:0;color:#fff;border-radius:18px;padding:8px 16px;font-size:14px}#gtm .alb.on{background:rgba(255,77,109,.25);color:#ff8fa3}' +
    '#gtm .qi{font-size:12px;opacity:.55;margin-top:6px;height:16px}' +
    '@media (orientation:landscape){#gtm .in{max-width:none;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto 1fr;column-gap:28px;padding:14px 32px 18px}' +
    '#gtm .top{grid-column:1/3}#gtm .art{grid-row:2;height:100%;width:auto;padding:12px 0}#gtm .art div{width:auto;height:100%}' +
    '#gtm .side{grid-row:2;display:flex;flex-direction:column;justify-content:center;min-width:0}}' +
    '#gtm .side{width:100%;display:flex;flex-direction:column;align-items:center}' +
    '#gtm-pill{position:fixed;left:12px;bottom:64px;z-index:2147483000;display:flex;gap:8px}' +
    '#gtm-pill button{background:rgba(20,22,28,.9);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:22px;padding:9px 14px;font-size:14px;max-width:62vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 4px 14px rgba(0,0,0,.4)}' +
    '#gtm-lib{position:fixed;inset:0;z-index:2147483600;background:#0b0d12;color:#fff;display:flex;flex-direction:column}' +
    '#gtm-lib .hd{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.08)}' +
    '#gtm-lib .hd b{flex:1;font-size:18px}' +
    '#gtm-lib .act{display:flex;gap:8px;padding:12px 16px}' +
    '#gtm-lib .act button,#gtm-lib .hd button{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:18px;padding:9px 14px;font-size:14px}' +
    '#gtm-lib .act .main{background:#fff;color:#000;font-weight:700}' +
    '#gtm-lib .ls{flex:1;overflow-y:auto;padding:0 8px 20px}' +
    '#gtm-lib .it{display:flex;align-items:center;gap:12px;padding:8px;border-radius:10px}' +
    '#gtm-lib .it.cur{background:rgba(255,255,255,.08)}' +
    '#gtm-lib .it i{flex:0 0 auto;width:64px;height:48px;border-radius:6px;background-size:cover;background-position:center}' +
    '#gtm-lib .it div{flex:1;min-width:0}#gtm-lib .it p{margin:0;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#gtm-lib .it p+p{font-size:12px;opacity:.6;margin-top:2px}' +
    '#gtm-lib .it button{background:none;border:0;color:rgba(255,255,255,.5);font-size:18px;width:40px;height:40px}' +
    '#gtm-lib .em{padding:40px 20px;text-align:center;opacity:.6;font-size:14px;line-height:1.6}' +
    '#gtm-lib .sy{padding:10px 16px 16px;border-top:1px solid rgba(255,255,255,.08);font-size:13px;opacity:.85;display:flex;gap:8px;align-items:center}' +
    '#gtm-lib .sy input{flex:1;min-width:0;background:rgba(255,255,255,.1);border:0;color:#fff;border-radius:8px;padding:8px 10px;font-size:14px}' +
    '#gtm-lib .sy button{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:8px;padding:8px 12px;font-size:13px}' +
    '#gtm-toast{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:2147483647;background:rgba(0,0,0,.85);color:#fff;padding:9px 16px;border-radius:18px;font-size:14px;pointer-events:none;transition:opacity .3s}' +
    '#gtm-find,#gtm-find *{box-sizing:border-box;font-family:Roboto,"Noto Sans KR",sans-serif;-webkit-tap-highlight-color:transparent}' +
    '#gtm-find{position:fixed;inset:0;z-index:2147483646;background:#0b0d12;display:flex;flex-direction:column;align-items:center;padding-top:14px;color:#fff}' +
    '#gtm-find .tp{display:flex;gap:8px;width:min(94vw,600px);align-items:center}' +
    '#gtm-find form{display:flex;gap:8px;flex:1;min-width:0}' +
    '#gtm-find input{flex:1;min-width:0;font-size:17px;padding:11px 16px;border-radius:22px;border:0;background:#fff;color:#000}' +
    '#gtm-find .go{font-size:16px;padding:0 18px;border-radius:22px;border:0;background:#ff4d6d;color:#fff;min-height:44px}' +
    '#gtm-find .x{font-size:18px;width:44px;height:44px;border-radius:22px;border:0;background:rgba(255,255,255,.12);color:#fff}' +
    '#gtm-find .hs{display:flex;flex-wrap:wrap;gap:8px;width:min(94vw,600px);margin-top:10px}' +
    '#gtm-find .hc{display:flex;align-items:center;background:rgba(255,255,255,.14);border-radius:16px;font-size:14px}' +
    '#gtm-find .hc b{font-weight:400;padding:7px 4px 7px 12px}#gtm-find .hc i{font-style:normal;opacity:.55;padding:7px 10px 7px 6px}' +
    '#gtm-find .rs{flex:1;overflow-y:auto;width:min(98vw,620px);margin-top:8px;padding:0 6px 40px}' +
    '#gtm-find .sh{font-size:17px;font-weight:700;margin:18px 8px 6px}' +
    '#gtm-find .bk{display:inline-block;margin:10px 8px;padding:8px 14px;border-radius:16px;background:rgba(255,255,255,.12);font-size:14px}' +
    '#gtm-find .it{display:flex;align-items:center;gap:12px;padding:8px;border-radius:10px}' +
    '#gtm-find .it:active{background:rgba(255,255,255,.08)}' +
    '#gtm-find .it i{flex:0 0 auto;width:56px;height:56px;border-radius:6px;background:#222 center/cover no-repeat}' +
    '#gtm-find .it.ar i{border-radius:50%}' +
    '#gtm-find .it i.n{background:none;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:15px;opacity:.6;width:32px}' +
    '#gtm-find .it div{flex:1;min-width:0}#gtm-find .it p{margin:0;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#gtm-find .it p+p{font-size:12px;opacity:.6;margin-top:2px}' +
    '#gtm-find .it em{font-style:normal;opacity:.5;font-size:16px;padding:0 6px}' +
    '#gtm-find .ah{display:flex;gap:14px;align-items:center;margin:6px 8px 12px}' +
    '#gtm-find .ah i{flex:0 0 auto;width:96px;height:96px;border-radius:8px;background:#222 center/cover no-repeat}' +
    '#gtm-find .ah.ar i{border-radius:50%}#gtm-find .ah b{font-size:19px}#gtm-find .ah p{margin:4px 0 0;font-size:13px;opacity:.6}' +
    '#gtm-find .pa{display:block;margin:4px 8px 10px;padding:11px 18px;border-radius:22px;border:0;background:#fff;color:#000;font-size:15px;font-weight:700}' +
    '#gtm-find .em{padding:30px;text-align:center;opacity:.6;font-size:14px}' +
    'html.gtm-on body{overflow:hidden!important}';

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function btn(cls, txt, fn) {
    var b = el('button', cls, txt);
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); fn(e); });
    return b;
  }
  function addCss() {
    if (document.getElementById('gtm-css')) return;
    var root = document.head || document.documentElement;
    if (!root) return;
    var s = document.createElement('style');
    s.id = 'gtm-css';
    s.textContent = css;
    root.appendChild(s);
  }
  var tt = null;
  function toast(msg) {
    var t = document.getElementById('gtm-toast');
    if (!t) { t = el('div'); t.id = 'gtm-toast'; document.body.appendChild(t); }
    t.textContent = msg; t.style.opacity = '1';
    clearTimeout(tt); tt = setTimeout(function () { t.style.opacity = '0'; }, 1600);
  }

  // player screen
  var P = null;
  function buildPlayer() {
    var r = el('div'); r.id = 'gtm';
    var bg = el('div', 'bg');
    var inn = el('div', 'in');
    var top = el('div', 'top');
    var tl = el('div', 'grp'), tr = el('div', 'grp');
    tl.appendChild(btn('chip', '🏠 홈', function () { try { window.GTBridge.home(); } catch (e) {} }));
    tl.appendChild(btn('chip', '🎬 영상', function () { showVideo = true; forceOn = false; paint(true); }));
    // 목록: 페이지를 옮기지 않고 음악 화면만 내려서, 노래는 계속 나오고 아래 목록(앨범·다음 곡)이 보이게
    var bList = btn('chip', '☰ 목록', function () {
      var onWatch = !!watchId();
      forceOn = false; showVideo = true; paint(true);
      if (!onWatch) return;
      setTimeout(function () {
        var t = document.querySelector('ytm-playlist-panel-renderer, ytm-playlist-panel-video-renderer, ytm-single-column-watch-next-results-renderer, ytm-item-section-renderer[section-identifier="related-items"]');
        try {
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
          else window.scrollTo({ top: Math.round(window.innerHeight * 0.4), behavior: 'smooth' });
        } catch (e) {}
      }, 200);
    });
    tl.appendChild(bList);
    tr.appendChild(btn('chip', '🔍 찾기', function () { openSearch(); }));
    tr.appendChild(btn('chip', '📚 보관함', function () { openLib(); }));
    top.appendChild(tl); top.appendChild(tr);
    var art = el('div', 'art'), pic = el('div');
    art.appendChild(pic);
    var side = el('div', 'side');
    var ti = el('div', 'ti'), ar = el('div', 'ar');
    var bar = el('div', 'bar'), track = el('i'), fill = el('b');
    track.appendChild(fill); bar.appendChild(track);
    var tm = el('div', 'tm'), t0 = el('span', '', '0:00'), t1 = el('span', '', '0:00');
    tm.appendChild(t0); tm.appendChild(t1);
    var ctl = el('div', 'ctl');
    var bRep = btn('sm rp', '↻', function () {
      rep = (rep + 1) % 3; LS.set('gtm_rep', rep);
      toast(['🎵 연관곡 · 유튜브 뮤직처럼 비슷한 노래', '↻ 한 곡 반복', '♥ 보관함만 듣기'][rep]);
      paint(true);
    });
    var repTag = el('small'); bRep.appendChild(repTag);
    var bPrev = btn('', '⏮', prev);
    var bPP = btn('pp', '▶', toggle);
    var bNext = btn('', '⏭', function () { next(false); });
    var bFav = btn('sm', '♡', toggleFav);
    [bRep, bPrev, bPP, bNext, bFav].forEach(function (b) { ctl.appendChild(b); });
    var qi = el('div', 'qi');
    var bAlb = btn('alb', '', toggleAlbum);

    function seek(e) {
      var v = video(); if (!v || !isFinite(v.duration)) return;
      var rc = track.getBoundingClientRect();
      var x = (e.touches ? e.touches[0].clientX : e.clientX) - rc.left;
      v.currentTime = Math.max(0, Math.min(1, x / rc.width)) * v.duration;
    }
    bar.addEventListener('click', function (e) { e.stopPropagation(); seek(e); });
    bar.addEventListener('touchstart', function (e) { e.stopPropagation(); seek(e); }, { passive: true });
    bar.addEventListener('touchmove', function (e) { e.stopPropagation(); seek(e); }, { passive: true });
    r.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
    r.addEventListener('touchmove', function (e) { e.stopPropagation(); }, { passive: true });
    r.addEventListener('touchend', function (e) { e.stopPropagation(); }, { passive: true });

    side.appendChild(ti); side.appendChild(ar); side.appendChild(bar); side.appendChild(tm); side.appendChild(ctl); side.appendChild(bAlb); side.appendChild(qi);
    inn.appendChild(top); inn.appendChild(art); inn.appendChild(side);
    r.appendChild(bg); r.appendChild(inn);
    document.body.appendChild(r);
    P = { alb: bAlb, list: bList, r: r, bg: bg, pic: pic, ti: ti, ar: ar, fill: fill, t0: t0, t1: t1, pp: bPP, fav: bFav, rep: bRep, repTag: repTag, qi: qi, vid: '' };
  }

  // floating buttons when not on the player screen
  var pill = null;
  function buildPill() {
    pill = el('div'); pill.id = 'gtm-pill';
    pill.appendChild(btn('', '📚 보관함', function () { openLib(); }));
    var res = btn('', '', function () {
      if (watchId()) { showVideo = false; paint(true); return; }
      if (playingElsewhere()) { forceOn = true; paint(true); return; }
      var l = LS.get('gtm_last', null);
      if (l) go(l.v, l.p);
    });
    pill.appendChild(res);
    pill.__res = res;
    document.body.appendChild(pill);
  }

  // ---------- 검색: 유튜브 뮤직처럼 가수·노래·앨범·재생목록을 한 화면에 (듣던 노래는 안 끊김) ----------
  var YTM = 'https://music.youtube.com/youtubei/v1/';
  function ytm(path, body) {
    body.context = { client: { clientName: 'WEB_REMIX', clientVersion: '1.20251208.03.00', hl: 'ko', gl: 'KR' } };
    return fetch(YTM + path + '?prettyPrint=false', {
      method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    }).then(function (r) { return r.json(); });
  }
  function yt(path, body) {
    var cfg = window.ytcfg && window.ytcfg.get ? window.ytcfg : null;
    var ctx = cfg && cfg.get('INNERTUBE_CONTEXT'), key = cfg && cfg.get('INNERTUBE_API_KEY');
    if (!ctx) return Promise.reject('no ctx');
    body.context = ctx;
    return fetch('/youtubei/v1/' + path + '?prettyPrint=false' + (key ? '&key=' + encodeURIComponent(key) : ''), {
      method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    }).then(function (r) { return r.json(); });
  }
  function walkAll(o, fn) {
    if (!o || typeof o !== 'object') return;
    if (fn(o)) return;
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) walkAll(o[k], fn);
  }
  function lastThumb(t) {
    try { var a = t.musicThumbnailRenderer.thumbnail.thumbnails; return a[a.length - 1].url; } catch (e) { return ''; }
  }
  // 유튜브 뮤직 항목 → {k: artist|album|list|song, id, t, s, img}
  function ytmItem(x, two) {
    var nav = x.navigationEndpoint || {}, be = nav.browseEndpoint, we = nav.watchEndpoint;
    var t = two ? rtxt(x.title) : rtxt(x.flexColumns && x.flexColumns[0] && x.flexColumns[0].musicResponsiveListItemFlexColumnRenderer.text);
    var sub = two ? rtxt(x.subtitle) : rtxt(x.flexColumns && x.flexColumns[1] && x.flexColumns[1].musicResponsiveListItemFlexColumnRenderer.text);
    var img = lastThumb(two ? x.thumbnailRenderer : x.thumbnail);
    var vid = (x.playlistItemData && x.playlistItemData.videoId) || (we && we.videoId) || '';
    var bid = be && be.browseId || '';
    if (bid.indexOf('UC') === 0) return /^(프로필|Profile)/.test(sub) ? null : { k: 'artist', id: bid, t: t, s: sub, img: img };
    if (bid.indexOf('MPREb_') === 0) return { k: 'album', id: bid, t: t, s: sub, img: img };
    if (bid.indexOf('VL') === 0) return { k: 'list', id: bid.slice(2), t: t, s: sub, img: img };
    if (vid && !bid) return { k: 'song', id: vid, t: t, s: sub, img: img || thumb(vid) };
    return null;
  }

  function openSearch() {
    var old = document.getElementById('gtm-find');
    if (old) old.remove();
    var F = el('div'); F.id = 'gtm-find';
    ['touchstart', 'touchmove', 'touchend'].forEach(function (n) {
      F.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true });
    });
    var top = el('div', 'tp');
    var f = el('form'), inp = el('input');
    inp.type = 'search'; inp.setAttribute('enterkeyhint', 'search');
    f.appendChild(inp);
    f.appendChild(btn('go', '찾기', function () { var q = inp.value.trim(); if (q) find(q); }));
    f.addEventListener('submit', function (e) { e.preventDefault(); var q = inp.value.trim(); if (q) find(q); });
    top.appendChild(f);
    top.appendChild(btn('x', '✕', function () { F.remove(); }));
    var hs = el('div', 'hs'), rs = el('div', 'rs');
    var stack = [];   // 뒤로 가기용 (가수·앨범 화면)

    function hist() { var h = LS.get('gtm_hist', []); return Array.isArray(h) ? h : []; }
    function drawHist() {
      hs.textContent = '';
      hist().forEach(function (q) {
        var c = el('span', 'hc');
        var t = el('b', '', q);
        t.addEventListener('click', function (e) { e.stopPropagation(); inp.value = q; find(q); });
        var x = el('i', '', '✕');
        x.addEventListener('click', function (e) {
          e.stopPropagation();
          LS.set('gtm_hist', hist().filter(function (h) { return h !== q; }));
          drawHist();
        });
        c.appendChild(t); c.appendChild(x); hs.appendChild(c);
      });
    }
    function msg(t) { rs.textContent = ''; rs.appendChild(el('div', 'em', t)); }
    function head(t) { rs.appendChild(el('div', 'sh', t)); }
    function back() {
      var b = el('div', 'bk', '← 뒤로');
      b.addEventListener('click', function (e) { e.stopPropagation(); stack.pop(); var fn = stack.pop(); if (fn) fn(); });
      rs.appendChild(b);
    }
    function row(it) {
      var r = el('div', 'it' + (it.k === 'artist' ? ' ar' : ''));
      var th = el('i'); if (it.img) th.style.backgroundImage = 'url("' + it.img + '")';
      var tx = el('div'); tx.appendChild(el('p', '', it.t || '')); tx.appendChild(el('p', '', it.s || ''));
      r.appendChild(th); r.appendChild(tx);
      r.appendChild(el('em', '', it.k === 'song' ? '▶' : '›'));
      r.addEventListener('click', function (e) { e.stopPropagation(); open(it); });
      rs.appendChild(r);
    }
    function playIds(ids, i) {
      if (!ids.length) { msg('재생할 노래를 못 찾았어요'); return; }
      F.remove();
      queue = { list: ids, i: i || 0, keep: true };
      SS.set('gtm_q', queue);
      SS.set('gtm_pick', ids[i || 0]);
      go(ids[i || 0]);
    }
    function open(it) {
      if (it.k === 'song') {
        F.remove();
        SS.set('gtm_pick', it.id);
        queue = null; SS.set('gtm_q', null);
        go(it.id);
      } else if (it.k === 'album') showAlbum(it);
      else if (it.k === 'artist') showArtist(it);
      else if (it.k === 'list') {
        msg('재생목록 불러오는 중…');
        yt('next', { playlistId: it.id }).then(function (j) {
          var ids = [];
          walkAll(j, function (o) { var p = o.playlistPanelVideoRenderer; if (p && p.videoId) { if (ids.indexOf(p.videoId) < 0) ids.push(p.videoId); return true; } });
          playIds(ids, 0);
        }).catch(function () { F.remove(); location.href = '/playlist?list=' + encodeURIComponent(it.id); });
      }
    }
    function showAlbum(it) {
      stack.push(function () { showAlbum(it); });
      msg('앨범 불러오는 중…');
      ytm('browse', { browseId: it.id }).then(function (j) {
        var tr = [];
        walkAll(j, function (o) {
          var x = o.musicResponsiveListItemRenderer;
          if (!x) return false;
          var v = x.playlistItemData && x.playlistItemData.videoId;
          if (v) tr.push({ k: 'song', id: v, t: rtxt(x.flexColumns[0].musicResponsiveListItemFlexColumnRenderer.text), s: '', img: it.img });
          return true;
        });
        rs.textContent = '';
        back();
        var hd = el('div', 'ah');
        var cv = el('i'); if (it.img) cv.style.backgroundImage = 'url("' + it.img + '")';
        var hx = el('div'); hx.appendChild(el('b', '', it.t)); hx.appendChild(el('p', '', it.s || ''));
        hd.appendChild(cv); hd.appendChild(hx); rs.appendChild(hd);
        if (!tr.length) { rs.appendChild(el('div', 'em', '노래 목록을 못 불러왔어요')); return; }
        var ids = tr.map(function (x) { return x.id; });
        rs.appendChild(btn('pa', '▶ 앨범 전체 재생', function () { playIds(ids, 0); }));
        tr.forEach(function (x, i) {
          x.s = (i + 1) + '번 트랙';
          var r = el('div', 'it');
          var n = el('i', 'n', String(i + 1));
          var tx = el('div'); tx.appendChild(el('p', '', x.t));
          r.appendChild(n); r.appendChild(tx); r.appendChild(el('em', '', '▶'));
          r.addEventListener('click', function (e) { e.stopPropagation(); playIds(ids, i); });
          rs.appendChild(r);
        });
      }).catch(function () { msg('앨범을 못 불러왔어요'); });
    }
    function showArtist(it) {
      stack.push(function () { showArtist(it); });
      msg('가수 정보 불러오는 중…');
      ytm('browse', { browseId: it.id }).then(function (j) {
        var shelves = [];
        walkAll(j, function (o) {
          var c = o.musicCarouselShelfRenderer;
          if (!c) return false;
          var h = c.header && c.header.musicCarouselShelfBasicHeaderRenderer;
          var items = (c.contents || []).map(function (x) {
            var r = x.musicTwoRowItemRenderer;
            if (r) return ytmItem(r, true);
            var l = x.musicResponsiveListItemRenderer;
            return l ? ytmItem(l, false) : null;
          }).filter(function (x) { return x; });
          if (items.length) shelves.push({ t: rtxt(h && h.title), items: items });
          return true;
        });
        rs.textContent = '';
        back();
        var hd = el('div', 'ah ar');
        var cv = el('i'); if (it.img) cv.style.backgroundImage = 'url("' + it.img + '")';
        var hx = el('div'); hx.appendChild(el('b', '', it.t)); hx.appendChild(el('p', '', it.s || ''));
        hd.appendChild(cv); hd.appendChild(hx); rs.appendChild(hd);
        rs.appendChild(btn('pa', '🎵 이 가수 노래로 연관곡 듣기', function () {
          // 가수 이름으로 노래 하나 찾아서 라디오 시작
          yt('search', { query: it.t, params: 'EgIQAQ%3D%3D' }).then(function (sj) {
            var v = '';
            walkAll(sj, function (o) { if (!v && typeof o.videoId === 'string' && o.lengthText && rsec(rtxt(o.lengthText)) >= 120) { v = o.videoId; return true; } return !!v; });
            if (!v) { msg('노래를 못 찾았어요'); return; }
            F.remove();
            if (rep !== 0) { rep = 0; LS.set('gtm_rep', 0); }
            queue = null; SS.set('gtm_q', null); SS.set('gtm_pick', v);
            go(v);
          }).catch(function () { msg('노래를 못 찾았어요'); });
        }));
        if (!shelves.length) { rs.appendChild(el('div', 'em', '보여 줄 게 없어요')); return; }
        shelves.forEach(function (sh) { head(sh.t || ''); sh.items.forEach(row); });
      }).catch(function () { msg('가수 정보를 못 불러왔어요'); });
    }
    function find(q) {
      var h = hist().filter(function (x) { return x !== q; });
      h.unshift(q); LS.set('gtm_hist', h.slice(0, 15));
      drawHist();
      try { inp.blur(); } catch (e) {}
      stack = [function () { find(q); }];
      msg('찾는 중…');
      var music = null, songs = null, done = 0;
      function draw() {
        if (++done < 2) return;
        rs.textContent = '';
        var m = music || { artist: [], album: [], list: [] };
        var any = false;
        if (m.artist.length) { any = true; head('가수'); m.artist.slice(0, 3).forEach(row); }
        if (songs && songs.length) { any = true; head('노래'); songs.slice(0, 12).forEach(row); }
        if (m.album.length) { any = true; head('앨범'); m.album.slice(0, 8).forEach(row); }
        if (m.list.length) { any = true; head('재생목록'); m.list.slice(0, 8).forEach(row); }
        if (!any) rs.appendChild(el('div', 'em', '결과가 없어요'));
      }
      ytm('search', { query: q }).then(function (j) {
        var r = { artist: [], album: [], list: [] }, seen = {};
        walkAll(j, function (o) {
          var x = o.musicResponsiveListItemRenderer, c = o.musicCardShelfRenderer;
          if (c && c.title && c.title.runs && c.title.runs[0]) {
            var ti = ytmItem({ navigationEndpoint: c.title.runs[0].navigationEndpoint, title: c.title, subtitle: c.subtitle, thumbnailRenderer: c.thumbnail }, true);
            if (ti && r[ti.k] && !seen[ti.id]) { seen[ti.id] = 1; r[ti.k].push(ti); }
            return false;
          }
          if (!x) return false;
          var it = ytmItem(x, false);
          if (it && r[it.k] && !seen[it.id]) { seen[it.id] = 1; r[it.k].push(it); }
          return true;
        });
        music = r; draw();
      }).catch(function () { draw(); });
      yt('search', { query: q, params: 'EgIQAQ%3D%3D' }).then(function (j) {
        var out = [], seen = {};
        walkAll(j, function (o) {
          if (typeof o.videoId === 'string' && (o.title || o.headline) && o.lengthText) {
            if (!seen[o.videoId]) {
              seen[o.videoId] = 1;
              out.push({ k: 'song', id: o.videoId, t: rtxt(o.headline || o.title), s: [rtxt(o.ownerText || o.shortBylineText || o.longBylineText), rtxt(o.lengthText)].filter(function (x) { return x; }).join(' · '), img: thumb(o.videoId) });
            }
            return true;
          }
          return false;
        });
        songs = out; draw();
      }).catch(function () { draw(); });
    }
    F.addEventListener('click', function (e) { if (e.target === F) F.remove(); });
    F.appendChild(top); F.appendChild(hs); F.appendChild(rs);
    drawHist();
    document.body.appendChild(F);
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50);
  }

  // library
  function openLib() {
    var old = document.getElementById('gtm-lib');
    if (old) old.remove();
    var L = el('div'); L.id = 'gtm-lib';
    ['touchstart', 'touchmove', 'touchend'].forEach(function (n) {
      L.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true });
    });
    var hd = el('div', 'hd');
    hd.appendChild(el('b', '', '♥ 내 보관함 (' + favs.length + ')'));
    hd.appendChild(btn('', '닫기', function () { L.remove(); }));
    var act = el('div', 'act');
    act.appendChild(btn('main', '▶ 전체 재생', function () { L.remove(); playList(favs, -1, false); }));
    act.appendChild(btn('', '🔀 섞어 재생', function () { L.remove(); playList(favs, -1, true); }));
    var logged = false;
    try { logged = !!(window.ytcfg && window.ytcfg.get && window.ytcfg.get('LOGGED_IN')); } catch (e) {}
    if (logged) {
      var sure = false;
      var bOut = btn('', '👤 로그아웃', function () {
        if (!sure) { sure = true; bOut.textContent = '한 번 더 누르면 로그아웃'; setTimeout(function () { sure = false; bOut.textContent = '👤 로그아웃'; }, 4000); return; }
        L.remove();
        toast('로그아웃했어요 · 보관함은 그대로예요');
        try { if (window.GTBridge && window.GTBridge.logout) { window.GTBridge.logout(); return; } } catch (e) {}
        location.href = 'https://www.youtube.com/logout';
      });
      act.appendChild(bOut);
    }
    var ls = el('div', 'ls');
    var cur = vidNow();
    if (!favs.length) {
      ls.appendChild(el('div', 'em', '아직 담은 노래가 없어요.\n노래 화면에서 ♡ 를 누르면 여기에 담겨요.'));
      ls.lastChild.style.whiteSpace = 'pre-line';
    }
    favs.forEach(function (f, i) {
      var it = el('div', 'it' + (f.v === cur ? ' cur' : ''));
      var al = albumOf(f);
      var th = el('i'); th.style.backgroundImage = 'url(' + thumb(al ? al.f : f.v) + ')';
      var tx = el('div'); tx.appendChild(el('p', '', f.t || f.v)); tx.appendChild(el('p', '', f.a || ''));
      var x = btn('', '✕', function () {
        favs = favs.filter(function (g) { return g.v !== f.v; });
        LS.set('gtm_fav', favs); dropFav(f.v);
        openLib(); paint(true);
      });
      it.appendChild(th); it.appendChild(tx); it.appendChild(x);
      it.addEventListener('click', function () { L.remove(); playList(favs, i, false); });
      ls.appendChild(it);
    });
    var sy = el('div', 'sy');
    var ready = false;
    try { ready = !!(window.GTBridge && window.GTBridge.sbReady && window.GTBridge.sbReady()); } catch (e) {}
    if (!ready) {
      sy.appendChild(el('span', '', '☁ 기기끼리 공유: 서버 준비 중 (지금은 이 기기에만 저장)'));
    } else {
      sy.appendChild(el('span', '', '☁ 공유 코드'));
      var inp = el('input'); inp.value = code; inp.placeholder = '세 기기에 같은 코드';
      inp.setAttribute('autocapitalize', 'off');
      sy.appendChild(inp);
      sy.appendChild(btn('', code ? '바꾸기' : '연결', function () {
        code = inp.value.trim(); LS.set('gtm_code', code);
        if (!code) { toast('공유 꺼짐'); openLib(); return; }
        toast('불러오는 중…');
        pullFavs(function (st) {
          fixAlbumNames();
          toast(st === 200 ? '☁ 연결됐어요' : '연결 실패 (' + st + ')');
          pullLast(); openLib(); paint(true);
        });
      }));
    }
    L.appendChild(hd); L.appendChild(act); L.appendChild(ls); L.appendChild(sy);
    document.body.appendChild(L);
  }

  // ---------- main loop ----------
  function saveLast(v, vEl) {
    var now = Date.now();
    if (!vEl || !isFinite(vEl.duration) || vEl.currentTime < 1) return;
    var m = meta();
    var rec = { v: v, t: m.t, a: m.a, p: Math.floor(vEl.currentTime), at: now };
    var prevRec = LS.get('gtm_last', null);
    if (prevRec && prevRec.v === v && Math.abs(prevRec.p - rec.p) < 4) return;
    LS.set('gtm_last', rec);
    if (!vEl.paused && now - lastPush > 15000) { lastPush = now; pushLast(rec); }
    else if (vEl.paused && prevRec && prevRec.p !== rec.p) { lastPush = now; pushLast(rec); }
  }

  var endGuard = '', forceOn = false, wantPlay = false, vidAt = 0;
  // 지금 화질과 망(데이터/와이파이)을 시간 옆에 작게 표시
  var QN = { tiny: 144, small: 240, medium: 360, large: 480, hd720: 720, hd1080: 1080, hd1440: 1440, hd2160: 2160 };
  var netTxt = '', netAt = 0;
  function qInfo() {
    var q = '';
    try {
      var pl = document.getElementById('movie_player') || document.querySelector('.html5-video-player');
      var k = pl && pl.getPlaybackQuality ? pl.getPlaybackQuality() : '';
      if (QN[k]) q = QN[k] + 'p';
    } catch (e) {}
    if (Date.now() - netAt > 5000) {
      netAt = Date.now();
      try { netTxt = window.GTBridge && window.GTBridge.metered ? (window.GTBridge.metered() ? '데이터' : '와이파이') : ''; } catch (e) { netTxt = ''; }
    }
    var parts = [q, netTxt].filter(function (x) { return x; });
    return parts.length ? '  ·  ' + parts.join(' · ') : '';
  }
  function noteList() {
    var p = location.pathname;
    if (p === '/watch') {
      var li = new URLSearchParams(location.search).get('list');
      if (li) { var pu = location.origin + '/playlist?list=' + encodeURIComponent(li); if (LS.get('gtm_list', '') !== pu) LS.set('gtm_list', pu); }
      return;
    }
    if (p === '/results' || p === '/playlist' || p.indexOf('/@') === 0 || p.indexOf('/channel/') === 0) {
      if (LS.get('gtm_list', '') !== location.href) LS.set('gtm_list', location.href);
    }
  }
  function paint(force) {
    if (!document.body) return;
    addCss();
    if (!P) buildPlayer();
    if (!pill) buildPill();
    noteList();
    var w = watchId();
    if (w && w !== lastWatchV) { lastWatchV = w; showVideo = false; forceOn = false; endGuard = ''; vidAt = Date.now(); wantPlay = true; }
    var v = vidNow(), vEl = video(), watch = !!v;
    var on = w ? !showVideo : (watch && forceOn);
    window.__gtmVideo = !!(w && showVideo);   // 영상 볼 때만 화질 올림 (데이터 아끼기)
    P.list.style.display = '';
    P.r.style.display = on ? 'flex' : 'none';
    document.documentElement.classList.toggle('gtm-on', on);

    // floating buttons
    pill.style.display = on ? 'none' : 'flex';
    if (!on) {
      if (watch) { pill.__res.style.display = ''; pill.__res.textContent = '🎵 음악 화면'; }
      else {
        var l = LS.get('gtm_last', null);
        if (l && l.v) { pill.__res.style.display = ''; pill.__res.textContent = '▶ 이어 듣기 · ' + (l.t || ''); }
        else pill.__res.style.display = 'none';
      }
    }
    if (!watch) return;

    var m = meta();
    if (P.vid !== v || force) {
      P.vid = v;
      var u = 'url(' + thumb(v, true) + ')';
      P.pic.style.backgroundImage = u; P.bg.style.backgroundImage = u;
    }
    if (P.ti.textContent !== m.t) P.ti.textContent = m.t;
    if (P.ar.textContent !== m.a) P.ar.textContent = m.a;
    var ad = isAd();
    if (vEl && isFinite(vEl.duration) && !ad) {
      P.fill.style.width = (vEl.currentTime / vEl.duration * 100) + '%';
      P.t0.textContent = fmt(vEl.currentTime) + qInfo(); P.t1.textContent = fmt(vEl.duration);
    } else if (ad) { P.t1.textContent = '…'; }
    P.pp.textContent = vEl && !vEl.paused ? '⏸' : '▶';
    var fv = isFav(v);
    P.fav.textContent = fv ? '♥' : '♡';
    P.fav.className = 'sm' + (fv ? ' on' : '');
    P.rep.className = 'rp on';
    P.repTag.textContent = rep === 1 ? '1' : rep === 2 ? '♥' : '연관';
    var L = listNow();
    P.alb.style.display = L ? '' : 'none';
    if (L) { var ha = !!hasAlbum(L); P.alb.textContent = ha ? '💿 앨범 담김 ♥' : '💿 앨범 통째로 담기'; P.alb.className = 'alb' + (ha ? ' on' : ''); }
    P.qi.textContent = inQueue() ? (queue.radio ? '연관곡 ' : queue.keep ? '목록 ' : '보관함 ') + (queue.i + 1) + ' / ' + queue.list.length : '';
  }

  function tick() {
    try {
      hookCmd();
      paint(false);
      var v = vidNow(), vEl = video();
      if (!v || !vEl || isAd()) return;
      if (vEl.muted || vEl.volume === 0) {
        try {
          var pl = document.getElementById('movie_player') || document.querySelector('.html5-video-player');
          if (pl && pl.unMute) pl.unMute();
          if (pl && pl.setVolume && vEl.volume === 0) pl.setVolume(100);
          var ub = document.querySelector('.ytp-unmute, .ytmUnmuteButton, button.ytp-unmute-button, .ytm-unmute-button');
          if (ub) ub.click();
        } catch (e) {}
        vEl.muted = false;
        if (vEl.volume === 0) vEl.volume = 1;
      }
      if (wantPlay) {
        if (!vEl.paused && vEl.currentTime > 0.2) wantPlay = false;
        else if (Date.now() - vidAt > 10000) wantPlay = false;
        else if (vEl.paused && vEl.readyState >= 1) { try { var pr = vEl.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
      }
      // resume position (이어 듣기)
      var sk = SS.get('gtm_seek', null);
      if (sk && sk.v === v && isFinite(vEl.duration) && vEl.duration > 0) {
        SS.set('gtm_seek', null);
        if (sk.t > 3 && sk.t < vEl.duration - 5) vEl.currentTime = sk.t;
      }
      // a song that wasn't in our queue drops the queue
      if (queue && queue.list && queue.list.indexOf(v) < 0) { queue = null; SS.set('gtm_q', null); }
      else if (queue && queue.list && queue.list[queue.i] !== v) { queue.i = queue.list.indexOf(v); SS.set('gtm_q', queue); }
      ensureRadio(v);
      // end of song: our repeat / queue win over YouTube's autoplay
      if (isFinite(vEl.duration) && vEl.duration > 1 && (rep === 1 || (rep === 2 && favs.length) || inQueue())) {
        if (vEl.duration - vEl.currentTime < 0.6 || vEl.ended) {
          if (endGuard !== v + ':' + Math.floor(vEl.duration)) {
            endGuard = v + ':' + Math.floor(vEl.duration);
            next(true);
            if (rep === 1) setTimeout(function () { endGuard = ''; }, 2000);
          }
        }
      }
      saveLast(v, vEl);
    } catch (e) {}
  }

  window.__gtm = { paint: paint };
  setInterval(tick, 400);
  document.addEventListener('ended', function () { tick(); }, true);
  document.addEventListener('timeupdate', function () {
    var v = video();
    if (v && isFinite(v.duration) && v.duration - v.currentTime < 1.2) tick();
  }, true);
  var started = false;
  function boot() {
    if (started || !document.body) return;
    started = true;
    if (code) { pullFavs(function () { fixAlbumNames(); paint(true); }); pullLast(function () { paint(true); }); }
    else fixAlbumNames();
  }
  setInterval(boot, 1000);
})();
