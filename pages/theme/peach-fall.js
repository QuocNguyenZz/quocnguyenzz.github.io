/* Hoa đào rơi — canvas nhẹ: sprite cache + ~30fps + ít cánh, không gây giật khi cuộn/chuyển trang */
(function () {
  'use strict';
  function start() {
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (document.querySelector('canvas.dz-peach-petals')) return;
      var c = document.createElement('canvas');
      c.className = 'dz-peach-petals';
      c.setAttribute('aria-hidden', 'true');
      document.body.appendChild(c);
      var ctx = c.getContext('2d', { alpha: true });
      if (!ctx) return;

      var COLORS = [
        ['#FFE3E8', '#F4A8BC'], ['#FBD3DC', '#E7829F'], ['#FDEAE2', '#F1BEAA'],
        ['#F9C5D2', '#DE7C99'], ['#FFF1EC', '#F4C5BA'], ['#F7B4C3', '#E28BA3']
      ];
      var SPR = 64;
      function makeSprite(col, flower) {
        var s = document.createElement('canvas');
        s.width = SPR; s.height = SPR;
        var g = s.getContext('2d');
        g.translate(SPR / 2, SPR / 2);
        var r = 22;
        function petalPath() {
          g.beginPath();
          g.moveTo(0, -r);
          g.bezierCurveTo(r * 0.93, -r * 0.42, r * 0.72, r * 0.68, 4, r * 0.95);
          g.bezierCurveTo(-r * 0.72, r * 0.68, -r * 0.93, -r * 0.42, 0, -r);
          g.closePath();
        }
        if (flower) {
          for (var i = 0; i < 5; i++) {
            g.save(); g.rotate((Math.PI * 2 / 5) * i);
            g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.38, r * 0.66, 0, 0, Math.PI * 2);
            g.fillStyle = col[0]; g.fill();
            g.restore();
          }
          g.beginPath(); g.arc(0, 0, r * 0.24, 0, Math.PI * 2); g.fillStyle = col[1]; g.fill();
          g.beginPath(); g.arc(0, 0, r * 0.11, 0, Math.PI * 2); g.fillStyle = '#F3C267'; g.fill();
        } else {
          petalPath();
          var grad = g.createLinearGradient(0, -r, 0, r);
          grad.addColorStop(0, col[0]); grad.addColorStop(1, col[1]);
          g.fillStyle = grad; g.fill();
          g.beginPath(); g.moveTo(0, -r * 0.6); g.quadraticCurveTo(r * 0.12, 0, 0, r * 0.7);
          g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1.1; g.stroke();
        }
        return s;
      }
      var sprites = [];
      for (var ci = 0; ci < COLORS.length; ci++) {
        sprites.push({ petal: makeSprite(COLORS[ci], false), flower: makeSprite(COLORS[ci], true) });
      }

      var W = 0, H = 0, parts = [];
      function resize() {
        W = window.innerWidth; H = window.innerHeight;
        c.width = Math.max(1, W);
        c.height = Math.max(1, H);
        c.style.width = W + 'px';
        c.style.height = H + 'px';
        var target = W < 700 ? 7 : (W < 1100 ? 10 : 14);
        while (parts.length < target) parts.push(mk(true));
        parts.length = target;
      }
      function mk(anyY) {
        var ci = Math.floor(Math.random() * sprites.length);
        return {
          x: Math.random() * W,
          y: anyY ? Math.random() * H : -26,
          s: 9 + Math.random() * 11,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.018,
          vy: 9 + Math.random() * 22,
          vx: (Math.random() - 0.5) * 10,
          ph: Math.random() * Math.PI * 2,
          sw: 10 + Math.random() * 20,
          a: 0.45 + Math.random() * 0.33,
          flower: Math.random() < 0.18,
          spr: sprites[ci]
        };
      }
      var last = 0;
      function frame(ts) {
        requestAnimationFrame(frame);
        if (document.hidden) { last = ts; return; }
        if (!last) last = ts;
        var dtms = ts - last;
        if (dtms < 32) return; // ~30fps
        last = ts;
        var dt = Math.min(48, dtms) / 1000;
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < parts.length; i++) {
          var p = parts[i];
          p.y += p.vy * dt;
          p.ph += 0.9 * dt;
          p.x += (p.vx + Math.sin(p.ph) * p.sw) * dt;
          p.rot += (p.vr + Math.sin(p.ph) * 0.004) * dt * 4;
          if (p.y > H + 28) { p.y = -26; p.x = Math.random() * W; }
          if (p.x < -32) p.x = W + 22; else if (p.x > W + 32) p.x = -22;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.a;
          var spr = p.flower ? p.spr.flower : p.spr.petal;
          var sz = p.s * (p.flower ? 1.18 : 1.0);
          ctx.drawImage(spr, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        }
      }
      resize();
      var rt = null;
      window.addEventListener('resize', function () {
        if (rt) clearTimeout(rt);
        rt = setTimeout(resize, 140);
      });
      requestAnimationFrame(frame);
    } catch (e) {}
  }
  window.fsPeachFall = { start: start };
})();
