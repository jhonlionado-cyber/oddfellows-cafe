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
