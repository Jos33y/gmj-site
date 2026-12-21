// The site's one icon set, as SVG markup, for components (Icon.astro) and for HTML built in code
// (the Watch archive rows). One line style: 24px grid, 1.75 stroke, round ends and joins.
export type IconName =
  | 'phone' | 'email' | 'pin' | 'calendar' | 'calendar-add' | 'clock' | 'duration' | 'play' | 'live'
  | 'copy' | 'copied' | 'share' | 'download' | 'speaker' | 'mic' | 'new-tab' | 'send';

export const ICON_PATHS: Record<IconName, string> = {
  phone: '<path d="M7.1 3.5h2.5l1.4 3.7-1.9 1.4a11.5 11.5 0 0 0 6.3 6.3l1.4-1.9 3.7 1.4v2.5a2.1 2.1 0 0 1-2.3 2.1A16.4 16.4 0 0 1 5 5.8a2.1 2.1 0 0 1 2.1-2.3Z"/>',
  email: '<rect x="3" y="5.5" width="18" height="13" rx="2.2"/><path d="m3.8 7.2 8.2 6 8.2-6"/>',
  pin: '<path d="M12 21s-6.6-6-6.6-11.1a6.6 6.6 0 0 1 13.2 0C18.6 15 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.4"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  'calendar-add': '<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 12.6v5.2M9.4 15.2h5.2"/>',
  clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.1 2"/>',
  duration: '<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4.3 8 4.9 8 8.5s-8 4.2-8 8.5M16 3.5c0 4.3-8 4.9-8 8.5s8 4.2 8 8.5"/>',
  play: '<circle cx="12" cy="12" r="8.6"/><path d="M10.2 8.7v6.6l5.2-3.3Z"/>',
  live: '<circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none"/><path d="M8.3 8.3a5.2 5.2 0 0 0 0 7.4M15.7 8.3a5.2 5.2 0 0 1 0 7.4M5.5 5.5a9.2 9.2 0 0 0 0 13M18.5 5.5a9.2 9.2 0 0 1 0 13"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.2"/><path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
  copied: '<path d="m5 12.6 4.4 4.4L19 7.4"/>',
  share: '<circle cx="17.5" cy="5.8" r="2.4"/><circle cx="6.5" cy="12" r="2.4"/><circle cx="17.5" cy="18.2" r="2.4"/><path d="m8.6 10.8 6.8-3.8M8.6 13.2l6.8 3.8"/>',
  download: '<path d="M12 4v10.5M7.6 10.3l4.4 4.4 4.4-4.4M4.5 19.5h15"/>',
  speaker: '<path d="M4 9.4h3.4L12 5.6v12.8l-4.6-3.8H4Z"/><path d="M15.4 9.1a4.1 4.1 0 0 1 0 5.8M17.9 6.6a7.7 7.7 0 0 1 0 10.8"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0M12 17.6V21M9.2 21h5.6"/>',
  'new-tab': '<path d="M13.5 4H20v6.5M20 4l-8.5 8.5M18 13.8V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4.2"/>',
  send: '<path d="M20.6 3.4 3.6 10.3l6.6 3.1 3.1 6.6Z"/><path d="m10.2 13.4 4.6-4.6"/>',
};

export const iconSvg = (name: IconName, cls = 'ic') =>
  `<svg class="${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name]}</svg>`;
