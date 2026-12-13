import shop from '../data/shop.json';
import { must } from './must';

export const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export type Day = (typeof DAYS)[number];
type Range = [string, string];
export type Hours = Record<Day, Range[]>;

export const hours = shop.hours as unknown as Hours;
const TZ = shop.timezone;

const toMin = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Current weekday + minutes in Africa/Algiers, whatever the visitor's own timezone. */
export function nowInShopTz(date = new Date()): { day: Day; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = get('weekday').toLowerCase().slice(0, 3) as Day;
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

export type OpenState =
  { open: true; closesAt: string } | { open: false; opensAt: string; opensDay: Day | null };

/** Handles ranges that close after midnight (e.g. 14:00–00:30). */
export function openState(date = new Date()): OpenState {
  const { day, minutes } = nowInShopTz(date);
  const di = DAYS.indexOf(day);
  const yesterday = must(DAYS[(di + 6) % 7], 'day');

  for (const [o, c] of hours[yesterday]) {
    const open = toMin(o);
    const close = toMin(c);
    if (close <= open && minutes < close) return { open: true, closesAt: c };
  }
  for (const [o, c] of hours[day]) {
    const open = toMin(o);
    const close = toMin(c);
    const end = close <= open ? close + 24 * 60 : close;
    if (minutes >= open && minutes < end) return { open: true, closesAt: c };
  }
  for (const [o] of hours[day]) {
    if (toMin(o) > minutes) return { open: false, opensAt: o, opensDay: null };
  }
  for (let k = 1; k <= 7; k++) {
    const d = must(DAYS[(di + k) % 7], 'day');
    const first = hours[d][0];
    if (first) return { open: false, opensAt: first[0], opensDay: k === 1 ? d : d };
  }
  return { open: false, opensAt: '', opensDay: null };
}

export function todayInShopTz(): Day {
  return nowInShopTz().day;
}
