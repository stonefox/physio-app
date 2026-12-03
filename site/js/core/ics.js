// Recurring calendar event (.ics) for the chosen days and time, in Australia/Sydney.

const DAY_CODES = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

const VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  'TZID:Australia/Sydney',
  'BEGIN:STANDARD',
  'DTSTART:19700405T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=4;BYDAY=1SU',
  'TZOFFSETFROM:+1100',
  'TZOFFSETTO:+1000',
  'TZNAME:AEST',
  'END:STANDARD',
  'BEGIN:DAYLIGHT',
  'DTSTART:19701004T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=1SU',
  'TZOFFSETFROM:+1000',
  'TZOFFSETTO:+1100',
  'TZNAME:AEDT',
  'END:DAYLIGHT',
  'END:VTIMEZONE',
];

const pad = n => String(n).padStart(2, '0');

/**
 * @param {object} o
 * @param {number[]} o.days     0=Mon … 6=Sun
 * @param {string}   o.time     'HH:MM'
 * @param {string}   o.startDate 'YYYY-MM-DD' (first day to consider)
 * @param {number}   [o.minutes=15]
 * @param {string}   [o.url]    link back to the app
 * @param {string}   [o.uid]
 * @param {string}   [o.stamp]  DTSTAMP (UTC, for tests)
 */
export function buildIcs({ days, time, startDate, minutes = 15, url = '', uid = 'core-hips-routine', stamp }) {
  if (!days?.length) throw new Error('Pick at least one day');
  const [hh, mm] = time.split(':').map(Number);
  const end = hh * 60 + mm + minutes;
  const d = startDate.replace(/-/g, '');
  const dtstamp = stamp || new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const byday = [...days].sort((a, b) => a - b).map(i => DAY_CODES[i]).join(',');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Core & Hips//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...VTIMEZONE,
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;TZID=Australia/Sydney:${d}T${pad(hh)}${pad(mm)}00`,
    `DTEND;TZID=Australia/Sydney:${d}T${pad(Math.floor(end / 60) % 24)}${pad(end % 60)}00`,
    `RRULE:FREQ=WEEKLY;BYDAY=${byday}`,
    'SUMMARY:Core & Hips (11 min)',
    `DESCRIPTION:Deal your session.${url ? ' ' + url : ''} Bad day? Do the 6-minute version — it still counts.`,
    ...(url ? [`URL:${url}`] : []),
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Core & Hips',
    'TRIGGER:-PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

// RFC 5545: lines longer than 75 octets are folded.
function foldLine(line) {
  if (line.length <= 75) return line;
  const parts = [];
  for (let i = 0; i < line.length; i += i === 0 ? 75 : 74) parts.push(line.slice(i, i + (i === 0 ? 75 : 74)));
  return parts.join('\r\n ');
}
