/* X-Radio — один плеєр для всіх станцій.
   Розмітка: <section class="player" data-player="main"> ... </section> */
(function () {
  'use strict';

  var C = window.XR_CONFIG;
  var root = document.querySelector('[data-player]');
  if (!C || !root) return;

  var key = root.getAttribute('data-player');
  var st = C.stations[key];
  if (!st) return;

  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
  };

  function q(sel) { return root.querySelector(sel); }
  var playBtn = q('.player-play');
  var titleEl = q('.player-title');
  var stationEl = q('.player-station');
  var statusEl = q('.player-status');
  var coverEl = q('.player-cover');
  var qualityEl = q('.player-quality');
  var historyBtn = q('.player-history-btn');
  var dialog = document.getElementById('history-dialog');
  var listEl = dialog ? dialog.querySelector('.history-list') : null;

  var audio = new Audio();
  audio.preload = 'none';

  // Лишаємо тільки ті потоки, які браузер може відтворити (Safari не грає Ogg).
  var streams = st.streams.filter(function (s) { return !s.type || audio.canPlayType(s.type) !== ''; });
  if (!streams.length) streams = st.streams.slice();

  var savedQ = store.get('xr-quality-' + key, streams[0].id);
  var idx = Math.max(0, streams.findIndex(function (s) { return s.id === savedQ; }));
  var wantPlay = false;
  var retries = 0;
  var timer = null;
  var current = '';
  var history = store.get('xr-history-' + key, []).filter(Boolean).slice(0, 10);

  /* ---------- UI ---------- */
  var STATUS = { idle: '', loading: 'Підключення…', playing: 'В ефірі', error: 'Потік зараз недоступний. Спробуйте пізніше.' };

  function setState(s) {
    root.setAttribute('data-state', s);
    var active = s === 'playing' || s === 'loading';
    playBtn.setAttribute('aria-label', active ? 'Пауза' : 'Слухати');
    playBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    if (statusEl) statusEl.textContent = STATUS[s] || '';
    if ('mediaSession' in navigator) {
      navigator.mediaSession.playbackState = s === 'playing' ? 'playing' : (s === 'loading' ? 'playing' : 'paused');
    }
  }

  function setCover(url) {
    if (!coverEl || st.noArtwork) return;
    coverEl.src = url || st.cover;
  }

  function renderQuality() {
    if (!qualityEl) return;
    qualityEl.innerHTML = '';
    if (streams.length < 2) { qualityEl.hidden = true; return; }
    qualityEl.hidden = false;
    streams.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'q-btn' + (i === idx ? ' is-active' : '');
      b.textContent = s.label;
      b.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
      b.addEventListener('click', function () {
        if (i === idx) return;
        idx = i;
        retries = 0;
        store.set('xr-quality-' + key, s.id);
        renderQuality();
        if (wantPlay) start();
      });
      qualityEl.appendChild(b);
    });
  }

  function renderHistory() {
    if (!listEl) return;
    listEl.innerHTML = '';
    if (!history.length) {
      var empty = document.createElement('li');
      empty.className = 'history-empty';
      empty.textContent = 'Історія з’явиться, коли почнуть змінюватися треки.';
      listEl.appendChild(empty);
      return;
    }
    history.forEach(function (t, i) {
      var li = document.createElement('li');
      if (i === 0) li.className = 'is-current';
      var span = document.createElement('span');
      span.textContent = t;
      var a = document.createElement('a');
      a.href = 'https://www.google.com/search?' + new URLSearchParams({ q: t });
      a.target = '_blank';
      a.rel = 'noopener';
      a.className = 'history-search';
      a.textContent = 'Знайти';
      a.setAttribute('aria-label', 'Знайти «' + t + '» у Google');
      li.appendChild(span);
      li.appendChild(a);
      listEl.appendChild(li);
    });
  }

  /* ---------- Відтворення ---------- */
  function start() {
    clearTimeout(timer);
    audio.src = streams[idx].url;
    setState('loading');
    var p = audio.play();
    if (p && p.catch) {
      p.catch(function (err) {
        if (err && err.name === 'NotAllowedError') { wantPlay = false; setState('idle'); return; }
        if (err && err.name === 'AbortError') return; // перемкнули потік — це нормально
        failover();
      });
    }
    timer = setTimeout(function () {
      if (wantPlay && (audio.paused || audio.readyState < 3)) failover();
    }, 8000);
  }

  function failover() {
    clearTimeout(timer);
    if (!wantPlay) return;
    if (retries >= streams.length * 3) {
      wantPlay = false;
      audio.removeAttribute('src');
      audio.load();
      setState('error');
      return;
    }
    retries++;
    if (streams.length > 1) { idx = (idx + 1) % streams.length; renderQuality(); }
    setTimeout(function () { if (wantPlay) start(); }, 1500);
  }

  function play() { wantPlay = true; retries = 0; start(); }

  function stop() {
    wantPlay = false;
    clearTimeout(timer);
    audio.pause();
    // Для прямого ефіру скидаємо буфер: після паузи грає «зараз», а не із запізненням.
    audio.removeAttribute('src');
    audio.load();
    setState('idle');
  }

  playBtn.addEventListener('click', function () { if (wantPlay) stop(); else play(); });
  audio.addEventListener('playing', function () { clearTimeout(timer); retries = 0; setState('playing'); });
  audio.addEventListener('waiting', function () { if (wantPlay) setState('loading'); });
  audio.addEventListener('error', function () { if (wantPlay && audio.getAttribute('src')) failover(); });
  audio.addEventListener('stalled', function () {
    if (!wantPlay) return;
    clearTimeout(timer);
    timer = setTimeout(function () { if (wantPlay && audio.readyState < 3) failover(); }, 8000);
  });

  /* ---------- Media Session (екран блокування, навушники) ---------- */
  function updateSession() {
    if (!('mediaSession' in navigator)) return;
    var art = (coverEl && !st.noArtwork && coverEl.src) ? coverEl.src : st.cover;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: current || st.tagline,
        artist: st.name,
        album: C.site.name,
        artwork: art ? [{ src: art, sizes: '512x512' }] : []
      });
    } catch (e) {}
  }
  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', play);
      navigator.mediaSession.setActionHandler('pause', stop);
      navigator.mediaSession.setActionHandler('stop', stop);
    } catch (e) {}
  }

  /* ---------- Зараз грає ---------- */
  function lookupArt(t) {
    if (st.noArtwork) return;
    if (t.indexOf(' - ') < 0) { setCover(st.cover); updateSession(); return; }
    fetch('https://itunes.apple.com/search?' + new URLSearchParams({ term: t, entity: 'song', limit: '1' }))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (current !== t) return;
        var a = d && d.results && d.results[0] && d.results[0].artworkUrl100;
        setCover(a ? a.replace('100x100', '600x600') : st.cover);
        updateSession();
      })
      .catch(function () { setCover(st.cover); updateSession(); });
  }

  function setTrack(raw, art) {
    var t = String(raw || '').replace(/^X-Radio\s*[-–—]?\s*/i, '').trim();
    if (!t || t === current) return;
    current = t;
    titleEl.textContent = t;
    if (history[0] !== t) {
      history.unshift(t);
      history = history.slice(0, 10);
      store.set('xr-history-' + key, history);
      renderHistory();
    }
    if (art) { setCover(art); updateSession(); } else { lookupArt(t); }
  }

  var M = st.meta || {};
  if (M.type === 'zeno' && window.EventSource) {
    (function connect() {
      var es = new EventSource('https://api.zeno.fm/mounts/metadata/subscribe/' + M.mount);
      es.onmessage = function (e) {
        try { var d = JSON.parse(e.data); if (d.streamTitle) setTrack(d.streamTitle); } catch (err) {}
      };
      es.onerror = function () { es.close(); setTimeout(connect, 10000); };
    })();
  } else if (M.type === 'azuracast') {
    var pollAzura = function () {
      fetch(M.url).then(function (r) { return r.json(); }).then(function (d) {
        var s = d && d.now_playing && d.now_playing.song;
        if (s) setTrack(s.text || [s.artist, s.title].filter(Boolean).join(' - '), s.art);
      }).catch(function () {});
    };
    pollAzura();
    setInterval(pollAzura, 20000);
  } else if (M.type === 'status' && M.urls && M.urls.length) {
    var working = null;
    var parse = function (d) {
      if (d && d.icestats) {
        var src = d.icestats.source;
        if (Array.isArray(src)) src = src[0];
        if (src && src.title) return src.artist ? src.artist + ' - ' + src.title : src.title;
      }
      if (d && d.songtitle) return d.songtitle;
      return '';
    };
    var tryUrls = function (list) {
      if (!list.length) return;
      fetch(list[0]).then(function (r) { return r.json(); }).then(function (d) {
        var t = parse(d);
        working = list[0];
        if (t) setTrack(t);
      }).catch(function () { if (!working) tryUrls(list.slice(1)); });
    };
    var pollStatus = function () { tryUrls(working ? [working] : M.urls.slice()); };
    pollStatus();
    setInterval(pollStatus, 30000);
  }

  /* ---------- Історія ---------- */
  if (historyBtn && dialog) {
    historyBtn.addEventListener('click', function () {
      renderHistory();
      if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('.dialog-close')) dialog.close();
    });
  }

  /* ---------- Старт ---------- */
  if (stationEl) stationEl.textContent = st.name;
  titleEl.textContent = history[0] || st.tagline;
  current = '';
  setCover(st.cover);
  renderQuality();
  renderHistory();
  setState('idle');
  updateSession();
})();
