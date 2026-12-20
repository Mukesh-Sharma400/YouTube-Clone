const shortNumber = new Intl.NumberFormat("en", { notation: "compact" });
const date = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const relative = new Intl.RelativeTimeFormat("en", { numeric: "always" });

const DAY = 86400;
const UNITS = [
  ["year", 365 * DAY],
  ["month", 30 * DAY],
  ["week", 7 * DAY],
  ["day", DAY],
  ["hour", 3600],
  ["minute", 60],
];

export const formatShortNumber = (number) => shortNumber.format(number);
export const formatNumber = (number) => number.toLocaleString("en");
export const formatDate = (value) =>
  value ? date.format(new Date(value)) : "";

// "3 days ago"
export function formatAge(value) {
  if (!value) return "";
  const seconds = (Date.now() - new Date(value)) / 1000;
  const [unit, size] = UNITS.find(([, size]) => seconds >= size) ?? [];
  return unit ? relative.format(-Math.floor(seconds / size), unit) : "Just now";
}

// 3723 becomes "1:02:03"
export function formatLength(total) {
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
}

// "1 view", "2.1M views"
export const formatCount = (number, word) =>
  `${formatShortNumber(number)} ${word}${number === 1 ? "" : "s"}`;
