// Build-time HTML rendering for shared components, the full menu and JSON-LD.
// Used by the Vite plugin in vite.config.js to replace <!--@name--> tokens.
import { site, nav, directionsUrl } from '../src/data/site.mjs';
import { menu, dietaryLegend, menuNotes, signatureNames, boardDrinks } from '../src/data/menu.mjs';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const money = (n) => Number(n).toFixed(2);
const price = (n) => `<span class="price"><span class="cur">$</span>${money(n)}</span>`;
const plus = (n) => `<span class="price price--plus">+${money(n)}</span>`;

const allItems = menu.flatMap((c) => c.items || []);
const find = (name) => allItems.find((i) => i.name === name);

/* ---------- icons ---------- */
const arrow = `<svg class="btn__arrow" width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" focusable="false"><path d="M0 6h16M11 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`;
export const sprite = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <symbol id="bean" viewBox="0 0 40 60">
      <ellipse cx="20" cy="30" rx="16" ry="26" fill="currentColor"/>
      <path d="M20 5c-9 10 9 17 0 27s9 17 0 23" fill="none" stroke="var(--bean-line, #F5F0E8)" stroke-width="2.6" stroke-linecap="round"/>
    </symbol>
  </defs>
</svg>`;

/* ---------- header / mobile menu ---------- */
export function header(ctx) {
  const path = ctx.pathname;
  const isMenu = path.startsWith('/menu');
  const links = nav
    .map((l) => {
      const current = (l.href === '/' && !isMenu && false) || (l.href === '/menu/' && isMenu);
      return `<li><a href="${l.href}"${current ? ' aria-current="page"' : ''}>${esc(l.label)}</a></li>`;
    })
    .join('');
  const mlinks = nav
    .map((l, i) => `<li><a href="${l.href}" data-mlink><span class="mmenu__n">0${i + 1}</span><span class="mmenu__t">${esc(l.label)}</span></a></li>`)
    .join('');
  return `${sprite}
<a class="skip" href="#main">Skip to content</a>
<header class="nav${isMenu ? ' is-solid' : ''}" data-nav>
  <div class="nav__bar">
    <a class="nav__logo" href="/" aria-label="Oddfellows Café — home"><span class="wordmark" aria-hidden="true"></span></a>
    <nav class="nav__links" aria-label="Primary"><ul>${links}</ul></nav>
    <a class="nav__call" href="tel:${site.phone.tel}"><span class="nav__call-label">Call</span> ${esc(site.phone.display)}</a>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu"><span></span><span></span></button>
  </div>
</header>
<div class="mmenu" id="mobile-menu" data-mmenu aria-label="Menu">
  <nav aria-label="Mobile"><ul>${mlinks}</ul></nav>
  <div class="mmenu__foot">
    <p>${esc(site.address.oneLine)}</p>
    <p>${esc(site.hours[0].short)} ${esc(site.hours[0].text)}<br>${esc(site.hours[1].short)} ${esc(site.hours[1].text)}</p>
    <div class="mmenu__cta">
      <a class="btn btn--light" href="${directionsUrl}" target="_blank" rel="noopener">Get directions ${arrow}</a>
      <a class="btn btn--ghost-light" href="tel:${site.phone.tel}">Call us</a>
    </div>
  </div>
</div>`;
}

/* ---------- hours ---------- */
export function hours() {
  const rows = site.hours
    .map((h) => `<div class="hours__row" data-days="${h.days.join(',')}"><dt>${esc(h.label)}</dt><dd>${esc(h.text)}</dd></div>`)
    .join('');
  return `<dl class="hours" data-hours>${rows}<div class="hours__row hours__row--closed" data-days="0"><dt>Sunday</dt><dd>Closed</dd></div></dl>
<p class="hours__note">${esc(site.closedNote)} Kitchen: ${esc(site.kitchen.text)}.</p>`;
}

/* ---------- footer ---------- */
export function footer() {
  const links = nav.map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`).join('');
  return `<footer class="footer">
  <div class="container">
    <div class="footer__mark" aria-hidden="true"><span class="wordmark"></span></div>
    <div class="footer__grid">
      <div class="footer__col footer__col--lead">
        <p class="footer__tag">Good food.<br><em>Great coffee.</em><br>Better company.</p>
      </div>
      <div class="footer__col">
        <h2 class="footer__h">Explore</h2>
        <ul class="footer__list">${links}</ul>
      </div>
      <div class="footer__col">
        <h2 class="footer__h">Visit</h2>
        <address class="footer__addr">${esc(site.address.street)}<br>${esc(site.address.suburb)}, ${esc(site.address.city)}</address>
        <p><a href="${directionsUrl}" target="_blank" rel="noopener" class="u-link">Get directions</a></p>
      </div>
      <div class="footer__col">
        <h2 class="footer__h">Hours</h2>
        <p class="footer__hours">${esc(site.hours[0].label)}<br><span>${esc(site.hours[0].text)}</span></p>
        <p class="footer__hours">${esc(site.hours[1].label)}<br><span>${esc(site.hours[1].text)}</span></p>
        <p class="footer__small">${esc(site.closedNote)}</p>
      </div>
      <div class="footer__col">
        <h2 class="footer__h">Say hello</h2>
        <p><a class="u-link" href="tel:${site.phone.tel}">${esc(site.phone.display)}</a></p>
        <p><a class="u-link" href="mailto:${site.email}">${esc(site.email)}</a></p>
        <p><a class="u-link" href="${site.instagram.url}" target="_blank" rel="noopener">Instagram ${esc(site.instagram.handle)}</a></p>
      </div>
    </div>
    <div class="footer__base">
      <p>© ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.</p>
      <p>Prices in NZD. Menu and hours are subject to change.</p>
    </div>
  </div>
</footer>
<div class="cursor" data-cursor-el aria-hidden="true"><span></span></div>`;
}

/* ---------- home: signature plates ---------- */
const tagList = (tags) =>
  tags && tags.length
    ? `<ul class="tags" aria-label="Dietary">${tags.map((t) => `<li><abbr title="${esc(dietaryLegend[t] || t)}">${esc(t)}</abbr></li>`).join('')}</ul>`
    : '';

export function signature() {
  const items = signatureNames.map(find).filter(Boolean);
  const [hero, ...rest] = items;
  const photo = `
  <article class="plate plate--photo" data-reveal>
    <a class="plate__figure" href="/menu/#breakfast" data-cursor="Menu" aria-label="${esc(hero.name)} — see the full menu">
      <span class="plate__frame" data-clip>
        <img class="plate__img" data-parallax="0.08" src="/img/plate-1024.webp" srcset="/img/plate-1024.webp 1024w, /img/plate-1600.webp 1600w, /img/plate-2400.webp 2400w" sizes="(min-width: 960px) 54vw, 100vw" width="2500" height="1667" loading="lazy" decoding="async" alt="Poached egg with pulled pork, baby spinach and hollandaise on rosemary potato hash, served on a grey plate">
      </span>
    </a>
    <div class="plate__meta">
      <span class="plate__no">01</span>
      <div>
        <h3 class="plate__name">${esc(hero.name)}</h3>
        <p class="plate__desc">${esc(hero.desc)}</p>
        <p class="plate__extra">${hero.extras.map((e) => `${esc(e.label)} <b>+${money(e.price)}</b>`).join(' · ')}</p>
      </div>
      <div class="plate__side">${price(hero.price)}${tagList(hero.tags)}</div>
    </div>
  </article>`;
  const cards = rest
    .map(
      (it, i) => `
  <article class="plate plate--text" data-reveal>
    <span class="plate__no">0${i + 2}</span>
    <div class="plate__body">
      <h3 class="plate__name">${esc(it.name)}</h3>
      <p class="plate__desc">${esc(it.desc)}</p>
    </div>
    <div class="plate__side">${price(it.price)}${tagList(it.tags)}</div>
  </article>`
    )
    .join('');
  return `${photo}<div class="sig__stack">${cards}</div>`;
}

/* ---------- home: coffee board ---------- */
export function board() {
  const rows = boardDrinks
    .map(
      (d) => `<li class="board__row"><span class="board__name">${esc(d.name)}</span><span class="board__dots" aria-hidden="true"></span><span class="board__price">${d.prices
        .map((p) => `<span>${p}</span>`)
        .join('')}</span></li>`
    )
    .join('');
  return `<div class="board__cols" aria-hidden="true"><span>Reg</span><span>Lrg</span></div><ul class="board__list">${rows}</ul>
<p class="board__extra">Extra shot, oat, soy, almond, coconut or decaf <b>+1.00</b></p>`;
}

/* ---------- full menu page ---------- */
function dishes(cat) {
  return `<div class="dishes">${cat.items
    .map((d) => {
      const extras = d.extras
        ? `<ul class="extras">${d.extras.map((e) => `<li><span>${esc(e.label)}</span>${plus(e.price)}</li>`).join('')}</ul>`
        : '';
      return `<article class="dish">
  <header class="dish__head"><h3 class="dish__name">${esc(d.name)}${d.note ? ` <small>(${esc(d.note)})</small>` : ''}</h3>${price(d.price)}</header>
  <p class="dish__desc">${esc(d.desc)}</p>${tagList(d.tags)}${extras}
</article>`;
    })
    .join('')}</div>`;
}

function table(cat) {
  const head = `<div class="mtable__row mtable__row--head" aria-hidden="true"><span></span>${cat.cols.map((c) => `<span>${esc(c)}</span>`).join('')}</div>`;
  const rows = cat.items
    .map(
      (d) =>
        `<div class="mtable__row"><span class="mtable__name">${esc(d.name)}</span>${d.prices
          .map((p) => `<span class="mtable__p">${money(p)}</span>`)
          .join('')}</div>`
    )
    .join('');
  const foot = (cat.footnote || [])
    .map((f) => `<div class="mtable__row mtable__row--foot"><span class="mtable__name">+ ${esc(f.label)}</span><span class="mtable__p mtable__p--both">${money(f.price)}</span></div>`)
    .join('');
  return `<div class="mtable" role="table" aria-label="${esc(cat.name)} prices">${head}${rows}${foot}</div>`;
}

function groups(cat) {
  return `<div class="mgroups">${cat.groups
    .map(
      (g) => `<section class="mgroup">
  <header class="mgroup__head"><h3>${esc(g.title)}</h3>${g.flat ? `<span class="mgroup__flat">${price(g.flat)}</span>` : ''}</header>
  ${g.note ? `<p class="mgroup__note">${esc(g.note)}</p>` : ''}
  <ul class="mgroup__list${g.flat ? ' mgroup__list--cols' : ''}">${g.items
        .map((i) => `<li><span>${esc(i.name)}</span>${i.price ? price(i.price) : ''}</li>`)
        .join('')}</ul>
</section>`
    )
    .join('')}</div>`;
}

function extras(cat) {
  return `<ul class="mextras">${cat.items.map((i) => `<li><span>${esc(i.label)}</span>${plus(i.price)}</li>`).join('')}</ul>`;
}

export function fullMenu() {
  const body = { dishes, table, groups, extras };
  return menu
    .map(
      (cat, i) => `<section class="msec" id="${cat.id}" data-menu-section aria-labelledby="h-${cat.id}">
  <div class="msec__title">
    <span class="msec__n">${String(i + 1).padStart(2, '0')}</span>
    <h2 id="h-${cat.id}" class="msec__h">${esc(cat.name)}</h2>
    <p class="msec__k">${esc(cat.kicker)}</p>
  </div>
  <div class="msec__body">${body[cat.kind](cat)}</div>
</section>`
    )
    .join('');
}

export function menuChips() {
  return menu.map((c) => `<li><a href="#${c.id}" data-chip="${c.id}">${esc(c.name)}</a></li>`).join('');
}

export function menuLegend() {
  const items = ['GF', 'DF', 'VG', 'V']
    .map((k) => `<li><b>${k}</b> ${esc(dietaryLegend[k].replace(' on request', ''))} <i>on request</i></li>`)
    .join('');
  return `<ul class="legend">${items}</ul><p class="legend__note">${menuNotes.map(esc).join(' ')}</p>`;
}

/* ---------- structured data ---------- */
export function jsonLd(ctx) {
  const isMenu = ctx.pathname.startsWith('/menu');
  const cafe = {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    '@id': `${site.url}/#cafe`,
    name: site.name,
    url: `${site.url}/`,
    image: [`${site.url}/img/og-image.jpg`, `${site.url}/img/plate-1600.webp`],
    logo: `${site.url}/img/icon-512.png`,
    telephone: site.phone.tel,
    email: site.email,
    hasMenu: `${site.url}/menu/`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: `${site.address.suburb}, ${site.address.city}`,
      addressCountry: site.address.country,
    },
    openingHoursSpecification: site.hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.schema,
      opens: h.opens,
      closes: h.closes,
    })),
    sameAs: [site.instagram.url],
    hasMap: directionsUrl.replace('dir/?api=1&destination=', 'search/?api=1&query='),
  };
  const data = [cafe];
  if (isMenu) {
    data.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${site.url}/` },
        { '@type': 'ListItem', position: 2, name: 'Menu', item: `${site.url}/menu/` },
      ],
    });
  }
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

export const components = { header, footer, hours, signature, board, fullMenu, menuChips, menuLegend, jsonLd };
