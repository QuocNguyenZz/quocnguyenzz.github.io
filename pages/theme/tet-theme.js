/* ============================================================================
   FSD50 · TẾT ĐINH MÙI 2027 — theme script
   - Thay chữ theme Noel -> Xuân Đinh Mùi 2027 / hoa mai & hoa đào
   - Canvas cánh hoa rơi (mai vàng + đào hồng)
   - Gắn lớp trang trí cành mai/đào nếu trang chưa có
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;

  /* ---------- theme attributes ---------- */
  function markTheme() {
    try {
      var p = (location.pathname || '').toLowerCase();
      var t = (document.title || '').toLowerCase();
      if (p.indexOf('sop_handbook') >= 0 || t.indexOf('sop handbook') >= 0) docEl.setAttribute('data-sop', 'handbook');
      if (p.indexOf('sop_tree') >= 0 || t.indexOf('hệ thống sop') >= 0 || t.indexOf('sop & wi') >= 0) docEl.setAttribute('data-sop', 'tree');
    } catch (e) {}
  }
  markTheme();

  /* ---------- text replacement ---------- */
  var REPL = [
    ['Christmas 2026', 'Xuân Đinh Mùi 2027'],
    ['MERRY CHRISTMAS', 'XUÂN ĐINH MÙI 2027'],
    ['Merry Christmas', 'Xuân Đinh Mùi 2027'],
    ['Giáng sinh 2026', 'Xuân Đinh Mùi 2027'],
    ['Giáng Sinh 2026', 'Xuân Đinh Mùi 2027'],
    ['Báo cáo Giáng sinh', 'Báo cáo Xuân'],
    ['Bật/tắt nhạc Noel', 'Bật/tắt nhạc Tết 2027'],
    ['Nhạc Noel', 'Nhạc Tết 2027'],
    ['NHẠC NOEL', 'NHẠC TẾT 2027'],
    ['Nhac Noel', 'Nhac Tet 2027'],
    ['Nhạc Xuân', 'Nhạc Tết 2027'],
    ['Christmas', 'Xuân Đinh Mùi'],
    ['Noel', 'Xuân'],
    ['NOEL', 'XUÂN'],
    ['🎄', '🌸'],
    ['🌲', '🌸'],
    ['🎅', '🐐'],
    ['⛄', '🌸'],
    ['🐇', '🌸'],
    ['🌕', '🌸']
  ];

  function replaceText(txt) {
    if (!txt || typeof txt !== 'string') return txt;
    if (txt.indexOf('fds') >= 0 || txt.length > 4000) return txt;
    var out = txt;
    for (var i = 0; i < REPL.length; i++) {
      if (out.indexOf(REPL[i][0]) >= 0) out = out.split(REPL[i][0]).join(REPL[i][1]);
    }
    return out;
  }

  function walkText(root) {
    if (!root) return;
    try {
      if (root.nodeType === 3) {
        var v = replaceText(root.nodeValue);
        if (v !== root.nodeValue) root.nodeValue = v;
        return;
      }
      if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
      if (root.nodeType === 1) {
        var tag = (root.tagName || '').toLowerCase();
        if (tag === 'script' || tag === 'style' || tag === 'textarea' || tag === 'noscript') return;
        // attributes
        ['title', 'aria-label', 'placeholder', 'alt', 'content'].forEach(function (att) {
          var val = root.getAttribute && root.getAttribute(att);
          if (val) {
            var nv = replaceText(val);
            if (nv !== val) root.setAttribute(att, nv);
          }
        });
      }
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
      var n, list = [];
      while ((n = w.nextNode())) list.push(n);
      for (var i = 0; i < list.length; i++) {
        var tx = replaceText(list[i].nodeValue);
        if (tx !== list[i].nodeValue) list[i].nodeValue = tx;
      }
    } catch (e) {}
  }

  function applyText() {
    if (document.title) {
      var nt = replaceText(document.title);
      if (nt !== document.title) document.title = nt;
    }
    var metas = document.querySelectorAll('meta[name="description"]');
    for (var i = 0; i < metas.length; i++) {
      var c = metas[i].getAttribute('content');
      if (c) metas[i].setAttribute('content', replaceText(c));
    }
    walkText(document.body);
    // logo cây thông -> hoa mai/đào; empty state -> dê Thoe
    var logos = document.querySelectorAll('.sidebar .logo-box, .sb-head .logo-box, .logo-box');
    for (var j = 0; j < logos.length; j++) {
      if (!logos[j].children.length) logos[j].textContent = '🌸';
    }
    var empty = document.querySelector('#emptyState .icon');
    if (empty) empty.textContent = '🐐';
    var mn = document.querySelector('.dex-empty') || document.querySelector('.d-empty');
    if (mn) {}
  }

  /* ---------- decorative background ---------- */
  function ensureDeco() {
    if (document.querySelector('.tet-bg-deco')) return;
    var d = document.createElement('div');
    d.className = 'tet-bg-deco';
    d.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(d, document.body.firstChild);
  }

  /* ---------- hoa rơi (petals canvas) ---------- */
  function petals() {
    try {
      // Trang đã có skin Dossier dùng peach-fall.js nhẹ hơn — không tạo canvas Noel thứ 2
      if (document.documentElement.getAttribute('data-dossier') === '1') return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (document.querySelector('canvas.tet-petals')) return;
      var c = document.createElement('canvas');
      c.className = 'tet-petals';
      c.setAttribute('aria-hidden', 'true');
      document.body.appendChild(c);
      var ctx = c.getContext('2d');
      if (!ctx) return;
      var W = 0, H = 0, dpr = 1, parts = [];
      var COLORS = [
        ['#F7B6CA', '#F18CAE'], ['#FFD0DD', '#F6A6C0'], ['#FFE6A8', '#F5C24C'],
        ['#FFEEC2', '#F7CB63'], ['#FFF0F5', '#F7B6CA'], ['#F28FAF', '#E36F96']
      ];
      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 1.6);
        W = window.innerWidth; H = window.innerHeight;
        c.width = Math.max(1, Math.floor(W * dpr));
        c.height = Math.max(1, Math.floor(H * dpr));
        c.style.width = W + 'px';
        c.style.height = H + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var target = W < 700 ? 13 : (W < 1100 ? 20 : 27);
        while (parts.length < target) parts.push(mk(true));
        parts.length = target;
      }
      function mk(anyY) {
        var col = COLORS[Math.floor(Math.random() * COLORS.length)];
        return {
          x: Math.random() * W,
          y: anyY ? Math.random() * H : -20,
          s: 4.5 + Math.random() * 6.5,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.02,
          vy: 0.22 + Math.random() * 0.45,
          ph: Math.random() * Math.PI * 2,
          sw: 0.25 + Math.random() * 0.55,
          a: 0.45 + Math.random() * 0.35,
          col: col,
          flower: Math.random() < 0.14
        };
      }
      function drawFlower(pt) {
        var s = pt.s;
        for (var i = 0; i < 5; i++) {
          ctx.save();
          ctx.rotate((Math.PI * 2 / 5) * i);
          ctx.beginPath();
          ctx.ellipse(0, -s * 0.72, s * 0.42, s * 0.78, 0, 0, Math.PI * 2);
          ctx.fillStyle = pt.col[0];
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.26, 0, Math.PI * 2);
        ctx.fillStyle = pt.col[1];
        ctx.fill();
      }
      function drawPetal(pt) {
        var s = pt.s;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.92, -s * 0.45, s * 0.78, s * 0.62, 0, s);
        ctx.bezierCurveTo(-s * 0.78, s * 0.62, -s * 0.92, -s * 0.45, 0, -s);
        ctx.closePath();
        var g = ctx.createLinearGradient(0, -s, 0, s);
        g.addColorStop(0, pt.col[0]);
        g.addColorStop(1, pt.col[1]);
        ctx.fillStyle = g;
        ctx.fill();
      }
      var last = 0;
      function frame(ts) {
        if (document.hidden) { last = ts; requestAnimationFrame(frame); return; }
        var dt = Math.min(40, ts - last || 16); last = ts;
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < parts.length; i++) {
          var p = parts[i];
          p.y += p.vy * dt * 0.06;
          p.ph += 0.012 * dt * 0.06;
          p.x += Math.sin(p.ph) * p.sw * dt * 0.06;
          p.rot += p.vr * dt * 0.06 + Math.sin(p.ph) * 0.002;
          if (p.y > H + 24) {
            p.y = -20; p.x = Math.random() * W;
          }
          if (p.x < -24) p.x = W + 20; else if (p.x > W + 24) p.x = -20;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.a;
          if (p.flower) ctx.scale(0.85, 0.85);
          if (p.flower) drawFlower(p); else drawPetal(p);
          ctx.restore();
        }
        requestAnimationFrame(frame);
      }
      resize();
      window.addEventListener('resize', resize);
      requestAnimationFrame(frame);
    } catch (e) {}
  }

  function run() {
    markTheme();
    ensureDeco();
    applyText();
    petals();
    // trang Dossier đã có CSS/JS riêng: không quét lại toàn bộ DOM nhiều lần (gây giật)
    if (docEl.getAttribute('data-dossier') !== '1') {
      setTimeout(applyText, 600);
      setTimeout(applyText, 2000);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
