// Build-time HTML rendering for shared components, the full menu and JSON-LD.
// Used by the Vite plugin in vite.config.js to replace <!--@name--> tokens.
import { site, nav, directionsUrl } from '../src/data/site.mjs';
import { menu, winterMenu, dietaryLegend, menuNotes, signatureNames, boardDrinks } from '../src/data/menu.mjs';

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

const icoFb = `<svg class="ico" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8c-.3 0-1.3-.2-2.4-.2-2.5 0-4.1 1.5-4.1 4.2v2.7H7.6v3.3h2.8V22h3.1z"/></svg>`;
const icoIg = `<svg class="ico" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor"/></svg>`;
const socialLinks = (cls = '') => `<a class="${cls}" href="${site.facebook.url}" target="_blank" rel="noopener">${icoFb}<span>Facebook</span></a><a class="${cls}" href="${site.instagram.url}" target="_blank" rel="noopener">${icoIg}<span>Instagram</span></a>`;

/* ---------- header / mobile menu ---------- */
export function header(ctx) {
  const path = ctx.pathname;
  const isMenu = path.startsWith('/menu');
  const solid = isMenu || path.startsWith('/book');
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
<header class="nav${solid ? ' is-solid' : ''}" data-nav>
  <div class="nav__bar">
    <a class="nav__logo" href="/" aria-label="Oddfellows Café — home"><span class="wordmark" aria-hidden="true"></span></a>
    <nav class="nav__links" aria-label="Primary"><ul>${links}</ul></nav>
    <a class="nav__call nav__book" href="/book/">Book a table</a>
    <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu"><span></span><span></span></button>
  </div>
</header>
<div class="mmenu" id="mobile-menu" data-mmenu aria-label="Menu">
  <nav aria-label="Mobile"><ul>${mlinks}</ul></nav>
  <div class="mmenu__foot">
    <p>${esc(site.address.oneLine)}</p>
    <p>${esc(site.hours[0].short)} ${esc(site.hours[0].text)}<br>${esc(site.hours[1].short)} ${esc(site.hours[1].text)}</p>
    <div class="mmenu__cta">
      <a class="btn btn--light" href="/book/">Book a table ${arrow}</a>
      <a class="btn btn--ghost-light" href="tel:${site.phone.tel}">Call us</a>
    </div>
    <p class="mmenu__social">${socialLinks('social-link')}</p>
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
  const links = [...nav, { label: 'Book a table', href: '/book/' }].map((l) => `<li><a href="${l.href}">${esc(l.label)}</a></li>`).join('');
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
        <p class="footer__social">${socialLinks('social-link')}</p>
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
      return `<article class="dish" data-tags="${esc((d.tags || []).join(' '))}">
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
  const sec = (cat, i, extra = '') => `<section class="msec${cat.id === 'winter' ? ' msec--winter' : ''}" id="${cat.id}" data-menu-section aria-labelledby="h-${cat.id}">
  <div class="msec__title">
    <span class="msec__n">${String(i + 1).padStart(2, '0')}</span>
    <h2 id="h-${cat.id}" class="msec__h">${esc(cat.name)}</h2>
    <p class="msec__k">${esc(cat.kicker)}</p>
  </div>
  <div class="msec__body">${extra}${body[cat.kind](cat)}</div>
</section>`;
  const main = menu.map((cat, i) => sec(cat, i)).join('');
  const winter = sec(winterMenu, menu.length, `<p class="msec__intro">${esc(winterMenu.intro)}</p>`);
  return main + winter;
}
export function menuChips() {
  return [...menu, winterMenu].map((c) => `<li><a href="#${c.id}" data-chip="${c.id}">${esc(c.id === 'winter' ? 'Winter menu' : c.name)}</a></li>`).join('');
}

export function menuLegend() {
  const items = ['GF', 'DF', 'VG', 'V']
    .map((k) => `<li><b>${k}</b> ${esc(dietaryLegend[k].replace(' on request', ''))} <i>on request</i></li>`)
    .join('');
  return `<ul class="legend">${items}</ul><p class="legend__note">${menuNotes.map(esc).join(' ')}</p>`;
}

export function menuFilter() {
  const btn = (k, label) => `<button class="mfilter__btn" type="button" aria-pressed="false" data-filter="${k}"><b>${k}</b><span>${esc(label)}</span></button>`;
  return `<div class="mfilter" data-mfilter role="group" aria-label="Filter the menu by dietary need">
  <p class="mfilter__label">Show dishes that can be made</p>
  <div class="mfilter__row">${btn('GF', 'Gluten free')}${btn('DF', 'Dairy free')}${btn('V', 'Vegetarian')}${btn('VG', 'Vegan')}<button class="mfilter__clear" type="button" data-filter-clear hidden>Clear</button></div>
  <p class="mfilter__status" data-filter-status role="status" aria-live="polite"></p>
</div>`;
}

export function visitSocial() {
  return `<span class="visit__social-l">Follow us</span>${socialLinks('social-link')}`;
}

export function social() {
  return `<section class="follow" aria-labelledby="follow-title">
  <div class="container follow__in">
    <div class="follow__text" data-reveal>
      <p class="eyebrow"><span class="eyebrow__n">07</span> Follow along</p>
      <h2 class="display" id="follow-title" data-lines>Keep up with <em>Oddfellows.</em></h2>
      <p class="follow__p">Photos, news and what’s happening at the café — find us on Facebook and Instagram.</p>
    </div>
    <div class="follow__cards" data-reveal>
      <a class="fcard" href="${site.facebook.url}" target="_blank" rel="noopener">
        <span class="fcard__ico">${icoFb}</span>
        <span class="fcard__t">Facebook<small>/${esc(site.facebook.handle)}</small></span>
        <span class="fcard__go" aria-hidden="true">${arrow}</span>
      </a>
      <a class="fcard" href="${site.instagram.url}" target="_blank" rel="noopener">
        <span class="fcard__ico">${icoIg}</span>
        <span class="fcard__t">Instagram<small>${esc(site.instagram.handle)}</small></span>
        <span class="fcard__go" aria-hidden="true">${arrow}</span>
      </a>
    </div>
  </div>
</section>`;
}

/* ---------- booking ---------- */
const B = site.booking;
const endpoint = () => process.env.BOOKING_ENDPOINT || B.endpoint || '';

const field = (id, label, control, { hint = '', optional = false } = {}) => `
  <div class="field" data-field="${id}">
    <label class="field__label" for="b-${id}">${esc(label)}${optional ? ' <span class="field__opt">optional</span>' : ''}</label>
    ${control}
    ${hint ? `<p class="field__hint" id="b-${id}-hint">${hint}</p>` : ''}
    <p class="field__err" id="b-${id}-err" data-err="${id}" role="alert"></p>
  </div>`;

export function bookingForm() {
  if (!endpoint()) {
    // Safe fallback until the booking backend is connected: email or phone.
    return `<div class="bfallback">
  <h2 class="bfallback__h">Book by email or phone</h2>
  <p>${esc(B.policy)}</p>
  <div class="bfallback__cta">
    <a class="btn btn--primary" href="${B.mailto}">Email a booking request ${arrow}</a>
    <a class="btn btn--dark" href="tel:${site.phone.tel}">Call ${esc(site.phone.display)}</a>
  </div>
</div>`;
  }
  const partyOpts = Array.from({ length: B.maxOnlineParty }, (_, i) => `<option value="${i + 1}">${i + 1}${i === 0 ? ' person' : ' people'}</option>`).join('');
  return `<form class="bform" data-booking-form data-endpoint="${esc(endpoint())}" novalidate autocomplete="on">
  <div class="bform__grid">
    ${field('date', 'Date', `<input class="input" id="b-date" name="date" type="date" required aria-describedby="b-date-err">`)}
    ${field('time', 'Time', `<select class="input" id="b-time" name="time" required disabled aria-describedby="b-time-hint b-time-err"><option value="">Choose a date first</option></select>`, { hint: 'Mon – Fri 7:30am – 3:00pm · Sat 8:30am – 2:00pm' })}
    ${field('party', 'Guests', `<select class="input" id="b-party" name="party" required aria-describedby="b-party-hint b-party-err"><option value="">Select…</option>${partyOpts}</select>`, { hint: `${B.maxOnlineParty + 1}+ guests? Please call us.` })}
  </div>
  <div class="bform__grid bform__grid--2">
    ${field('name', 'Your name', `<input class="input" id="b-name" name="name" type="text" autocomplete="name" required maxlength="80" aria-describedby="b-name-err">`)}
    ${field('phone', 'Mobile / phone', `<input class="input" id="b-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required maxlength="30" aria-describedby="b-phone-hint b-phone-err">`, { hint: 'We’ll use this to confirm your booking.' })}
  </div>
  ${field('email', 'Email', `<input class="input" id="b-email" name="email" type="email" autocomplete="email" maxlength="120" aria-describedby="b-email-err">`, { optional: true })}
  ${field('notes', 'Anything we should know?', `<textarea class="input input--area" id="b-notes" name="notes" rows="3" maxlength="300" aria-describedby="b-notes-hint b-notes-err"></textarea>`, { optional: true, hint: 'High chair, dietary needs, celebrating something…' })}
  <div class="bhp" aria-hidden="true"><label>Leave this empty <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="field field--check" data-field="consent">
    <label class="check"><input type="checkbox" id="b-consent" name="consent" required aria-describedby="b-consent-err"><span>I’m happy for Oddfellows to use these details to contact me about this booking. They’re kept only to manage bookings.</span></label>
    <p class="field__err" id="b-consent-err" data-err="consent" role="alert"></p>
  </div>
  <p class="bform__status" data-status role="status" aria-live="polite"></p>
  <div class="bform__actions">
    <button class="btn btn--primary" type="submit" data-submit><span data-submit-label>Request this table</span> ${arrow}</button>
    <p class="bform__fine">This sends a <b>request</b> — we’ll confirm by phone or email. We’re closed on public holidays.</p>
  </div>
</form>
<div class="bdone" data-booking-done hidden tabindex="-1">
  <p class="bdone__k">Request received</p>
  <h2 class="bdone__h" data-done-title>Thank you!</h2>
  <p class="bdone__p" data-done-text></p>
  <dl class="bdone__sum" data-done-sum></dl>
  <p class="bdone__p">Need to change something? Call <a class="u-link" href="tel:${site.phone.tel}">${esc(site.phone.display)}</a> or email <a class="u-link" href="mailto:${site.email}">${esc(site.email)}</a> and quote your reference.</p>
  <p><a class="btn btn--dark" href="/">Back to home</a></p>
</div>
<noscript><p class="bfallback__ns">Online booking needs JavaScript. Please call <a href="tel:${site.phone.tel}">${esc(site.phone.display)}</a> or email <a href="mailto:${site.email}">${esc(site.email)}</a>.</p></noscript>`;
}

export function bookingAside() {
  return `<aside class="baside">
  <h2 class="label">Opening hours</h2>
  ${hours()}
  <h2 class="label baside__h">How booking works</h2>
  <ul class="baside__list">
    <li>Tell us when and how many — we confirm by phone or email.</li>
    <li>Parties over ${B.groupThreshold}: please book at least ${B.groupNoticeHours} hours ahead.</li>
    <li>Smaller groups are always welcome to just turn up and find a table.</li>
  </ul>
  <p class="baside__call"><a class="btn btn--outline" href="tel:${site.phone.tel}">Call ${esc(site.phone.display)}</a></p>
</aside>`;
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
    sameAs: [site.facebook.url, site.instagram.url],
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

export const components = { header, footer, hours, signature, board, fullMenu, menuChips, menuLegend, jsonLd, bookingForm, bookingAside, menuFilter, social, visitSocial };
