/* ============================================================================
   LANDING · Bộ đếm ngược tới Tết Ta 06/02/2027 (mùng 1 Tết Đinh Mùi)
   Mốc giờ Việt Nam (UTC+7): 2027-02-06T00:00:00+07:00
   ========================================================================== */
(function () {
  'use strict';
  var TARGET = new Date('2027-02-06T00:00:00+07:00').getTime();
  var elD = document.getElementById('tetD');
  var elH = document.getElementById('tetH');
  var elM = document.getElementById('tetM');
  var elS = document.getElementById('tetS');
  var note = document.getElementById('tetTargetNote');
  if (!elD || !elH || !elM || !elS) return;

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function tick() {
    var now = Date.now();
    var diff = TARGET - now;
    if (diff <= 0) {
      elD.textContent = '00'; elH.textContent = '00'; elM.textContent = '00'; elS.textContent = '00';
      if (note) note.textContent = '🎉 Chúc mừng Xuân Đinh Mùi 2027 — Tết Ta đã đến!';
      return;
    }
    var sec = Math.floor(diff / 1000);
    var d = Math.floor(sec / 86400);
    var h = Math.floor((sec % 86400) / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    elD.textContent = pad(d);
    elH.textContent = pad(h);
    elM.textContent = pad(m);
    elS.textContent = pad(s);
  }
  tick();
  setInterval(tick, 1000);
})();
