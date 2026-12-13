const DAY_IN_MILLISECONDS = 86_400_000;

function toEpochDay(value) {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, month - 1, day);
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return Math.trunc(date.getTime() / DAY_IN_MILLISECONDS);
}

function fromEpochDay(value) {
  const date = new Date(value * DAY_IN_MILLISECONDS);
  if (Number.isNaN(date.getTime())) throw new RangeError("Date is outside the supported calendar range.");
  return date;
}

export function todayDateOnly(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) throw new TypeError("A valid Date is required.");
  const year = String(now.getFullYear()).padStart(4, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysToDateOnly(value, days) {
  const start = toEpochDay(value);
  if (start === null) throw new RangeError("Enter a valid YYYY-MM-DD date.");
  if (!Number.isSafeInteger(days)) throw new TypeError("The day offset must be a safe integer.");
  return fromEpochDay(start + days).toISOString().slice(0, 10);
}

export function daysBetweenDateOnly(startDate, targetDate) {
  const start = toEpochDay(startDate);
  const target = toEpochDay(targetDate);
  if (start === null || target === null) return null;
  return target - start;
}

export function formatDateOnly(value, locale = "en-IN") {
  const day = toEpochDay(value);
  if (day === null) return null;
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(fromEpochDay(day));
}

export function dateOnlyDisplayParts(value, locale = "en-IN") {
  const day = toEpochDay(value);
  if (day === null) return null;
  const date = fromEpochDay(day);
  return {
    day: date.getUTCDate(),
    month: new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(date),
  };
}
