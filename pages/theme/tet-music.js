/* ============================================================================
   FSD50 · Nhạc Tết — phát chính thức từ YouTube
   Bài: "Long Phụng Sum Vầy" — Đạt G ft. Hoàng Mỹ Duyên x Hồng Phương
   Video: https://www.youtube.com/watch?v=sYZ-J4IiIPs
   Dùng YouTube IFrame Player API (không tải/trích xuất file nhạc).
   Đồng bộ trạng thái bật/tắt + vị trí phát qua localStorage (fsd50_music).
   ========================================================================== */
(function () {
  'use strict';
  if (window.FSDMusic) return;
  var VIDEO_ID = 'sYZ-J4IiIPs';
  var TITLE = 'Long Phụng Sum Vầy — Đạt G ft. Hoàng Mỹ Duyên x Hồng Phương';
  var KEY = 'fsd50_music', POS = 'fsd50_music_pos';
  var player = null, ready = false, loading = false, initStarted = false;
  var playing = false, wanted = false, state = -1;
  var listeners = [], gestureHandler = null;

  function readKey() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function persist() { try { localStorage.setItem(KEY, wanted ? 'on' : 'off'); } catch (e) {} }
  function savePos() {
    if (!player || !ready || !playing) return;
    try {
      var t = player.getCurrentTime();
      if (typeof t === 'number' && isFinite(t) && t > 0) localStorage.setItem(POS, String(t));
    } catch (e) {}
  }
  function notify() {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](playing, ready); } catch (e) {}
    }
  }
  function disarmGesture() {
    if (!gestureHandler) return;
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) {
      document.removeEventListener(ev, gestureHandler, true);
    });
    gestureHandler = null;
  }
  function armGesture() {
    if (gestureHandler) return;
    gestureHandler = function () {
      disarmGesture();
      if (wanted && !playing && ready && player) {
        try { player.playVideo(); } catch (e) {}
      }
    };
    ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) {
      document.addEventListener(ev, gestureHandler, true);
    });
  }
  function createPlayer() {
    if (player) return;
    try {
      var host = document.getElementById('fsdYtHost');
      if (!host) {
        host = document.createElement('div');
        host.id = 'fsdYtHost';
        host.setAttribute('aria-hidden', 'true');
        host.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:200px;height:120px;opacity:0;pointer-events:none;overflow:hidden;z-index:-1';
        var inner = document.createElement('div');
        inner.id = 'fsdYtPlayer';
        host.appendChild(inner);
        document.body.appendChild(host);
      }
      player = new YT.Player('fsdYtPlayer', {
        width: '200',
        height: '120',
        videoId: VIDEO_ID,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          loop: 1,
          playlist: VIDEO_ID,
          origin: (location.protocol === 'http:' || location.protocol === 'https:') ? location.origin : undefined
        },
        events: {
          onReady: function () {
            ready = true;
            loading = false;
            try { player.setVolume(50); } catch (e) {}
            try {
              var ifr = player.getIframe && player.getIframe();
              if (ifr) ifr.setAttribute('allow', 'autoplay; encrypted-media');
            } catch (e) {}
            var saved = NaN;
            try { saved = parseFloat(localStorage.getItem(POS)); } catch (e) {}
            if (!isNaN(saved) && saved > 0) {
              try { if (player.getDuration && player.getDuration() > 0) player.seekTo(saved, true); } catch (e) {}
            }
            notify();
            if (wanted) {
              try { player.playVideo(); } catch (e) {}
              if (!playing) armGesture();
            }
          },
          onStateChange: function (e) {
            state = e.data;
            if (state === 1) {
              playing = true; wanted = true; persist(); disarmGesture(); notify();
            } else if (state === 2) {
              playing = false; notify();
            } else if (state === 0) {
              try {
                player.seekTo(0, true);
                if (wanted) player.playVideo();
                else { playing = false; notify(); }
              } catch (err) { playing = false; notify(); }
            }
          },
          onError: function () {
            playing = false; notify();
          }
        }
      });
      try {
        var ifr2 = player.getIframe && player.getIframe();
        if (ifr2) ifr2.setAttribute('allow', 'autoplay; encrypted-media');
      } catch (e) {}
    } catch (e) {
      loading = false;
      player = null;
    }
  }
  function ensurePlayer() {
    if (player || loading) return;
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', ensurePlayer, { once: true });
      return;
    }
    loading = true;
    if (window.YT && window.YT.Player) { createPlayer(); return; }
    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    tag.onerror = function () { loading = false; };
    var prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prevReady === 'function') { try { prevReady(); } catch (e) {} }
      loading = false;
      createPlayer();
    };
    document.head.appendChild(tag);
  }
  function play() {
    wanted = true;
    persist();
    ensurePlayer();
    if (ready && player) {
      try { player.playVideo(); } catch (e) {}
      if (!playing) armGesture();
    }
  }
  function pause() {
    wanted = false;
    persist();
    disarmGesture();
    if (ready && player) { try { player.pauseVideo(); } catch (e) {} }
    playing = false;
    notify();
    savePos();
  }
  function toggle() {
    if (playing) pause();
    else play();
  }
  function onChange(fn) {
    if (typeof fn !== 'function') return;
    listeners.push(fn);
    try { fn(playing, ready); } catch (e) {}
  }
  function init() {
    if (initStarted) return;
    initStarted = true;
    wanted = (readKey() === 'on');
    setInterval(savePos, 1000);
    window.addEventListener('pagehide', savePos);
    window.addEventListener('beforeunload', savePos);
    if (wanted) ensurePlayer();
  }
  window.FSDMusic = {
    videoId: VIDEO_ID,
    title: TITLE,
    init: init,
    onChange: onChange,
    play: play,
    pause: pause,
    toggle: toggle,
    isPlaying: function () { return playing; },
    savePos: savePos
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
