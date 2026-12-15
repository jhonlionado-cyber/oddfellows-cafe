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

  // dow: 0 = Sunday … 6 = Saturday. Minutes after midnight, Pacific/Auckland.
  hours: [
    { label: 'Monday – Friday', short: 'Mon – Fri', days: [1, 2, 3, 4, 5], open: 450, close: 900, text: '7:30am – 3:00pm', schema: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:30', closes: '15:00' },
    { label: 'Saturday', short: 'Sat', days: [6], open: 510, close: 840, text: '8:30am – 2:00pm', schema: ['Saturday'], opens: '08:30', closes: '14:00' },
  ],
  closedNote: 'Closed Sundays and public holidays.',
  kitchen: { label: 'Kitchen', text: 'Monday – Friday, 7:30am – 2:00pm' },

  booking: {
    // Verbatim policy from the live site. There is no online booking system.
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
