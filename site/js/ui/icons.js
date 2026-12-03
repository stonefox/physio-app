// Inline SVG icon set (stroke icons, 24×24, currentColor).
const s = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;

export const ICONS = {
  today: s('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>'),
  progress: s('<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>'),
  library: s('<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2" transform="rotate(12 17.5 12)"/>'),
  settings: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  cards: s('<rect x="2.5" y="6" width="10" height="14" rx="2" transform="rotate(-10 7.5 13)"/><rect x="11.5" y="4" width="10" height="14" rx="2" transform="rotate(8 16.5 11)"/>'),
  sparkle: s('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>'),
  bolt: s('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  cloud: s('<path d="M7 18a4.5 4.5 0 1 1 .9-8.9A6 6 0 0 1 19.5 11 3.5 3.5 0 0 1 18 18z"/>'),
  cloudOff: s('<path d="m2 2 20 20"/><path d="M7 18a4.5 4.5 0 0 1-1.6-8.7M10 6.3A6 6 0 0 1 19.5 11 3.5 3.5 0 0 1 20.7 17"/>'),
  check: s('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  x: s('<path d="M6 6l12 12M18 6 6 18"/>'),
  play: s('<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>'),
  pause: s('<path d="M8 5v14M16 5v14"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'),
  minus: s('<path d="M5 12h14"/>'),
  reroll: s('<path d="M20 11a8 8 0 0 0-14.6-4.5L4 8"/><path d="M4 3v5h5"/><path d="M4 13a8 8 0 0 0 14.6 4.5L20 16"/><path d="M20 21v-5h-5"/>'),
  heart: s('<path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z"/>'),
  alert: s('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>'),
  stop: s('<path d="M8 2h8l6 6v8l-6 6H8l-6-6V8z"/><path d="M12 8v5M12 16.5v.01"/>'),
  calendar: s('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  coin: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>'),
  share: s('<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>'),
  download: s('<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>'),
  upload: s('<path d="M12 21V9M7 14l5-5 5 5"/><path d="M5 3h14"/>'),
  doc: s('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  key: s('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>'),
  trash: s('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  target: s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
  clock: s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  stethoscope: s('<path d="M6 3v6a5 5 0 0 0 10 0V3"/><path d="M11 14v2a5 5 0 0 0 10 0v-2"/><circle cx="21" cy="12" r="2"/>'),
  flag: s('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
  back: s('<path d="M15 5l-7 7 7 7"/>'),
  next: s('<path d="M9 5l7 7-7 7"/>'),
  info: s('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>'),
  sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: s('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
  feather: s('<path d="M20 4c-8 0-13 5-14 14l-2 2"/><path d="M6 18c6 0 11-2 13-9"/>'),
  logo: `<svg viewBox="0 0 24 24" fill="none" stroke="#1a0b2e" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="5" r="2.4" fill="#1a0b2e"/><path d="M12 8v6M7 10.5h10M12 14l-3.5 6M12 14l3.5 6"/></svg>`,
};

export const SLOT_INFO = {
  M: { name: 'Mobility', short: 'Warm-up', glyph: 'M' },
  A: { name: 'Deep core', short: 'Core', glyph: 'A' },
  B: { name: 'Hip strength', short: 'Hips', glyph: 'B' },
  C: { name: 'Single leg', short: 'Single leg', glyph: 'C' },
  extra: { name: 'Extras', short: 'Bonus', glyph: '+' },
};

export function medal(tierName) {
  const t = tierName.toLowerCase();
  return `<div class="medal ${t}"><svg viewBox="0 0 64 64">
  <defs><linearGradient id="md-${t}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--m1)"/><stop offset=".55" stop-color="var(--m2)"/><stop offset="1" stop-color="var(--m3)"/></linearGradient></defs>
  <path d="M20 2h8l4 14-6 4zM44 2h-8l-4 14 6 4z" fill="var(--m3)" opacity=".8"/>
  <circle cx="32" cy="38" r="22" fill="url(#md-${t})"/>
  <circle cx="32" cy="38" r="16" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/>
  <path d="M32 27l3.4 6.9 7.6 1.1-5.5 5.4 1.3 7.6L32 44.4 25.2 48l1.3-7.6L21 35l7.6-1.1z" fill="rgba(255,255,255,.85)"/>
  <path class="glint" d="M47 22l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2z" fill="#fff"/>
  </svg></div>`;
}
