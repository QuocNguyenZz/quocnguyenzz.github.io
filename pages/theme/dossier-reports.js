/* ============================================================================
   DOSSIER · FSD50 — áp da cho các trang báo cáo (staging)
   - Landing Tết: giữ nguyên, KHÔNG tự ẩn; chỉ nút CTA mới vào báo cáo
   - Khi vào báo cáo: áp theme Dossier (dark/light), đổi brand sidebar thành
     Dossier (bấm về workspace), chèn chip Dossier cho trang không có sidebar
   - Chuyển trang mượt: prefetch + cross-document view transition + fade fallback
   - Tab nội bộ mượt: active tab phản hồi ngay + fade panel
   ========================================================================== */
(function () {
  'use strict';
  var docEl = document.documentElement;

  function readParam(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(location.search || '');
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
  }
  var isMainReport = /day receive detail report\.html$/i.test(decodeURIComponent(location.pathname || ''));
  var keepTetLanding = readParam('tet') === '1' || (isMainReport && readParam('enter') !== '1');

  var stored = 'dark';
  try { stored = localStorage.getItem('fsd_dossier_theme') === 'light' ? 'light' : 'dark'; } catch (e) {}
  var theme = stored;
  var applied = false;
  var dockThemeBtn = null;

  var themeSwitching = false;
  function applyTheme(t, persist) {
    theme = t === 'light' ? 'light' : 'dark';
    docEl.setAttribute('data-dossier', '1');
    docEl.setAttribute('data-theme', theme);
    docEl.setAttribute('data-dz-report-theme', theme);
    if (persist) {
      try { localStorage.setItem('fsd_dossier_theme', theme); localStorage.setItem('fsd50_theme', theme); } catch (e) {}
    }
    document.querySelectorAll('.dzr-theme-btn').forEach(function (b) {
      b.textContent = theme === 'dark' ? '☀ Sáng' : '☾ Tối';
    });
    var oldBtn = document.getElementById('themeToggle');
    if (oldBtn) {
      oldBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
      oldBtn.title = theme === 'dark' ? 'Chuyển sang sáng' : 'Chuyển sang tối';
    }
  }
  function switchThemeSmooth(next) {
    next = next === 'light' ? 'light' : 'dark';
    if (theme === next || themeSwitching) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !document.body) { applyTheme(next, true); return; }
    themeSwitching = true;
    var oldBg = '';
    try { oldBg = getComputedStyle(document.body).backgroundColor; } catch (e) {}
    var veil = document.createElement('div');
    veil.className = 'dz-theme-veil';
    veil.style.background = oldBg || (theme === 'light' ? '#fbfaf8' : '#0f0d0b');
    document.body.appendChild(veil);
    void veil.offsetWidth;
    veil.classList.add('on');
    window.setTimeout(function () {
      docEl.classList.add('dz-theme-switching');
      applyTheme(next, true);
      window.requestAnimationFrame(function () {
        veil.classList.remove('on');
        window.setTimeout(function () {
          docEl.classList.remove('dz-theme-switching');
          if (veil.parentNode) veil.parentNode.removeChild(veil);
          themeSwitching = false;
        }, 230);
      });
    }, 165);
  }

  function logoMark() {
    return '<svg viewBox="0 0 48 48" aria-hidden="true"><path class="a" d="M13 9h27L29 24H2z" fill="#f1dcc2"/><path class="b" d="M29 24h12L29 39H2z" fill="#fffaf2"/></svg>';
  }

  /* ---------- chuyển trang mượt: veil + logo Dossier (chỉ animate overlay GPU) ---------- */
  function veilMarkSVG() {
    return '<svg class="dz-nav-mark" viewBox="0 0 48 48" aria-hidden="true"><path class="a" d="M13 9h27L29 24H2z"/><path class="b" d="M29 24h12L29 39H2z"/></svg>';
  }
  function hexIsLight(hex) {
    try {
      var h = String(hex || '').replace('#', '');
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      if (h.length !== 6) return false;
      var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
      return (0.299 * r + 0.587 * g + 0.114 * b) > 160;
    } catch (e) { return false; }
  }
  function isLandingHref(href) {
    var h = String(href || '');
    return /Day(?:%20| )Receive(?:%20| )Detail(?:%20| )Report\.html(?:\?tet=1)?$/i.test(h) && !/[?&]enter=1(?:&|$)/i.test(h);
  }
  function veilColorFor(href) {
    if (isLandingHref(href)) return '#fff7f4';
    var light = theme === 'light';
    try { if (localStorage.getItem('fsd_dossier_theme') === 'light') light = true; } catch (e) {}
    return light ? '#f1ebe3' : '#0c0a08';
  }
  function showEnterTransition() {
    if (document.querySelector('.dz-page-enter')) return;
    var ts = 0, color = '';
    try {
      ts = parseInt(sessionStorage.getItem('fsd_page_enter_ts') || '0', 10);
      color = sessionStorage.getItem('fsd_page_enter_color') || '';
      sessionStorage.removeItem('fsd_page_enter_ts');
      sessionStorage.removeItem('fsd_page_enter_color');
    } catch (e) {}
    if (!ts || Date.now() - ts > 6000) return;
    if (!color) color = theme === 'light' ? '#f1ebe3' : '#0c0a08';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    var ov = document.createElement('div');
    ov.className = 'dz-page-enter' + (hexIsLight(color) ? ' is-light' : '');
    ov.style.background = color;
    ov.innerHTML = veilMarkSVG();
    document.body.appendChild(ov);
    var done = false;
    function reveal() {
      if (done) return;
      done = true;
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          ov.classList.add('out');
          window.setTimeout(function () { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 440);
        });
      });
    }
    if (document.readyState === 'complete') window.setTimeout(reveal, 45);
    else window.addEventListener('load', function () { window.setTimeout(reveal, 45); }, { once: true });
    window.setTimeout(reveal, 1500);
  }
  var prefetched = {};
  function prefetchHref(href) {
    if (!href || prefetched[href]) return;
    if (/^(https?:|mailto:|tel:|#)/i.test(href)) return;
    prefetched[href] = true;
    var l = document.createElement('link');
    l.rel = 'prefetch'; l.href = href; l.as = 'document';
    document.head.appendChild(l);
  }
  var navBusy = false;
  function fadeNavigate(href) {
    if (navBusy) return;
    navBusy = true;
    try {
      sessionStorage.removeItem('fsd_page_enter_ts');
      sessionStorage.removeItem('fsd_page_enter_color');
    } catch (e) {}
    window.location.href = href;
  }
  function setupSmoothNav() {
    function hoverPrefetch(e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var h = a.getAttribute('href') || '';
      if (/\.html(\?|#|$)/i.test(h)) prefetchHref(h);
    }
    document.addEventListener('mouseover', hoverPrefetch);
    document.addEventListener('focusin', hoverPrefetch);
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.target === '_blank') return;
      var href = a.getAttribute('href') || '';
      if (!href || href.charAt(0) === '#' || /^(https?:|mailto:|tel:)/i.test(href)) return;
      if (!/\.html(\?|#|$)/i.test(href)) return;
      e.preventDefault();
      fadeNavigate(href);
    });
    window.addEventListener('pageshow', function () { navBusy = false; });
  }
  // Chuyển trang trực tiếp (không qua landing/splash trung gian)
  try {
    sessionStorage.removeItem('fsd_page_enter_ts');
    sessionStorage.removeItem('fsd_page_enter_color');
  } catch (e) {}

  /* ---------- tab nội bộ (SC / Minus / Day / TOP 50) mượt hơn ---------- */
  function setupSmoothTabs() {
    // Phản hồi active tab ngay lập tức (trước khi bảng nặng render xong)
    document.addEventListener('click', function (e) {
      var tab = e.target && e.target.closest ? e.target.closest('.tab[data-tab]') : null;
      if (!tab) return;
      var all = document.querySelectorAll('.tab[data-tab]');
      for (var i = 0; i < all.length; i++) {
        var on = all[i] === tab;
        all[i].classList.toggle('active', on);
        all[i].setAttribute('aria-selected', on ? 'true' : 'false');
        all[i].setAttribute('tabindex', on ? '0' : '-1');
      }
    }, true);
  }

  function updateDockLabel() {
    if (!dockThemeBtn) return;
    dockThemeBtn.textContent = theme === 'dark' ? '☀ Sáng' : '☾ Tối';
  }

  function placeDock(dock) {
    if (!dock) return;
    var target = document.querySelector('header .tools, header .header-right, header .topbar-right');
    var mobile = window.innerWidth <= 1020;
    if (!mobile && target) {
      if (dock.parentNode !== target || dock.classList.contains('dzr-dock-fixed')) {
        target.appendChild(dock);
        dock.classList.remove('dzr-dock-fixed');
      }
    } else {
      if (dock.parentNode !== document.body) document.body.appendChild(dock);
      dock.classList.add('dzr-dock-fixed');
    }
  }

  /* ---------- nhạc Tết cho các trang chưa có nút nhạc (Fillrate, RPT18-dashboard, SOP) ---------- */
  function ensureMusicForPagesWithout() {
    if (document.getElementById('xmasMusic')) return; // main/RPT18/IT/Tu đã có sẵn player
    var audio = document.createElement('audio');
    audio.id = 'xmasMusic';
    audio.loop = true;
    audio.preload = 'none';
    audio.src = 'audio/nhac-tet-2027.mp3';
    audio.volume = 0.5;
    document.body.appendChild(audio);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dzr-chip dzr-music-btn';
    btn.title = 'Bật nhạc Tết 2027';
    btn.setAttribute('aria-label', 'Bật/tắt nhạc Tết 2027');
    btn.setAttribute('aria-pressed', 'false');
    btn.textContent = '🎵 Nhạc Tết';
    var dock = document.querySelector('.dzr-dock');
    if (dock) dock.appendChild(btn);
    else {
      var wrap = document.createElement('div');
      wrap.className = 'dzr-dock dzr-dock-fixed dzr-dock-music';
      wrap.appendChild(btn);
      document.body.appendChild(wrap);
    }
    function render(on) {
      btn.classList.toggle('is-playing', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? '⏸ Tắt nhạc Tết' : '🎵 Nhạc Tết';
      btn.title = on ? 'Tạm dừng nhạc Tết 2027' : 'Bật nhạc Tết 2027';
    }
    function savePos() {
      try { if (!audio.paused && audio.currentTime > 0) localStorage.setItem('fsd50_music_pos', String(audio.currentTime)); } catch (e) {}
    }
    function play() {
      return audio.play().then(function () { render(true); try { localStorage.setItem('fsd50_music', 'on'); } catch (e) {} return true; })
        .catch(function () { render(false); return false; });
    }
    function stop() { audio.pause(); render(false); try { localStorage.setItem('fsd50_music', 'off'); } catch (e) {} savePos(); }
    try {
      var p = parseFloat(localStorage.getItem('fsd50_music_pos'));
      if (!isNaN(p) && p > 0) {
        if (audio.readyState >= 1) audio.currentTime = p;
        else audio.addEventListener('loadedmetadata', function () { try { audio.currentTime = p; } catch (e) {} }, { once: true });
      }
    } catch (e) {}
    btn.addEventListener('click', function () { if (audio.paused) play(); else stop(); });
    setInterval(savePos, 1000);
    window.addEventListener('pagehide', savePos);
    window.addEventListener('beforeunload', savePos);
    render(false);
    var wantOn = false;
    try { wantOn = localStorage.getItem('fsd50_music') === 'on'; } catch (e) {}
    if (wantOn) {
      play().then(function (ok) {
        if (ok) return;
        var once = function () {
          document.removeEventListener('pointerdown', once, true);
          document.removeEventListener('keydown', once, true);
          if (audio.paused) play();
        };
        document.addEventListener('pointerdown', once, true);
        document.addEventListener('keydown', once, true);
      });
    }
  }

  /* ---------- áp giao diện Dossier cho trang báo cáo ---------- */
  function applyDossierSkin() {
    if (applied) return;
    applied = true;
    docEl.removeAttribute('data-dossier-keep-tet');
    applyTheme(theme, false);

    var landing = document.getElementById('landing');
    if (landing) landing.classList.add('hide');
    document.body.classList.add('dzr-body');
    if (location.pathname.toLowerCase().indexOf('sop_tree') >= 0) document.body.classList.add('dzr-tree');

    /* sidebar pages: brand Dossier + nút thu gọn sidebar */
    var sbHead = document.querySelector('#sidebar .sb-head');
    if (sbHead) {
      var hasNewSb = !!sbHead.querySelector('.dzr-sb-logo');
      if (!hasNewSb) {
        var logo = sbHead.querySelector('.logo-box');
        if (logo) logo.innerHTML = logoMark();
        var bn = sbHead.querySelector('.brand-name');
        if (bn) bn.textContent = 'Dossier';
        var bs = sbHead.querySelector('.brand-sub');
        if (bs) bs.textContent = 'FSD50 · Workspace';
        sbHead.setAttribute('title', 'Về Dossier · FSD50 Workspace');
        sbHead.setAttribute('role', 'link');
        sbHead.setAttribute('tabindex', '0');
        sbHead.setAttribute('aria-label', 'Về Dossier');
        sbHead.style.cursor = 'pointer';
        sbHead.addEventListener('click', function (e) {
          if (e.target && e.target.closest && e.target.closest('.dzr-side-toggle,.sb-close')) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          fadeNavigate('dossier.html');
        }, true);
        sbHead.addEventListener('keydown', function (e) {
          if (e.target && e.target.closest && e.target.closest('.dzr-side-toggle')) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopImmediatePropagation();
            fadeNavigate('dossier.html');
          }
        }, true);
      }

      /* ---- thu gọn / mở rộng sidebar (page chính + RPT18 + IT + Tủ thiết bị) ---- */
      var SIDE_KEY = 'fsd_report_side_collapsed';
      function updateSideToggle() {
        var b = document.getElementById('dzrSideToggle');
        if (!b) return;
        var c = docEl.classList.contains('dzr-side-collapsed');
        b.title = c ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên';
        b.setAttribute('aria-label', b.title);
        b.setAttribute('aria-expanded', c ? 'false' : 'true');
      }
      function applySideCollapsed(v, persist) {
        docEl.classList.toggle('dzr-side-collapsed', !!v);
        updateSideToggle();
        if (persist) { try { localStorage.setItem(SIDE_KEY, v ? '1' : '0'); } catch (e) {} }
      }
      var savedSide = '0';
      try { savedSide = localStorage.getItem(SIDE_KEY) || '0'; } catch (e) {}
      applySideCollapsed(savedSide === '1', false);
      if (!sbHead.querySelector('.dzr-side-toggle')) {
        var sbtn = document.createElement('button');
        sbtn.type = 'button';
        sbtn.id = 'dzrSideToggle';
        sbtn.className = 'dzr-side-toggle';
        sbtn.innerHTML = '<svg class="dr-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4" width="17" height="16" rx="2.6"/><path d="M9.2 4v16"/></svg>';
        sbtn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          applySideCollapsed(!docEl.classList.contains('dzr-side-collapsed'), true);
        });
        sbtn.addEventListener('keydown', function (e) { e.stopPropagation(); });
        sbHead.appendChild(sbtn);
      }
      updateSideToggle();
      // nhãn viết tắt + tooltip cho 4 tab khi rail thu gọn
      var SHORT_TABS = { sc: 'SC', minus: 'MS', day: 'DR', top50: 'T50' };
      document.querySelectorAll('.tab[data-tab]').forEach(function (tab) {
        var k = tab.getAttribute('data-tab');
        if (!tab.getAttribute('data-short')) tab.setAttribute('data-short', SHORT_TABS[k] || String(k || '').slice(0, 2).toUpperCase());
        if (!tab.title) tab.title = (tab.textContent || '').trim();
        if (!tab.getAttribute('data-tip')) tab.setAttribute('data-tip', tab.title);
      });
    } else {
      /* header-only pages: inject Dossier chip + theme toggle */
      var dock = document.createElement('div');
      dock.className = 'dzr-dock';
      dock.innerHTML = '<a class="dzr-chip" href="dossier.html" title="Về Dossier">' + logoMark() + '<span>Dossier</span></a>' +
        '<button type="button" class="dzr-chip dzr-theme-btn" title="Đổi giao diện sáng/tối">' + (theme === 'dark' ? '☀ Sáng' : '☾ Tối') + '</button>';
      document.body.appendChild(dock);
      placeDock(dock);
      dockThemeBtn = dock.querySelector('.dzr-theme-btn');
      if (dockThemeBtn) dockThemeBtn.addEventListener('click', function () {
        switchThemeSmooth(theme === 'dark' ? 'light' : 'dark');
      });
      if (!window.__dzrDockResize) {
        window.__dzrDockResize = true;
        window.addEventListener('resize', function () {
          var d = document.querySelector('.dzr-dock');
          if (d) placeDock(d);
        });
      }
    }

    /* Smooth theme switch cho nút theme sẵn có (#themeToggle/.theme-toggle): chặn handler cũ rồi tự chuyển có veil */
    if (!window.__dzrThemeCapture) {
      window.__dzrThemeCapture = true;
      document.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('#themeToggle,.theme-toggle,#btnTheme') : null;
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        switchThemeSmooth(theme === 'dark' ? 'light' : 'dark');
      }, true);
    }
    document.querySelectorAll('.theme-toggle,.theme-btn,#btnTheme').forEach(function (b) {
      if (b.id === 'themeToggle') return;
      b.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        switchThemeSmooth(theme === 'dark' ? 'light' : 'dark');
      });
    });
    // đồng bộ icon nút theme với theme đang áp
    applyTheme(theme, false);

    ensureMusicForPagesWithout();
    ensurePeachFall();
    setupSmoothNav();
    setupSmoothTabs();
    setupDossierSidebarExtras();
    revealReport();
  }

  /* Bổ sung cho sidebar kiểu Dossier trên trang báo cáo: giờ đồng bộ, cây SOP thu gọn/mở */
  function setupDossierSidebarExtras() {
    var st = document.getElementById('dzrSyncTime');
    if (st) {
      try {
        var d = new Date();
        st.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      } catch (e) {}
    }
    document.querySelectorAll('[data-dzr-tree-toggle]').forEach(function (btn) {
      if (btn.__dzrBound) return;
      btn.__dzrBound = true;
      btn.addEventListener('click', function () {
        var folder = btn.closest('.dzr-tree-folder');
        if (!folder) return;
        var open = folder.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  }

  /* Mở nội dung sau khi skin + dữ liệu trang đã dựng xong (2 frame ổn định),
     tránh bảng/khối nội dung nhảy kích thước sau lần vẽ đầu tiên. */
  function revealReport() {
    if (!docEl.classList.contains('dzr-preload')) return;
    var done = false;
    function show() {
      if (done) return;
      done = true;
      docEl.classList.remove('dzr-preload');
    }
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { window.setTimeout(show, 45); });
    });
    window.setTimeout(show, 1100);
  }

  function ensurePeachFall() {
    function start() {
      if (window.fsPeachFall) window.fsPeachFall.start();
    }
    // bắt đầu hoa rơi sau khi nội dung đã hiện, không tranh frame lúc vào trang
    if (window.fsPeachFall) { window.setTimeout(start, 520); return; }
    if (document.querySelector('script[data-peach-fall]')) return;
    var s = document.createElement('script');
    s.src = 'theme/peach-fall.js';
    s.setAttribute('data-peach-fall', '1');
    s.onload = function () { window.setTimeout(start, 520); };
    document.body.appendChild(s);
  }

  function armLanding() {
    docEl.setAttribute('data-dossier-keep-tet', '1');
    var landing = document.getElementById('landing');
    if (!landing) { applyDossierSkin(); return; }
    // Đảm bảo landing hiển thị (không bị script cũ ẩn)
    landing.classList.remove('hide');
    landing.style.removeProperty('display');
    document.body.classList.add('landing-active');
    // CTA vừa ẩn landing (script landing) vừa kích hoạt skin Dossier bên dưới
    var cta = document.getElementById('landCta');
    if (cta) {
      cta.addEventListener('click', function () {
        window.setTimeout(applyDossierSkin, 20);
      });
    }
    // Nếu người dùng vào thẳng dashboard bằng URL không có ?enter=1 nhưng bấm
    // vào nút sidebar? Landing che toàn màn hình nên không xảy ra.
  }

  if (keepTetLanding) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', armLanding);
    else armLanding();
  } else {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyDossierSkin);
    else applyDossierSkin();
  }
})();
