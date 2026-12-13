/* Спільна шапка, меню та футер для всіх сторінок.
   Шлях до кореня сайту береться з атрибута data-root на <body> ("" або "../"). */
(function () {
  'use strict';
  var C = window.XR_CONFIG;
  var body = document.body;
  var root = body.getAttribute('data-root') || '';
  var page = body.getAttribute('data-page') || '';

  var NAV = [
    { id: 'home', label: 'Головна', href: '' },
    { id: 'lounge', label: 'Lounge', href: 'lounge/' },
    { id: 'ibiza', label: 'Ibiza Plus', href: 'ip/' },
    { id: 'low', label: 'Low Internet', href: 'low/' },
    { id: 'top10', label: 'TOP-10', href: 'top-10/' },
    { id: 'podcasts', label: 'Подкасти', href: 'podcasts/' }
  ];

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text) n.textContent = text;
    return n;
  }

  /* Банер тестової версії */
  var banner = el('div', { class: 'test-banner', role: 'note' });
  banner.textContent = 'Тестова версія сайту. Основний сайт: ';
  var live = el('a', { href: C.site.liveSite }, 'xradio.live');
  banner.appendChild(live);

  /* Шапка */
  var header = el('header', { class: 'site-header' });
  var inner = el('div', { class: 'wrap header-inner' });
  var logo = el('a', { class: 'logo', href: root || './', 'aria-label': 'X-Radio — головна' });
  logo.innerHTML = '<span class="logo-x">X</span><span class="logo-text">Radio</span>';

  var toggle = el('button', { class: 'nav-toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'site-nav' }, 'Меню');
  var nav = el('nav', { class: 'site-nav', id: 'site-nav', 'aria-label': 'Основне меню' });
  var ul = el('ul');
  NAV.forEach(function (item) {
    var li = el('li');
    var a = el('a', { href: (root + item.href) || './' }, item.label);
    if (item.id === page) a.setAttribute('aria-current', 'page');
    li.appendChild(a);
    ul.appendChild(li);
  });
  nav.appendChild(ul);
  toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
  });

  inner.appendChild(logo);
  inner.appendChild(toggle);
  inner.appendChild(nav);
  header.appendChild(inner);

  body.insertBefore(header, body.firstChild);
  body.insertBefore(banner, body.firstChild);

  /* Футер */
  var footer = el('footer', { class: 'site-footer' });
  var fi = el('div', { class: 'wrap footer-inner' });
  var social = el('ul', { class: 'social' });
  C.site.social.forEach(function (s) {
    var li = el('li');
    li.appendChild(el('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.label));
    social.appendChild(li);
  });
  var app = el('a', { class: 'btn btn-outline', href: C.site.app, target: '_blank', rel: 'noopener' }, 'Додаток для Android');
  var copy = el('p', { class: 'copy' }, '© 2024–' + new Date().getFullYear() + ' X-Radio · ' + C.site.tagline);
  fi.appendChild(social);
  fi.appendChild(app);
  fi.appendChild(copy);
  footer.appendChild(fi);
  body.appendChild(footer);
})();
