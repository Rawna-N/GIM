// Date helpers. Dates are stored as 'YYYY-MM-DD' strings and times as 'HH:MM'.
const pad = (n) => String(n).padStart(2, '0');

export function toISODate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO() {
  return toISODate(new Date());
}

export function addDays(offset, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + offset);
  return toISODate(d);
}

export function eventDateTime(event) {
  return new Date(`${event.date}T${event.time || '00:00'}:00`);
}

export function isPast(event) {
  const end = eventDateTime(event);
  end.setMinutes(end.getMinutes() + (Number(event.duration) || 0));
  return end.getTime() < Date.now();
}

const LOCALES = { ar: 'ar-SA-u-ca-gregory-nu-latn', en: 'en-GB' };

export function formatDate(iso, lang, opts = { weekday: 'short', day: 'numeric', month: 'short' }) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  return new Intl.DateTimeFormat(LOCALES[lang] || LOCALES.en, opts).format(d);
}

export function formatTime(time, lang) {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return new Intl.DateTimeFormat(LOCALES[lang] || LOCALES.en, { hour: 'numeric', minute: '2-digit', hour12: true }).format(d);
}

export function formatDateTime(ts, lang) {
  return new Intl.DateTimeFormat(LOCALES[lang] || LOCALES.en, {
    day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true,
  }).format(new Date(ts));
}

// Relative time like "5m ago" using Intl.RelativeTimeFormat.
export function timeAgo(ts, lang) {
  const diff = (ts - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en', { numeric: 'auto', style: 'short' });
  const abs = Math.abs(diff);
  if (abs < 60) return rtf.format(Math.round(diff), 'second');
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  return rtf.format(Math.round(diff / 86400), 'day');
}
