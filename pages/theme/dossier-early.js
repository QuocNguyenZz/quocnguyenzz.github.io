/* ============================================================================
   FSD50 · Dossier — nạp sớm trong <head> (chạy trước khi vẽ nội dung)
   - Đặt sẵn data-theme / data-dossier / trạng thái thu gọn sidebar để trang
     không bị đổi màu / đổi kích thước sau khi JS cuối trang chạy (gây giật).
   - Với trang báo cáo: thêm .dzr-preload để ẩn .wrap tới khi dữ liệu render xong
     (tránh bảng co giãn / nhảy dòng lúc vào trang).
   - Landing Tết của trang chính (không ?enter=1 hoặc ?tet=1): giữ nguyên.
   ========================================================================== */
(function () {
  'use strict';
  var d = document.documentElement;
  try {
    var p = (location.pathname || '');
    try { p = decodeURIComponent(p); } catch (e) {}
    p = p.toLowerCase();
    var q = location.search || '';
    var isMain = /day receive detail report\.html$/.test(p);
    var isTet = /[?&]tet=1(?:&|$)/.test(q);
    var enter = /[?&]enter=1(?:&|$)/.test(q);
    if (isTet || (isMain && !enter)) {
      d.setAttribute('data-dossier-keep-tet', '1');
      return;
    }
    var t = 'dark';
    try { t = localStorage.getItem('fsd_dossier_theme') === 'light' ? 'light' : 'dark'; } catch (e) {}
    d.setAttribute('data-theme', t);
    d.setAttribute('data-dossier', '1');
    d.setAttribute('data-dz-report-theme', t);
    try {
      if (localStorage.getItem('fsd_report_side_collapsed') === '1') d.classList.add('dzr-side-collapsed');
    } catch (e) {}
    d.classList.add('dzr-preload');
    // an toàn: nếu vì lý do gì dossier-reports.js không chạy, vẫn mở nội dung
    window.setTimeout(function () { d.classList.remove('dzr-preload'); }, 6000);
  } catch (e) {}
})();
