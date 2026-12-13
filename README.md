# X-Radio — тестова чиста версія

Статичний сайт без WordPress: HTML, CSS і JavaScript без збірки.
Сторінки закриті від індексації (`robots.txt` + `noindex`), щоб не конкурувати з основним сайтом xradio.live.

## Сторінки
| Шлях | Що там |
|---|---|
| `/` | Головна: плеєр X-Radio (HD / 128), картки станцій, промо TOP-10 |
| `/lounge/` | X-Radio Lounge |
| `/ip/` | Ibiza Plus |
| `/low/` | Low Internet — без зображень і шрифтів |
| `/top-10/` | Чарт, Weekly Drop, Potential Hits, архів на YouTube |
| `/podcasts/` | Плейлисти YouTube (без ключа API) |

## Як увімкнути GitHub Pages
Settings → Pages → Build and deployment → Source: **Deploy from a branch** → Branch: **main** / **(root)** → Save.
За хвилину-дві сайт відкриється на `https://helenbaf.github.io/xradio-test/`.

## Що де змінювати
- **Потоки, обкладинки, соцмережі** — `assets/js/config.js`.
- **Чарт TOP-10** — `data/top10.json` (дата, 10 треків, Weekly Drop, Potential Hits). Поле `youtube` необов'язкове: без нього кнопка «Слухати» шукає трек на YouTube.
- **Меню, шапка, футер** — `assets/js/layout.js` (одне місце для всіх сторінок).
- **Стилі** — `assets/css/style.css`.

## Як працює плеєр (`assets/js/player.js`)
- Один плеєр на сторінку, без дублікатів і прихованих `<audio>`.
- Якщо потік не почав грати за 8 секунд або впав, плеєр сам перемикається на інший (HD ↔ 128).
- Safari не відтворює Ogg, тому для нього HD-потік пропускається автоматично.
- Після паузи буфер скидається, тож після відновлення звучить актуальний ефір.
- «Зараз грає»: Zeno (головна, Low), AzuraCast API (Ibiza Plus), Icecast/Shoutcast stats (Lounge).
- Історія з 10 треків зберігається окремо для кожної станції. Кнопки «Знайти» — звичайні посилання, без inline JS.
- Підтримується Media Session: екран блокування та кнопки навушників.

## Відомі обмеження тестової версії
- **Low Internet** поки використовує потік 128 kbps. Коли буде адреса 64 kbps, вставте її в `config.js` → `low.streams`.
- **Назва треку на Lounge** з'явиться, тільки якщо сервер `srv-control.com` дозволяє CORS.
- **Голосування в TOP-10** демонстраційне: голос зберігається лише в браузері слухача. Для справжнього підрахунку потрібен бекенд (наприклад, Google Forms / Supabase / WordPress REST).
- **Немає реклами, аналітики й банера cookies.** Їх варто додати вже на чистий каркас, одним акаунтом, з правильним consent mode.
