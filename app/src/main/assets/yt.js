(function () {
  if (window.__gtAd) return;
  window.__gtAd = 1;

  // keep playing when the app is in the background
  try {
    var P = Document.prototype;
    Object.defineProperty(P, 'hidden', { configurable: true, get: function () { return false; } });
    Object.defineProperty(P, 'webkitHidden', { configurable: true, get: function () { return false; } });
    Object.defineProperty(P, 'visibilityState', { configurable: true, get: function () { return 'visible'; } });
    Object.defineProperty(P, 'webkitVisibilityState', { configurable: true, get: function () { return 'visible'; } });
    P.hasFocus = function () { return true; };
  } catch (e) {}
  ['visibilitychange', 'webkitvisibilitychange', 'freeze'].forEach(function (n) {
    window.addEventListener(n, function (e) { e.stopImmediatePropagation(); }, true);
    document.addEventListener(n, function (e) { e.stopImmediatePropagation(); }, true);
  });
  ['blur', 'pagehide'].forEach(function (n) {
    window.addEventListener(n, function (e) {
      if (e.target === window || e.target === document) e.stopImmediatePropagation();
    }, true);
  });

  // commands from the notification / earbuds
  window.__gtCmd = function (c) {
    var v = document.querySelector('video');
    if (c === 'play') { if (v) v.play(); }
    else if (c === 'pause') { if (v) v.pause(); }
    else if (c === 'next') {
      var b = document.querySelector('.ytp-next-button,.player-controls-next-button button,button.player-control-next-button,button[aria-label*="다음"],button[aria-label*="Next"]');
      if (b) b.click();
      else if (v && isFinite(v.duration)) v.currentTime = v.duration;
    }
    else if (c === 'prev') {
      if (v && v.currentTime > 3) v.currentTime = 0;
      else history.back();
    }
  };

  function report(v, ad) {
    try {
      if (!window.GTBridge) return;
      var st = { p: !!(v && !v.paused && !v.ended && v.readyState > 1) || ad, t: '', a: '' };
      try {
        var m = navigator.mediaSession && navigator.mediaSession.metadata;
        if (m) { st.t = m.title || ''; st.a = m.artist || ''; }
      } catch (e) {}
      if (!st.t) st.t = (document.title || '').replace(/ - YouTube$/, '');
      var s = JSON.stringify(st);
      if (s !== window.__gtLast) { window.__gtLast = s; window.GTBridge.state(s); }
    } catch (e) {}
  }

  // speed log: tap -> playback time per video, kept in localStorage 'gtlog'
  var LOG = (function () {
    var L = { pruned: 0, cost: 0, cur: null, t0: null, reqAt: null, resAt: null, names: [], seen: [] };
    L.req = function () { L.reqAt = performance.now(); L.resAt = null; };
    L.res = function () { L.resAt = performance.now(); };
    function save(r) {
      try {
        var a = [];
        try { a = _parse0(localStorage.getItem('gtlog') || '[]'); } catch (e) {}
        a.push(r);
        if (a.length > 30) a = a.slice(-30);
        localStorage.setItem('gtlog', JSON.stringify(a));
      } catch (e) {}
    }
    var _parse0 = JSON.parse;
    function uniq(a) { var o = []; for (var i = 0; i < a.length; i++) if (o.indexOf(a[i]) < 0) o.push(a[i]); return o.join(','); }
    L.click = function () { L.t0 = performance.now(); };
    L.start = function (id) {
      L.cur = { v: id, m: window.__gtMode || '', at: new Date().toTimeString().slice(0, 8),
        tap: L.t0 !== null, t0: L.t0 !== null ? L.t0 : performance.now(),
        p0: L.pruned, n0: L.names.length, s0: L.seen.length, c0: L.cost, meta: null, ad: 0, adMs: 0, adAt: null, done: false };
      L.t0 = null;
    };
    L.ad = function (on) {
      var c = L.cur;
      if (!c || c.done) return;
      if (on && c.adAt === null) { c.ad++; c.adAt = performance.now(); }
      else if (!on && c.adAt !== null) { c.adMs += performance.now() - c.adAt; c.adAt = null; }
    };
    L.meta = function () {
      var c = L.cur;
      if (c && !c.done && c.meta === null) c.meta = Math.round(performance.now() - c.t0);
    };
    L.play = function (isAd) {
      var c = L.cur;
      if (!c || c.done || isAd) return;
      c.done = true;
      var rel = function (x) { return x !== null && x >= c.t0 - 2000 ? Math.round(x - c.t0) : null; };
      save({ v: c.v, m: c.m, at: c.at, tap: c.tap, np: NOPRUNE ? 1 : 0,
        req: rel(L.reqAt), res: rel(L.resAt),
        play: Math.round(performance.now() - c.t0), meta: c.meta,
        ad: c.ad, adMs: Math.round(c.adMs), cut: L.pruned - c.p0, cost: Math.round(L.cost - c.c0),
        ck: uniq(L.names.slice(c.n0)), kept: uniq(L.seen.slice(c.s0)), ver: 2.5 });
    };
    return L;
  })();
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="/watch?v="]');
    if (a) LOG.click();
  }, true);
  document.addEventListener('loadedmetadata', function () { LOG.meta(); }, true);
  document.addEventListener('playing', function (e) {
    if (location.pathname === '/watch') {
      var id = new URLSearchParams(location.search).get('v');
      if (id && (!LOG.cur || LOG.cur.v !== id)) LOG.start(id);
    }
    var pl = document.querySelector('.html5-video-player');
    LOG.play(!!(pl && (pl.classList.contains('ad-showing') || pl.classList.contains('ad-interrupting'))));
  }, true);

  // ad blocking (same as the first version)
  // 2.3: 'adSlots'(앞 광고 자리)를 지우면 플레이어가 광고를 12초쯤 기다림 → 남겨 두고,
  //      광고가 나오면 아래 tick()이 소리 끄고 16배속·끝으로 넘김
  // 2.5: 2.1 방식으로 되돌림 — 광고 정보 5가지 모두 지움 (광고 안 보임)
  var KEYS = ['adPlacements', 'adSlots', 'playerAds', 'adBreakHeartbeatParams', 'adBreakParams'];
  var WATCH = [];
  var NOPRUNE = false;
  try { NOPRUNE = localStorage.getItem('gtnoprune') === '1'; } catch (e) {}
  function prune(o) {
    if (NOPRUNE) return o;
    try {
      if (o && typeof o === 'object') {
        for (var i = 0; i < KEYS.length; i++) if (KEYS[i] in o) { delete o[KEYS[i]]; LOG.pruned++; LOG.names.push(KEYS[i]); }
        for (var j = 0; j < WATCH.length; j++) if (WATCH[j] in o) LOG.seen.push(WATCH[j]);
        if (o.playerResponse) prune(o.playerResponse);
      }
    } catch (e) {}
    return o;
  }

  var _parse = JSON.parse;
  JSON.parse = function () { return prune(_parse.apply(this, arguments)); };

  try {
    var ipr;
    Object.defineProperty(window, 'ytInitialPlayerResponse', {
      configurable: true,
      get: function () { return ipr; },
      set: function (v) { ipr = prune(v); }
    });
  } catch (e) {}

  function isInfo(u) {
    return (u.indexOf('/youtubei/v1/player') >= 0 || u.indexOf('/youtubei/v1/get_watch') >= 0) && u.indexOf('/ad_break') < 0;
  }

  try {
    var XO = XMLHttpRequest.prototype.open, XS = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m, u) {
      this.__gtP = typeof u === 'string' && isInfo(u);
      return XO.apply(this, arguments);
    };
    XMLHttpRequest.prototype.send = function () {
      if (this.__gtP) {
        LOG.req();
        this.addEventListener('loadend', function () { LOG.res(); });
      }
      return XS.apply(this, arguments);
    };
  } catch (e) {}

  var _fetch = window.fetch;
  if (_fetch) {
    window.fetch = function (input) {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var isPlayer = isInfo(url);
      if (isPlayer) LOG.req();
      var p = _fetch.apply(this, arguments);
      if (isPlayer) p.then(function () { LOG.res(); }, function () {});
      if (url.indexOf('/youtubei/v1/player') < 0 && url.indexOf('/youtubei/v1/next') < 0) return p;
      return p.then(function (r) {
        var c0 = performance.now();
        return r.clone().text().then(function (t) {
          try {
            var j = prune(_parse(t));
            var out = new Response(JSON.stringify(j), { status: r.status, statusText: r.statusText, headers: r.headers });
            LOG.cost += performance.now() - c0;
            return out;
          } catch (e) { return r; }
        }, function () { return r; });
      });
    };
  }

  var css = [
    'ytm-promoted-sparkles-web-renderer', 'ytm-promoted-video-renderer', 'ytm-companion-ad-renderer',
    'ad-slot-renderer', 'ytm-ad-slot-renderer', 'ytd-ad-slot-renderer', 'ytd-in-feed-ad-layout-renderer',
    'ytm-rich-item-renderer:has(ad-slot-renderer)', 'ytd-rich-item-renderer:has(ytd-ad-slot-renderer)',
    'ytd-promoted-sparkles-web-renderer', '#player-ads', '.ytp-ad-overlay-container', '.ytp-ad-image-overlay',
    'ytm-statement-banner-renderer', 'ytd-banner-promo-renderer', 'ytm-mealbar-promo-renderer',
    'ytd-mealbar-promo-renderer', 'yt-mealbar-promo-renderer', 'ytm-paid-content-overlay-renderer'
  ].join(',') + '{display:none!important}';

  function addCss() {
    if (document.getElementById('gt-ad-css')) return;
    var root = document.head || document.documentElement;
    if (!root) return;
    var s = document.createElement('style');
    s.id = 'gt-ad-css';
    s.textContent = css;
    root.appendChild(s);
  }

  function tick() {
    try {
      addCss();
      var pl = document.querySelector('.html5-video-player');
      var ad = !!(pl && (pl.classList.contains('ad-showing') || pl.classList.contains('ad-interrupting')));
      var v = document.querySelector('video');
      if (v) {
        if (ad) {
          v.__gtAd = 1;
          v.muted = true;
          // 2.4: 끝으로 점프하면 광고가 멈춰 버림 → 점프 없이 16배속으로만 흘려보냄
          if (v.playbackRate < 16) v.playbackRate = 16;
        } else if (v.__gtAd) {
          v.__gtAd = 0;
          v.muted = false;
          v.playbackRate = 1;
        }
      }
      var b = document.querySelectorAll('.ytp-ad-skip-button,.ytp-ad-skip-button-modern,.ytp-skip-ad-button,.ytm-skip-ad-button,button[class*="skip-ad"],button[class*="ad-skip"]');
      for (var i = 0; i < b.length; i++) b[i].click();
      report(v, ad);
      if (location.pathname === '/watch') {
        var vid = new URLSearchParams(location.search).get('v');
        if (vid && (!LOG.cur || LOG.cur.v !== vid)) LOG.start(vid);
      }
      LOG.ad(ad);
      if (LOG.cur && !LOG.cur.done && v && !ad && !v.paused && v.currentTime > 0.05) LOG.play(false);
      topbar.tick();
      if (window.__gtMode === 'music') music(v, ad);
    } catch (e) {}
  }

  // top bar: hidden by default, pull down a little to show it
  var topbar = (function () {
    var shown = true, fixes = [], lastY = 0, ty = null, quietUntil = 0, url = '', idle = null;

    function bar() {
      var h = document.querySelector('ytm-mobile-topbar-renderer') || document.querySelector('header.mobile-topbar-header');
      if (!h) return null;
      var e = h;
      while (e && e !== document.body) {
        var p = getComputedStyle(e).position;
        if (p === 'fixed' || p === 'sticky') return e;
        e = e.parentElement;
      }
      return h;
    }

    function hideOpenApp(b) {
      var els = b.querySelectorAll('a,button');
      for (var i = 0; i < els.length; i++) {
        var t = (els[i].innerText || '').replace(/\s+/g, ' ').trim();
        if (t === '앱 열기' || t === '앱에서 열기' || t === 'Open App' || t === 'Open app') {
          var x = els[i].closest('ytm-button-renderer') || els[i];
          x.style.setProperty('display', 'none', 'important');
        }
      }
    }

    function restore() {
      for (var i = 0; i < fixes.length; i++) {
        var f = fixes[i];
        if (f[2]) f[0].style.setProperty(f[1], f[2], f[3]); else f[0].style.removeProperty(f[1]);
      }
      fixes = [];
    }

    function scan(b, H) {
      var list = [document.body].concat([].slice.call(document.querySelectorAll(
        'body > *, body > * > *, body > * > * > *, #player-container-id, .player-container, ytm-watch, ytm-single-column-watch-next-results-renderer')));
      var pad = false;
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (!el || el === b || b.contains(el) || el.contains(b)) continue;
        var cs = getComputedStyle(el);
        if (Math.abs(parseFloat(cs.paddingTop) - H) < 2) {
          fixes.push([el, 'padding-top', el.style.getPropertyValue('padding-top'), el.style.getPropertyPriority('padding-top')]);
          pad = true;
        }
        if ((cs.position === 'sticky' || cs.position === 'fixed') && Math.abs(parseFloat(cs.top) - H) < 2) {
          fixes.push([el, 'top', el.style.getPropertyValue('top'), el.style.getPropertyPriority('top')]);
        }
      }
      for (var j = 0; j < fixes.length; j++) fixes[j][0].style.setProperty(fixes[j][1], '0px', 'important');
      return pad;
    }

    function set(hide) {
      var b = bar();
      if (!b) return;
      hideOpenApp(b);
      if (document.fullscreenElement) return;
      var ae = document.activeElement;
      if (hide && ae && b.contains(ae) && /INPUT|TEXTAREA/.test(ae.tagName)) return;
      if (hide === !shown) return;
      shown = !hide;
      quietUntil = Date.now() + 400;
      var H = b.getBoundingClientRect().height;
      b.style.setProperty('transition', 'transform .2s ease', 'important');
      if (hide) {
        b.style.setProperty('transform', 'translateY(-100%)', 'important');
        if (H > 20 && scan(b, H) && window.scrollY > 0) window.scrollBy(0, -Math.min(H, window.scrollY));
      } else {
        b.style.removeProperty('transform');
        var had = fixes.some(function (f) { return f[1] === 'padding-top'; });
        restore();
        if (had && window.scrollY > 0) window.scrollBy(0, H);
        clearTimeout(idle);
        idle = setTimeout(function () { set(true); }, 5000);
      }
    }

    var onPlayer = false, sx = 0, sy = 0, ey = 0, ex = 0;
    // 앱이 알려 주는 진짜 전체 화면 여부 (웹 쪽 fullscreenElement가 남아 있어도 헷갈리지 않게)
    function isFull() { return typeof window.__gtFull === 'boolean' ? window.__gtFull : !!document.fullscreenElement; }
    // 크게: 플레이어를 직접 전체 화면으로 (한 번만 시도해서 손가락 동작 권한을 낭비하지 않게), 안 되면 유튜브 버튼
    function enterFull() {
      var p = document.querySelector('#movie_player, .html5-video-player, #player-container-id');
      var v = document.querySelector('video');
      var btn = document.querySelector('button.fullscreen-icon, .fullscreen-icon, .ytp-fullscreen-button');
      var el = p || v, r = null;
      try { r = el && el.requestFullscreen ? el.requestFullscreen() : null; } catch (e) { r = null; }
      if (r && r.catch) r.catch(function () { try { if (btn) btn.click(); else v.webkitEnterFullscreen(); } catch (e2) { } });
      else if (!r) { try { if (btn) btn.click(); else v.webkitEnterFullscreen(); } catch (e3) { } }
    }
    function goFull() {
      if (isFull()) return;
      if (document.fullscreenElement) {   // 웹 쪽에 전체 화면이 남아 있으면 먼저 끄고, 꺼진 뒤에 크게
        var done = false;
        var go = function () { if (done) return; done = true; enterFull(); };
        document.addEventListener('fullscreenchange', go, { once: true });
        try { document.exitFullscreen(); } catch (e) { }
        setTimeout(go, 350);
      } else enterFull();
    }
    // 크게(GT 방식): 유튜브 전체 화면을 빌리지 않고 GT가 직접 영상을 화면 꽉 차게 → 몇 번을 해도 됨
    var big = false, bigUrl = '', bigCss = null, bigFix = [];
    var TABLET = Math.min(screen.width, screen.height) >= 600;   // 화면 짧은 쪽이 600 이상이면 태블릿
    function bigOn() {
      if (big) return;
      var pc = document.querySelector('#player-container-id') || document.querySelector('.player-container') ||
               document.querySelector('#movie_player');
      if (!pc) return;
      big = true; bigUrl = location.href;
      bigFix = [];
      for (var el = pc.parentElement; el && el !== document.documentElement; el = el.parentElement) {   // 위쪽 틀이 막지 않게
        ['transform', 'filter', 'contain', 'will-change'].forEach(function (k) {
          bigFix.push([el, k, el.style.getPropertyValue(k), el.style.getPropertyPriority(k)]);
          el.style.setProperty(k, 'none', 'important');
        });
      }
      pc.setAttribute('data-gt-big', '1');
      bigCss = document.createElement('style');
      bigCss.textContent =
        '[data-gt-big]{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;' +
        'width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;margin:0!important;' +
        'padding:0!important;z-index:2147483647!important;background:#000!important;transform:none!important}' +
        '[data-gt-big] #movie_player,[data-gt-big] .html5-video-player,[data-gt-big] .html5-video-container{' +
        'width:100%!important;height:100%!important;max-height:none!important}' +
        '[data-gt-big] video{width:100%!important;height:100%!important;left:0!important;top:0!important;object-fit:contain!important}' +
        'html,body{overflow:hidden!important}';
      document.documentElement.appendChild(bigCss);
      try { GTBridge.big(true); } catch (e) { }
      setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 300);
    }
    function bigOff() {
      if (!big) return;
      big = false;
      var pc = document.querySelector('[data-gt-big]');
      if (pc) pc.removeAttribute('data-gt-big');
      if (bigCss && bigCss.parentNode) bigCss.parentNode.removeChild(bigCss);
      bigCss = null;
      for (var i = 0; i < bigFix.length; i++) {
        var f = bigFix[i];
        if (f[2]) f[0].style.setProperty(f[1], f[2], f[3]); else f[0].style.removeProperty(f[1]);
      }
      bigFix = [];
      try { GTBridge.big(false); } catch (e) { }
      setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 300);
    }
    window.__gtBigOff = bigOff;
    setInterval(function () { if (big && location.href !== bigUrl) bigOff(); }, 500);   // 다른 영상·페이지로 가면 원래대로

    window.addEventListener('touchstart', function (e) {
      var t = e.touches && e.touches[0];
      ty = t ? t.clientY : null;
      onPlayer = false;
      if (!t) return;
      sx = ex = t.clientX; sy = ey = t.clientY;
      var tg = e.target;
      if (location.pathname === '/watch' && !isFull() && tg && tg.closest) {
        var pl = tg.closest('#player-container-id, .player-container, #movie_player, .html5-video-player');
        // 시간 막대(재생 바)와 영상 아래쪽 띠(재생 버튼·막대 자리)에서 시작한 손가락은 쓸기 동작으로 안 봄 → 시간 이동만
        var onBar = tg.closest('.ytp-progress-bar-container, .ytp-progress-bar, .ytp-chrome-bottom, .ytm-progress-bar, ytm-progress-bar, .player-controls-bottom, .ytp-scrubber-container, [role="slider"]');
        var low = false;
        if (pl) { var rc = pl.getBoundingClientRect(); low = rc.height > 0 && t.clientY > rc.top + rc.height * 0.72; }
        if (pl && !onBar && !low) onPlayer = true;
      }
    }, { passive: true, capture: true });
    window.addEventListener('touchend', function () {
      var up = onPlayer && sy - ey > 100 && sy - ey > Math.abs(ex - sx) * 2;
      if (big) {   // 크게일 때: 화면 가운데쯤에서 위로 쓸면 작게 (맨 위·맨 아래 끝은 무시)
        var h = window.innerHeight;
        if (up && sy > h * 0.2 && sy < h * 0.85) bigOff();
        onPlayer = false;
        return;
      }
      if (onPlayer && ey - sy > 120 && Math.abs(ex - sx) < 80) history.back();
      else if (up && TABLET) bigOn();   // 태블릿만: 위로 쓸어 올리면 크게 (폰은 돌려서 크게)
      else if (onPlayer && ex - sx > 120 && ex - sx > Math.abs(ey - sy) * 2) location.href = 'https://m.youtube.com/';   // 오른쪽으로 쓸면 유튜브 홈
      onPlayer = false;
    }, { passive: true, capture: true });
    window.addEventListener('touchmove', function (e) {
      if (e.touches && e.touches[0]) { ex = e.touches[0].clientX; ey = e.touches[0].clientY; }
      if (onPlayer) return;
      if (ty === null || !e.touches || !e.touches[0]) return;
      var dy = e.touches[0].clientY - ty;
      if (dy > 40) { set(false); ty = e.touches[0].clientY; }
      else if (dy < -25) { set(true); ty = e.touches[0].clientY; }
    }, { passive: true, capture: true });
    window.addEventListener('scroll', function () {
      var y = window.scrollY, d = y - lastY;
      lastY = y;
      if (Date.now() < quietUntil) return;
      if (d > 8) set(true);
      else if (d < -12) set(false);
    }, { passive: true, capture: true });

    return {
      tick: function () {
        var b = bar();
        if (!b) return;
        hideOpenApp(b);
        if (location.href !== url) {
          url = location.href;
          shown = true;
          fixes = [];
          setTimeout(function () { set(true); }, 600);
        } else if (!shown && !b.style.transform) {
          shown = true;
          set(true);
        }
      }
    };
  })();

  // GT 뮤직: YouTube autoplay keeps similar songs coming; skip long compilations it picks
  var MAX_SEC = 15 * 60;
  var chosen = '';
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href*="/watch?v="]');
    if (!a) return;
    try { chosen = new URLSearchParams(a.getAttribute('href').split('?')[1]).get('v') || ''; } catch (x) {}
  }, true);
  function music(v, ad) {
    if (location.pathname !== '/watch') return;
    var id = new URLSearchParams(location.search).get('v');
    if (!id || id === chosen) return;
    if (window.__gtmOwns && window.__gtmOwns(id)) return;
    if (ad || !v || !isFinite(v.duration) || v.duration < 1) return;
    if (v.duration <= MAX_SEC && v.duration >= 120) return;   // 2분 미만 짧은 영상·15분 넘는 모음은 건너뜀
    if (window.__gtSkipped === id) return;
    window.__gtSkipped = id;
    window.__gtCmd('next');
  }

  // 화질: 와이파이는 1080p, 데이터(요금 나가는 망)는 480p, GT 뮤직은 화면을 안 보니 가장 낮게(소리는 그대로)
  var ORDER = ['tiny', 'small', 'medium', 'large', 'hd720', 'hd1080', 'hd1440', 'hd2160'];
  var QN = { tiny: 144, small: 240, medium: 360, large: 480, hd720: 720, hd1080: 1080 };
  function metered() {
    try { if (window.GTBridge && window.GTBridge.metered && window.GTBridge.metered()) return true; } catch (e) {}
    try { var c = navigator.connection; if (c && c.type === 'cellular') return true; } catch (e) {}
    return false;
  }
  function wantQ() {
    if (window.__gtMode === 'music' && !window.__gtmVideo) return 'tiny';
    return metered() ? 'large' : 'hd1080';
  }
  try {
    var q = QN[wantQ()] || 480, now = Date.now();
    localStorage.setItem('yt-player-quality', JSON.stringify({
      data: JSON.stringify({ quality: q, previousQuality: q }), expiration: now + 31536000000, creation: now }));
  } catch (e) {}
  setInterval(function () {
    try {
      var want = wantQ(), wi = ORDER.indexOf(want);
      document.querySelectorAll('.html5-video-player, #movie_player, #shorts-player').forEach(function (p) {
        if (!p.getAvailableQualityLevels || p.classList.contains('ad-showing')) return;
        var id = '';
        try { id = (p.getVideoData && p.getVideoData().video_id) || ''; } catch (e) {}
        var cur = p.getPlaybackQuality ? p.getPlaybackQuality() : '';
        var lv = p.getAvailableQualityLevels() || [];
        if (!lv.length) return;
        var best = '';
        for (var i = 0; i < lv.length; i++) {
          var k = ORDER.indexOf(lv[i]);
          if (k >= 0 && k <= wi && (!best || k > ORDER.indexOf(best))) best = lv[i];
        }
        if (!best || cur === best || p.__gtQ === id + best) return;
        p.__gtQ = id + best;
        if (p.setPlaybackQualityRange) p.setPlaybackQualityRange(best, best);
        if (p.setPlaybackQuality) p.setPlaybackQuality(best);
      });
    } catch (e) {}
  }, 1000);

  setInterval(tick, 300);
  // 광고가 시작되는 순간 바로 넘기기 (300ms 기다리지 않게)
  ['loadedmetadata', 'playing', 'timeupdate'].forEach(function (ev) {
    document.addEventListener(ev, function () {
      var pl = document.querySelector('.html5-video-player');
      if (pl && (pl.classList.contains('ad-showing') || pl.classList.contains('ad-interrupting'))) tick();
    }, true);
  });
})();
