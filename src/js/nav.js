// Sticky navigation: transparent over the hero, solid once scrolled; accessible mobile menu.
export function initNav() {
  const nav = document.querySelector('[data-nav]');
  if (!nav) return;
  const menu = document.querySelector('[data-mmenu]');
  const toggle = nav.querySelector('.nav__toggle');
  const body = document.body;

  let ticking = false;
  const update = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();

  if (!menu || !toggle) return;
  const setOpen = (open) => {
    menu.classList.toggle('is-open', open);
    body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 900px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
}
