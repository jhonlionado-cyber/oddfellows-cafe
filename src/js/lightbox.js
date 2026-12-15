// Full-screen image viewer built on <dialog> (native focus trap, Esc to close).
export function initLightbox() {
  const dlg = document.querySelector('[data-lb]');
  if (!dlg) return;
  const triggers = [...document.querySelectorAll('[data-lightbox]')];
  const img = dlg.querySelector('[data-lb-img]');
  const cap = dlg.querySelector('[data-lb-cap]');
  let index = 0;

  const show = (i) => {
    index = (i + triggers.length) % triggers.length;
    const t = triggers[index];
    img.src = t.dataset.full;
    img.alt = t.dataset.alt || '';
    cap.textContent = (t.dataset.caption || '') + '  ·  ' + (index + 1) + ' / ' + triggers.length;
  };
  triggers.forEach((t, i) => t.addEventListener('click', () => { show(i); dlg.showModal(); }));
  dlg.querySelector('[data-lb-close]').addEventListener('click', () => dlg.close());
  dlg.querySelector('[data-lb-prev]').addEventListener('click', () => show(index - 1));
  dlg.querySelector('[data-lb-next]').addEventListener('click', () => show(index + 1));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
}
