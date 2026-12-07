import { ref } from 'vue';

// ticks every 30s so "5 minutes ago" labels stay current
export const now = ref(Date.now());
setInterval(() => (now.value = Date.now()), 30_000);

const rtf =new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
const fullFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const shortFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

const units = [
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
];

export function timeAgo(iso) {
  const seconds = (new Date(iso) - now.value) / 1000;
  if (Math.abs(seconds) < 60) return 'just now';
  if (Math.abs(seconds) > 7 * 86_400) return shortFormat.format(new Date(iso));

  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
}

export const fullDate = (iso) => fullFormat.format(new Date(iso));
