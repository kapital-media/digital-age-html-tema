import { createHash } from 'node:crypto';
// Digital Age — statik şablon derleyici
// partials/*.html parçalarını tools/data.json'daki gerçek içerikle birleştirip kökteki HTML sayfalarını üretir.
// Çalıştırma:  node tools/build.mjs
// Parça sözdizimi: {{anahtar}} değer basar · {{#if anahtar}}…{{/if anahtar}} koşul.
// WordPress'e geçişte her parça bir template-parts/*.php dosyası olur; buradaki döngüler WP_Query döngüleridir.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const D = JSON.parse(readFileSync(join(ROOT, 'tools/data.json'), 'utf8'));
const byId = Object.fromEntries(D.posts.map((p) => [p.id, p]));
const P = (id) => { if (!byId[id]) throw new Error('yok: ' + id); return byId[id]; };

/* ── Yardımcılar ─────────────────────────────────────────────────────── */
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const fmt = (iso) => {
  const [d, t] = iso.split('T');
  const [y, m, g] = d.split('-');
  return { date: `${g}.${m}.${y}`, time: t.slice(0, 5), long: `${+g} ${AYLAR[+m - 1]} ${y}`, iso: `${iso}+03:00` };
};
const initials = (name) => name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toLocaleUpperCase('tr');

const ICON = {
  arrow: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>',
  chev: '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  moon: '<svg class="da-ico-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
  sun: '<svg class="da-ico-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>',
  plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 2v12M2 8h12"/></svg>',
  play: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 1.5v13L14 8z"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3V5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="2.5" r="1" fill="currentColor"/><rect x="4" y="6" width="16" height="13" rx="4" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="12" r="1.4" fill="currentColor"/><circle cx="15" cy="12" r="1.4" fill="currentColor"/><path d="M9 15.5C10.7 16.5 13.3 16.5 15 15.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M4 11H2.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M20 11H21.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>', /* özet (robot) ikonu */
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 5h4v4H4zM11 7h9M4 15h4v4H4zM11 17h9"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>',
  alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77zm-1.08 16.2h1.7L7.4 4.73H5.58z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.6 8.65 21 11.3 21 14.7V21h-4v-5.6c0-1.34-.03-3.06-1.86-3.06-1.87 0-2.15 1.46-2.15 2.96V21H9z"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 8.5V6.6c0-.8.2-1.35 1.38-1.35H17V2.15A21 21 0 0 0 14.6 2C12.25 2 10.6 3.45 10.6 6.1v2.4H8v3.4h2.6V22H14V11.9h2.75l.4-3.4z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.77-1.77C18.27 5 12 5 12 5s-6.27 0-7.83.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.77 1.77C5.73 19 12 19 12 19s6.27 0 7.83-.43a2.5 2.5 0 0 0 1.77-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 1.8a8.2 8.2 0 1 1-4.3 15.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8z"/><path d="M8.6 7.6c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .4-.1.6l-.5.6c-.1.2-.2.3 0 .6.5.9 1.2 1.7 2.1 2.3.3.2.5.3.7 0l.7-.8c.2-.2.4-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .6-.2 1.3-.8 1.7-.6.4-1.5.6-2.6.2-1.8-.6-3.6-2-4.7-3.8-.8-1.3-.9-2.6-.2-3.5z"/></svg>',
};
const iconVars = Object.fromEntries(Object.entries(ICON).map(([k, v]) => ['icon_' + k, v]));

const cache = {};
function tpl(name) {
  if (!cache[name]) cache[name] = readFileSync(join(ROOT, 'partials', name + '.html'), 'utf8');
  return cache[name];
}
function render(src, vars) {
  const all = { base: '', ...iconVars, ...vars };
  let out = src.replace(/\{\{#if (\w+)\}\}([\s\S]*?)\{\{\/if \1\}\}/g, (_, k, inner) => (all[k] ? inner : ''));
  out = out.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in all)) { console.warn(`  ! tanımsız değişken {{${k}}}`); return ''; }
    return all[k] ?? '';
  });
  return out;
}
const part = (name, vars = {}) => render(tpl(name), vars);

/* Görsel: srcset + sizes + sabit oran, manşet dışında lazy */
const RATIO = { '16x9': [960, 540], '4x3': [960, 720], '1x1': [400, 400] }; // haber görselleri 16:9 (istisna: manşet sağ kolon 4:3), yazar portresi 1:1
function img(name, { alt = '', sizes = '100vw', ratio = '16x9', eager = false, widths } = {}) {
  if (!name) return `<span class="da-media__ph" aria-hidden="true"></span>`;
  const ws = (widths || [480, 960, 1440, 160, 400]).filter((w) => existsSync(join(ROOT, `assets/img/sample/${name}-${w}.webp`))).sort((a, b) => a - b);
  const src = `assets/img/sample/${name}-${ws.includes(960) ? 960 : ws[ws.length - 1]}.webp`;
  const srcset = ws.map((w) => `assets/img/sample/${name}-${w}.webp ${w}w`).join(', ');
  const [w, h] = RATIO[ratio];
  const load = eager ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"';
  return `<img src="${src}" srcset="${srcset}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}" ${load} decoding="async">`;
}

const AUTHOR_SLUG_PAGE = 'berna-gun';
function postVars(p, extra = {}) {
  const f = fmt(p.date);
  return {
    url: 'single.html', title: esc(p.title), excerpt: esc(p.excerpt), cat: esc(p.cat), cat_url: 'category.html',
    date: f.date, time: f.time, date_iso: f.iso, date_long: f.long,
    author: esc(p.author), author_url: p.author_slug === AUTHOR_SLUG_PAGE ? 'author.html' : 'authors.html',
    read: p.read, h: 'h3', media_mod: '', show_excerpt: false, row_attr: '', video_mod: '',
    avatar: `<span class="da-monogram" aria-hidden="true">${initials(p.author)}</span>`,
    ...extra,
  };
}
const card = (type, p, o = {}) => {
  const html = part('card-' + type, postVars(p, {
    img: img(p.img, { alt: p.title, sizes: o.sizes, ratio: o.ratio || '16x9', eager: o.eager }), adv: !!o.adv, ...o.vars,
  }));
  /* Advertorial: kart sınıfı + etiket (WP: yazıda 'advertorial' etiketi / _da_advertorial meta) */
  return o.adv ? html.replace('class="da-card ', 'class="da-card da-card--adv ') : html;
};
/* ══ Reklamlar ═══════════════════════════════════════════════════════════
   tools/ads.json → enabled (varsayılan açık/kapalı) + placements (alan alan).
   Kapalı alan sayfaya hiç basılmaz. Açık alanlar .da-ad sarmalayıcısı içinde durur;
   <html data-ads="off"> olunca hepsi gizlenir (anlık aç/kapa: ?reklam=kapat / ?reklam=ac).
   Boyutlar IAB standardı: 970×250 billboard, 728×90 leaderboard, 320×100 / 320×50 mobil,
   300×250 medium rectangle, 300×600 half page. */
const ADCONF = JSON.parse(readFileSync(join(ROOT, 'tools/ads.json'), 'utf8'));
const adOn = (key) => ADCONF.placements[key] !== false;
/* bp: hangi ekranda görünür → d (≥1280), t (768–1279), m (<768); boşsa her ekranda */
const ad = (size, slot, bp = '') => part('ad-slot', { size, slot, size_label: size.replace('x', ' × '), bp_attr: bp ? ` data-bp="${bp}"` : '' });
/* Advertorial sıraları (1'den başlar, 0 = yok) — tools/ads.json → advertorial */
const ADV = { hero_side: 0, hero_row: 0, home_grid: 0, ...(ADCONF.advertorial || {}) };
const isAdv = (key, i) => [].concat(ADV[key]).includes(i + 1); // sayı ya da dizi: 2 | [1, 7]
const AD_KEY = {
  da_home_side_300x250: 'home_side', da_cat_side_300x600: 'cat_side',
  da_single_side_300x250: 'single_side_top', da_single_side_300x600: 'single_side_sticky',
  da_author_side_300x250: 'archive_side', da_search_side_300x250: 'archive_side',
};
const adWidget = (size, slot) => (adOn(AD_KEY[slot]) ? `<section class="widget da-ad" data-ad="${AD_KEY[slot]}">${ad(size, slot, size === '300x600' ? 'dt' : '')}</section>` : '');
/* Bant: 970×250 billboard yalnızca Son Eklenenler üstünde (big: true); diğer bantlar masaüstü+tablet 728×90. Mobil 320×100 (ara bantlarda 300×250) */
const adBand = (key, prefix, { mobile = '320x100', style = '', big = false } = {}) => (adOn(key) ? `<div class="da-frame da-adband da-ad" data-ad="${key}"${style}>
  ${big ? ad('970x250', prefix + '_970x250', 'd') : ''}
  ${ad('728x90', prefix + '_728x90', big ? 't' : 'dt')}
  ${ad(mobile, prefix + '_' + mobile, 'm')}
</div>` : '');
const shead = (o) => part('section-head', { desc: '', more_url: '', more_label: 'Tümü', ...o });

const social = (boxed) => `<ul class="da-social${boxed ? ' da-social--boxed' : ''}" aria-label="Sosyal medya">
  <li><a href="https://x.com/DigitalAge" aria-label="X">${ICON.x}</a></li>
  <li><a href="https://www.linkedin.com/company/digital-age-turkiye" aria-label="LinkedIn">${ICON.linkedin}</a></li>
  <li><a href="https://www.instagram.com/digitalagetr" aria-label="Instagram">${ICON.instagram}</a></li>
  <li><a href="https://www.youtube.com/@DigitalAgeTR" aria-label="YouTube">${ICON.youtube}</a></li>
  <li><a href="https://www.facebook.com/digitalagetr" aria-label="Facebook">${ICON.facebook}</a></li>
</ul>`;

/* Kültür açılır menüsü (örnek): 2. seviye + Etkinlikler altında 3. seviye.
   Kategoriler digitalage.com.tr'deki "Popüler" grubundan. WP: wp_nav_menu() iç içe ul.sub-menu basar. */
const CULTURE_MENU = [
  ['Film'], ['Müzik'], ['Oyun'], ['TV'], ['Spor'],
  ['Etkinlikler', ['Brand Week Istanbul', 'Digital Age Tech Summit', 'Sardis Ödülleri']],
];
const cultureDropdown = (id, extra = '') => `<ul class="sub-menu da-dropdown${extra}" id="${id}">
${CULTURE_MENU.map(([name, kids]) => (kids
    ? `<li class="menu-item menu-item-has-children"><a href="category.html" aria-haspopup="true">${esc(name)} ${ICON.chev}</a>
  <ul class="sub-menu">${kids.map((k) => `<li class="menu-item"><a href="category.html">${esc(k)}</a></li>`).join('')}</ul></li>`
    : `<li class="menu-item"><a href="category.html">${esc(name)}</a></li>`)).join('\n')}
</ul>`;
const cultureMobile = () => CULTURE_MENU.map(([name, kids]) => (kids
  ? `<li class="menu-item menu-item-has-children da-mnav__nested"><details><summary>${esc(name)} ${ICON.plus}</summary><ul class="sub-menu">${kids.map((k) => `<li class="menu-item"><a href="category.html">${esc(k)}</a></li>`).join('')}</ul></details></li>`
  : `<li class="menu-item"><a href="category.html">${esc(name)}</a></li>`)).join('\n            ');

/* Sayfa iskeleti */
const SUBCATS = ['Uygulama & Yazılım', 'Cihazlar', 'AI', 'Bilim', 'Uzay', 'Sosyal Medya', 'Mobil', 'Tasarım'];
const TECH = new Set(['Teknoloji', 'AI', 'Uygulama & Yazılım', 'Cihazlar', 'Bilim', 'Uzay', 'Sosyal Medya']);

/* Dosya içeriğinden kısa sürüm: CSS/JS değişince bağlantı değişir, tarayıcı eski kopyayı kullanmaz */
const VER = (p) => createHash('md5').update(readFileSync(join(ROOT, p))).digest('hex').slice(0, 8);

function page(file, { title, description, bodyClass = '', nav = '', content, progress = '', hasNewsletter = false, extraHead = '' }) {
  const megaPosts = D.posts.filter((p) => TECH.has(p.cat)).slice(0, 3)
    .map((p) => card('grid', p, { sizes: '300px', vars: { h: 'h3' } })).join('\n');
  const header = part('header', {
    ads_default: ADCONF.enabled ? 'on' : 'off',
    css_ver: VER('assets/css/main.css'), js_ver: VER('assets/js/main.js'),
    doc_title: esc(title), description: esc(description), body_class: bodyClass, extra_head: extraHead,
    progress, today: 'Çarşamba · 03 Aralık 2026',
    social: social(false), social_boxed: social(true),
    nav_tech: nav === 'tech' ? ' current-menu-item' : '', nav_tech_aria: nav === 'tech' ? ' aria-current="page"' : '',
    nav_culture: '', nav_biz: '',
    nav_authors: nav === 'authors' ? ' current-menu-item' : '', nav_authors_aria: nav === 'authors' ? ' aria-current="page"' : '',
    mega_cats: SUBCATS.map((c) => `<li class="menu-item"><a href="category.html">${esc(c)} ${ICON.arrow}</a></li>`).join('\n                  '),
    culture_dropdown: cultureDropdown('sub-kultur'), culture_mobile: cultureMobile(),
    mega_cats_plain: SUBCATS.map((c) => `<li class="menu-item"><a href="category.html">${esc(c)}</a></li>`).join('\n            '),
    mega_posts: megaPosts,
    nl_href: hasNewsletter ? '#bulten' : 'index.html#bulten',
  });
  const footer = part('footer', { social_boxed: social(true), sticky_ad: adOn('mobile_sticky') });
  let html = header + '\n<main id="icerik" tabindex="-1">\n' + content + '\n</main>\n' + footer;
  // Çıktıda yalnızca "PARÇA" yorumları kalır; WP fonksiyon notları partials/ içindeki kaynak dosyalarda durur
  html = html.replace(/<!--(?! ?\/?PARÇA)[\s\S]*?-->/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
  writeFileSync(join(ROOT, file), html);
  console.log('✓', file);
}

/* Widget'lar */
const MOST_7 = [154732, 154668, 154541, 154528, 154650];
const mostRead = (wid) => part('widget-most-read', {
  wid,
  list: MOST_7.map((id, i) => card('rank', P(id), { vars: { rank: String(i + 1).padStart(2, '0') } })).join('\n'),
});
const authorsWidget = (wid) => part('widget-authors', {
  wid,
  list: D.authors.slice(0, 6).map((a) => `<li class="da-authorlist__item">
      ${img(a.img, { alt: '', sizes: '56px', ratio: '1x1', widths: [160] }).replace('<img ', '<img class="da-authorlist__img" ')}
      <div>
        <p class="da-authorlist__name">${esc(a.name)}</p>
        <h3 class="da-authorlist__title"><a class="da-card__link" href="single.html">${esc(a.last)}</a></h3>
      </div>
    </li>`).join('\n    '),
});
/* Son eklenenler: tarihe göre en yeni 5 yazı (o an okunan yazı hariç) */
const latestWidget = (wid, excludeId) => part('widget-latest', {
  wid,
  list: [...D.posts].sort((a, b) => b.date.localeCompare(a.date)).filter((p) => p.id !== excludeId).slice(0, 5).map((p) => { const f = fmt(p.date); return `<li class="da-latestlist__item">
      <div class="da-media">${img(p.img, { alt: '', sizes: '96px', widths: [480] })}</div>
      <div>
        <h3 class="da-latestlist__title"><a class="da-card__link" href="single.html">${esc(p.title)}</a></h3>
        <p class="da-meta"><a class="da-tag" href="category.html">${esc(p.cat)}</a><time datetime="${f.iso}">${f.date} · ${f.time}</time></p>
      </div>
    </li>`; }).join('\n    '),
});
const pagination = (cur, last, attr = '') => {
  const items = [];
  if (cur > 1) items.push(`<a class="prev page-numbers" href="#">${ICON.arrow.replace('<svg', '<svg style="transform:scaleX(-1)"')} Önceki</a>`);
  const nums = [1, 2, 3, '…', last];
  for (const n of nums) {
    if (n === '…') items.push('<span class="page-numbers dots">…</span>');
    else if (n === cur) items.push(`<span aria-current="page" class="page-numbers current">${n}</span>`);
    else items.push(`<a class="page-numbers" href="#">${n.toLocaleString('tr-TR')}</a>`);
  }
  items.push(`<a class="next page-numbers" href="#">Sonraki ${ICON.arrow}</a>`);
  return part('pagination', { links: items.join(''), pag_attr: attr });
};
const crumbs = (items) => part('breadcrumb', {
  items: items.map(([label, url], i) => (i === items.length - 1
    ? `<li><span aria-current="page">${esc(label)}</span></li>`
    : `<li><a href="${url}">${esc(label)}</a></li>`)).join(''),
});
const newsletter = (id = 'nl', compact = false) => part('newsletter', {
  nl_id: id, nl_mod: compact ? ' da-newsletter--compact' : '', nl_mod_wrap: '',
});

const SIZES = {
  lead: '(min-width: 1440px) 900px, (min-width: 1024px) 64vw, 100vw',
  side: '(min-width: 768px) 168px, 128px',
  grid4: '(min-width: 1024px) 340px, (min-width: 768px) 50vw, 100vw',
  grid3: '(min-width: 1024px) 300px, (min-width: 768px) 33vw, 100vw',
  row: '(min-width: 768px) 280px, 120px',
  feature: '(min-width: 1024px) 780px, 100vw',
  poster: '(min-width: 1024px) 270px, 72vw',
};

/* ══ Anasayfa blokları — index.html ve components.html aynı fonksiyonları kullanır;
   blokta yapılan her değişiklik bileşen kataloğuna kendiliğinden yansır. ═══ */
const heroBlock = (lead, side, row, { eager = true, h = 'h2' } = {}) => `<div class="da-hero">
      ${card('lead', lead, { sizes: SIZES.lead, eager, vars: { h } })}
      <div class="da-hero__side">
        ${side.map((p, i) => card('side', p, { sizes: SIZES.side, ratio: '4x3', adv: isAdv('hero_side', i), vars: { show_excerpt: true } })).join('\n')}
      </div>
    </div>
    <!-- Manşet altı 4'lü sıra -->
    <div class="da-hl da-hl--4 da-hero-row">
      ${row.map((p, i) => card('grid', p, { sizes: SIZES.grid4, adv: isAdv('hero_row', i) })).join('\n')}
    </div>`;
/* Haber ızgarası (kenar çubuğunun solunda): 3'lü sıralar, en yeniden eskiye; WP: manşette kullanılanlar hariç son yazılar */
const newsGrid = (posts) => `<div class="da-hl da-hl--3 da-newsgrid">
        ${posts.map((p, i) => card('grid', p, { sizes: SIZES.grid3, adv: isAdv('home_grid', i) })).join('\n')}
      </div>`;
const techBlock = (feature, list) => `<div class="da-techblock">
      ${card('grid', feature, { sizes: '(min-width: 1024px) 760px, 100vw', vars: { media_mod: '', show_excerpt: true } }).replace('da-card--grid', 'da-card--grid da-techblock__lead')}
      <div class="da-techblock__list">
        ${list.map((p) => card('side', p, { sizes: '(min-width: 768px) 160px, 112px', vars: { h: 'h3' } })).join('\n')}
      </div>
    </div>`;
const bizBlock = (posts) => `<div class="da-hl da-hl--4">
      ${posts.map((p) => card('grid', p, { sizes: SIZES.grid4, vars: { media_mod: '', show_excerpt: true } })).join('\n')}
    </div>`;
const cultureBlock = (posts) => `<div class="da-hl da-culture">
      ${posts.map((p, i) => card('grid', p, { sizes: i < 2 ? '(min-width: 768px) 660px, 100vw' : SIZES.grid3, vars: { media_mod: '', show_excerpt: i < 2 } })).join('\n')}
    </div>`;
const datsBlock = (posts, { eyebrow = '04 · Etkinlik dosyası', id = 'dats-t' } = {}) => `<header class="da-dats__head">
        <div>
          <p class="da-eyebrow">${eyebrow}</p>
          <h2 class="da-dats__title" id="${id}">Digital Age <span>Tech</span></h2>
          <p class="da-dats__desc">Dijitalin zirvesi Digital Age Tech Summit’ten temalar, programlar, konuşmacılar ve kazananlar.</p>
        </div>
        <div class="da-dats__next">
          <p class="da-eyebrow">Sıradaki zirve</p>
          <p class="da-dats__date">11–12 Mayıs 2027</p>
          <p class="da-dats__place">Bahçeşehir Üniversitesi Beşiktaş Kampüsü, İstanbul</p>
          <a class="da-btn da-btn--primary da-dats__btn" href="https://digitalagesummit.com/" target="_blank" rel="noopener">digitalagesummit.com<span class="da-btn__arrow">${ICON.arrow}</span></a>
        </div>
      </header>
      <div class="da-dats__grid">
        ${card('grid', posts[0], { sizes: '(min-width: 1024px) 720px, 100vw', vars: { media_mod: '', show_excerpt: true } }).replace('da-card--grid', 'da-card--grid da-dats__lead')}
        <ol class="da-dats__timeline">
          ${posts.slice(1).map((p) => { const f = fmt(p.date); return `<li class="da-dats__item">
            <time class="da-dats__when" datetime="${f.iso}">${f.date}</time>
            <h3 class="da-dats__item-title"><a class="da-card__link" href="single.html">${esc(p.title)}</a></h3>
          </li>`; }).join('\n          ')}
        </ol>
      </div>
      <a class="da-link-arrow da-mt-24" href="category.html">Tüm Digital Age Tech haberleri ${ICON.arrow}</a>`;
/* Bölüm kimlikleri: anasayfa ve bileşen kataloğunda aynı gönderiler gösterilir */
const HOME = {
  lead: 154814, side: [154820, 154807, 154803, 154798], row: [154794, 154788, 154781, 154775],
  grid: [154771, 154768, 154765, 154760, 154756, 154752, 154747, 154742, 154715],
  techFeature: 154725, techList: [154701, 154697, 154558, 154732],
  biz: [154738, 154693, 154689, 154570], culture: [154798, 154708, 154722, 154668, 154516],
  dats: [153711, 152593, 152578, 152548, 152386, 152091],
};

/* ══ 1. index.html → front-page.php ════════════════════════════════════ */
{
  const lead = P(HOME.lead);
  const EVENTS = [
    { name: 'Digital Age Tech Summit', date: '11–12 Mayıs 2027', place: 'Bahçeşehir Üniversitesi Beşiktaş Kampüsü, İstanbul', url: 'https://digitalagesummit.com/' },
    { name: 'CMO Sempozyum', date: '2027 · Tarih yakında', place: 'CMO Society buluşması', url: 'https://cmosociety.net/cmosempozyum/' },
    { name: 'Polaris Summit', date: '2027 · Tarih yakında', place: 'Kapital Media etkinliği', url: 'https://polarissummit.com/' },
    { name: 'Felis Ödülleri', date: '2027 · Tarih yakında', place: 'Kapital Media etkinliği', url: 'https://felisodulleri.com/' },
    { name: 'Brand Week Istanbul', date: '4–6 Kasım 2026', place: 'Haliç Kongre Merkezi, İstanbul', url: 'https://brandweekistanbul.com/' },
  ];
  const DURATIONS = ['04:12', '02:38', '03:05', '01:47'];

  const content = `
<h1 class="da-sr">Digital Age — teknoloji, kültür ve iş dünyası haberleri</h1>

<!-- Header altı reklam: 970×250 (masaüstü) / 728×90 (tablet) / 320×100 (mobil) -->
${adBand('header', 'da_header', { style: ' style="border-top:0"' })}

<!-- MANŞET — carousel yok: solda ana haber, sağda 4 küçük haber -->
<section class="da-frame da-section da-section--tight" aria-labelledby="manset-t">
  <div class="da-wrap">
    <h2 class="da-sr" id="manset-t">Manşet</h2>
    ${heroBlock(P(HOME.lead), HOME.side.map(P), HOME.row.map(P))}
  </div>
</section>

<!-- Billboard: masaüstü 970×250, tablet 728×90, mobil 300×250 -->
${adBand('home_billboard', 'da_home_billboard', { big: true, mobile: '300x250' })}

<!-- HABER IZGARASI (3'lü, 9 haber) + sağda kenar çubuğu: HAFTANIN ÖNE ÇIKANLARI, YAZARLARDAN, 300×250 -->
<section class="da-frame da-section" aria-labelledby="haber-t">
  <div class="da-wrap da-layout">
    <div class="da-layout__main">
      <h2 class="da-sr" id="haber-t">Haberler</h2>
      ${newsGrid(HOME.grid.map(P))}
      <div class="da-mt-40"><a class="da-btn" href="category.html">Tüm haberler<span class="da-btn__arrow">${ICON.arrow}</span></a></div>
    </div>
    <aside class="da-layout__side" aria-label="Kenar çubuğu"><!-- dynamic_sidebar('sidebar-home') -->
      <div class="da-sidebar">
        ${mostRead('w-most')}
        ${authorsWidget('w-authors')}
        ${adWidget('300x250', 'da_home_side_300x250')}
      </div>
    </aside>
  </div>
</section>

<!-- KATEGORİ A — Teknoloji: solda büyük kart, sağda 4 haberlik sade liste (16:9 küçük görsel) -->
<section class="da-frame da-section" aria-labelledby="tek-t">
  <div class="da-wrap">
    ${shead({ eyebrow: '01 · Kategori', title: 'Teknoloji', id: 'tek-t', more_url: 'category.html' })}
    ${techBlock(P(HOME.techFeature), HOME.techList.map(P))}
  </div>
</section>

<!-- KATEGORİ B — İş Dünyası: 4'lü eşit hairline ızgara -->
<section class="da-frame da-section" aria-labelledby="is-t">
  <div class="da-wrap">
    ${shead({ eyebrow: '02 · Kategori', title: 'İş Dünyası', id: 'is-t', more_url: 'category.html' })}
    ${bizBlock(HOME.biz.map(P))}
  </div>
</section>

<!-- KATEGORİ C — Kültür: üstte 2 büyük (özetli), altta 3 kart; tüm görseller 16:9 -->
<section class="da-frame da-section" aria-labelledby="kul-t">
  <div class="da-wrap">
    ${shead({ eyebrow: '03 · Kategori', title: 'Kültür', id: 'kul-t', more_url: 'category.html' })}
    ${cultureBlock(HOME.culture.map(P))}
  </div>
</section>

<!-- Ara reklam bandı -->
${adBand('home_mid', 'da_home_mid', { mobile: '300x250' })}

<!-- DIGITAL AGE TECH — hafif mor tonlu zemin: solda öne çıkan haber, sağda tarihli zaman çizelgesi.
     WP: kategori 'digital-age-tech-summit' (ID 27151) → WP_Query(['cat'=>27151,'posts_per_page'=>6]);
     "Sıradaki zirve" bilgisi Özelleştir → da_dats_next_date / da_dats_next_place / da_dats_url -->
<section class="da-dats" aria-labelledby="dats-t">
  <div class="da-frame da-section" style="border-top:0">
    <div class="da-wrap">
      ${datsBlock(HOME.dats.map(P))}
    </div>
  </div>
</section>

<!-- VİDEO / RÖPORTAJ — ters (açık zemin) bölüm -->
<section class="da-invert" aria-labelledby="vid-t" style="background:var(--bg);color:var(--fg)">
  <div class="da-frame da-section" style="border-top:0">
    <div class="da-wrap">
      ${shead({ eyebrow: '05 · Video', title: 'Video & Röportaj', id: 'vid-t', more_url: 'category.html' })}
      <div class="da-vid-grid">
        <div class="da-vid-main">${card('video', D.videos[0], { sizes: SIZES.feature, vars: { h: 'h3', video_mod: ' da-card--video-lg', duration: DURATIONS[0] } })}</div>
        <div class="da-vid-side">
          ${D.videos.slice(1, 4).map((v, i) => card('video', v, { sizes: '(min-width: 768px) 180px, 120px', vars: { video_mod: ' da-card--video-sm', duration: DURATIONS[i + 1] } })).join('\n')}
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ETKİNLİKLER BANDI — etkinlik sitesine görsel köprü -->
<section class="da-frame da-section" aria-labelledby="etk-t">
  <div class="da-wrap">
    ${shead({ eyebrow: '06 · Kapital Media', title: 'Etkinlikler', id: 'etk-t', desc: 'Kapital Media’nın düzenlediği zirveler, festivaller ve sempozyumlar.', more_url: 'category.html' })}
    <div class="da-events da-corners">
      <ul class="da-hl da-hl--5">
        ${EVENTS.map((e) => `<li class="da-event"><time class="da-event__date">${esc(e.date)}</time><h3 class="da-event__name">${esc(e.name)}</h3><p class="da-event__place">${esc(e.place)}</p><a class="da-link-arrow" href="${e.url}">Detay ${ICON.arrow}<span class="da-sr"> — ${esc(e.name)}</span></a></li>`).join('\n')}
      </ul>
    </div>
  </div>
</section>

<!-- YAZARLAR ŞERİDİ -->
<section class="da-frame da-section" aria-labelledby="yaz-t">
  <div class="da-wrap">
    ${shead({ eyebrow: '07 · Görüş', title: 'Yazarlar', id: 'yaz-t', more_url: 'authors.html', more_label: 'Tüm yazarlar' })}
    <div class="da-hl da-hl--6 da-scroll-x" tabindex="0" aria-label="Yazarlar, yatay kaydırılabilir">
      ${D.authors.slice(0, 6).map((a) => part('card-author', {
        url: 'authors.html', name: esc(a.name), role: esc(a.title),
        img: img(a.img, { alt: a.name, sizes: '(min-width: 1024px) 220px, 50vw', ratio: '1x1', widths: [160, 400] }),
      })).join('\n')}
    </div>
  </div>
</section>

<!-- BÜLTEN -->
<section class="da-frame da-section" id="bulten" aria-label="E-bülten">
  <div class="da-wrap">${newsletter('nl-home')}</div>
</section>
`;
  page('index.html', {
    title: 'Digital Age — Teknoloji, kültür ve iş dünyası haberleri',
    description: 'Digital Age: teknoloji, yapay zekâ, kültür ve iş dünyasından son haberler, analizler ve köşe yazıları.',
    bodyClass: 'home page-template-front-page',
    content, hasNewsletter: true,
    extraHead: `<link rel="preload" as="image" href="assets/img/sample/${lead.img}-960.webp" imagesrcset="assets/img/sample/${lead.img}-480.webp 480w, assets/img/sample/${lead.img}-960.webp 960w, assets/img/sample/${lead.img}-1440.webp 1440w" imagesizes="${SIZES.lead}" fetchpriority="high">`,
  });
}

/* ══ 2. category.html → category.php ══════════════════════════════════ */
{
  const featured = [154661, 154644, 154558].map(P);
  const used = new Set(featured.map((p) => p.id));
  const list = D.posts.filter((p) => TECH.has(p.cat) && !used.has(p.id)).slice(0, 12);
  const content = `
<div class="da-frame da-wrap da-archive-head">
  ${crumbs([['Anasayfa', 'index.html'], ['Teknoloji', 'category.html']])}
  <h1 class="da-archive-head__title da-mt-24">Teknoloji</h1><!-- single_cat_title() -->
  <p class="da-archive-head__desc">Yapay zekâdan cihazlara, uygulamalardan bilime: dijital teknolojinin iş dünyasını ve gündelik hayatı nasıl değiştirdiğini izliyoruz.</p><!-- category_description() -->
  <div class="da-archive-head__stats da-meta"><span>5.074 haber</span><span>${SUBCATS.length} alt kategori</span><span>Son güncelleme 03.12.2026 · 13:54</span></div>
</div>
<!-- Alt kategori sekmeleri: wp_list_categories(['child_of'=>$cat_id]) ya da 'category-sub' menü konumu -->
<nav class="da-subnav" aria-label="Alt kategoriler">
  <div class="da-frame da-wrap" style="padding-inline:0">
    <ul class="menu">
      <li class="menu-item current-menu-item"><a href="category.html" aria-current="page">Tümü</a></li>
      ${SUBCATS.map((c) => `<li class="menu-item"><a href="category.html">${esc(c)}</a></li>`).join('\n      ')}
    </ul>
  </div>
</nav>

<section class="da-frame da-section da-section--tight" style="border-top:0" aria-labelledby="one-t">
  <div class="da-wrap">
    <h2 class="da-sr" id="one-t">Öne çıkanlar</h2>
    <div class="da-featured">
      ${card('lead', featured[0], { sizes: '(min-width: 1024px) 900px, 100vw', eager: true, vars: { h: 'h3' } })}
      <div class="da-featured__side">
        ${featured.slice(1).map((p) => card('grid', p, { sizes: '(min-width: 1024px) 460px, 50vw', vars: { h: 'h3' } })).join('\n')}
      </div>
    </div>
  </div>
</section>

${adBand('cat_band', 'da_cat')}

<section class="da-frame da-section" aria-labelledby="list-t">
  <div class="da-wrap da-layout">
    <div class="da-layout__main">
      <div class="da-listbar">
        <h2 class="da-eyebrow" id="list-t" style="color:var(--fg)">Tüm Teknoloji haberleri</h2>
        <div class="da-viewswitch" data-view-switch="da-cat-list" role="group" aria-label="Görünüm">
          <button type="button" data-view="list" aria-pressed="true" aria-label="Liste görünümü">${ICON.list}</button>
          <button type="button" data-view="grid" aria-pressed="false" aria-label="Izgara görünümü">${ICON.grid}</button>
        </div>
      </div>
      <!-- while ( have_posts() ) : the_post(); get_template_part('template-parts/card','row'); endwhile; -->
      <div class="da-postlist" id="da-cat-list">
        ${list.map((p) => card('row', p, { sizes: SIZES.row })).join('\n')}
      </div>
      ${pagination(1, 254)}
    </div>
    <aside class="da-layout__side" aria-label="Kenar çubuğu"><!-- dynamic_sidebar('sidebar-archive') -->
      <div class="da-sidebar">
        ${mostRead('w-cat-most')}
      </div>
      <div class="da-sticky" style="margin-top:40px">${adWidget('300x600', 'da_cat_side_300x600')}</div>
    </aside>
  </div>
</section>
`;
  page('category.html', {
    title: 'Teknoloji — Digital Age', description: 'Digital Age Teknoloji kategorisi: yapay zekâ, cihazlar, uygulamalar ve bilim haberleri.',
    bodyClass: 'archive category category-teknoloji', nav: 'tech', content,
  });
}

/* ══ 3. single.html → single.php ══════════════════════════════════════ */
{
  const p = P(154814);
  const f = fmt(p.date);
  const paras = [...p.content.matchAll(/<(p|h[2-4])[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => ({ tag: m[1], html: m[2].replace(/<\/?strong>/g, '').trim() }));
  const related = P(154519);
  const quote = `<blockquote class="wp-block-quote"><p>İki ifade birden doğru olamaz.</p><cite>Chris McGuire · Dış İlişkiler Konseyi, kıdemli araştırmacı</cite></blockquote>`;
  const list = `<p>Oturumda yanıtsız kalan başlıca sorular:</p>
<ul class="wp-block-list">
  <li>Nvidia’nın Megaspeed’e kaç yapay zekâ çipi sattığı</li>
  <li>Megaspeed ve Alice Huang hakkında nasıl bir inceleme yapıldığı</li>
  <li>Megaspeed’e satışın neden durdurulduğu</li>
  <li>Bu satışlardan ne kadar gelir elde edildiği</li>
</ul>`;
  const inlineRelated = `<aside class="da-card da-inline-related" aria-label="İlgili haber">
  <div class="da-media">${img(related.img, { alt: '', sizes: '120px' })}</div>
  <div><p class="da-eyebrow">İlgili haber</p><p class="da-card__title"><a class="da-card__link" href="single.html">${esc(related.title)}</a></p></div>
</aside>`;
  const figure = `<figure class="wp-block-image alignwide size-large"><div class="da-media">${img(P(154756).img, { alt: 'Alice Huang iddiasını konu alan illüstrasyon', sizes: '(min-width: 1024px) 980px, 100vw' })}</div><figcaption class="wp-element-caption"><span>Alice Huang’la ilgili casusluk iddiası, ABD istihbaratının izlediği temaslara rağmen hâlâ kanıtlanmış değil.</span><span class="da-figcaption__credit">Görsel: Digital Age</span></figcaption></figure>`;
  const table = `<figure class="wp-block-table is-style-stripes"><table>
  <thead><tr><th scope="col">Kurum</th><th scope="col">İsim</th><th scope="col">Değerlendirme</th></tr></thead>
  <tbody>
    <tr><td>Dış İlişkiler Komitesi</td><td>Brian Mast, başkan</td><td>27 günlük hazırlığa rağmen sık sık “hatırlamıyorum” diyen Huang’ı “kasıtlı körlükle” eleştirdi.</td></tr>
    <tr><td>Çin Özel Komitesi</td><td>John Moolenaar, başkan</td><td>Huang’ın Çin konusunda “saf” olduğunu, Nvidia’nın ulusal güvenliği ciddiye almadığını söyledi.</td></tr>
    <tr><td>ABD Dışişleri Bakanlığı</td><td>Marco Rubio, bakan</td><td>Çiplerin olmaması gereken yerlere nasıl ulaştığının öğrenilmesi gerektiğini belirtti.</td></tr>
  </tbody></table><figcaption class="wp-element-caption">Komitelerin ve yönetimin ifadeye tepkileri</figcaption></figure>`;
  const embed = `<figure class="wp-block-embed is-type-video is-provider-youtube wp-embed-aspect-16-9"><div class="wp-block-embed__wrapper"><div class="da-embed-facade"><span class="da-play" aria-hidden="true">${ICON.play}</span><span class="da-eyebrow">Gömülü içerik alanı · YouTube / X / Instagram</span><span class="da-help">the_content() içindeki oEmbed çıktısı burada 16:9 oranında yer alır</span></div></div></figure>`;
  /* Makale içi reklam (tek alan, 2. paragraftan sonra): metin sütunu genişliğine göre
     ≥728px → 728×90 · 468–727px → 468×60 · daha dar (mobil) → 320×100 (container query) */
  const adIn = (n) => (adOn('single_incontent') ? `<div class="da-ad-inline da-ad-fluid da-ad" data-ad="single_incontent">${ad('728x90', 'da_incontent_728x90_' + n)}${ad('468x60', 'da_incontent_468x60_' + n)}${ad('320x100', 'da_incontent_320x100_' + n)}</div>\n` : '');
  /* Makale içi e-bülten kutusu (5. paragraftan sonra — yazının ortası, reklamdan 3 paragraf uzakta; WP: the_content filtresi). Başlık h2 değil p: makalenin başlık hiyerarşisine karışmaz */
  const nlIn = `<aside class="da-nl-inline" aria-label="E-bülten">${newsletter('nl-single', true).replace('<h2 class="da-newsletter__title"', '<p class="da-newsletter__title"').replace('</h2>', '</p>').replace(/\s*<p class="da-newsletter__text">[\s\S]*?<\/p>/, '')}</aside>\n`;

  let body = ''; let pc = 0;
  for (const b of paras) {
    body += `<${b.tag}>${b.html}</${b.tag}>\n`;
    if (b.tag === 'p') {
      pc++;
      if (pc === 1) body += quote + '\n';
      if (pc === 2) body += adIn(1) + list + '\n';
      if (pc === 3) body += inlineRelated + '\n';
      if (pc === 4) body += figure + '\n';
      if (pc === 5) body += nlIn;
      if (pc === 6) body += table + '\n';
      if (pc === 7) body += embed + '\n';
    }
  }
  const relatedIds = [154756, 154752, 154788, 154683, 154580, 154519];
  const authorOther = [154803, 154771, 154765];
  const next = P(154807);
  const url = 'https://digitalage.com.tr/' + p.slug + '/';
  const enc = encodeURIComponent(url);

  const content = `
<div class="da-frame da-wrap">
<div class="da-layout" style="padding-bottom:clamp(40px,6vw,80px)">
  <article class="da-layout__main post-${p.id} post type-post status-publish format-standard has-post-thumbnail" id="post-${p.id}">
    <header class="da-article-head">
      ${crumbs([['Anasayfa', 'index.html'], [p.cat, 'category.html'], [p.title, 'single.html']])}
      <a class="da-tag da-tag--box" href="category.html">${esc(p.cat)}</a>
      <h1 class="da-article-title">${esc(p.title)}</h1><!-- the_title() -->
      <p class="da-article-spot">${esc(p.excerpt)}</p><!-- the_excerpt() / spot alanı -->
      <div class="da-article-bar">
        <div class="da-byline">
          <span class="da-monogram" aria-hidden="true">BG</span>
          <div>
            <p class="da-byline__name"><a href="author.html" rel="author">${esc(p.author)}</a></p>
            <p class="da-meta"><time datetime="${f.iso}">${f.date} · ${f.time}</time></p>
          </div>
        </div>
        <div class="da-readtools">
          <div class="da-fontswitch" data-font-switch="da-entry" role="group" aria-label="Metin yazı tipi">
            <button type="button" data-font="sans" aria-pressed="true" aria-label="Sans yazı tipi">Aa</button>
            <button type="button" data-font="serif" aria-pressed="false" aria-label="Serif yazı tipi">Aa</button>
          </div>
          <div class="da-share" role="group" aria-label="Paylaş">
            <a href="https://x.com/intent/post?url=${enc}" target="_blank" rel="noopener" aria-label="X'te paylaş">${ICON.x}</a>
            <a href="https://www.linkedin.com/sharing/share-offsite/?url=${enc}" target="_blank" rel="noopener" aria-label="LinkedIn'de paylaş">${ICON.linkedin}</a>
            <a href="https://wa.me/?text=${enc}" target="_blank" rel="noopener" aria-label="WhatsApp'ta paylaş">${ICON.whatsapp}</a>
            <a href="https://www.facebook.com/sharer/sharer.php?u=${enc}" target="_blank" rel="noopener" aria-label="Facebook'ta paylaş">${ICON.facebook}</a>
            <button type="button" class="da-share__copy" data-copy="${url}" aria-label="Bağlantıyı kopyala" aria-describedby="copy-status">${ICON.link}</button>
          </div>
          <span class="da-share__status" id="copy-status" role="status" aria-live="polite"></span>
        </div>
      </div>
    </header>

    <figure class="da-cover"><!-- the_post_thumbnail('da-16x9-xl') + wp_get_attachment_caption() -->
      <div class="da-media">${img(p.img, { alt: 'Nvidia CEO’su Jensen Huang', sizes: '(min-width: 1280px) 860px, (min-width: 1024px) 64vw, 100vw', eager: true })}</div>
      <figcaption class="da-figcaption"><span>Nvidia’nın kurucu ortağı ve CEO’su Jensen Huang.</span><span class="da-figcaption__credit">Görsel: Digital Age</span></figcaption>
    </figure>

    <!-- "Bu haberin özeti" — yazı meta alanı 'da_ai_summary' (3 madde) -->
    <section class="da-ai-summary da-corners" aria-labelledby="ozet-t">
      <button class="da-ai-summary__head" type="button" data-collapse aria-expanded="true" aria-controls="ozet-body">
        <span class="da-ai-summary__label" id="ozet-t">${ICON.spark} Bu haberin özeti</span>
        <span class="da-ai-summary__toggle"><span data-collapse-label>Gizle</span> ${ICON.plus}</span>
      </button>
      <div class="da-ai-summary__body" id="ozet-body">
        <ol>
          <li>Jensen Huang, ABD Kongresi’ndeki yaklaşık 12 saatlik kapalı oturumda bazı Nvidia çiplerinin Çin’e yönlendirildiğini kabul etti; bu kabul 2025’teki yeminli ifadesiyle çelişiyor.</li>
          <li>Megaspeed’e satılan çip sayısı ve Alice Huang incelemesi gibi pek çok temel soruya “hatırlamıyorum” ya da “bilmiyorum” yanıtını verdi; uyum sorumluluğunu baş hukuk müşaviri Tim Teter’e bıraktı.</li>
          <li>Komite başkanları ifadeden ikna olmadı; Huang bugün Senato Bankacılık Komitesi’nde bu kez kamuya açık bir oturumda ifade verecek.</li>
        </ol>
        <p class="da-ai-summary__note">Yapay zekâ yardımıyla hazırlandı, editör tarafından kontrol edildi.</p>
      </div>
    </section>

    <div class="entry-content" id="da-entry"><!-- the_content() -->
${body}
    </div>

    <p class="da-source"><span>Kaynak:</span><a href="https://techcrunch.com/2026/12/02/nvidia-ceo-jensen-huangs-hearing-in-a-word-yikes/" rel="noopener" target="_blank">TechCrunch</a></p><!-- get_post_meta('da_source_name' / 'da_source_url') -->
    <div class="da-tags"><!-- the_tags() -->
      <p class="da-eyebrow" style="margin-bottom:12px">Etiketler</p>
      <ul class="da-chips">${p.tags.map((t) => `<li><a class="da-chip" href="search.html?s=${encodeURIComponent(t)}" rel="tag">${esc(t)}</a></li>`).join('')}</ul>
    </div>

    <section class="da-authorbox" aria-label="Yazar hakkında"><!-- get_template_part('template-parts/author','box') -->
      <span class="da-monogram" aria-hidden="true">BG</span>
      <div>
        <p class="da-eyebrow">Yazar</p>
        <h2 class="da-authorbox__name"><a href="author.html">Berna Gün</a></h2>
        <p class="da-authorbox__bio">Digital Age’de yapay zekâ, platform ekonomisi ve küresel teknoloji gündemini takip ediyor.</p><!-- get_the_author_meta('description') -->
        <div class="da-authorbox__more">
          ${authorOther.map((id) => `<a href="single.html"><span>${esc(P(id).title)}</span><time datetime="${fmt(P(id).date).iso}">${fmt(P(id).date).date}</time></a>`).join('\n          ')}
        </div>
        <a class="da-link-arrow da-mt-8" href="author.html">Tüm yazıları ${ICON.arrow}</a>
      </div>
    </section>

    <a class="da-card da-next" href="single.html" rel="next"><!-- get_next_post() -->
      <div>
        <p class="da-eyebrow">Sıradaki haber ${ICON.arrow.replace('<svg', '<svg width="14" height="14"')}</p>
        <p class="da-card__title">${esc(next.title)}</p>
        <p class="da-meta da-mt-8"><span class="da-tag">${esc(next.cat)}</span><time datetime="${fmt(next.date).iso}">${fmt(next.date).date}</time></p>
      </div>
      <div class="da-media">${img(next.img, { alt: '', sizes: '200px' })}</div>
    </a>

    <section class="da-mt-40" aria-labelledby="ilgili-t" style="margin-top:56px">
      ${shead({ eyebrow: 'Devamı', title: 'İlgili haberler', id: 'ilgili-t' })}
      <div class="da-hl da-hl--3">
        ${relatedIds.map((id) => card('grid', P(id), { sizes: '(min-width: 1024px) 300px, 100vw' })).join('\n')}
      </div>
    </section>
  </article>

  <aside class="da-layout__side" aria-label="Kenar çubuğu" style="padding-top:clamp(24px,3vw,40px)"><!-- dynamic_sidebar('sidebar-single') -->
    <!-- Üstteki bölümler sayfayla akar; en alttaki blok (Son eklenenler) ekranın üstüne yapışır ve makale boyunca görünür kalır -->
    <div class="da-sidebar">
      ${adWidget('300x250', 'da_single_side_300x250')}
      ${mostRead('w-single-most')}
      ${authorsWidget('w-single-authors')}
    </div>
    <!-- Reklam açıkken Son eklenenler akışa döner, yapışan blok 300×600 olur -->
    <div class="da-sticky da-sidebar da-side-latest" style="margin-top:40px">
      ${latestWidget('w-single-latest', p.id)}
    </div>
    <div class="da-sticky" style="margin-top:40px">${adWidget('300x600', 'da_single_side_300x600')}</div>
  </aside>
</div>
</div>
`;
  page('single.html', {
    title: `${p.title} — Digital Age`, description: p.excerpt,
    bodyClass: `post-template-default single single-post postid-${p.id} single-format-standard`,
    progress: `#post-${p.id}`, content,
  });
}

/* ══ 4. author.html → author.php ══════════════════════════════════════ */
{
  const mine = D.posts.filter((x) => x.author_slug === 'berna-gun').slice(0, 10);
  const content = `
<div class="da-frame da-wrap" style="padding-top:clamp(24px,3vw,40px)">
  ${crumbs([['Anasayfa', 'index.html'], ['Yazarlar', 'authors.html'], ['Berna Gün', 'author.html']])}
</div>
<section class="da-frame da-section da-section--tight" style="border-top:0">
  <div class="da-wrap">
    <div class="da-profile da-corners">
      <div class="da-profile__portrait" role="img" aria-label="Berna Gün için portre yer tutucusu">BG</div><!-- get_avatar($author_id, 800) — fotoğraf yoksa monogram -->
      <div class="da-profile__body">
        <p class="da-eyebrow">Yazar</p>
        <h1 class="da-profile__name">Berna Gün</h1><!-- get_the_author() -->
        <p class="da-profile__bio">Digital Age’de yapay zekâ, platform ekonomisi ve küresel teknoloji gündemini takip ediyor. Büyük teknoloji şirketlerinin stratejilerini, düzenleyici tartışmaları ve dijital kültürdeki yeni alışkanlıkları yazıyor.</p><!-- get_the_author_meta('description') -->
        ${social(true).replace('aria-label="Sosyal medya"', 'aria-label="Berna Gün sosyal medya hesapları"')}
        <div class="da-profile__stats">
          <div><span class="da-eyebrow">Yazı</span><strong>171</strong></div><!-- count_user_posts() -->
          <div><span class="da-eyebrow">Son yazı</span><strong>03.12</strong></div>
          <div><span class="da-eyebrow">En çok</span><strong>AI</strong></div>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="da-frame da-section" aria-labelledby="yazilar-t">
  <div class="da-wrap da-layout">
    <div class="da-layout__main">
      ${shead({ eyebrow: '171 yazı', title: 'Yazıları', id: 'yazilar-t' })}
      <div class="da-postlist">
        ${mine.map((p) => card('row', p, { sizes: SIZES.row })).join('\n')}
      </div>
      ${pagination(1, 18)}
    </div>
    <aside class="da-layout__side" aria-label="Kenar çubuğu">
      <div class="da-sticky da-sidebar">
        ${mostRead('w-author-most')}
        ${adWidget('300x250', 'da_author_side_300x250')}
      </div>
    </aside>
  </div>
</section>
`;
  page('author.html', {
    title: 'Berna Gün — Digital Age', description: 'Berna Gün’ün Digital Age’deki yazıları.',
    bodyClass: 'archive author author-berna-gun', nav: 'authors', content,
  });
}

/* ══ 5. authors.html → page-yazarlar.php (sayfa şablonu) ════════════ */
{
  const cards = D.authors.map((a) => part('card-author', {
    url: 'author.html', name: esc(a.name), role: esc(a.title), last: esc(a.last),
    img: img(a.img, { alt: a.name, sizes: '(min-width: 1024px) 320px, 50vw', ratio: '1x1', widths: [160, 400] }),
  }));
  cards.push(part('card-author', {
    url: 'author.html', name: 'Berna Gün', role: 'Yazar · 171 yazı', last: esc(P(154820).title),
    img: '<div class="da-author-card__mono" aria-hidden="true">BG</div>',
  }));
  const content = `
<div class="da-frame da-wrap da-archive-head">
  ${crumbs([['Anasayfa', 'index.html'], ['Yazarlar', 'authors.html']])}
  <p class="da-eyebrow da-mt-24">Görüş · köşe yazarları</p>
  <h1 class="da-archive-head__title">Yazarlar</h1>
  <p class="da-archive-head__desc">Teknoloji, pazarlama ve iş dünyasının içinden isimler; dijital dönüşümü sahadan yazıyor.</p>
</div>
<section class="da-frame da-section da-section--tight" aria-label="Yazar listesi">
  <div class="da-wrap">
    <!-- get_users(['has_published_posts'=>['post'],'orderby'=>'post_count']) → template-parts/card-author -->
    <div class="da-hl da-hl--4 da-hl--keep2">
      ${cards.join('\n')}
    </div>
  </div>
</section>
<section class="da-frame da-section" id="bulten" aria-label="E-bülten"><div class="da-wrap">${newsletter('nl-authors')}</div></section>
`;
  page('authors.html', {
    title: 'Yazarlar — Digital Age', description: 'Digital Age köşe yazarları.',
    bodyClass: 'page page-template-page-yazarlar', nav: 'authors', content, hasNewsletter: true,
  });
}

/* ══ 6. search.html → search.php ══════════════════════════════════════ */
{
  const q = 'yapay zekâ';
  const norm = (s) => s.toLocaleLowerCase('tr');
  const hits = D.posts.filter((p) => norm(p.title + ' ' + p.excerpt).includes('yapay zek'));
  const mark = (s) => esc(s).replace(/(yapay zek[âa])/gi, '<mark class="da-hit">$1</mark>');
  const rows = D.posts.map((p) => {
    const isHit = hits.includes(p);
    const html = card('row', p, { sizes: SIZES.row, vars: { title: isHit ? mark(p.title) : esc(p.title), row_attr: ` data-search-item${isHit ? '' : ' hidden'}` } });
    return html;
  });
  const content = `
<div class="da-frame da-wrap da-searchhead">
  ${crumbs([['Anasayfa', 'index.html'], ['Arama', 'search.html']])}
  <p class="da-eyebrow da-mt-24">Arama sonuçları</p>
  <h1 class="da-shead__title" style="font-size:clamp(32px,4vw,56px);margin-top:12px">“<span data-search-q>${q}</span>”</h1><!-- get_search_query() -->
  <form class="da-search-form da-search-form--sm da-mt-24" role="search" action="search.html" method="get">
    <label class="da-sr" for="s-page">Aranacak kelime</label>
    <input id="s-page" type="search" name="s" value="${q}" data-search-q>
    <button type="submit" aria-label="Ara">${ICON.search}</button>
  </form>
  <div class="da-filters">
    <div class="da-field"><label class="da-label" for="f-cat">Kategori</label>
      <select class="da-select" id="f-cat" name="cat"><option>Tümü</option><option>Teknoloji</option><option>AI</option><option>İş Dünyası</option><option>Kültür</option><option>Global</option></select></div>
    <div class="da-field"><label class="da-label" for="f-date">Tarih</label>
      <select class="da-select" id="f-date" name="tarih"><option>Tüm zamanlar</option><option>Son 24 saat</option><option>Son 7 gün</option><option>Son 30 gün</option><option>Son 1 yıl</option></select></div>
    <div class="da-field"><label class="da-label" for="f-sort">Sırala</label>
      <select class="da-select" id="f-sort" name="orderby"><option>En yeni</option><option>En alakalı</option></select></div>
    <button class="da-btn" type="button">Uygula</button>
  </div>
</div>
<section class="da-frame da-section da-section--tight" aria-labelledby="res-t">
  <div class="da-wrap da-layout">
    <div class="da-layout__main">
      <div class="da-listbar"><h2 class="da-search-count" id="res-t"><strong data-search-total>${hits.length}</strong> sonuç bulundu</h2><span class="da-search-count">En yeni önce</span></div><!-- $wp_query->found_posts -->
      <div class="da-postlist" data-search-results>
        ${rows.join('\n')}
      </div>
      <!-- Boş sonuç durumu: if ( ! have_posts() ) -->
      <div class="da-empty" data-search-empty hidden>
        <span class="da-empty__mark" aria-hidden="true">0</span>
        <h2>“<span data-search-q>${q}</span>” için sonuç bulamadık</h2>
        <p>Yazımı kontrol edin, daha genel bir kelime deneyin ya da aşağıdaki popüler konulara göz atın.</p>
        <div class="da-chips"><a class="da-chip" href="search.html?s=Nvidia">Nvidia</a><a class="da-chip" href="search.html?s=Spotify">Spotify</a><a class="da-chip" href="search.html?s=SpaceX">SpaceX</a></div>
        <a class="da-btn da-mt-8" href="index.html">Anasayfaya dön<span class="da-btn__arrow">${ICON.arrow}</span></a>
      </div>
      ${pagination(1, 3, ' data-search-pagination')}
    </div>
    <aside class="da-layout__side" aria-label="Kenar çubuğu">
      <div class="da-sticky da-sidebar">
        ${mostRead('w-search-most')}
        ${adWidget('300x250', 'da_search_side_300x250')}
      </div>
    </aside>
  </div>
</section>
`;
  page('search.html', {
    title: `“${q}” arama sonuçları — Digital Age`, description: 'Digital Age arama sonuçları.',
    bodyClass: 'search search-results', content,
  });
}

/* ══ 7. page.html → page.php (Hakkımızda / Künye) ═════════════════════ */
{
  const body = D.about.map((b) => `<${b.t}>${b.html}</${b.t}>`).join('\n');
  const content = `
<div class="da-frame da-wrap">
  <article class="da-page page type-page">
    ${crumbs([['Anasayfa', 'index.html'], ['Hakkımızda', 'page.html']])}
    <p class="da-eyebrow da-mt-40">Kurumsal</p>
    <h1 class="da-page__title">Hakkımızda</h1>
    <div class="entry-content"><!-- the_content() -->
${body}
<h2 id="kunye">Künye</h2>
<dl class="da-dl">
  <dt>Sahibi</dt><dd>Kapital Medya A.Ş. adına Pelin Özkan</dd>
  <dt>Genel Yayın Yönetmeni</dt><dd>Pelin Özkan</dd>
  <dt>Editör</dt><dd>Nihan Kolçak</dd>
  <dt>İçerik Müdürü</dt><dd>Doğan Terzi</dd>
  <dt>Dijital Yayınlar ve Projeler Müdürü</dt><dd>Ali Kuru</dd>
  <dt>Görsel Yönetmen</dt><dd>Levent Kal</dd>
</dl>
<h2 id="iletisim">İletişim</h2>
<dl class="da-dl">
  <dt>Adres</dt><dd>Kapital Medya Hizmetleri AŞ, Nispetiye Caddesi, Akmerkez, E Blok, Kat: 6, 34337, Etiler, Beşiktaş, İstanbul</dd>
  <dt>Telefon</dt><dd><a href="tel:+902122822640">0 212 282 26 40</a></dd>
  <dt>Faks</dt><dd>0 212 282 26 32</dd>
</dl>
    </div>
  </article>
</div>
`;
  page('page.html', {
    title: 'Hakkımızda — Digital Age', description: 'Digital Age kimdir? Dijital çağın yayını.',
    bodyClass: 'page page-template-default', content,
  });
}

/* ══ 7b. page-blank.html → page-templates/template-blank.php ("Boş sayfa — kenar çubuksuz, tam genişlik")
   WP: sayfa düzenlerken Şablon → "Boş sayfa". İçerik tamamen blok düzenleyiciden gelir. */
{
  const content = `
<div class="da-frame da-wrap">
  <article class="da-page da-page--blank page type-page">
    ${crumbs([['Anasayfa', 'index.html'], ['Sayfa başlığı', 'page-blank.html']])}
    <h1 class="da-page__title">Sayfa başlığı</h1><!-- the_title() -->
    <div class="entry-content"><!-- the_content() — blok düzenleyici içeriği buraya gelir -->
<p>Bu boş bir sayfa şablonudur. Kenar çubuğu yoktur, içerik sitenin tam genişliğini kullanır. Metin bloklarında okunabilir satır uzunluğu korunur; “Geniş” ve “Tam genişlik” hizalı bloklar (görsel, kapak, galeri, sütunlar) bütün alana yayılır.</p>
    </div>
  </article>
</div>
`;
  page('page-blank.html', {
    title: 'Sayfa başlığı — Digital Age', description: 'Digital Age boş sayfa şablonu.',
    bodyClass: 'page page-template page-template-template-blank', content,
  });
}

/* ══ 8. 404.html → 404.php ════════════════════════════════════════════ */
{
  const content = `
<section class="da-frame da-wrap da-404" aria-labelledby="e404-t">
  <p class="da-eyebrow">Hata · 404</p>
  <p class="da-404__num" aria-hidden="true">4<span>0</span>4</p>
  <h1 class="da-404__title" id="e404-t">Aradığınız sayfa burada değil</h1>
  <p class="da-404__text">Bağlantı değişmiş ya da sayfa kaldırılmış olabilir. Aramayı deneyin veya son haberlere göz atın.</p>
  <form class="da-search-form da-search-form--sm da-mt-24" role="search" action="search.html" method="get" style="max-width:640px">
    <label class="da-sr" for="s-404">Aranacak kelime</label>
    <input id="s-404" type="search" name="s" placeholder="Haber, yazar ya da konu ara">
    <button type="submit" aria-label="Ara">${ICON.search}</button>
  </form>
  <div class="da-demo-row da-mt-24"><a class="da-btn da-btn--primary" href="index.html">Anasayfa<span class="da-btn__arrow">${ICON.arrow}</span></a><a class="da-btn" href="category.html">Teknoloji</a></div>
</section>
<section class="da-frame da-section" aria-labelledby="son404-t">
  <div class="da-wrap">
    ${shead({ eyebrow: 'Bu arada', title: 'Son haberler', id: 'son404-t', more_url: 'category.html' })}
    <div class="da-hl da-hl--4">${D.posts.slice(0, 4).map((p) => card('grid', p, { sizes: SIZES.grid4 })).join('\n')}</div>
  </div>
</section>
`;
  page('404.html', { title: 'Sayfa bulunamadı — Digital Age', description: 'Sayfa bulunamadı.', bodyClass: 'error404', content });
}

/* ══ 9. components.html — bileşen kataloğu (koyu + açık) ═════════════ */
{
  const s = D.posts;
  const both = (id, title, inner, note = '') => {
    const blk = (theme) => `<div data-theme="${theme}" data-label="${theme === 'dark' ? 'Koyu tema' : 'Açık tema'}">${inner(theme)}</div>`;
    return `<section class="da-frame da-section" id="${id}" aria-labelledby="${id}-t">
  <div class="da-wrap">
    ${shead({ eyebrow: 'Bileşen', title, id: id + '-t', desc: note })}
    <div class="da-cat-themes">${blk('dark')}${blk('light')}</div>
  </div>
</section>`;
  };
  /* Tek temada (sayfanın temasında) gösterilen geniş bloklar: anasayfadaki fonksiyonların aynısı */
  const wide = (id, title, inner, note = '') => `<section class="da-frame da-section" id="${id}" aria-labelledby="${id}-t">
  <div class="da-wrap">
    ${shead({ eyebrow: 'Anasayfa bloğu', title, id: id + '-t', desc: note })}
    ${inner}
  </div>
</section>`;
  const brandSample = (tpl('footer').match(/<ul class="da-brands">[\s\S]*?<\/ul>/) || [''])[0].replace(/\{\{base\}\}/g, '');
  const swatches = [['--bg', 'Zemin'], ['--panel', 'Panel'], ['--fg', 'Metin'], ['--muted', 'İkincil'], ['--subtle', 'Meta'], ['--line', 'Çizgi'], ['--line-strong', 'Vurgulu çizgi'], ['--brand', 'Marka'], ['--brand-text', 'Mor metin']];
  const TOC = [['renk', 'Renkler'], ['tipo', 'Tipografi'], ['buton', 'Butonlar'], ['etiket', 'Etiket & meta'], ['kart', 'Kartlar'], ['liste', 'Liste kartları'], ['kenar', 'Kenar çubuğu'], ['form', 'Form'], ['nav', 'Sayfalama & breadcrumb'], ['cip', 'Çip & sekme'], ['reklam', 'Reklam alanları'], ['bulten', 'Bülten'], ['yazar', 'Yazar & video'], ['menu', 'Açılır menü'], ['marka', 'Footer markaları'], ['durum', 'Uyarı & boş durum'],
    ['manset', 'Manşet'], ['izgara', 'Haber ızgarası'], ['tekno', 'Teknoloji bloğu'], ['isd', 'İş Dünyası bloğu'], ['kultur', 'Kültür bloğu'], ['dats', 'Digital Age Tech']];
  const content = `
<div class="da-frame da-wrap da-archive-head">
  ${crumbs([['Anasayfa', 'index.html'], ['Bileşenler', 'components.html']])}
  <p class="da-eyebrow da-mt-24">Tasarım sistemi</p>
  <h1 class="da-archive-head__title">Bileşenler</h1>
  <p class="da-archive-head__desc">Temanın bütün parçaları, varyantlarıyla. Her bölüm koyu ve açık temada yan yana gösterilir; sayfanın kendisi de header'daki düğmeyle tema değiştirir.</p>
  <nav class="da-toc da-mt-24" aria-label="Bölümler">${TOC.map(([id, l]) => `<a class="da-chip" href="#${id}">${l}</a>`).join('')}</nav>
</div>

${both('renk', 'Renkler', () => `<div class="da-swatch">${swatches.map(([v, l]) => `<div><i style="background:var(${v})"></i><span>${l}<br>${v}</span></div>`).join('')}</div>`, 'Token değerleri temaya göre değişir; bileşenler yalnızca değişken kullanır.')}

${both('tipo', 'Tipografi', () => `
  <p class="da-eyebrow">Geist Mono · üstlük · 12px</p>
  <p class="da-shead__title">Geist Pixel · bölüm başlığı</p>
  <p style="font-size:44px;font-weight:600;letter-spacing:-.03em;line-height:1.05">Haber başlığı 44px · Geist Sans 600</p>
  <p style="font-size:22px;font-weight:600;letter-spacing:-.02em;line-height:1.2">Kart başlığı 22px · −0.02em</p>
  <p class="da-article-spot" style="margin:0">Spot 22px: Nvidia CEO’su Jensen Huang, kapalı oturumda bazı çiplerin Çin’e yönlendirildiğini kabul etti.</p>
  <p style="font-size:18px;line-height:1.7">Gövde 18px / 1.7, en fazla 68ch. Dünyanın en değerli şirketlerinden Nvidia’da 33 yıllık bir dönem sona erdi.</p>
  <p style="font-family:var(--font-serif);font-size:19px;line-height:1.7">Serif varyantı · Geist Serif 19px / 1.7 — uzun okuma için alternatif.</p>`)}

${both('buton', 'Butonlar', () => `
  <div class="da-demo-row">
    <a class="da-btn da-btn--primary" href="#buton">Birincil<span class="da-btn__arrow">${ICON.arrow}</span></a>
    <a class="da-btn" href="#buton">İkincil<span class="da-btn__arrow">${ICON.arrow}</span></a>
    <a class="da-btn da-btn--ghost" href="#buton">Hayalet</a>
  </div>
  <div class="da-demo-row">
    <a class="da-btn da-btn--sm" href="#buton">Küçük</a>
    <button class="da-btn da-btn--icon" type="button" aria-label="Ara">${ICON.search}</button>
    <button class="da-btn" type="button" disabled>Pasif</button>
    <a class="da-link-arrow" href="#buton">Tümü ${ICON.arrow}</a>
  </div>`, 'Köşesiz, 44px, mono BÜYÜK HARF. Hover’da kenar --fg olur, ok 3px kayar.')}

${both('etiket', 'Etiket & meta', () => `
  <div class="da-demo-row"><a class="da-tag" href="#etiket">Teknoloji</a><a class="da-tag da-tag--box" href="#etiket">Global</a><a class="da-tag da-tag--solid" href="#etiket">AI</a></div>
  <p class="da-meta"><a class="da-tag" href="#etiket">Teknoloji</a><time>03.12.2026</time><span>4 dk</span></p>
  <p class="da-meta"><a href="#etiket">Berna Gün</a><time>13:54</time></p>
  ${shead({ eyebrow: '02 · Kategori', title: 'Bölüm başlığı', id: 'x', more_url: '#etiket' }).replace(' id="x"', '')}`)}

${both('kart', 'Kartlar · büyük ve orta', (t) => `
  ${card('lead', s[1], { sizes: '700px', vars: { h: 'h3' } })}
  <div class="da-hl da-hl--2">${card('grid', s[5], { sizes: '340px' })}${card('grid', s[9], { sizes: '340px', vars: { media_mod: '', show_excerpt: true } })}</div>`)}

${both('liste', 'Liste kartları · yatay, küçük, numaralı', () => `
  <div class="da-postlist da-postlist--wide">${card('row', s[2], { sizes: '280px' })}</div>
  <div class="da-postlist">${card('row', s[6], { sizes: '280px' })}</div>
  <div>${card('side', s[3], { sizes: '132px', vars: { show_excerpt: true } })}${card('side', s[4], { sizes: '132px' })}</div>
  <ol>${s.slice(4, 7).map((p, i) => card('rank', p, { vars: { rank: '0' + (i + 1) } })).join('')}</ol>`, 'Yatay kart: arşiv, arama ve yazar listelerinde 16:9 görsel + özet. Küçük kart: manşet sağında 2 satır özetli, Teknoloji listesinde özetsiz.')}

${both('kenar', 'Kenar çubuğu widget’ları', (t) => `
  ${mostRead('c-most-' + t)}
  ${latestWidget('c-latest-' + t, 0)}
  ${authorsWidget('c-auth-' + t)}`, 'Anasayfa: Haftanın öne çıkanları + Yazarlardan. Makale: Haftanın öne çıkanları + Yazarlardan, en altta yapışkan Son eklenenler (okunan yazı hariç 5 haber).')}

${both('form', 'Form öğeleri', (t) => `
  <div class="da-field"><label class="da-label" for="c-in-${t}">E-posta</label><input class="da-input" id="c-in-${t}" type="email" placeholder="ad@ornek.com"><span class="da-help">Yardım metni alanın altında durur.</span></div>
  <div class="da-field"><label class="da-label" for="c-er-${t}">Hatalı alan</label><input class="da-input" id="c-er-${t}" type="email" value="ad@" aria-invalid="true" aria-describedby="c-er-${t}-m"><span class="da-error" id="c-er-${t}-m">Geçerli bir e-posta adresi yazın.</span></div>
  <div class="da-field"><label class="da-label" for="c-se-${t}">Kategori</label><select class="da-select" id="c-se-${t}"><option>Teknoloji</option><option>Kültür</option></select></div>
  <div class="da-field"><label class="da-label" for="c-ta-${t}">Yorum</label><textarea class="da-textarea" id="c-ta-${t}" rows="3"></textarea></div>
  <label class="da-check"><input type="checkbox" checked> <span><a href="#form">KVKK aydınlatma metnini</a> okudum.</span></label>
  <form class="da-search-form da-search-form--sm" role="search" action="search.html"><label class="da-sr" for="c-s-${t}">Ara</label><input id="c-s-${t}" type="search" name="s" placeholder="Ara"><button type="submit" aria-label="Ara">${ICON.search}</button></form>`)}

${both('nav', 'Sayfalama & breadcrumb', () => `
  ${crumbs([['Anasayfa', 'index.html'], ['Teknoloji', 'category.html'], ['Jensen Huang, bazı çiplerin Çin’e ulaştığını kabul etti', '#']])}
  ${pagination(2, 254)}`)}

${both('cip', 'Etiket çipi & sekmeler', (t) => `
  <ul class="da-chips"><li><a class="da-chip" href="#cip">Nvidia</a></li><li><a class="da-chip" href="#cip" aria-current="true">Yapay zekâ</a></li><li><a class="da-chip" href="#cip">Çin</a></li><li><button class="da-chip" type="button" aria-pressed="true">Filtre: AI</button></li></ul>`)}

<section class="da-frame da-section" id="reklam" aria-labelledby="reklam-t">
  <div class="da-wrap">
    ${shead({ eyebrow: 'Bileşen', title: 'Reklam alanları', id: 'reklam-t', desc: 'IAB standart boyutları. Sabit boyutlu, boşken de yer kaplar (CLS < 0.1). <div class="ad-slot" data-slot="…"> içine sonradan Google Ad Manager etiketi konur.' })}
    <div class="da-adctl">
      <p class="da-adctl__state">Reklamlar bu tarayıcıda: <strong data-ads-state>açık</strong></p>
      <div class="da-demo-row">
        <button class="da-btn da-btn--primary" type="button" data-ads-set="on">Reklamları aç</button>
        <button class="da-btn" type="button" data-ads-set="off">Reklamları kapat</button>
        <button class="da-btn da-btn--ghost" type="button" data-ads-set="reset">Varsayılana dön (${ADCONF.enabled ? 'açık' : 'kapalı'})</button>
      </div>
      <p class="da-help">Aynı şey adresle de yapılır: <code>?reklam=ac</code> · <code>?reklam=kapat</code> · <code>?reklam=sifirla</code>. Seçim bu tarayıcıda hatırlanır; siteyi ziyaret edenleri etkilemez. Kalıcı ayar: <code>tools/ads.json</code> (WP: Özelleştir → Reklamlar).</p>
    </div>
    <p class="da-help da-mt-24"><span class="da-adv" lang="en">Advertorial</span> etiketi: manşet sağ kolon ${ADV.hero_side}. haber, manşet altı 4'lü ${[].concat(ADV.hero_row).join(', ')}. haber, haber ızgarası ${[].concat(ADV.home_grid).join(', ')}. haber (tools/ads.json → advertorial; 0 = yok).</p>
    <div class="da-table-wrap da-scroll-x da-mt-24"><table class="da-adtable">
      <thead><tr><th>Alan</th><th>Anahtar</th><th>Masaüstü</th><th>Tablet</th><th>Mobil</th><th>Durum</th></tr></thead>
      <tbody>${[
        ['Header altı bandı (anasayfa, manşet üstü)', 'header', '728×90', '728×90', '320×100'],
        ['Billboard (manşet altı 4\'lü sıra ile haber ızgarası arası)', 'home_billboard', '970×250', '728×90', '300×250'],
        ['Anasayfa ara bant (Digital Age Tech öncesi)', 'home_mid', '728×90', '728×90', '300×250'],
        ['Anasayfa kenar (Yazarlardan altı)', 'home_side', '300×250', '300×250', '300×250'],
        ['Kategori bandı (öne çıkanlar altı)', 'cat_band', '728×90', '728×90', '320×100'],
        ['Kategori kenar (yapışkan)', 'cat_side', '300×600', '300×600', '—'],
        ['Yazar / arama kenar', 'archive_side', '300×250', '300×250', '300×250'],
        ['Makale kenar üst', 'single_side_top', '300×250', '300×250', '300×250'],
        ['Makale kenar (yapışkan)', 'single_side_sticky', '300×600', '300×600', '—'],
        ['Makale içi (tek alan, 2. paragraf sonrası)', 'single_incontent', '728×90', '728×90 / 468×60*', '320×100'],
        ['Mobil alt yapışkan (kapatılabilir)', 'mobile_sticky', '—', '—', '320×50'],
      ].map(([n, k, d, t, m]) => `<tr><td>${n}</td><td><code>${k}</code></td><td>${d}</td><td>${t}</td><td>${m}</td><td>${adOn(k) ? 'Açık' : 'Kapalı'}</td></tr>`).join('')}</tbody>
    </table></div>
    <div class="da-ad-demo" tabindex="0" aria-label="Reklam boyutları, yatay kaydırılabilir">
      ${ad('970x250', 'ornek_970x250')}${ad('728x90', 'ornek_728x90')}
      <div class="da-demo-row" style="align-items:flex-start">${ad('300x600', 'ornek_300x600')}<div style="display:grid;gap:24px">${ad('300x250', 'ornek_300x250')}${ad('468x60', 'ornek_468x60')}</div><div style="display:grid;gap:24px">${ad('320x100', 'ornek_320x100')}${ad('320x50', 'ornek_320x50')}</div></div>
    </div>
  </div>
</section>

${both('bulten', 'Bülten kutusu', (t) => newsletter('c-nl-' + t, true))}

${both('yazar', 'Yazar & video kartı', (t) => `
  <div class="da-hl da-hl--2">
    ${part('card-author', { url: 'author.html', name: esc(D.authors[0].name), role: esc(D.authors[0].title), img: img(D.authors[0].img, { alt: D.authors[0].name, sizes: '300px', ratio: '1x1', widths: [160, 400] }) })}
    ${part('card-author', { url: 'author.html', name: esc(D.authors[1].name), role: esc(D.authors[1].title), last: esc(D.authors[1].last), img: img(D.authors[1].img, { alt: D.authors[1].name, sizes: '300px', ratio: '1x1', widths: [160, 400] }) })}
  </div>
  <div class="da-hl da-hl--2">
    ${part('card-author', { url: 'author.html', name: 'Berna Gün', role: 'Yazar · monogram yedeği', last: esc(s[0].title), img: '<div class="da-author-card__mono" aria-hidden="true">BG</div>' })}
  </div>
  ${card('video', D.videos[1], { sizes: '600px', vars: { duration: '02:38' } })}
  <div class="da-authorbox" style="margin:0"><span class="da-monogram" aria-hidden="true">BG</span><div><p class="da-eyebrow">Yazar kutusu</p><p class="da-authorbox__name">Berna Gün</p><p class="da-authorbox__bio">Digital Age’de yapay zekâ ve küresel teknoloji gündemini takip ediyor.</p></div></div>`)}

${both('menu', 'Açılır menü', (t) => cultureDropdown('c-dd-' + t, ' is-static'), 'Header’da Kültür altında: fareyle ya da ok düğmesiyle açılır, Etkinlikler’de 3. seviye yana açılır. Teknoloji ise mega menü kullanır. Mobilde iç içe açılır listeler.')}

${both('marka', 'Footer markaları', () => `<ul class="da-brands">${brandSample.replace(/^<ul class="da-brands">|<\/ul>$/g, '')}</ul>`, 'Logolar beyaz, şeffaf PNG; açık temada invert(1) ile koyulaşır. Örnek: Dijital yayınlar grubu.')}

${both('durum', 'Uyarı & boş durum', () => `
  <div class="da-notice" role="note">${ICON.info}<div><strong>Bilgi</strong><p>Bu haber, gelişmeler oldukça güncellenecek.</p></div></div>
  <div class="da-notice da-notice--success" role="status">${ICON.check}<div><strong>Abonelik tamamlandı</strong><p>Onay e-postasını gelen kutunuzda bulacaksınız.</p></div></div>
  <div class="da-notice da-notice--error" role="alert">${ICON.alert}<div><strong>Gönderilemedi</strong><p>Bağlantınızı kontrol edip yeniden deneyin.</p></div></div>
  <div class="da-empty" style="border:1px solid var(--line)"><span class="da-empty__mark" aria-hidden="true">0</span><h3>Sonuç bulunamadı</h3><p>Daha genel bir kelime deneyin ya da popüler konulara göz atın.</p><a class="da-btn" href="index.html">Anasayfa<span class="da-btn__arrow">${ICON.arrow}</span></a></div>`)}

${wide('manset', 'Manşet', heroBlock(P(HOME.lead), HOME.side.map(P), HOME.row.map(P), { eager: false, h: 'h3' }), '1280px ve üstünde iki sütun aynı 4 satırlık ızgarayı paylaşır: görselin altı sağdaki 2. çizgiyle, kartın altı son çizgiyle hizalı. Daha dar ekranda alt alta. Altında 4\'lü tek sıra.')}
${wide('izgara', 'Haber ızgarası', newsGrid(HOME.grid.map(P)), 'Anasayfada billboard\'ın altında, kenar çubuğunun solunda: 3\'lü sıralar, 9 haber, altında Tüm haberler. Mobilde tek sütun.')}
${wide('tekno', 'Teknoloji bloğu', techBlock(P(HOME.techFeature), HOME.techList.map(P)), 'Görsel 3 satır, metin son satır; sağdaki 4 haber özetsiz.')}
${wide('isd', 'İş Dünyası bloğu', bizBlock(HOME.biz.map(P)), '4’lü hairline ızgara, 4:3 görsel ve özet.')}
${wide('kultur', 'Kültür bloğu', cultureBlock(HOME.culture.map(P)), 'Üstte 2 büyük (özetli), altta 3 kart; kartlar arasında boşluk, tüm görseller 16:9.')}
${wide('dats', 'Digital Age Tech', `<div class="da-dats" style="padding:clamp(20px,3vw,40px)">${datsBlock(HOME.dats.map(P), { eyebrow: 'Etkinlik dosyası', id: 'c-dats-t' })}</div>`, 'Temaya uyan hafif mor tonlu zemin; solda öne çıkan haber, sağda tarihli zaman çizelgesi. WP: kategori ID 27151.')}
`;
  page('components.html', {
    title: 'Bileşen kataloğu — Digital Age', description: 'Digital Age tema bileşenleri, koyu ve açık tema.',
    bodyClass: 'page da-components', content,
  });
}
