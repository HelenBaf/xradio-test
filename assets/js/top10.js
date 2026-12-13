/* TOP-10: таблиця з data/top10.json і зворотний відлік до ефіру.
   Голосування поки демонстраційне: голос зберігається лише в браузері слухача. */
(function () {
  'use strict';

  /* ---------- Зворотний відлік: п'ятниця 18:00 за часом Ібіци ---------- */
  function madridNow() {
    var parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Madrid', hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short'
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    var days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { dow: days[o.weekday], h: +o.hour % 24, m: +o.minute, s: +o.second };
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function countdownText() {
    var n = madridNow();
    var nowSec = n.dow * 86400 + n.h * 3600 + n.m * 60 + n.s;
    var target = 5 * 86400 + 18 * 3600; // п'ятниця 18:00
    var diff = target - nowSec;
    if (diff <= 0) diff += 7 * 86400;
    var d = Math.floor(diff / 86400), h = Math.floor(diff / 3600) % 24, m = Math.floor(diff / 60) % 60, s = diff % 60;
    return d + 'д ' + pad(h) + ':' + pad(m) + ':' + pad(s);
  }
  var cds = document.querySelectorAll('[data-countdown]');
  if (cds.length) {
    var tick = function () { var t = countdownText(); cds.forEach(function (c) { c.textContent = t; }); };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Таблиця ---------- */
  var table = document.getElementById('chart-body');
  if (!table) return;
  var root = document.body.getAttribute('data-root') || '';

  function store(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function ytLink(item) {
    return item.youtube || ('https://www.youtube.com/results?' + new URLSearchParams({ search_query: item.artist + ' ' + item.title }));
  }

  function renderList(id, items) {
    var ul = document.getElementById(id);
    if (!ul || !items) return;
    items.forEach(function (it) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = ytLink(it); a.target = '_blank'; a.rel = 'noopener';
      a.textContent = it.artist + ' – ' + it.title;
      li.appendChild(a);
      ul.appendChild(li);
    });
  }

  fetch(root + 'data/top10.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var dateEl = document.getElementById('chart-date');
      if (dateEl && data.date) {
        dateEl.textContent = new Date(data.date + 'T12:00:00').toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
      }
      var voteKey = 'xr-vote-' + data.date;
      var voted = store(voteKey, '');

      data.chart.forEach(function (it, i) {
        var tr = document.createElement('tr');
        var pos = document.createElement('td'); pos.className = 'pos'; pos.textContent = i + 1;
        var track = document.createElement('td');
        var a = document.createElement('span'); a.className = 'artist'; a.textContent = it.artist;
        var t = document.createElement('span'); t.className = 'title'; t.textContent = it.title;
        track.appendChild(a); track.appendChild(t);
        var act = document.createElement('td'); act.className = 'actions';
        var listen = document.createElement('a');
        listen.className = 'chip'; listen.href = ytLink(it); listen.target = '_blank'; listen.rel = 'noopener';
        listen.textContent = '▶ Слухати';
        var vote = document.createElement('button');
        vote.type = 'button'; vote.className = 'chip'; vote.dataset.id = String(i);
        vote.textContent = '★ Голосувати';
        act.appendChild(listen); act.appendChild(vote);
        tr.appendChild(pos); tr.appendChild(track); tr.appendChild(act);
        table.appendChild(tr);
      });

      function markVotes() {
        table.querySelectorAll('button.chip').forEach(function (b) {
          var on = b.dataset.id === voted;
          b.classList.toggle('is-voted', on);
          b.textContent = on ? '★ Ваш голос' : '★ Голосувати';
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }
      table.addEventListener('click', function (e) {
        var b = e.target.closest('button.chip');
        if (!b) return;
        voted = b.dataset.id;
        save(voteKey, voted);
        markVotes();
        var note = document.getElementById('vote-note');
        if (note) note.hidden = false;
      });
      markVotes();

      renderList('weekly-drop', data.weeklyDrop);
      renderList('potential-hits', data.potentialHits);
    })
    .catch(function () {
      table.innerHTML = '<tr><td colspan="3">Не вдалося завантажити чарт.</td></tr>';
    });
})();
