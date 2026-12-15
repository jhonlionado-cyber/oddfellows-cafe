// Menu page: highlight the category chip for the section in view.
export function initMenuNav() {
  const list = document.querySelector('.mnav__list');
  if (!list) return;
  const chips = [...list.querySelectorAll('[data-chip]')];
  const sections = chips.map((c) => document.getElementById(c.dataset.chip)).filter(Boolean);
  if (!('IntersectionObserver' in window)) return;

  let current = null;
  const setActive = (id) => {
    if (id === current) return;
    current = id;
    chips.forEach((c) => {
      const on = c.dataset.chip === id;
      c.classList.toggle('is-active', on);
      if (on) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current');
      if (on) {
        const left = c.offsetLeft - (list.clientWidth - c.offsetWidth) / 2;
        list.scrollTo({ left, behavior: 'smooth' });
      }
    });
  };
  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible[0]) setActive(visible[0].target.id);
    },
    { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
  );
  sections.forEach((s) => io.observe(s));
}

// Menu page: filter dishes by dietary need (GF / DF / V / VG). Dishes list what they can be made as ("on request").
export function initMenuFilter() {
  const root = document.querySelector('[data-mfilter]');
  if (!root) return;
  const btns = [...root.querySelectorAll('[data-filter]')];
  const clear = root.querySelector('[data-filter-clear]');
  const status = root.querySelector('[data-filter-status]');
  const dishes = [...document.querySelectorAll('.dish')];
  const secs = [...document.querySelectorAll('[data-menu-section]')];
  const chips = [...document.querySelectorAll('[data-chip]')];
  const dishSecs = secs.filter((s) => s.querySelector('.dish'));
  const apply = () => {
    const on = btns.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.filter);
    let shown = 0;
    dishes.forEach((d) => {
      const tags = (d.dataset.tags || '').split(' ');
      // "VG" implies it can be made vegetarian too
      const ok = on.every((f) => tags.includes(f) || (f === 'V' && tags.includes('VG')));
      d.hidden = !ok;
      if (ok) shown++;
    });
    secs.forEach((s) => {
      const isDish = dishSecs.includes(s);
      const any = !isDish || !on.length || [...s.querySelectorAll('.dish')].some((d) => !d.hidden);
      s.hidden = !any;
      const c = chips.find((x) => x.dataset.chip === s.id);
      if (c) c.parentElement.classList.toggle('mchip-hidden', !any);
    });
    clear.hidden = !on.length;
    status.textContent = on.length ? `${shown} dish${shown === 1 ? '' : 'es'} can be made ${on.join(' + ')}. Drinks, sides and take-home items are not filtered.` : '';
  };
  btns.forEach((b) => b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); apply(); }));
  clear.addEventListener('click', () => { btns.forEach((b) => b.setAttribute('aria-pressed', 'false')); apply(); });
}
