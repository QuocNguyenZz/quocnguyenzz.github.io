/* ============================================================================
   DOSSIER · FSD50 — tương tác không gian báo cáo
   Cây thư mục, recent cards, folder drawer, bảng tệp, bộ sưu tập ảnh,
   thanh trượt đổi kích thước, lightbox bình luận, Ctrl K, chia sẻ, sáng/tối.
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var icon = function (name, cls) {
    return '<svg class="ic' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  };

  /* --------------------------------------------------------------------------
     DATA
     -------------------------------------------------------------------------- */
  var FILES = [
    {
      id: 'day', name: 'Day Receive Detail', shortName: 'Day Receive Detail', file: 'Day Receive Detail Report.html',
      href: 'Day Receive Detail Report.html?enter=1', folder: 'daily', badge: 'DASH', kind: 'dash', type: 'Dashboard',
      size: '4,8 MB', updated: 'Cập nhật tự động', short: '25/12 · 09:39', owner: 'FSD50',
      art: 'theme/dossier-art/shot-day.jpg', starred: true,
      desc: 'Dashboard vận hành tổng hợp: Stock Correction, Minus Stock, Day Receive Detail và TOP 50 Sales. Dữ liệu cập nhật hằng ngày.',
      tags: ['Stock Correction', 'Minus Stock', 'TOP 50', 'Day Receive']
    },
    {
      id: 'rpt18', name: 'Fill Rate RPT18', shortName: 'Fill Rate RPT18', file: 'RPT18 Fillrate Report.html',
      href: 'RPT18 Fillrate Report.html', folder: 'daily', badge: 'RPT', kind: 'sheet', type: 'Báo cáo',
      size: '874 KB', updated: '25/12/2026 · 09:31', short: '25/12 · 09:31', owner: 'FSD50',
      art: 'theme/dossier-art/shot-rpt18.jpg', starred: true,
      desc: 'Item Line Fill Rate — tỷ lệ đáp ứng theo từng dòng hàng, lọc theo ngành hàng và department, kèm lịch sử khách hàng & địa chỉ giao.',
      tags: ['Fill Rate', 'RPT18', 'Khách hàng', 'Địa chỉ giao']
    },
    {
      id: 'rpt18dash', name: 'RPT18 Dashboard', shortName: 'RPT18 Dashboard', file: 'RPT18-dashboard.html',
      href: 'RPT18-dashboard.html', folder: 'daily', badge: 'CHART', kind: 'dash', type: 'Dashboard',
      size: '831 KB', updated: '25/12/2026 · 09:31', short: '25/12 · 09:31', owner: 'FSD50',
      art: 'theme/dossier-art/shot-rpt18dash.jpg', starred: false,
      desc: 'Bảng điều khiển RPT18 dạng tối giản: xu hướng fill rate, sale amount, invoice amount theo ngày và tháng.',
      tags: ['RPT18', 'Xu hướng', 'Invoice']
    },
    {
      id: 'fillrate', name: 'Fill Rate (lưu trữ)', shortName: 'Fill Rate cũ', file: 'Fillrate Report.html',
      href: 'Fillrate Report.html', folder: 'archive', badge: 'OLD', kind: 'sheet', type: 'Báo cáo lưu trữ',
      size: '878 KB', updated: '25/12/2026 · 09:31', short: '25/12 · 09:31', owner: 'FSD50',
      art: 'theme/dossier-art/shot-fillrate.jpg', starred: false,
      desc: 'Bản Fill Rate cũ (fixed layout) được giữ lại để đối chiếu số liệu trước khi chuyển sang RPT18.',
      tags: ['Lưu trữ', 'Fill Rate', 'Đối chiếu']
    },
    {
      id: 'it', name: 'Thiết Bị IT 10050', shortName: 'Thiết Bị IT', file: 'Bao-Cao-Thiet-Bi-IT-10050.html',
      href: 'Bao-Cao-Thiet-Bi-IT-10050.html', folder: 'devices', badge: 'SHEET', kind: 'sheet', type: 'Báo cáo thiết bị',
      size: '252 KB', updated: '25/12/2026 · 09:20', short: '25/12 · 09:20', owner: 'FSD50',
      art: 'theme/dossier-art/shot-it.jpg', starred: false,
      desc: 'Bảng kê tài sản IT tại Store 10050: thiết bị văn phòng, máy tính, thiết bị mạng và tình trạng sử dụng.',
      tags: ['IT', 'Tài sản', 'Store 10050']
    },
    {
      id: 'tu', name: 'Tủ Thiết Bị', shortName: 'Tủ Thiết Bị', file: 'Bao-Cao-Tu-Thiet-Bi.html',
      href: 'Bao-Cao-Tu-Thiet-Bi.html', folder: 'devices', badge: 'SHEET', kind: 'sheet', type: 'Báo cáo thiết bị',
      size: '121 KB', updated: '25/12/2026 · 09:12', short: '25/12 · 09:12', owner: 'FSD50',
      art: 'theme/dossier-art/shot-tu.jpg', starred: true,
      desc: 'Danh sách thiết bị theo tủ: mã tài sản, bộ phận, tình trạng, ghi chú bảo trì và ảnh minh họa.',
      tags: ['Tủ thiết bị', 'Bảo trì', 'Tài sản']
    },
    {
      id: 'sop', name: 'SOP Handbook', shortName: 'SOP Handbook', file: 'SOP_Handbook.html',
      href: 'SOP_Handbook.html', folder: 'ops', badge: 'DOC', kind: 'doc', type: 'Tài liệu vận hành',
      size: '102 KB', updated: '25/12/2026 · 08:50', short: '25/12 · 08:50', owner: 'FSD50',
      art: 'theme/dossier-art/shot-sop.jpg', starred: false,
      desc: 'Cẩm nang vận hành hàng hóa: quy trình nhận hàng, trả hàng, kiểm kê và xử lý sai lệch theo từng chuyên mục.',
      tags: ['SOP', 'Vận hành', 'Cẩm nang']
    },
    {
      id: 'soptree', name: 'Sơ đồ cây SOP', shortName: 'Cây SOP', file: 'SOP_Tree_Summary.html',
      href: 'SOP_Tree_Summary.html', folder: 'ops', badge: 'MAP', kind: 'doc', type: 'Sơ đồ',
      size: '923 KB', updated: '25/12/2026 · 08:50', short: '25/12 · 08:50', owner: 'FSD50',
      art: 'theme/dossier-art/shot-soptree.jpg', starred: false,
      desc: 'Bản đồ toàn bộ cây SOP theo nhánh: từ quy trình tổng quát đến từng nghiệp vụ chi tiết, có tìm kiếm nhanh.',
      tags: ['SOP', 'Sơ đồ', 'Quy trình']
    },
    {
      id: 'stockcheck', name: 'StockCheck Web', shortName: 'StockCheck', file: 'StockCheck.html',
      href: 'StockCheck.html', folder: 'stock', badge: 'APP', kind: 'app', type: 'Ứng dụng',
      size: '3,99 MB', updated: '25/12/2026 · 09:05', short: '25/12 · 09:05', owner: 'FSD50',
      art: 'theme/dossier-art/shot-stockcheck.jpg', starred: true,
      desc: 'Ứng dụng kiểm kê hàng hóa trên PDA: quét barcode, kiểm thùng, HSD nhiều lô, đồng bộ đơn qua máy chủ 8081.',
      tags: ['StockCheck', 'Kho', 'PDA', 'Barcode']
    },
    {
      id: 'apk', name: 'Cài đặt StockCheck', shortName: 'Tải APK', file: 'StockCheck-Download.html',
      href: 'StockCheck-Download.html', folder: 'stock', badge: 'APK', kind: 'app', type: 'Trang tải',
      size: '12 KB', updated: '25/12/2026 · 09:05', short: '25/12 · 09:05', owner: 'FSD50',
      art: 'theme/dossier-art/shot-apk.jpg', starred: false,
      desc: 'Trang tải APK & hướng dẫn cài đặt StockCheck cho PDA Android: kiểm tra phiên bản, SHA-256 và đồng bộ đơn.',
      tags: ['APK', 'Android', 'Cài đặt']
    },
    {
      id: 'palette', name: 'Bảng màu 2027', shortName: 'Bảng màu 2027', file: 'bang-mau.html',
      href: 'bang-mau.html', folder: 'design', badge: 'PALETTE', kind: 'design', type: 'Bảng màu',
      size: '44 KB', updated: '25/12/2026 · 09:30', short: '25/12 · 09:30', owner: 'FSD50',
      art: 'theme/dossier-art/shot-palette.jpg', starred: false,
      desc: '10 tông màu gợi ý cho Xuân Đinh Mùi 2027 kèm thẻ mẫu giao diện, mã HEX và nút sao chép CSS.',
      tags: ['Bảng màu', 'Xuân Đinh Mùi', 'Thiết kế']
    },
    {
      id: 'tet', name: 'Landing Tết 2027', shortName: 'Landing Tết', file: 'Day Receive Detail Report.html?tet=1',
      href: 'Day Receive Detail Report.html?tet=1', folder: 'design', badge: 'TẾT', kind: 'design', type: 'Trang giới thiệu',
      size: '4,8 MB', updated: '25/12/2026 · 09:22', short: '25/12 · 09:22', owner: 'FSD50',
      art: 'theme/dossier-art/art-tet.svg', starred: false,
      desc: 'Bản landing Xuân Đinh Mùi 2027 — hồng phấn, hoa mai & đào, Dê Thoe và bộ đếm ngược tới Tết Ta 06/02/2027.',
      tags: ['Tết 2027', 'Landing', 'Xuân Đinh Mùi']
    }
  ];

  var FOLDERS = [
    { id: 'daily', name: 'Báo cáo ngày', short: 'Báo cáo ngày', files: ['day', 'rpt18', 'rpt18dash'], starred: true, meta: '25/12 · 09:39', members: [['FS', '#d18a5f'], ['CT', '#7c9a92'], ['VH', '#b5798d']] },
    { id: 'archive', name: 'Lưu trữ', short: 'Lưu trữ', files: ['fillrate'], starred: false, meta: '25/12 · 09:31', members: [['FS', '#b0673a']] },
    { id: 'devices', name: 'Thiết bị', short: 'Thiết bị', files: ['it', 'tu'], starred: false, meta: '25/12 · 09:20', members: [['CT', '#d18a5f'], ['BG', '#8a7a69']] },
    { id: 'ops', name: 'Vận hành', short: 'Vận hành', files: ['sop', 'soptree'], starred: false, meta: '25/12 · 08:50', members: [['VH', '#7c9a92'], ['CT', '#b5798d']] },
    { id: 'stock', name: 'StockCheck', short: 'StockCheck', files: ['stockcheck', 'apk'], starred: false, meta: '25/12 · 09:05', members: [['FS', '#d18a5f'], ['VH', '#7c9a92']] },
    { id: 'design', name: 'Giao diện', short: 'Giao diện', files: ['palette', 'tet'], starred: false, meta: '25/12 · 09:30', members: [['FS', '#b0673a'], ['CT', '#b5798d']] }
  ];

  var RECENT_IDS = ['day', 'rpt18', 'stockcheck', 'tu', 'sop'];
  var PEOPLE = [
    { id: 'fsd50', name: 'Quản trị FSD50', email: 'Nhóm quản trị · Store 10050', ini: 'FS', av: '#b0673a', role: 'edit', allowed: true },
    { id: 'ca', name: 'Ca trực cửa hàng', email: 'Nhóm trực ca · Store 10050', ini: 'CT', av: '#d18a5f', role: 'view', allowed: true },
    { id: 'vanhanh', name: 'Bộ phận vận hành', email: 'Nhóm vận hành · Kho', ini: 'VH', av: '#7c9a92', role: 'view', allowed: true },
    { id: 'bgd', name: 'Ban giám đốc', email: 'Nhóm quản lý cửa hàng', ini: 'BG', av: '#b5798d', role: 'view', allowed: false }
  ];

  var FILE_MAP = {};
  FILES.forEach(function (f) { FILE_MAP[f.id] = f; });
  var FOLDER_MAP = {};
  FOLDERS.forEach(function (f) { FOLDER_MAP[f.id] = f; });

  var state = {
    view: 'home',
    nav: 'home',
    fileFilter: 'all',
    galleryFilter: 'all',
    wallTile: 212,
    compact: false,
    expanded: { daily: true },
    drawerFolder: null,
    lightbox: { id: null, zoom: 1, tab: 'comments', index: 0 },
    comments: {},
    share: { fileId: 'day', linkOn: true },
    cmdk: { items: [], index: 0, query: '' },
    pinNext: false,
    collapsed: false
  };

  /* --------------------------------------------------------------------------
     HELPERS
     -------------------------------------------------------------------------- */
  function toast(msg) {
    var el = $('#dzToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function compactVnd(n) {
    n = Number(n) || 0;
    var a = Math.abs(n);
    if (a >= 1e9) return (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ ₫';
    if (a >= 1e6) return (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' tr ₫';
    return Math.round(n).toLocaleString('vi-VN') + ' ₫';
  }
  function fullVnd(n) {
    n = Number(n) || 0;
    var s = Math.round(Math.abs(n)).toLocaleString('vi-VN');
    return (n < 0 ? '-' : '') + s + ' ₫';
  }
  function setNeg(el, val) {
    if (!el) return;
    el.textContent = val;
    el.classList.toggle('is-neg', Number(val) < 0 || String(val).charAt(0) === '-');
  }
  function fillMemberAvatars(members) {
    var out = '';
    (members || []).slice(0, 3).forEach(function (m) {
      out += '<span class="dz-folder-chip" style="--av:' + m[1] + '">' + esc(m[0]) + '</span>';
    });
    return out;
  }
  function starIcon(f) { return f.starred ? 'star-fill' : 'star'; }
  function updateStarCounts() {
    var n = FILES.filter(function (f) { return f.starred; }).length;
    var el = $('#dzStarCount');
    if (el) el.textContent = n;
  }

  /* --------------------------------------------------------------------------
     THEME
     -------------------------------------------------------------------------- */
  function currentTheme() { return docEl.getAttribute('data-dz-theme') === 'light' ? 'light' : 'dark'; }
  function updateThemeButton() {
    var t = currentTheme();
    var use = $('#dzThemeIcon use');
    if (use) use.setAttribute('href', t === 'dark' ? '#i-sun' : '#i-moon');
    var dockUse = document.querySelector('#dzDock [data-dock="theme"] use');
    if (dockUse) dockUse.setAttribute('href', t === 'dark' ? '#i-sun' : '#i-moon');
    var btn = $('#dzThemeBtn');
    if (btn) btn.title = t === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
  }
  var themeSwitching = false;
  function applyThemeNow(theme, opts) {
    docEl.setAttribute('data-dz-theme', theme);
    try { localStorage.setItem('fsd_dossier_theme', theme); } catch (e) {}
    updateThemeButton();
    if (!opts || !opts.silent) toast(theme === 'light' ? 'Đã chuyển sang giao diện sáng' : 'Đã chuyển sang giao diện tối');
  }
  function setTheme(theme, opts) {
    theme = theme === 'light' ? 'light' : 'dark';
    if (currentTheme() === theme) {
      if (!opts || !opts.silent) toast(theme === 'light' ? 'Đang dùng giao diện sáng' : 'Đang dùng giao diện tối');
      return;
    }
    if (themeSwitching) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !document.body) { applyThemeNow(theme, opts); return; }
    themeSwitching = true;
    var oldBg = getComputedStyle(document.body).backgroundColor || (currentTheme() === 'light' ? '#efe7dd' : '#0b0806');
    var veil = document.createElement('div');
    veil.className = 'dz-theme-veil';
    veil.style.background = oldBg;
    document.body.appendChild(veil);
    // ép reflow để transition chạy từ opacity 0 -> 1
    void veil.offsetWidth;
    veil.classList.add('on');
    window.setTimeout(function () {
      docEl.classList.add('dz-theme-switching');
      applyThemeNow(theme, opts);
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

  /* --------------------------------------------------------------------------
     SIDEBAR TREE / NAV
     -------------------------------------------------------------------------- */
  function renderTree() {
    var root = $('#dzTree');
    if (!root) return;
    root.innerHTML = FOLDERS.map(function (fo) {
      var open = !!state.expanded[fo.id];
      var kids = fo.files.map(function (fid) {
        var f = FILE_MAP[fid];
        var cur = state.lightbox.id === fid ? ' cur' : '';
        return '<button class="dz-tree-file' + cur + '" type="button" data-file="' + fid + '">' + esc(f.shortName || f.name) + '</button>';
      }).join('');
      return '<div class="dz-tree-folder' + (open ? ' open' : '') + '" data-folder="' + fo.id + '">' +
        '<div class="dz-tree-row' + (open ? ' open' : '') + '" data-folder="' + fo.id + '" role="button" tabindex="0" aria-expanded="' + (open ? 'true' : 'false') + '">' +
          '<button class="dz-tree-toggle" type="button" data-tree-toggle="' + fo.id + '" aria-label="Mở rộng ' + esc(fo.name) + '">' + icon('chev') + '</button>' +
          icon('folder', 'dz-tree-ic') +
          '<span class="dz-tree-name">' + esc(fo.name) + '</span>' +
          '<span class="dz-tree-count">' + fo.files.length + '</span>' +
        '</div>' +
        '<div class="dz-tree-kids">' + kids + '</div>' +
      '</div>';
    }).join('');
  }
  function setNav(name) {
    state.nav = name;
    $$('.dz-nav-item').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-nav') === name); });
    var crumb = $('#dzCrumb');
    if (crumb) {
      var map = { home: 'Tổng quan', gallery: 'Bộ sưu tập', recent: 'Gần đây', starred: 'Đã đánh dấu' };
      crumb.textContent = map[name] || 'Tổng quan';
    }
  }
  function scrollToId(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function showView(name, opts) {
    state.view = name === 'gallery' ? 'gallery' : 'home';
    var win = $('#dzWindow');
    if (win) win.setAttribute('data-view', state.view);
    var home = $('#view-home'), gal = $('#view-gallery');
    if (home) home.hidden = state.view !== 'home';
    if (gal) gal.hidden = state.view !== 'gallery';
    var sc = $('#dzScroll');
    if (sc) sc.scrollTop = 0;
    closeMenu();
    closeDrawer();
    if (name === 'gallery') setNav('gallery');
    else if (!opts || !opts.keepNav) setNav('home');
    if (state.view === 'gallery') renderGallery();
  }
  function handleNav(nav) {
    if (nav === 'gallery') { showView('gallery'); return; }
    if (nav === 'shared') { openShare('day'); return; }
    showView('home', { keepNav: true });
    setNav(nav);
    if (nav === 'recent') { scrollToId('secRecent'); }
    else if (nav === 'starred') { setFileFilter('starred'); scrollToId('secFiles'); }
    else { scrollToId('dzScroll'); }
  }
  function openMenu() {
    var w = $('#dzWindow'); if (!w) return;
    if (window.innerWidth <= 1020 && state.collapsed) {
      w.dataset.tempExpand = '1';
      w.classList.remove('dz-side-collapsed');
    }
    w.classList.add('dz-menu-open');
  }
  function closeMenu() {
    var w = $('#dzWindow'); if (!w) return;
    w.classList.remove('dz-menu-open');
    if (w.dataset.tempExpand) {
      delete w.dataset.tempExpand;
      if (state.collapsed) w.classList.add('dz-side-collapsed');
    }
  }

  /* ---------- sidebar collapse (glass rail kiểu Admin Dashboard V45) ---------- */
  function applySidebarCollapsed(v, persist) {
    state.collapsed = !!v;
    var w = $('#dzWindow');
    if (w) w.classList.toggle('dz-side-collapsed', state.collapsed);
    var t = $('#dzSideToggle');
    if (t) {
      t.setAttribute('aria-expanded', state.collapsed ? 'false' : 'true');
      t.title = state.collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên';
      t.setAttribute('aria-label', t.title);
    }
    if (persist) { try { localStorage.setItem('fsd_dossier_side_collapsed', state.collapsed ? '1' : '0'); } catch (e) {} }
  }
  function toggleSidebar() { applySidebarCollapsed(!state.collapsed, true); }

  /* ---------- prefetch + smooth page navigation ---------- */
  var prefetched = {};
  function prefetchHref(href) {
    if (!href || prefetched[href]) return;
    if (/^(https?:|mailto:|tel:|#)/i.test(href)) return;
    prefetched[href] = true;
    var l = document.createElement('link');
    l.rel = 'prefetch'; l.href = href; l.as = 'document';
    document.head.appendChild(l);
  }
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
  function veilColorFor(href) {
    var h = String(href || '');
    if (/Day(?:%20| )Receive(?:%20| )Detail(?:%20| )Report\.html(?:\?tet=1)?$/i.test(h) && !/[?&]enter=1(?:&|$)/i.test(h)) return '#fff7f4';
    var light = currentTheme() === 'light';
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
    if (!color) color = currentTheme() === 'light' ? '#f1ebe3' : '#0c0a08';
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
  var navBusy = false;
  function fadeNavigate(href) {
    if (navBusy) return;
    navBusy = true;
    saveMusicPos();
    try {
      sessionStorage.removeItem('fsd_page_enter_ts');
      sessionStorage.removeItem('fsd_page_enter_color');
    } catch (e) {}
    window.location.href = href;
  }
  function setupSmoothNav() {
    function hoverPrefetch(e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (a) {
        var h = a.getAttribute('href') || '';
        if (/\.html(\?|#|$)/i.test(h)) prefetchHref(h);
      }
      var f = e.target && e.target.closest ? e.target.closest('[data-file]') : null;
      if (f && FILE_MAP[f.getAttribute('data-file')]) prefetchHref(FILE_MAP[f.getAttribute('data-file')].href);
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

  /* ---------- nhạc Tết · Long Phụng Sum Vầy (YouTube) ---------- */
  function renderMusic(on) {
    var b = $('#dzMusicBtn'), dock = $('#dzDockMusic');
    var tip = on ? 'Tạm dừng nhạc Tết · Long Phụng Sum Vầy' : 'Bật nhạc Tết · Long Phụng Sum Vầy';
    if (b) {
      b.classList.toggle('is-playing', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.title = tip;
      b.setAttribute('aria-label', tip);
    }
    if (dock) {
      dock.classList.toggle('is-playing', on);
      dock.title = tip;
      dock.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }
  function saveMusicPos() {
    if (window.FSDMusic) window.FSDMusic.savePos();
  }
  function initMusic() {
    if (!window.FSDMusic) return;
    window.__dzPlayMusic = function () { window.FSDMusic.play(); return Promise.resolve(true); };
    window.__dzStopMusic = function () { window.FSDMusic.pause(); };
    window.__dzToggleMusic = function () { window.FSDMusic.toggle(); };
    window.FSDMusic.onChange(renderMusic);
    window.FSDMusic.init();
    renderMusic(false);
  }
  function openDayReport() {
    fadeNavigate(FILE_MAP.day.href);
  }

  /* --------------------------------------------------------------------------
     RECENT / FOLDERS / FILES
     -------------------------------------------------------------------------- */
  function renderRecent() {
    var root = $('#dzRecent');
    if (!root) return;
    root.innerHTML = RECENT_IDS.map(function (id) {
      var f = FILE_MAP[id];
      var fo = FOLDER_MAP[f.folder];
      return '<article class="dz-card" role="button" tabindex="0" data-file="' + f.id + '" aria-label="Xem trước ' + esc(f.name) + '">' +
        '<div class="dz-card-art">' +
          '<img src="' + f.art + '" alt="" loading="lazy">' +
          '<span class="dz-card-ext">' + esc(f.badge) + '</span>' +
          '<button class="dz-card-star' + (f.starred ? ' on' : '') + '" type="button" data-star="' + f.id + '" aria-label="Đánh dấu ' + esc(f.name) + '">' + icon(starIcon(f)) + '</button>' +
        '</div>' +
        '<div class="dz-card-body">' +
          '<div><span class="dz-card-name">' + esc(f.name) + '</span><span class="dz-card-meta">' + esc(f.liveMeta || (fo.name + ' · ' + f.updated.slice(0, 5))) + '</span></div>' +
          '<button class="dz-card-more" type="button" data-file="' + f.id + '" aria-label="Mở xem trước">' + icon('more') + '</button>' +
        '</div>' +
      '</article>';
    }).join('');
    var sub = $('#dzRecentSub');
    if (sub) sub.textContent = RECENT_IDS.length + ' tệp · mở gần nhất';
  }

  function renderFolders() {
    var root = $('#dzFolders');
    if (!root) return;
    root.innerHTML = FOLDERS.map(function (fo) {
      var members = '';
      fo.members.slice(0, 3).forEach(function (m) {
        members += '<span class="dz-folder-chip" style="--av:' + m[1] + '">' + esc(m[0]) + '</span>';
      });
      if (fo.files.length > fo.members.length + 0 && fo.members.length > 3) {
        members += '<span class="dz-folder-chip more">+' + (fo.files.length - 3) + '</span>';
      }
      return '<button class="dz-folder" type="button" data-folder="' + fo.id + '" aria-label="Mở thư mục ' + esc(fo.name) + '">' +
        '<span class="dz-folder-art">' +
          '<span class="dz-folder-members">' + members + '</span>' +
          '<span class="dz-folder-arrow">' + icon('chev') + '</span>' +
        '</span>' +
        '<span class="dz-folder-name' + (fo.starred ? ' is-star' : '') + '">' + (fo.starred ? icon('star-fill') : '') + esc(fo.name) + '</span>' +
        '<span class="dz-folder-meta">' + fo.files.length + ' tệp · ' + esc(fo.meta) + '</span>' +
      '</button>';
    }).join('');
    var sub = $('#dzFolderSub');
    if (sub) sub.textContent = FOLDERS.length + ' thư mục · ' + FILES.length + ' tệp';
  }

  function filteredFiles() {
    var f = state.fileFilter;
    if (f === 'starred') return FILES.filter(function (x) { return x.starred; });
    if (f === 'daily') return FILES.filter(function (x) { return x.folder === 'daily' || x.folder === 'archive'; });
    if (f === 'devices' || f === 'ops' || f === 'design' || f === 'stock') {
      return FILES.filter(function (x) { return x.folder === f; });
    }
    return FILES.slice();
  }
  function renderFiles() {
    var body = $('#dzFileBody');
    if (!body) return;
    var list = filteredFiles();
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="7" class="dz-empty">Không có tệp nào trong mục này.</td></tr>';
    } else {
      body.innerHTML = list.map(function (f) {
        var fo = FOLDER_MAP[f.folder];
        return '<tr data-file="' + f.id + '" tabindex="0">' +
          '<td><div class="dz-fcell">' +
            '<span class="dz-fic" data-kind="' + f.kind + '">' + icon('file') + '</span>' +
            '<div class="dz-fname"><b>' + esc(f.file) + '</b><small>' + esc(f.badge) + ' · ' + esc(f.type) + '</small></div>' +
            '<button class="dz-fstar' + (f.starred ? ' on' : '') + '" type="button" data-star="' + f.id + '" aria-label="Đánh dấu ' + esc(f.name) + '">' + icon(starIcon(f)) + '</button>' +
          '</div></td>' +
          '<td><span class="dz-tag">' + esc(fo.name) + '</span></td>' +
          '<td>' + esc(f.type) + '</td>' +
          '<td class="dz-fmeta-muted">' + esc(f.size) + '</td>' +
          '<td class="dz-fmeta-muted">' + esc(f.updated) + '</td>' +
          '<td><span class="dz-fowner"><span class="dz-avatar" style="--av:#b0673a">FS</span>' + esc(f.owner) + '</span></td>' +
          '<td><button class="dz-fopen" type="button" data-file="' + f.id + '" aria-label="Mở xem trước">' + icon('open') + '</button></td>' +
        '</tr>';
      }).join('');
    }
    var sub = $('#dzFilesSub');
    if (sub) sub.textContent = list.length + ' tệp' + (state.fileFilter === 'all' ? ' · hiển thị tất cả' : ' · đã lọc');
  }
  function setFileFilter(f) {
    state.fileFilter = f || 'all';
    $$('#dzFileFilters .dz-pill').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-filter') === state.fileFilter); });
    renderFiles();
  }

  /* --------------------------------------------------------------------------
     GALLERY
     -------------------------------------------------------------------------- */
  function filteredGallery() {
    var f = state.galleryFilter;
    if (f === 'daily') return FILES.filter(function (x) { return x.folder === 'daily' || x.folder === 'archive'; });
    if (f === 'devices' || f === 'ops' || f === 'design') return FILES.filter(function (x) { return x.folder === f; });
    return FILES.slice();
  }
  function renderGallery() {
    var root = $('#dzWall');
    if (!root) return;
    var list = filteredGallery();
    root.style.setProperty('--tile', state.wallTile + 'px');
    root.innerHTML = list.map(function (f) {
      var fo = FOLDER_MAP[f.folder];
      return '<div class="dz-photo" role="button" tabindex="0" data-file="' + f.id + '" aria-label="Xem ảnh ' + esc(f.name) + '">' +
        '<img src="' + f.art + '" alt="' + esc(f.name) + '" loading="lazy">' +
        '<span class="dz-photo-tag">' + esc(f.badge) + '</span>' +
        '<button class="dz-photo-star' + (f.starred ? ' on' : '') + '" type="button" data-star="' + f.id + '" aria-label="Đánh dấu ' + esc(f.name) + '">' + icon(starIcon(f)) + '</button>' +
        '<span class="dz-photo-cap"><b>' + esc(f.name) + '</b><span>' + esc(fo.name) + ' · ' + esc(f.size) + '</span></span>' +
      '</div>';
    }).join('');
    var cnt = $('#dzWallCount');
    if (cnt) cnt.textContent = list.length;
    var range = $('#dzWallRange');
    if (range && Number(range.value) !== state.wallTile) range.value = state.wallTile;
    var val = $('#dzWallVal');
    if (val) val.textContent = state.wallTile + ' px';
  }
  function setGalleryFilter(f) {
    state.galleryFilter = f || 'all';
    $$('#dzGalleryFilters .dz-pill').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-gfilter') === state.galleryFilter); });
    renderGallery();
  }
  function setWallTile(v) {
    v = Math.max(132, Math.min(336, Math.round(v / 4) * 4));
    state.wallTile = v;
    var root = $('#dzWall');
    if (root) root.style.setProperty('--tile', v + 'px');
    var range = $('#dzWallRange');
    if (range) range.value = v;
    var val = $('#dzWallVal');
    if (val) val.textContent = v + ' px';
  }

  /* --------------------------------------------------------------------------
     FOLDER DRAWER
     -------------------------------------------------------------------------- */
  function openDrawer(folderId) {
    var fo = FOLDER_MAP[folderId];
    if (!fo) return;
    state.drawerFolder = folderId;
    var drawer = $('#dzDrawer'), scrim = $('#dzDrawerScrim');
    if (!drawer || !scrim) return;
    $('#dzDrawerTitle').textContent = fo.name;
    $('#dzDrawerMeta').textContent = fo.files.length + ' tệp · cập nhật ' + fo.meta;
    $('#dzDrawerCrumb').textContent = 'FSD50 / ' + fo.name;
    $('#dzDrawerList').innerHTML = fo.files.map(function (fid) {
      var f = FILE_MAP[fid];
      return '<button class="dz-ditem" type="button" data-file="' + fid + '">' +
        '<span class="dz-ditem-art"><img src="' + f.art + '" alt="" loading="lazy"></span>' +
        '<span class="dz-ditem-text"><b>' + esc(f.name) + '</b><small>' + esc(f.type) + ' · ' + esc(f.size) + ' · ' + esc(f.short) + '</small></span>' +
        '<span class="dz-ditem-go">' + icon('open') + '</span>' +
      '</button>';
    }).join('');
    drawer.classList.add('on');
    scrim.classList.add('on');
    drawer.setAttribute('aria-hidden', 'false');
    closeMenu();
  }
  function closeDrawer() {
    var drawer = $('#dzDrawer'), scrim = $('#dzDrawerScrim');
    if (!drawer || !scrim) return;
    drawer.classList.remove('on');
    scrim.classList.remove('on');
    drawer.setAttribute('aria-hidden', 'true');
    state.drawerFolder = null;
  }

  /* --------------------------------------------------------------------------
     LIGHTBOX / PREVIEW
     -------------------------------------------------------------------------- */
  function currentFile() { return FILE_MAP[state.lightbox.id] || FILES[0]; }
  var COMMENTS_KEY = 'fsd_dossier_comments';
  function loadAllComments() {
    try {
      var raw = localStorage.getItem(COMMENTS_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === 'object' ? obj : {};
    } catch (e) { return {}; }
  }
  function saveAllComments() {
    try { localStorage.setItem(COMMENTS_KEY, JSON.stringify(state.comments)); } catch (e) {}
  }
  function getComments(fileId) {
    if (!state.comments[fileId]) {
      var all = loadAllComments();
      state.comments[fileId] = Array.isArray(all[fileId]) ? all[fileId] : [];
    }
    return state.comments[fileId];
  }
  function renderComments() {
    var f = currentFile();
    var arr = getComments(f.id);
    var box = $('#dzComments');
    if (box) {
      box.innerHTML = arr.map(function (c, i) {
        return '<div class="dz-cmt">' +
          '<span class="dz-avatar dz-cmt-av" style="--av:' + c.av + '">' + esc(c.ini) + '</span>' +
          '<div class="dz-cmt-body">' +
            '<div class="dz-cmt-head"><b>' + esc(c.author) + '</b><span>' + esc(c.time) + '</span>' +
              (c.pinned ? '<span class="dz-cmt-pin">' + icon('pin') + 'Đã ghim</span>' : '') +
            '</div>' +
            '<p>' + esc(c.text) + '</p>' +
            (c.reply ? '<div class="dz-cmt-reply"><b>' + esc(c.reply.author) + '</b>' + esc(c.reply.text) + '</div>' : '') +
            '<div class="dz-cmt-acts">' +
              '<button type="button" data-cmt-like="' + i + '" class="' + (c.liked ? 'on' : '') + '">' + (c.liked ? 'Đã thích' : 'Thích') + '</button>' +
              '<button type="button" data-cmt-reply="' + i + '">Trả lời</button>' +
              '<button type="button" data-cmt-pin="' + i + '" class="' + (c.pinned ? 'on' : '') + '">' + (c.pinned ? 'Bỏ ghim' : 'Ghim') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      }).join('') || '<div class="dz-cmt-empty">' + icon('comment') + '<b>Chưa có bình luận nào</b><span>Chỉ bạn và thành viên được chia sẻ mới thấy bình luận. Không hiển thị bình luận của người lạ.</span></div>';
    }
    var cnt = $('#dzLbCmtCount');
    if (cnt) cnt.textContent = arr.length;
  }
  function renderVersions(f) {
    var versions = [
      { v: 'v3 · hiện tại', when: f.updated, note: 'Bản đang xem trên Dossier FSD50.', cur: true },
      { v: 'v2', when: '24/12/2026 · 17:10', note: 'Cập nhật số liệu RPT18, bổ sung ghi chú nguồn và ngày dữ liệu.' },
      { v: 'v1.0', when: '25/12/2026', note: 'Bản phát hành chính thức.' }
    ];
    var el = $('#dzVersions');
    if (!el) return;
    el.innerHTML = versions.map(function (v) {
      return '<li><b>' + esc(v.v) + '</b><span>' + esc(v.when) + ' — ' + esc(v.note) + '</span>' + (v.cur ? '<em>Đang xem</em>' : '') + '</li>';
    }).join('');
  }
  function renderLbStrip() {
    var strip = $('#dzLbStrip');
    if (!strip) return;
    var cur = state.lightbox.id;
    strip.innerHTML = FILES.map(function (f) {
      return '<button class="dz-lb-thumb' + (f.id === cur ? ' on' : '') + '" type="button" data-file="' + f.id + '" aria-label="Xem ' + esc(f.name) + '">' +
        '<img src="' + f.art + '" alt="" loading="lazy"></button>';
    }).join('');
  }
  function applyZoom() {
    var wrap = $('.dz-lb-art-wrap');
    if (wrap) wrap.style.transform = 'scale(' + state.lightbox.zoom + ')';
    var v = $('#dzLbZoomVal');
    if (v) v.textContent = Math.round(state.lightbox.zoom * 100) + '%';
  }
  function updateLbStar() {
    var f = currentFile();
    var b = $('#dzLbStar');
    if (!b) return;
    b.classList.toggle('is-starred', !!f.starred);
    var use = b.querySelector('use');
    if (use) use.setAttribute('href', '#i-' + starIcon(f));
    b.style.color = f.starred ? 'var(--accent)' : '';
    b.setAttribute('aria-label', f.starred ? 'Bỏ đánh dấu' : 'Đánh dấu');
  }
  function renderLbDetails(f) {
    renderLbLive(f);
    var fo = FOLDER_MAP[f.folder];
    $('#dzLbDesc').textContent = f.desc;
    $('#dzLbMeta').innerHTML =
      '<div><dt>Tên tệp</dt><dd>' + esc(f.file) + '</dd></div>' +
      '<div><dt>Thư mục</dt><dd>' + esc(fo.name) + '</dd></div>' +
      '<div><dt>Loại</dt><dd>' + esc(f.type) + '</dd></div>' +
      '<div><dt>Dung lượng</dt><dd>' + esc(f.size) + '</dd></div>' +
      '<div><dt>Cập nhật</dt><dd>' + esc(f.updated) + '</dd></div>' +
      '<div><dt>Người</dt><dd>' + esc(f.owner) + '</dd></div>';
    $('#dzLbTags').innerHTML = f.tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
    renderVersions(f);
  }
  function setLbTab(tab, silent) {
    state.lightbox.tab = tab || 'comments';
    $$('.dz-lbtab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lbtab') === state.lightbox.tab); });
    $$('.dz-lb-pane').forEach(function (p) { p.classList.toggle('on', p.id === 'pane-' + state.lightbox.tab); });
    if (!silent) {
      if (state.lightbox.tab === 'comments') renderComments();
    }
  }
  function openPreview(fileId, opts) {
    var f = FILE_MAP[fileId];
    if (!f) return;
    opts = opts || {};
    state.lightbox.id = fileId;
    state.lightbox.zoom = 1;
    state.lightbox.index = FILES.findIndex(function (x) { return x.id === fileId; });
    var overlay = $('#dzLightbox');
    if (!overlay) return;
    prefetchHref(f.href);
    $('#dzLbName').textContent = f.file;
    $('#dzLbIdx').textContent = (state.lightbox.index + 1) + ' / ' + FILES.length;
    $('#dzLbArt').src = f.art;
    $('#dzLbArt').alt = 'Xem trước ' + f.name;
    $('#dzLbKind').textContent = f.badge + ' · ' + f.type;
    var open1 = $('#dzLbOpen'), open2 = $('#dzLbOpen2');
    if (open1) open1.href = f.href;
    if (open2) open2.href = f.href;
    updateLbStar();
    renderLbStrip();
    renderLbDetails(f);
    renderComments();
    setLbTab(opts.tab || 'comments', true);
    var input = $('#dzCmtInput');
    if (input) { input.value = ''; input.placeholder = 'Viết bình luận cho ' + f.shortName + '…'; }
    state.pinNext = false;
    var pin = $('#dzCmtPin');
    if (pin) pin.classList.remove('on');
    applyZoom();
    overlay.classList.add('on');
    overlay.setAttribute('aria-hidden', 'false');
    closeDrawer();
    closeMenu();
    if (!opts.silent) setTimeout(function () { var cl = $('#dzLbClose'); if (cl) cl.focus(); }, 60);
  }
  function closeLightbox() {
    var overlay = $('#dzLightbox');
    if (!overlay) return;
    overlay.classList.remove('on');
    overlay.setAttribute('aria-hidden', 'true');
    state.lightbox.id = null;
    renderTree();
  }
  function stepPreview(dir) {
    if (!state.lightbox.id) return;
    var i = FILES.findIndex(function (x) { return x.id === state.lightbox.id; });
    var n = (i + dir + FILES.length) % FILES.length;
    openPreview(FILES[n].id, { silent: true, tab: state.lightbox.tab });
  }
  function toggleStar(id) {
    var f = FILE_MAP[id];
    if (!f) return;
    f.starred = !f.starred;
    updateStarCounts();
    renderRecent();
    renderFiles();
    renderGallery();
    if (state.lightbox.id === id) updateLbStar();
    toast(f.starred ? 'Đã đánh dấu ' + f.name : 'Đã bỏ đánh dấu ' + f.name);
  }

  /* --------------------------------------------------------------------------
     SHARE MODAL
     -------------------------------------------------------------------------- */
  function renderSharePeople() {
    var root = $('#dzSharePeople');
    if (!root) return;
    root.innerHTML = PEOPLE.map(function (p) {
      return '<div class="dz-person" data-person="' + p.id + '">' +
        '<span class="dz-avatar dz-person-av" style="--av:' + p.av + '">' + esc(p.ini) + '</span>' +
        '<div class="dz-person-text"><b>' + esc(p.name) + '</b><span>' + esc(p.email) + '</span></div>' +
        '<select class="dz-role" data-role="' + p.id + '" aria-label="Quyền của ' + esc(p.name) + '">' +
          '<option value="view"' + (p.role === 'view' ? ' selected' : '') + '>Có thể xem</option>' +
          '<option value="edit"' + (p.role === 'edit' ? ' selected' : '') + '>Có thể chỉnh sửa</option>' +
        '</select>' +
        '<button class="dz-check' + (p.allowed ? ' on' : '') + '" type="button" data-check="' + p.id + '" role="checkbox" aria-checked="' + (p.allowed ? 'true' : 'false') + '" aria-label="Quyền truy cập của ' + esc(p.name) + '">' + icon('check') + '</button>' +
      '</div>';
    }).join('');
    updateShareCount();
  }
  function updateShareCount() {
    var el = $('#dzShareCount');
    if (el) el.textContent = PEOPLE.filter(function (p) { return p.allowed; }).length + ' / ' + PEOPLE.length;
  }
  function shareUrlFor(fileId) {
    var f = FILE_MAP[fileId] || FILE_MAP.day;
    var base = (location.protocol === 'file:') ? 'dossier.html' : (location.origin + location.pathname);
    return base + '#share=' + encodeURIComponent(f.id);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    } catch (e) {}
  }
  function copyShareLink() {
    if (!state.share.linkOn) { toast('Link đang tắt — bật lại để sao chép'); return; }
    copyText(shareUrlFor(state.share.fileId)).then(function () { toast('Đã sao chép liên kết chia sẻ'); });
  }
  function openShare(fileId) {
    var f = FILE_MAP[fileId] || FILE_MAP.day;
    state.share.fileId = f.id;
    var overlay = $('#dzShareModal');
    if (!overlay) return;
    $('#dzShareTitle').textContent = 'Chia sẻ ' + f.name;
    $('#dzShareLink').textContent = 'dossier.html / ' + f.id + '-' + f.badge.toLowerCase();
    state.share.linkOn = true;
    var sw = $('#dzShareToggle');
    if (sw) { sw.classList.add('on'); sw.setAttribute('aria-checked', 'true'); }
    renderSharePeople();
    overlay.classList.add('on');
    overlay.setAttribute('aria-hidden', 'false');
  }
  function closeShare() {
    var overlay = $('#dzShareModal');
    if (!overlay) return;
    overlay.classList.remove('on');
    overlay.setAttribute('aria-hidden', 'true');
  }

  /* --------------------------------------------------------------------------
     COMMAND PALETTE
     -------------------------------------------------------------------------- */
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }
  function cmdkActions() {
    return [
      { id: 'theme-light', title: 'Dùng giao diện sáng', sub: 'Chuyển sang nền giấy ấm', ic: 'sun', hint: 'Giao diện', keywords: 'light theme sang giao dien giao diện', run: function () { closeCmdk(); setTheme('light'); } },
      { id: 'theme-dark', title: 'Dùng giao diện tối', sub: 'Quay lại nền espresso', ic: 'moon', hint: 'Giao diện', keywords: 'dark theme toi giao dien giao diện', run: function () { closeCmdk(); setTheme('dark'); } },
      { id: 'open-day', title: 'Mở Báo cáo ngày', sub: 'Day Receive Detail Report', ic: 'open', hint: 'Xem trước', keywords: 'day receive bao cao ngay dashboard stock correction', run: function () { closeCmdk(); openPreview('day'); } },
      { id: 'gallery', title: 'Mở Bộ sưu tập', sub: '12 ảnh chụp báo cáo', ic: 'images', hint: 'Bộ sưu tập', keywords: 'gallery photos bo suu tap anh', run: function () { closeCmdk(); showView('gallery'); } },
      { id: 'share', title: 'Chia sẻ không gian làm việc', sub: 'Quản lý quyền truy cập', ic: 'share', hint: 'Chia sẻ', keywords: 'share chia se quyen truy cap', run: function () { closeCmdk(); openShare('day'); } },
      { id: 'folder-daily', title: 'Mở thư mục Báo cáo ngày', sub: '3 tệp · drawer', ic: 'folder', hint: 'Thư mục', keywords: 'folder thu muc bao cao ngay drawer', run: function () { closeCmdk(); openDrawer('daily'); } },
      { id: 'go-day', title: 'Đi tới dashboard chính', sub: 'Day Receive Detail Report.html', ic: 'arrow-right', hint: 'Mở trang', keywords: 'dashboard chinh main page', run: function () { closeCmdk(); openDayReport(); } }
    ];
  }
  function buildCmdk(query) {
    var q = norm(query).trim();
    var tokens = q ? q.split(/\s+/) : [];
    function match(hay) {
      if (!tokens.length) return true;
      hay = norm(hay);
      return tokens.every(function (t) { return hay.indexOf(t) >= 0; });
    }
    var acts = cmdkActions().filter(function (a) { return match(a.title + ' ' + a.sub + ' ' + a.keywords); }).map(function (a) {
      return { type: 'action', id: a.id, title: a.title, sub: a.sub, ic: a.ic, hint: a.hint, run: a.run };
    });
    var files = FILES.filter(function (f) {
      return match(f.name + ' ' + f.file + ' ' + f.type + ' ' + FOLDER_MAP[f.folder].name + ' ' + f.badge + ' ' + f.tags.join(' '));
    }).map(function (f) {
      return { type: 'file', id: f.id, title: f.name, sub: FOLDER_MAP[f.folder].name + ' · ' + f.type + ' · ' + f.size, ic: 'file', hint: f.badge, run: function () { closeCmdk(); openPreview(f.id); } };
    });
    var folders = FOLDERS.filter(function (fo) { return match(fo.name + ' thu muc folder ' + fo.files.map(function (id) { return FILE_MAP[id].name; }).join(' ')); }).map(function (fo) {
      return { type: 'folder', id: fo.id, title: fo.name, sub: fo.files.length + ' tệp · mở drawer', ic: 'folder', hint: 'Thư mục', run: function () { closeCmdk(); openDrawer(fo.id); } };
    });
    if (!tokens.length) {
      acts = acts.slice(0, 4);
      files = files.slice(0, 5);
      folders = folders.slice(0, 3);
    } else {
      acts = acts.slice(0, 6);
      files = files.slice(0, 8);
      folders = folders.slice(0, 4);
    }
    return { acts: acts, files: files, folders: folders };
  }
  function renderCmdk(query) {
    state.cmdk.query = query || '';
    var g = buildCmdk(query);
    var items = [];
    var html = '';
    function row(it) {
      var idx = items.length;
      items.push(it);
      return '<div class="dz-cmdk-item" data-cmdk="' + idx + '">' +
        '<span class="dz-cmdk-ic">' + icon(it.ic) + '</span>' +
        '<span class="dz-cmdk-text"><b>' + esc(it.title) + '</b><span>' + esc(it.sub) + '</span></span>' +
        '<span class="dz-cmdk-right">' + esc(it.hint || '') + '</span>' +
      '</div>';
    }
    if (g.acts.length) {
      html += '<div class="dz-cmdk-group">Hành động</div>' + g.acts.map(row).join('');
    }
    if (g.files.length) {
      html += '<div class="dz-cmdk-group">Tệp</div>' + g.files.map(row).join('');
    }
    if (g.folders.length) {
      html += '<div class="dz-cmdk-group">Thư mục</div>' + g.folders.map(row).join('');
    }
    if (!items.length) {
      html = '<div class="dz-cmdk-empty"><b>Không tìm thấy kết quả</b>Thử “báo cáo”, “fill rate”, “light” hoặc “chia sẻ”.</div>';
    }
    var list = $('#dzCmdkList');
    if (list) list.innerHTML = html;
    state.cmdk.items = items;
    state.cmdk.index = Math.min(state.cmdk.index, Math.max(0, items.length - 1));
    if (!items.length) state.cmdk.index = 0;
    updateCmdkSel(true);
  }
  function updateCmdkSel(scroll) {
    var list = $('#dzCmdkList');
    if (!list) return;
    $$('.dz-cmdk-item', list).forEach(function (el) {
      el.classList.toggle('on', Number(el.getAttribute('data-cmdk')) === state.cmdk.index);
    });
    if (scroll) {
      var cur = $('.dz-cmdk-item.on', list);
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
    }
  }
  function openCmdk() {
    var ov = $('#dzCmdk');
    if (!ov) return;
    closeMenu();
    ov.classList.add('on');
    ov.setAttribute('aria-hidden', 'false');
    state.cmdk.index = 0;
    var input = $('#dzCmdkInput');
    if (input) { input.value = ''; }
    renderCmdk('');
    setTimeout(function () { if (input) input.focus(); }, 40);
  }
  function closeCmdk() {
    var ov = $('#dzCmdk');
    if (!ov) return;
    ov.classList.remove('on');
    ov.setAttribute('aria-hidden', 'true');
  }
  function runCmdk(idx) {
    var it = state.cmdk.items[idx];
    if (!it) return;
    it.run();
  }

  /* --------------------------------------------------------------------------
     REPORT METRICS — tổng hợp thật từ các báo cáo (site/report-metrics.json)
     -------------------------------------------------------------------------- */
  var METRICS = null;
  function fmtInt(n) { return Math.round(Number(n) || 0).toLocaleString('vi-VN'); }
  function fmtFlex(n, max) {
    var v = Number(n) || 0;
    return v.toLocaleString('vi-VN', { maximumFractionDigits: max == null ? 2 : max });
  }
  function moneyShort(n) {
    n = Number(n) || 0;
    var a = Math.abs(n);
    if (a >= 1e9) return (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ ₫';
    if (a >= 1e6) return (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tr ₫';
    return fullVnd(n);
  }
  function pulseCard(o) {
    var rows = (o.rows || []).map(function (r) {
      return '<div class="dz-krow"><span>' + esc(r[0]) + '</span><b' + (r[2] ? ' class="' + r[2] + '"' : '') + '>' + esc(r[1]) + '</b></div>';
    }).join('');
    return '<article class="dz-kcard" role="button" tabindex="0" data-file="' + esc(o.file) + '" style="--kc:' + (o.color || '#e7a15c') + '" aria-label="Xem ' + esc(o.title) + '">' +
      '<div class="dz-khead">' +
        '<span class="dz-kico">' + icon(o.icon || 'file') + '</span>' +
        '<div class="dz-ktitle"><b>' + esc(o.title) + '</b><small>' + esc(o.sub || '') + '</small></div>' +
        '<a class="dz-kopen" href="' + esc(o.href) + '" data-stop="1" title="Mở báo cáo" aria-label="Mở báo cáo ' + esc(o.title) + '">' + icon('open') + '</a>' +
      '</div>' +
      '<div class="dz-kmain"><span class="dz-kval' + (o.neg ? ' is-neg' : (o.pos ? ' is-pos' : '')) + '">' + esc(o.value) + '</span>' +
        (o.note ? '<span class="dz-ksub">' + esc(o.note) + '</span>' : '') + '</div>' +
      '<div class="dz-krows">' + rows + '</div>' +
      '<div class="dz-kfoot"><span>' + esc(o.footL || '') + '</span><span>' + esc(o.footR || '') + '</span></div>' +
    '</article>';
  }
  function renderPulse(m) {
    var grid = $('#dzKpiGrid'), foot = $('#dzPulseFoot');
    if (!grid) return;
    if (!m) {
      grid.innerHTML = '<div class="dz-kcard" style="grid-column:1/-1;cursor:default"><div class="dz-khead"><span class="dz-kico">' + icon('file') + '</span><div class="dz-ktitle"><b>Chưa tải được số liệu</b><small>Kiểm tra lại server preview rồi bấm “Nạp lại số liệu”.</small></div></div></div>';
      return;
    }
    var b = m.brief, r = m.reports, dayTop = (r.day.topDepts && r.day.topDepts[0]) || {};
    var cards = [
      {
        file: 'day', color: '#e7a15c', icon: 'sliders', title: 'Stock Correction',
        sub: 'Điều chỉnh tồn kho theo ngày & MTD', href: FILE_MAP.day.href,
        value: (b.sc.dayEmpty ? '—' : fullVnd(b.sc.day)), neg: (!b.sc.dayEmpty && b.sc.day < 0),
        note: (b.sc.dayEmpty ? ('Chưa có dữ liệu ngày ' + (b.sc.today || '')) : ('Ngày ' + (b.sc.today || b.sc.dayDate || m.dataAsOf))),
        rows: [
          ['MTD ' + (b.sc.mtdLabel || ''), fullVnd(b.sc.mtd), b.sc.mtd < 0 ? 'neg' : ''],
          ['Giao dịch ngày / MTD', (b.sc.dayEmpty ? '—' : fmtInt(b.sc.dayTrans)) + ' / ' + fmtInt(b.sc.mtdTrans)],
          ['Phòng ban phát sinh / MTD', (b.sc.dayEmpty ? '—' : b.sc.dayDepts) + ' / ' + b.sc.mtdDepts]
        ],
        footL: 'sc-data.json · ' + (b.sc.dayEmpty ? ('BY DAY trống · ' + (b.sc.today || '')) : (b.sc.today || b.sc.dayDate || m.dataAsOf)), footR: 'BY DAY · MTD'
      },
      {
        file: 'rpt18', color: '#7c9a92', icon: 'file', title: 'RPT18 Fillrate',
        sub: 'Item Line Fill Rate · kỳ ' + (m.rpt18Max || ''), href: FILE_MAP.rpt18.href,
        value: fmtInt(r.rpt18.lines) + ' dòng', note: moneyShort(r.rpt18.invoiceAmount) + ' hóa đơn',
        rows: [
          ['Tổng SL giao', fmtFlex(r.rpt18.qty) + ' SL'],
          ['Khách hàng · Mặt hàng', fmtInt(r.rpt18.customers) + ' KH · ' + fmtInt(r.rpt18.articles) + ' mã'],
          ['Invoice Amount (-VAT)', fullVnd(r.rpt18.invoiceAmount)],
          ['Fill Rate bản lưu trữ', fmtFlex(r.fillrate.fillRate) + '%']
        ],
        footL: 'RPT18 Fillrate · ' + (m.rpt18Max || ''), footR: 'Cập nhật ' + String(m.rpt18Updated || '').slice(0, 16)
      },
      {
        file: 'rpt18dash', color: '#d08a54', icon: 'grid', title: 'TOP 50 Sales',
        sub: 'Bán chạy ngày ' + (r.top50.date || ''), href: FILE_MAP.rpt18dash.href,
        value: moneyShort(r.top50.amount), note: r.top50.items + ' mặt hàng · ' + fmtFlex(r.top50.qty) + ' SL',
        rows: [
          ['Top 1 ngày', r.top50.topItem.name + ' (' + fmtFlex(r.top50.topItem.qty) + ' SL)'],
          ['Top 1 MTD', r.top50.mtdTopItem.name + ' · ' + moneyShort(r.top50.mtdTopItem.amount)],
          ['Hóa đơn kỳ · MTD', fmtInt(b.invoices.today) + ' · ' + fmtInt(b.invoices.mtd) + ' (' + b.invoices.mtdDays + ' ngày)'],
          ['Sales VAT cửa hàng', fullVnd(r.top50.storeSalesVat)]
        ],
        footL: 'sc-data.json · ' + (r.top50.date || ''), footR: 'TOP 50 · RPT18'
      },
      {
        file: 'day', color: '#c98245', icon: 'download', title: 'Minus Stock',
        sub: 'Trừ kho theo nhóm ngành · kỳ ' + (b.minus.period || ''), href: FILE_MAP.day.href,
        value: moneyShort(b.minus.dailyAmount), neg: b.minus.dailyAmount < 0, note: fmtFlex(b.minus.dailyStock, 1) + ' SL',
        rows: [
          ['Giá trị trừ trong ngày', fullVnd(b.minus.dailyAmount), b.minus.dailyAmount < 0 ? 'neg' : ''],
          ['Nhóm ngành · Phòng ban', b.minus.cats + ' · ' + b.minus.depts],
          ['Tồn kho T-1 (file chính)', moneyShort(b.minus.deptAmount)],
          ['Giá trị T-1', fullVnd(b.minus.deptAmount)]
        ],
        footL: 'sc-data.json · ' + (b.minus.period || ''), footR: 'Daily Minus Stock'
      },
      {
        file: 'day', color: '#d98ca6', icon: 'clock', title: 'Day Receive',
        sub: 'Hàng nhận trong ngày ' + (r.day.latest || ''), href: FILE_MAP.day.href,
        value: fmtFlex(r.day.rcvQty) + ' SL', note: fullVnd(r.day.amount) + ' giá trị nhận',
        rows: [
          ['Đơn · Dòng hàng · Mã hàng', r.day.orders + ' đơn · ' + r.day.orderLines + ' dòng · ' + r.day.articles + ' mã'],
          ['Phòng ban · NCC', r.day.depts + ' phòng ban · ' + r.day.suppliers + ' NCC'],
          ['Chênh lệch nhận', fmtFlex(r.day.diff) + ' SL'],
          ['Top phòng ban', String(dayTop.department || '').replace(/^\d+\s*/, '') + ' (' + fmtFlex(dayTop.rcv_qty) + ' SL)']
        ],
        footL: 'sc-data.json · ' + (r.day.latest || ''), footR: 'Orders Received'
      },
      {
        file: 'it', color: '#8f8cff', icon: 'file', title: 'Thiết bị & Vận hành',
        sub: 'BC Thiết bị IT + Tủ Thiết Bị', href: FILE_MAP.it.href,
        value: fmtInt(r.it.total) + ' thiết bị', note: r.it.deployed + ' đang sử dụng · ' + r.it.new + ' mới',
        rows: [
          ['Nhóm loại · Nhà cung cấp', r.it.categories + ' nhóm · ' + r.it.suppliers + ' NCC'],
          ['Tủ thiết bị', r.tu.items + ' mục · ' + fmtFlex(r.tu.qty) + ' SL'],
          ['Đơn vị tính', r.tu.units + ' đơn vị'],
          ['Tình trạng', 'Cập nhật ' + (r.it.updated || '19/10/2026') + ' · Tủ 31/08']
        ],
        footL: 'Bao-Cao-Thiet-Bi-IT-10050.html', footR: 'Tủ Thiết Bị · 26 mục'
      }
    ];
    grid.innerHTML = cards.map(pulseCard).join('');
    var chips = [
      { c: '#e7a15c', k: 'SC', v: (b.sc.dayEmpty ? (b.sc.today || m.dataAsOf) : (b.sc.today || b.sc.dayDate || m.dataAsOf)) },
      { c: '#7c9a92', k: 'RPT18', v: (m.rpt18Max || '') },
      { c: '#d98ca6', k: 'Fill Rate', v: fmtFlex(r.fillrate.fillRate) + '%' },
      { c: '#8f8cff', k: 'Thiết bị', v: (r.it.total || 0) + ' T.bị' },
      { c: '#d08a54', k: 'TOP 50', v: (r.top50.date || '') }
    ];
    if (foot) {
      foot.innerHTML = chips.map(function (x) {
        return '<span class="dz-pulse-chip"><i style="--pc:' + x.c + '"></i>' + esc(x.k) + ' <b>' + esc(x.v) + '</b></span>';
      }).join('') + '<span class="dz-pf-note">Tổng hợp lúc ' + esc(String(m.generated || '').slice(0, 16)) + ' · snapshot dữ liệu báo cáo</span>';
    }
  }
  function liveFor(fileId) {
    var m = METRICS;
    if (!m) return null;
    var b = m.brief, r = m.reports;
    if (fileId === 'day') {
      return { k: 'Stock Correction · ' + (b.sc.dayEmpty ? ('chưa có dữ liệu ngày ' + (b.sc.today || '')) : (b.sc.today || b.sc.dayDate || m.dataAsOf)),
        v: (b.sc.dayEmpty ? '—' : fullVnd(b.sc.day)) + ' / MTD ' + fullVnd(b.sc.mtd),
        s: (b.sc.dayEmpty ? 'BY DAY trống (Symphony chưa phát hành)' : (fmtInt(b.sc.dayTrans) + ' giao dịch ngày · ' + b.sc.dayDepts + ' phòng ban')) + ' · ' + fmtInt(b.sc.mtdTrans) + ' MTD · Minus ngày ' + moneyShort(b.minus.dailyAmount) + ' · ' + fmtInt(b.invoices.today) + ' hóa đơn' };
    }
    if (fileId === 'rpt18') {
      return { k: 'RPT18 Fillrate · ' + (m.rpt18Max || ''), v: fmtInt(r.rpt18.lines) + ' dòng · ' + fullVnd(r.rpt18.invoiceAmount),
        s: fmtFlex(r.rpt18.qty) + ' SL giao · ' + r.rpt18.customers + ' khách hàng · ' + r.rpt18.articles + ' mặt hàng · ' + r.rpt18.divisions + ' ngành hàng · ' + r.rpt18.departments + ' department' };
    }
    if (fileId === 'rpt18dash') {
      return { k: 'TOP 50 Sales · ' + (r.top50.date || ''), v: moneyShort(r.top50.amount) + ' / ' + fmtFlex(r.top50.qty) + ' SL',
        s: r.top50.items + ' mặt hàng · Top 1: ' + r.top50.topItem.name + ' · MTD ' + moneyShort(r.top50.mtdAmount) + ' · Sales VAT ' + fullVnd(r.top50.storeSalesVat) };
    }
    if (fileId === 'fillrate') {
      return { k: 'Fill Rate bản lưu trữ', v: fmtFlex(r.fillrate.fillRate) + '% · ' + fmtFlex(r.fillrate.delivered) + ' delivered',
        s: 'Sold ' + fmtFlex(r.fillrate.sold) + ' · ' + fmtInt(r.fillrate.articles) + ' mặt hàng · ' + fmtInt(r.fillrate.lines) + ' dòng · ' + r.fillrate.divisions + ' ngành hàng' };
    }
    if (fileId === 'it') {
      return { k: 'Báo cáo Thiết bị IT · ' + (r.it.updated || '19/10/2026'), v: fmtInt(r.it.total) + ' thiết bị · ' + r.it.deployed + ' đang dùng', s: r.it.new + ' mới thêm · ' + r.it.categories + ' nhóm loại · ' + r.it.suppliers + ' nhà cung cấp' };
    }
    if (fileId === 'tu') {
      return { k: 'Tủ Thiết Bị · 31/08/2026', v: r.tu.items + ' mục · ' + fmtFlex(r.tu.qty) + ' SL', s: r.tu.units + ' đơn vị tính · ' + r.day.depts + ' phòng ban đang nhận hàng trong ngày' };
    }
    return null;
  }
  function renderLbLive(f) {
    var box = $('#dzLbLive');
    if (!box) return;
    var info = liveFor(f.id);
    if (!info) { box.innerHTML = ''; return; }
    box.innerHTML = '<small>' + esc(info.k) + '</small><b>' + esc(info.v) + '</b><span>' + esc(info.s) + '</span>';
  }
  function applyMetrics(m) {
    METRICS = m;
    var b = m.brief, r = m.reports, inv = b.invoices;
    var salesEl = $('#dzSales'); if (salesEl) salesEl.textContent = compactVnd(b.sales.value);
    var salesMeta = $('#dzSalesMeta'); if (salesMeta) salesMeta.textContent = 'Invoice Amount (-VAT) · kỳ ' + String(b.sales.date || m.dataAsOf).slice(0, 5);
    var dd = $('#dzDataDate'); if (dd) dd.textContent = String(b.sales.date || m.dataAsOf).slice(0, 5);
    var invEl = $('#dzInv'); if (invEl) invEl.textContent = fmtInt(inv.today);
    var invDate = $('#dzInvDate'); if (invDate) invDate.textContent = String(inv.mtdTo || b.sales.date || '').slice(0, 5);
    var imeta = $('#dzInvMeta'); if (imeta) imeta.textContent = 'MTD ' + fmtInt(inv.mtd) + ' · ' + fmtInt(inv.customers) + ' KH · ' + fmtInt(inv.delivery) + ' địa chỉ giao';
    setNeg($('#dzSc'), b.sc.dayEmpty ? '—' : fullVnd(b.sc.day));
    var scmeta = $('#dzScMeta'); if (scmeta) scmeta.textContent = (b.sc.dayEmpty ? ('Chưa có dữ liệu ngày ' + (b.sc.today || '')) : (b.sc.dayDepts + ' phòng ban · ' + fmtInt(b.sc.dayTrans) + ' giao dịch')) + ' · MTD ' + (b.sc.mtdLabel || '');
    setNeg($('#dzMinus'), compactVnd(b.minus.dailyAmount));
    var mmeta = $('#dzMinusMeta'); if (mmeta) mmeta.textContent = b.minus.cats + ' nhóm ngành · ' + b.minus.depts + ' phòng ban · kỳ ' + (b.minus.period || '');
    var sub = $('#dzPulseSub'); if (sub) sub.textContent = 'SC · RPT18 Fillrate · TOP 50 · Minus · Day Receive · Thiết bị — kỳ ' + (m.dataAsOf || '') + (m.rpt18Max ? ' → ' + m.rpt18Max : '');
    renderPulse(m);
    var live = {
      day: 'SC ' + (b.sc.dayEmpty ? '—' : fullVnd(b.sc.day)) + ' · ' + fmtInt(inv.today) + ' HĐ',
      rpt18: fmtInt(r.rpt18.lines) + ' dòng · ' + compactVnd(r.rpt18.invoiceAmount),
      stockcheck: 'Kiểm thùng · barcode · HSD',
      tu: r.tu.items + ' mục · ' + fmtFlex(r.tu.qty) + ' SL',
      sop: '11 mục · 9 tài liệu'
    };
    Object.keys(live).forEach(function (id) { if (FILE_MAP[id]) FILE_MAP[id].liveMeta = live[id]; });
    renderRecent();
    renderFiles();
    if (state.lightbox.id && FILE_MAP[state.lightbox.id]) {
      renderLbDetails(FILE_MAP[state.lightbox.id]);
    }
  }
  var metricsLoading = false, metricsLastLoad = 0, metricsAutoStarted = false;
  function loadMetrics(force) {
    if (metricsLoading && !force) return;
    metricsLoading = true;
    var sec = $('#secPulse');
    if (force && sec) sec.classList.add('is-loading');
    // Luon them ?t= de khong bi cache CDN GitHub Pages (max-age=600)
    fetch('report-metrics.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (m) {
      metricsLoading = false;
      metricsLastLoad = Date.now();
      applyMetrics(m);
      if (sec) sec.classList.remove('is-loading');
      if (force) toast('Đã nạp lại số liệu báo cáo');
    }).catch(function () {
      metricsLoading = false;
      if (sec) sec.classList.remove('is-loading');
      if (!METRICS) renderPulse(null);
      if (force) toast('Không tải được report-metrics.json');
    });
  }
  // Tu dong lam moi so lieu Dossier moi 5 phut (giong cac dashboard khac)
  function startMetricsAutoRefresh() {
    if (metricsAutoStarted) return;
    metricsAutoStarted = true;
    var REFRESH_MS = 5 * 60 * 1000;
    setInterval(function () {
      if (document.hidden) return;
      loadMetrics(false);
    }, REFRESH_MS);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) return;
      if (!metricsLastLoad || Date.now() - metricsLastLoad >= REFRESH_MS) loadMetrics(false);
    });
    window.addEventListener('online', function () { loadMetrics(false); });
  }

  /* --------------------------------------------------------------------------
     EVENTS
     -------------------------------------------------------------------------- */
  function closeTopmost() {
    var cmdk = $('#dzCmdk'), share = $('#dzShareModal'), lb = $('#dzLightbox'), dr = $('#dzDrawer'), win = $('#dzWindow');
    if (cmdk && cmdk.classList.contains('on')) { closeCmdk(); return true; }
    if (share && share.classList.contains('on')) { closeShare(); return true; }
    if (lb && lb.classList.contains('on')) { closeLightbox(); return true; }
    if (dr && dr.classList.contains('on')) { closeDrawer(); return true; }
    if (win && win.classList.contains('dz-menu-open')) { closeMenu(); return true; }
    return false;
  }

  function bind() {
    /* theme */
    var tb = $('#dzThemeBtn');
    if (tb) tb.addEventListener('click', function () { setTheme(currentTheme() === 'dark' ? 'light' : 'dark'); });
    updateThemeButton();
    var sideToggle = $('#dzSideToggle');
    if (sideToggle) sideToggle.addEventListener('click', toggleSidebar);
    var musicBtn = $('#dzMusicBtn');
    if (musicBtn) musicBtn.addEventListener('click', function () { if (window.__dzToggleMusic) window.__dzToggleMusic(); });
    var dock = $('#dzDock');
    if (dock) dock.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dock]');
      if (!b) return;
      var k = b.getAttribute('data-dock');
      if (k === 'home') showView('home');
      else if (k === 'gallery') showView('gallery');
      else if (k === 'open') openDayReport();
      else if (k === 'music') { if (window.__dzToggleMusic) window.__dzToggleMusic(); }
      else if (k === 'theme') setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
      else if (k === 'share') openShare('day');
      else toast('FSD50 · Trực ca · Store 10050');
    });

    /* topbar */
    var mb = $('#dzMenuBtn');
    if (mb) mb.addEventListener('click', function () { var w = $('#dzWindow'); if (!w) return; if (w.classList.contains('dz-menu-open')) closeMenu(); else openMenu(); });
    var sb = $('#dzSbScrim');
    if (sb) sb.addEventListener('click', closeMenu);
    var search = $('#dzSearchBtn');
    if (search) search.addEventListener('click', openCmdk);
    var shareBtn = $('#dzShareBtn');
    if (shareBtn) shareBtn.addEventListener('click', function () { openShare('day'); });
    var heroShare = $('#dzHeroShare');
    if (heroShare) heroShare.addEventListener('click', function () { openShare('day'); });
    var galShare = $('#dzGalleryShare');
    if (galShare) galShare.addEventListener('click', function () { openShare('day'); });
    var viewBtn = $('#dzViewBtn');
    if (viewBtn) viewBtn.addEventListener('click', function () {
      state.compact = !state.compact;
      $('#dzWindow').classList.toggle('is-compact', state.compact);
      var use = $('#dzViewIcon use');
      if (use) use.setAttribute('href', state.compact ? '#i-list' : '#i-grid');
      toast(state.compact ? 'Đã thu gọn danh sách' : 'Đã mở rộng danh sách');
    });
    var back = $('#dzBackBtn');
    if (back) back.addEventListener('click', function () {
      if (closeTopmost()) return;
      fadeNavigate(FILE_MAP.day.href);
    });
    var ws = $('#dzWorkspace');
    if (ws) ws.addEventListener('click', function () { openDayReport(); });
    var um = $('#dzUserMore');
    if (um) um.addEventListener('click', function () { toast('FSD50 · Quản trị viên'); });
    var nf = $('#dzNewFolder');
    if (nf) nf.addEventListener('click', function () { toast('Tạo thư mục mới sẽ khả dụng khi nối máy chủ'); });
    var nf2 = $('#dzFoldersNew');
    if (nf2) nf2.addEventListener('click', function () { toast('Tạo thư mục mới sẽ khả dụng khi nối máy chủ'); });
    var pr = $('#dzPulseRefresh');
    if (pr) pr.addEventListener('click', function () { loadMetrics(true); });

    /* sidebar nav */
    $$('.dz-nav-item').forEach(function (b) {
      b.addEventListener('click', function () { handleNav(b.getAttribute('data-nav')); });
    });
    var tree = $('#dzTree');
    if (tree) {
      tree.addEventListener('click', function (e) {
        var tg = e.target.closest('[data-tree-toggle]');
        if (tg) {
          e.stopPropagation();
          var fid = tg.getAttribute('data-tree-toggle');
          state.expanded[fid] = !state.expanded[fid];
          renderTree();
          return;
        }
        var file = e.target.closest('.dz-tree-file');
        if (file) {
          e.stopPropagation();
          var id = file.getAttribute('data-file');
          if (state.drawerFolder) closeDrawer();
          closeMenu();
          openPreview(id);
          return;
        }
        var row = e.target.closest('.dz-tree-row');
        if (row) {
          e.stopPropagation();
          openDrawer(row.getAttribute('data-folder'));
        }
      });
    }
    var labels = $('.dz-labels');
    if (labels) {
      labels.addEventListener('click', function (e) {
        var b = e.target.closest('[data-label]');
        if (!b) return;
        var k = b.getAttribute('data-label');
        showView('home', { keepNav: true });
        setNav('home');
        if (k === 'all') { setFileFilter('all'); scrollToId('secFiles'); }
        else if (k === 'review') { setFileFilter('daily'); scrollToId('secFiles'); toast('Đã lọc: Cần xem lại (nhóm Báo cáo)'); }
        else { setFileFilter('starred'); scrollToId('secFiles'); toast('Đã lọc: Đã chốt / đánh dấu'); }
      });
    }

    /* filter pills */
    var ff = $('#dzFileFilters');
    if (ff) ff.addEventListener('click', function (e) {
      var p = e.target.closest('[data-filter]');
      if (!p) return;
      setFileFilter(p.getAttribute('data-filter'));
      setNav('home');
    });
    var gf = $('#dzGalleryFilters');
    if (gf) gf.addEventListener('click', function (e) {
      var p = e.target.closest('[data-gfilter]');
      if (!p) return;
      setGalleryFilter(p.getAttribute('data-gfilter'));
    });
    $$('[data-goto]').forEach(function (b) {
      b.addEventListener('click', function () { showView(b.getAttribute('data-goto')); });
    });

    /* drawer */
    var dc = $('#dzDrawerClose');
    if (dc) dc.addEventListener('click', closeDrawer);
    var ds = $('#dzDrawerScrim');
    if (ds) ds.addEventListener('click', closeDrawer);

    /* gallery slider */
    var range = $('#dzWallRange');
    if (range) range.addEventListener('input', function () { setWallTile(Number(range.value)); });
    var minus = $('#dzWallMinus');
    if (minus) minus.addEventListener('click', function () { setWallTile(state.wallTile - 20); });
    var plus = $('#dzWallPlus');
    if (plus) plus.addEventListener('click', function () { setWallTile(state.wallTile + 20); });

    /* delegated document clicks */
    document.addEventListener('click', function (e) {
      var star = e.target.closest('[data-star]');
      if (star) {
        e.preventDefault();
        e.stopPropagation();
        toggleStar(star.getAttribute('data-star'));
        return;
      }
      if (e.target.closest('#dzCmdk')) return;
      if (e.target.closest('[data-stop]')) return;
      var file = e.target.closest('[data-file]');
      if (file) {
        if (file.closest('#dzCmdk') || file.closest('#dzLbStrip')) { /* strip handled by click below in capture? no; let openPreview handle */ }
        openPreview(file.getAttribute('data-file'));
        return;
      }
      var folder = e.target.closest('[data-folder]');
      if (folder && !folder.closest('.dz-tree-folder') && !folder.closest('#dzDrawer')) {
        openDrawer(folder.getAttribute('data-folder'));
        return;
      }
    });

    /* lightbox static controls */
    var lbClose = $('#dzLbClose');
    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    var lbPrev = $('#dzLbPrev');
    if (lbPrev) lbPrev.addEventListener('click', function () { stepPreview(-1); });
    var lbNext = $('#dzLbNext');
    if (lbNext) lbNext.addEventListener('click', function () { stepPreview(1); });
    var lbStar = $('#dzLbStar');
    if (lbStar) lbStar.addEventListener('click', function () { if (state.lightbox.id) toggleStar(state.lightbox.id); });
    var lbShare = $('#dzLbShare');
    if (lbShare) lbShare.addEventListener('click', function () { if (state.lightbox.id) openShare(state.lightbox.id); });
    var lbMore = $('#dzLbMore');
    if (lbMore) lbMore.addEventListener('click', function () { if (state.lightbox.id) openShare(state.lightbox.id); });
    var lbDl = $('#dzLbDl');
    if (lbDl) lbDl.addEventListener('click', function () {
      var f = currentFile();
      toast('Đang chuẩn bị tải: ' + f.file);
    });
    var lbZoomIn = $('#dzLbZoomIn');
    if (lbZoomIn) lbZoomIn.addEventListener('click', function () { state.lightbox.zoom = Math.min(1.8, +(state.lightbox.zoom + 0.1).toFixed(2)); applyZoom(); });
    var lbZoomOut = $('#dzLbZoomOut');
    if (lbZoomOut) lbZoomOut.addEventListener('click', function () { state.lightbox.zoom = Math.max(0.8, +(state.lightbox.zoom - 0.1).toFixed(2)); applyZoom(); });
    $$('.dz-lbtab').forEach(function (b) {
      b.addEventListener('click', function () { setLbTab(b.getAttribute('data-lbtab')); });
    });
    var lb = $('#dzLightbox');
    if (lb) lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });

    /* comments */
    var cbox = $('#dzComments');
    if (cbox) cbox.addEventListener('click', function (e) {
      if (!state.lightbox.id) return;
      var arr = getComments(state.lightbox.id);
      var like = e.target.closest('[data-cmt-like]');
      if (like) {
        var i = Number(like.getAttribute('data-cmt-like'));
        if (arr[i]) { arr[i].liked = !arr[i].liked; saveAllComments(); renderComments(); }
        return;
      }
      var rep = e.target.closest('[data-cmt-reply]');
      if (rep) {
        var j = Number(rep.getAttribute('data-cmt-reply'));
        var inp = $('#dzCmtInput');
        if (inp && arr[j]) { inp.value = '@' + arr[j].author + ' '; inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
        return;
      }
      var pin = e.target.closest('[data-cmt-pin]');
      if (pin) {
        var k = Number(pin.getAttribute('data-cmt-pin'));
        if (arr[k]) { arr[k].pinned = !arr[k].pinned; saveAllComments(); renderComments(); }
      }
    });
    var send = $('#dzCmtSend');
    function sendComment() {
      if (!state.lightbox.id) return;
      var inp = $('#dzCmtInput');
      if (!inp) return;
      var text = inp.value.trim();
      if (!text) { toast('Hãy nhập nội dung bình luận'); inp.focus(); return; }
      var arr = getComments(state.lightbox.id);
      arr.push({
        id: 'c' + Date.now(), author: 'Bạn', ini: 'B', av: '#b0673a', time: 'vừa xong',
        pinned: !!state.pinNext, text: text
      });
      saveAllComments();
      inp.value = '';
      state.pinNext = false;
      var pinBtn = $('#dzCmtPin');
      if (pinBtn) pinBtn.classList.remove('on');
      renderComments();
      var box = $('#dzComments');
      if (box) box.scrollTop = box.scrollHeight;
      toast('Đã đăng bình luận');
    }
    if (send) send.addEventListener('click', sendComment);
    var pinBtn = $('#dzCmtPin');
    if (pinBtn) pinBtn.addEventListener('click', function () {
      state.pinNext = !state.pinNext;
      pinBtn.classList.toggle('on', state.pinNext);
      toast(state.pinNext ? 'Bình luận tiếp theo sẽ được ghim' : 'Đã bỏ chế độ ghim');
    });
    var cinput = $('#dzCmtInput');
    if (cinput) cinput.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); sendComment(); }
    });

    /* share */
    var sc = $('#dzShareClose');
    if (sc) sc.addEventListener('click', closeShare);
    var sd = $('#dzShareDone');
    if (sd) sd.addEventListener('click', function () { closeShare(); toast('Đã lưu quyền chia sẻ'); });
    var sm = $('#dzShareModal');
    if (sm) sm.addEventListener('click', function (e) { if (e.target === sm) closeShare(); });
    var people = $('#dzSharePeople');
    if (people) {
      people.addEventListener('click', function (e) {
        var chk = e.target.closest('[data-check]');
        if (!chk) return;
        var id = chk.getAttribute('data-check');
        var p = PEOPLE.filter(function (x) { return x.id === id; })[0];
        if (!p) return;
        p.allowed = !p.allowed;
        renderSharePeople();
      });
      people.addEventListener('change', function (e) {
        var sel = e.target.closest('.dz-role');
        if (!sel) return;
        var p = PEOPLE.filter(function (x) { return x.id === sel.getAttribute('data-role'); })[0];
        if (p) { p.role = sel.value; toast(p.name + ': ' + (p.role === 'edit' ? 'Có thể chỉnh sửa' : 'Có thể xem')); }
      });
    }
    var sw = $('#dzShareToggle');
    if (sw) sw.addEventListener('click', function () {
      state.share.linkOn = !state.share.linkOn;
      sw.classList.toggle('on', state.share.linkOn);
      sw.setAttribute('aria-checked', state.share.linkOn ? 'true' : 'false');
    });
    var cpb = $('#dzShareCopy'), cpb2 = $('#dzShareCopy2');
    if (cpb) cpb.addEventListener('click', copyShareLink);
    if (cpb2) cpb2.addEventListener('click', copyShareLink);

    /* command palette */
    var cmdk = $('#dzCmdk');
    if (cmdk) cmdk.addEventListener('click', function (e) { if (e.target === cmdk) closeCmdk(); });
    var cin = $('#dzCmdkInput');
    if (cin) {
      cin.addEventListener('input', function () { state.cmdk.index = 0; renderCmdk(cin.value); });
      cin.addEventListener('keydown', function (e) {
        var n = state.cmdk.items.length;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (n) { state.cmdk.index = (state.cmdk.index + 1) % n; updateCmdkSel(true); }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (n) { state.cmdk.index = (state.cmdk.index - 1 + n) % n; updateCmdkSel(true); }
        } else if (e.key === 'Enter') {
          e.preventDefault();
          runCmdk(state.cmdk.index);
        } else if (e.key === 'Escape') {
          e.preventDefault();
          closeCmdk();
        }
      });
    }
    var clist = $('#dzCmdkList');
    if (clist) {
      clist.addEventListener('click', function (e) {
        var it = e.target.closest('[data-cmdk]');
        if (!it) return;
        runCmdk(Number(it.getAttribute('data-cmdk')));
      });
      clist.addEventListener('mouseover', function (e) {
        var it = e.target.closest('[data-cmdk]');
        if (!it) return;
        var idx = Number(it.getAttribute('data-cmdk'));
        if (idx !== state.cmdk.index) { state.cmdk.index = idx; updateCmdkSel(false); }
      });
    }

    /* keyboard */
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        var ov = $('#dzCmdk');
        if (ov && ov.classList.contains('on')) closeCmdk(); else openCmdk();
        return;
      }
      if (e.key === 'Escape') {
        if (closeTopmost()) { e.preventDefault(); }
        return;
      }
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
      var lb = $('#dzLightbox');
      if (lb && lb.classList.contains('on') && !typing) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); stepPreview(-1); return; }
        if (e.key === 'ArrowRight') { e.preventDefault(); stepPreview(1); return; }
      }
      if ((e.key === 'Enter' || e.key === ' ') && !typing) {
        var act = e.target.closest && e.target.closest('.dz-card,.dz-photo,.dz-kcard,.dz-tree-row,tr[data-file]');
        if (act) {
          e.preventDefault();
          if (act.classList.contains('dz-tree-row')) openDrawer(act.getAttribute('data-folder'));
          else if (act.getAttribute('data-file')) openPreview(act.getAttribute('data-file'));
        }
      }
    });

    /* deep link #share=id */
    if (location.hash && location.hash.indexOf('#share=') === 0) {
      var sid = decodeURIComponent(location.hash.slice(7));
      if (FILE_MAP[sid]) setTimeout(function () { openShare(sid); }, 350);
    } else if (location.hash && location.hash.indexOf('#file=') === 0) {
      var fid = decodeURIComponent(location.hash.slice(6));
      if (FILE_MAP[fid]) setTimeout(function () { openPreview(fid); }, 350);
    }
  }

  /* --------------------------------------------------------------------------
     INIT
     -------------------------------------------------------------------------- */
  function ensurePeachFall() {
    if (window.fsPeachFall) { window.fsPeachFall.start(); return; }
    if (document.querySelector('script[data-peach-fall]')) return;
    var s = document.createElement('script');
    s.src = 'theme/peach-fall.js';
    s.setAttribute('data-peach-fall', '1');
    s.onload = function () { if (window.fsPeachFall) window.fsPeachFall.start(); };
    document.body.appendChild(s);
  }
  function init() {
    ensurePeachFall();
    var savedCollapsed = false;
    try { savedCollapsed = localStorage.getItem('fsd_dossier_side_collapsed') === '1'; } catch (e) {}
    applySidebarCollapsed(savedCollapsed, false);
    renderTree();
    renderRecent();
    renderFolders();
    renderFiles();
    renderGallery();
    updateStarCounts();
    var win = $('#dzWindow');
    var dockNode = $('#dzDock');
    if (win && dockNode && dockNode.parentNode !== win) win.appendChild(dockNode);
    if (win) win.setAttribute('data-view', state.view);
    bind();
    setupSmoothNav();
    initMusic();
    loadMetrics(false);
    startMetricsAutoRefresh();
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      /* noop — CSS handles animations */
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
