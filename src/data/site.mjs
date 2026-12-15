// Single source of truth for business facts.
// Every value here comes from the live site (oddfellowscafe.co.nz) or the café's own printed menu.
// Nothing is invented. Anything not verified is simply left out.

export const site = {
  name: 'Oddfellows Café',
  legalShort: 'Oddfellows Cafe',
  url: 'https://www.oddfellowscafe.co.nz',
  email: 'info@oddfellowscafe.co.nz',
  phone: { display: '022 010 0911', tel: '+64220100911' },
  address: {
    street: '5 Disraeli Street',
    suburb: 'Addington',
    city: 'Christchurch',
    country: 'NZ',
    oneLine: '5 Disraeli Street, Addington, Christchurch',
  },
  // From the café's printed Winter 2026 menu (Instagram: @oddfellows.cafe)
  instagram: { handle: '@oddfellows.cafe', url: 'https://www.instagram.com/oddfellows.cafe/' },
  // Facebook page supplied by the café owner.
  facebook: { handle: 'oddfellows.cafe.chch', url: 'https://www.facebook.com/oddfellows.cafe.chch' },

  // dow: 0 = Sunday … 6 = Saturday. Minutes after midnight, Pacific/Auckland.
  hours: [
    { label: 'Monday – Friday', short: 'Mon – Fri', days: [1, 2, 3, 4, 5], open: 450, close: 900, text: '7:30am – 3:00pm', schema: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:30', closes: '15:00' },
    { label: 'Saturday', short: 'Sat', days: [6], open: 510, close: 840, text: '8:30am – 2:00pm', schema: ['Saturday'], opens: '08:30', closes: '14:00' },
  ],
  closedNote: 'Closed Sundays and public holidays.',
  kitchen: { label: 'Kitchen', text: 'Monday – Friday, 7:30am – 2:00pm' },

  booking: {
    // URL of the deployed Google Apps Script web app (see BOOKING-SETUP.md).
    // Leave empty to show the email/phone fallback instead of the form.
    // May also be supplied at build time with the BOOKING_ENDPOINT environment variable.
    endpoint: 'https://script.google.com/macros/s/AKfycbylBx7kvEBEMyLcbFVMBp6dayymFQLmXmkGQEwDNo9mLl826NMuAZdZKAJP8BkB93Rd/exec',
    groupThreshold: 4, // parties larger than this need notice (café policy: "over 4 people")
    groupNoticeHours: 24, // … at least this many hours ahead (café policy)
    minLeadMinutes: 60, // any online request must be at least this far in the future
    slotMinutes: 30, // time choices every 30 minutes
    lastSlotBeforeCloseMinutes: 30, // latest time offered = closing time minus this
    advanceDays: 90, // how far ahead people can book
    maxOnlineParty: 12, // larger groups are asked to call
    // Original policy from the live site (kept as the fallback wording).
    policy: 'For bookings over 4 people, please email us at least 24 hours before your booking request. Otherwise, turn up and find yourself a table.',
    mailto: 'mailto:info@oddfellowscafe.co.nz?subject=Table%20booking%20request&body=Hi%20Oddfellows%2C%0A%0ADate%3A%20%0ATime%3A%20%0ANumber%20of%20people%3A%20%0AName%3A%20%0APhone%3A%20',
  },
};

export const directionsUrl =
  'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent('Oddfellows Cafe, ' + site.address.oneLine + ', New Zealand');
export const mapsPlaceUrl =
  'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Oddfellows Cafe, ' + site.address.oneLine + ', New Zealand');

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Our Story', href: '/#story' },
  { label: 'Menu', href: '/menu/' },
  { label: 'Gallery', href: '/#gallery' },
  { label: 'Contact', href: '/#visit' },
];
