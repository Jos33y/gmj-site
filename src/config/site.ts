// Ministry facts live here, never as literals in components.
// Source: gmj/build-brief.md and gmj/2026-programme-data.md. Items marked CONFIRM are open.

export const site = {
  name: 'Good Morning Jesus Global Prayer Ministries',
  shortName: 'GMJM',
  place: 'Mountain in the City',
  altName: 'Mount of Solution', // CONFIRM: Solution or Solutions
  positioning: 'Not a church but an interdenominational prayer mountain.',
  founded: '2011-11-11',
  founder: {
    name: 'Prophet Samuel Ademola Oruku',
    styled: 'Prophet S.S.A. Oruku',
    role: 'Founder, Good Morning Jesus Global Prayer Ministries (GMJM)',
  },
  yearTheme: {
    year: 2026,
    title: 'My Year of Divine Total Restoration',
    scripture: 'Joel 2:25',
  },
  address: {
    street: '6/8 Shode Street, off Adepegba Street',
    road: 'Lagos-Abeokuta Expressway',
    area: 'Abule Egba',
    city: 'Lagos',
    country: 'NG',
  },
  helplines: ['+234 803 495 3966', '+234 815 075 3626', '+234 814 336 7568'],
  email: 'goodmorningjesusministrymic@gmail.com', // CONFIRM which inbox is live
  timezone: 'Africa/Lagos',
  // Where the summit of the hero mountain sits. Provisional: just off Adepegba Street.
  // CONFIRM: replace with the pin for the ministry's gate.
  // The gate, as pinned on Google Maps by Joseey (16 Dec 2026). Both "Open in Google Maps" buttons use it.
  mapsLink: 'https://maps.app.goo.gl/UaaqyPzp5XtqwroUA',
  // The gate pin's coordinates: where the summit sits on the drawn maps.
  location: { lat: 6.655413, lon: 3.305240, confirmed: true },
  channels: {
    youtube: 'https://www.youtube.com/@goodmorningjesusministry',
    facebook: 'https://www.facebook.com/goodmorningjesusministry',
  },
  nav: [
    { label: 'Programmes', href: '/programmes' },
    { label: 'Watch', href: '/watch' },
    { label: 'Pray', href: '/pray' },
    { label: 'Visit', href: '/visit' },
    { label: 'About', href: '/about' },
  ],
  navAction: { label: 'Give', href: '/give' },
  checkin: {
    // Show "This is your 12th morning with us" after checking in. CONFIRM with the Prophet; set false to drop it.
    personalCount: true,
    // Local hours when the check-in is open (3am up to noon)
    morningFrom: 3,
    morningUntil: 12,
  },
} as const;

export type Site = typeof site;
