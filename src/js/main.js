import { initNav } from './nav.js';
import { initToday } from './today.js';
import { initMenuNav, initMenuFilter } from './menu.js';
import { initLightbox } from './lightbox.js';

initNav();
initToday();
initMenuNav();
initMenuFilter();
initLightbox();

// Booking form code (and its rules) only loads on /book/.
if (document.querySelector('[data-booking-form]')) {
  import('./booking.js').then((m) => m.initBooking());
}

const root = document.documentElement;
if (root.classList.contains('js-motion')) {
  // GSAP is loaded only when motion is allowed, so reduced-motion visitors never download it.
  import('./motion.js')
    .then((m) => m.initMotion())
    .then(() => { window.__ofReady = true; })
    .catch((err) => {
      console.error('Motion failed to start — showing static page.', err);
      root.classList.remove('js-motion', 'is-entering');
    });
}
