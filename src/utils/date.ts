/** Date helpers for the booking flow. All day keys are YYYY-MM-DD, IST-naive. */

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** The next `count` days starting today, for the date picker strip. */
export function nextDays(count: number, from = new Date()): Date[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(from);
    d.setDate(from.getDate() + i);
    d.setHours(0, 0, 0, 0);
    return d;
  });
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

export function weekdayShort(date: Date): string {
  return WEEKDAYS[date.getDay()] ?? '';
}

export function dayNumber(date: Date): string {
  return String(date.getDate());
}

export function monthShort(date: Date): string {
  return MONTHS[date.getMonth()] ?? '';
}

export function isSameDay(a: Date, b: Date): boolean {
  return toDateKey(a) === toDateKey(b);
}

/** "5:30 PM" from an ISO string. */
export function formatSlotTime(iso: string): string {
  const d = new Date(iso);
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const meridiem = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${meridiem}`;
}

/** "24 Nov 2026" from an ISO string. */
export function formatDateLong(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${monthShort(d)} ${d.getFullYear()}`;
}
