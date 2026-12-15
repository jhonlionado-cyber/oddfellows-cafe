// Highlights today's opening hours (Pacific/Auckland) and updates the hero line.
// Deliberately says "Today" rather than "Open now": public-holiday closures can't be known here.
import { site } from '../data/site.mjs';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function initToday() {
  const w = new Intl.DateTimeFormat('en-US', { timeZone: 'Pacific/Auckland', weekday: 'short' }).format(new Date());
  const dow = DAYS.indexOf(w);
  if (dow < 0) return;

  document.querySelectorAll('[data-hours] [data-days]').forEach((row) => {
    if (row.dataset.days.split(',').map(Number).includes(dow)) row.classList.add('is-today');
  });

  const el = document.querySelector('[data-today-text]');
  if (!el) return;
  const today = site.hours.find((h) => h.days.includes(dow));
  el.textContent = today
    ? 'Today ' + today.text + ' · closed public holidays'
    : 'Closed today · Opens Monday 7:30am';
}
