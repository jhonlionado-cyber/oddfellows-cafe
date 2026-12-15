// Motion system — GSAP + ScrollTrigger. Loaded only when the visitor has not asked for reduced motion.
// Principles: one idea at a time, long eases, nothing bouncy. Mobile gets the lightweight set.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const navH = () => (window.innerWidth < 900 ? 64 : 76) - 4;

/* ---- word-mask splitting for [data-lines] headings ---- */
function splitWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/([ \t\n]+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^[ \t\n]+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
          const line = document.createElement('span');
          line.className = 'line';
          const inner = document.createElement('span');
          inner.className = 'line__in';
          inner.textContent = p;
          line.appendChild(inner);
          frag.appendChild(line);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  const words = $$('.line__in', el);
  gsap.set(words, { yPercent: 112, autoAlpha: 1 });
  return words;
}

/* ---- smooth anchors + page transitions ---- */
function initAnchors() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || a.target === '_blank' || a.hasAttribute('download')) return;
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
    const samePage = url.pathname === location.pathname;
    if (samePage && url.hash) {
      const target = $(url.hash);
      if (!target) return;
      e.preventDefault();
      gsap.to(window, { scrollTo: { y: target, offsetY: navH() + 8, autoKill: true }, duration: 1.25, ease: 'power3.inOut' });
      history.pushState(null, '', url.hash);
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    } else if (samePage && !url.hash && url.search === location.search) {
      e.preventDefault();
      gsap.to(window, { scrollTo: 0, duration: 1.2, ease: 'power3.inOut' });
    } else if (!samePage) {
      e.preventDefault();
      const c = $('[data-curtain]');
      gsap.set(c, { display: 'grid' });
      gsap.fromTo(c, { yPercent: 101 }, { yPercent: 0, duration: 0.65, ease: 'power3.inOut', onComplete: () => { location.href = a.href; } });
    }
  });
  // returning via the back/forward cache: never leave the curtain covering the page
  window.addEventListener('pageshow', (e) => { if (e.persisted) gsap.set('[data-curtain]', { display: 'none' }); });
}

/* ---- custom cursor (fine pointers only) ---- */
function initCursor() {
  const el = $('[data-cursor-el]');
  if (!el) return;
  const label = $('span', el);
  const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
  const y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); }, { passive: true });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    if (t) { label.textContent = t.dataset.cursor; el.classList.add('is-on'); }
  });
  document.addEventListener('pointerout', (e) => {
    const leaving = e.target.closest('[data-cursor]');
    const entering = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-cursor]');
    if (leaving && !entering) el.classList.remove('is-on');
  });
}

/* ---- entrance: curtain lifts, hero image settles, headline rises line by line ---- */
function heroIntro() {
  const curtain = $('[data-curtain]');
  const hero = $('[data-hero]');
  gsap.set(curtain, { yPercent: 0, display: 'grid' });
  root.classList.remove('is-entering');

  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.to(curtain, { yPercent: -101, duration: 0.95, ease: 'power4.inOut' }, 0.2).set(curtain, { display: 'none' });

  if (!hero) {
    const h = $('[data-lines]');
    if (h) tl.fromTo($$('.line__in', h), { yPercent: 112 }, { yPercent: 0, duration: 1.2, stagger: 0.08 }, 0.7);
    return tl;
  }

  const img = $('[data-hero-img]');
  const swash = $('[data-draw]');
  const len = swash.getTotalLength();
  gsap.set(swash, { strokeDasharray: len, strokeDashoffset: len });
  gsap.set($$('[data-hero-line]'), { yPercent: 112, autoAlpha: 1 });
  tl.fromTo(img, { scale: 1.2 }, { scale: 1.04, duration: 3.2, ease: 'power3.out' }, 0.1)
    .fromTo($$('[data-hero-line]'), { yPercent: 112 }, { yPercent: 0, duration: 1.35, stagger: 0.13 }, 0.85)
    .to(swash, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 1.8)
    .fromTo($$('[data-hero-in]'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, stagger: 0.12, clearProps: 'transform' }, 1.3);
  return tl;
}

export async function initMotion() {
  // Let the hero image decode so the reveal never starts on an empty frame.
  const heroImg = $('[data-hero-img]');
  if (heroImg && heroImg.decode) {
    await Promise.race([heroImg.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1200))]);
  }

  $$('[data-lines]').forEach(splitWords);
  const firstLines = $('[data-lines]');
  const hero = $('[data-hero]');
  const mm = gsap.matchMedia();

  mm.add('(min-width: 900px)', () => {
    if (heroImg) gsap.to(heroImg, { scale: 1.1, duration: 26, delay: 4.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    $$('[data-float]').forEach((b, i) =>
      gsap.to(b, { y: parseFloat(b.dataset.float), rotation: '+=16', duration: 4.5 + i * 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    );
    $$('[data-steam]').forEach((p, i) =>
      gsap.fromTo(p, { opacity: 0.15, y: 6 }, { opacity: 0.7, y: -8, duration: 2.8 + i * 0.5, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.35 })
    );
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) initCursor();
  });

  const intro = heroIntro();
  initAnchors();

  /* hero parallax */
  if (hero) {
    const amp = window.innerWidth < 900 ? 7 : 12;
    gsap.to('[data-hero-media]', { yPercent: amp, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__inner', { y: -50, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: '35% top', end: 'bottom top', scrub: true } });
  }

  /* scroll reveals */
  $$('[data-lines]').forEach((h) => {
    if (!hero && h === firstLines) return; // first heading on inner pages is handled by the intro
    gsap.to($$('.line__in', h), { yPercent: 0, duration: 1.15, ease: 'power4.out', stagger: 0.07, scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
  });
  $$('[data-reveal]').forEach((el) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  /* image clip reveals + gentle parallax */
  $$('[data-clip]').forEach((frame) => {
    const img = $('img', frame);
    gsap.timeline({ scrollTrigger: { trigger: frame, start: 'top 85%', once: true } })
      .to(frame, { clipPath: 'inset(0 0 0% 0)', duration: 1.5, ease: 'power4.inOut' })
      .fromTo(img, { scale: 1.3 }, { scale: 1, duration: 2, ease: 'power3.out' }, 0);
  });
  $$('[data-parallax]').forEach((img) => {
    const a = parseFloat(img.dataset.parallax) * (window.innerWidth < 900 ? 40 : 60);
    gsap.fromTo(img, { yPercent: -a }, { yPercent: a, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* horizontal gallery: pinned & scroll-driven on desktop, native swipe on touch */
  mm.add('(min-width: 960px)', () => {
    const gal = $('[data-gallery]');
    if (!gal) return;
    const vp = $('[data-viewport]', gal);
    const track = $('[data-track]', gal);
    gal.setAttribute('data-pinned', '');
    const dist = () => {
      const cs = getComputedStyle(vp);
      return Math.max(0, track.scrollWidth + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) - vp.clientWidth);
    };
    gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: { trigger: gal, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.7, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    return () => gal.removeAttribute('data-pinned');
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());

  // honour a #hash once pinned layouts exist
  if (location.hash) {
    const jump = () => {
      const t = $(location.hash);
      if (t) gsap.set(window, { scrollTo: { y: t, offsetY: navH() + 8 } });
    };
    requestAnimationFrame(jump);
    intro.eventCallback('onComplete', jump);
  }
}
