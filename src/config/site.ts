// Ministry facts live here, never as literals in components.
// Source: gmj/build-brief.md and gmj/2026-programme-data.md. Items marked CONFIRM are open.

export const site = {
  name: 'Good Morning Jesus Global Prayer Ministries',
  shortName: 'GMJM',
  place: 'Mountain in the City',
  altName: 'Mount of Solutions', // corrected by Joseey, 19 Dec 2026 ("Solutions", plural)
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
    youtubeChannelId: 'UCPDFaej37me94BAemsV7iKQ', // for the live embed on Watch
  },
  // The mountain's own order: prayer first. The blog is in the footer.
  nav: [
    { label: 'Pray', href: '/pray' },
    { label: 'Watch', href: '/watch' },
    { label: 'Programmes', href: '/programmes' },
    { label: 'Testimonies', href: '/testimonies' },
    { label: 'Visit', href: '/visit' },
    { label: 'About', href: '/about' },
  ],
  navAction: { label: 'Give', href: '/give' },
  // General: the ministry's everyday account for tithe and offering (confirmed by Joseey, 16 Dec 2026).
  // Building: printed in the 15th Anniversary brochure and shown on the July 2026 streams.
  giving: {
    general: { label: 'Tithe, offering and seed', bank: 'First City Monument Bank (FCMB)', number: '3746613010', name: 'Goodmorning Jesus Ministry' },
    building: { label: 'The new building', bank: 'Zenith Bank', number: '1229812047', name: 'Goodmorning Jesus Global Prayer Ministries' },
  },
  building: {
    target: 5_000_000_000, // naira, from the 30 Jul 2026 appeal
    dedication: 'December 2027', // the date the Prophet gave (9 Jul 2026)
    raised: null as number | null, // no progress line until there is a real figure from the ministry
    designVideo: 'https://www.youtube.com/watch?v=p3yCLCGkgAE&t=19688s', // the 3D design presented, 9 Jul 2026
    // The wall of names on /building. Off until the first pledges are confirmed (Joseey, 18 Dec 2026):
    // an empty wall says nobody has given. Set true once names are on it.
    showWall: false,
  },
  checkin: {
    // Show "This is your 12th morning with us" after checking in. CONFIRM with the Prophet; set false to drop it.
    personalCount: true,
    // Local hours when the check-in is open (3am up to noon)
    morningFrom: 3,
    morningUntil: 12,
  },
} as const;

export type Site = typeof site;
