// Understands dates and times the way people (and phone keyboards) type them.

const MONTHS: Record<string, number> = {
  jan: 1, january: 1, januar: 1, jän: 1, jänner: 1,
  feb: 2, february: 2, februar: 2,
  mar: 3, march: 3, mär: 3, märz: 3, maerz: 3,
  apr: 4, april: 4,
  may: 5, mai: 5,
  jun: 6, june: 6, juni: 6,
  jul: 7, july: 7, juli: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10, okt: 10, oktober: 10,
  nov: 11, november: 11,
  dec: 12, december: 12, dez: 12, dezember: 12,
};

const pad = (n: number) => String(n).padStart(2, '0');

function build(y: number, m: number, d: number): string | null {
  if (y < 100) y += 2000; // "26" → 2026
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null;
  return `${y}-${pad(m)}-${pad(d)}`;
}

// No year typed: use the next time that day comes round.
function nextYear(m: number, d: number, today = new Date()): number {
  const y = today.getFullYear();
  const thisYear = new Date(y, m - 1, d);
  const startOfToday = new Date(y, today.getMonth(), today.getDate());
  return thisYear < startOfToday ? y + 1 : y;
}

/**
 * Turns a typed date into "YYYY-MM-DD", or null if it isn't a real date. Understands:
 * 14.11.2026 · 14/11/26 · 2026-11-14 · December 20 2026 · Dec 20, 2026 · 20 December 2026 ·
 * Sun, 20 Dec 2026 · 20. Dezember 2026 · December 20 (no year → the next one)
 */
export function parseDate(text: string, today = new Date()): string | null {
  const t = text.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!t) return null;

  const iso = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return build(+iso[1], +iso[2], +iso[3]);

  const num = t.match(/^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{2}|\d{4}))?\.?$/);
  if (num) {
    const [d, m] = [+num[1], +num[2]];
    return build(num[3] ? +num[3] : nextYear(m, d, today), m, d);
  }

  // Words: drop a weekday, commas, "the", "of" and endings like 20th, then look for a month name.
  const words = t
    .replace(/,/g, ' ')
    .replace(/\b(\d{1,2})(st|nd|rd|th)\b/g, '$1')
    .replace(/\b(the|of)\b/g, ' ')
    .split(/[\s.]+/)
    .filter(Boolean)
    .filter((w) => !/^(mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)(day)?$|^(mo|di|mi|do|fr|sa|so)$/.test(w));

  const monthAt = words.findIndex((w) => MONTHS[w] !== undefined);
  if (monthAt === -1) return null;
  const m = MONTHS[words[monthAt]];
  const nums = words.filter((w, i) => i !== monthAt && /^\d+$/.test(w)).map(Number);
  if (words.length !== nums.length + 1) return null; // something we don't understand

  const day = nums.find((n) => n >= 1 && n <= 31 && String(n).length <= 2);
  if (day === undefined) return null;
  const rest = nums.filter((n, i) => i !== nums.indexOf(day));
  if (rest.length > 1) return null;
  const year = rest[0] ?? nextYear(m, day, today);
  return build(year, m, day);
}

/** Turns a typed time into "HH:MM", or null. Understands 19:00 · 19.00 · 1900 · 7:30 · 9pm · 9:30 PM · 20 Uhr */
export function parseTime(text: string): string | null {
  const t = text.trim().toLowerCase().replace(/\s+/g, '');
  const m = t.match(/^(\d{1,2})(?:[:.h]?(\d{2}))?(am|pm|a\.m\.|p\.m\.|uhr)?$/);
  if (!m) return null;
  let h = +m[1];
  const min = m[2] ? +m[2] : 0;
  const ampm = m[3]?.replace(/\./g, '');
  if (!m[2] && !ampm) return null; // a bare "7" is too vague
  if (ampm === 'am' || ampm === 'pm') {
    if (h < 1 || h > 12) return null;
    if (ampm === 'pm' && h !== 12) h += 12;
    if (ampm === 'am' && h === 12) h = 0;
  }
  if (h > 23 || min > 59) return null;
  return `${pad(h)}:${pad(min)}`;
}

/** "2026-12-20" → "Sun, 20 Dec 2026" */
export function niceDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
