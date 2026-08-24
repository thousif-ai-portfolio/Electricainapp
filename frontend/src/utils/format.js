// Small shared formatters. Kept here so pages don't each reinvent them.

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';

/**
 * Turn a stored image path into something an <img> can load.
 * Uploads come back as "/uploads/x.jpg" and need the backend origin prefixed;
 * a full http(s) URL is already usable as-is.
 */
export function imageUrl(path) {
  if (!path) return null;
  return path.startsWith('/') ? API_BASE + path : path;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Human-friendly date: "Today at 14:30", "Tomorrow at 09:00", "in 3 days",
 * "2 days ago". Falls back to a plain date for anything further out than a week.
 */
export function friendlyDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // Compare calendar days, not raw milliseconds, so "tomorrow" means tomorrow
  // even when it's only a few hours away.
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const dayDiff = Math.round((startOfDay(date) - startOfDay(new Date())) / DAY_MS);

  if (dayDiff === 0) return `Today at ${time}`;
  if (dayDiff === 1) return `Tomorrow at ${time}`;
  if (dayDiff === -1) return `Yesterday at ${time}`;
  if (dayDiff > 1 && dayDiff <= 7) return `in ${dayDiff} days (${weekday(date)} at ${time})`;
  if (dayDiff < -1 && dayDiff >= -7) return `${Math.abs(dayDiff)} days ago`;

  return date.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })
    + ` at ${time}`;
}

function weekday(date) {
  return date.toLocaleDateString([], { weekday: 'long' });
}

/** The exact timestamp, for tooltips next to a friendly date. */
export function exactDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
}

/** "09:00:00" -> "09:00". Backend LocalTime values carry seconds we never show. */
export function shortTime(value) {
  return value ? String(value).slice(0, 5) : '';
}

/** Rupees, with thousands separators and no trailing ".00" noise. */
export function money(amount) {
  const n = Number(amount);
  if (Number.isNaN(n)) return '₹0';
  return '₹' + n.toLocaleString('en-IN', {
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

/** "IN_PROGRESS" -> "In progress" */
export function prettyStatus(status) {
  if (!status) return '';
  const words = String(status).replace(/_/g, ' ').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
