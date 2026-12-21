import { DEFAULT_COUNTRY_CODE, DEFAULT_TIMEZONE } from "./constants";

export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Today's date ("YYYY-MM-DD") in the gym's timezone, wherever the server runs. */
export function todayISO(tz: string = DEFAULT_TIMEZONE): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: tz });
}

/** Today as a Date (start of day). */
export function getToday(tz: string = DEFAULT_TIMEZONE): Date {
  return parseDate(todayISO(tz));
}

/** Add or subtract days from a date. */
export function addDaysISO(iso: string, days: number): string {
  const d = parseDate(iso);
  return toISODate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
}

/** Moves forward by months. If the day does not exist in the target month (e.g. the 31st), uses the last day of that month. */
export function addMonthsClamped(date: Date, months: number): Date {
  const day = date.getDate();
  const result = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(
    result.getFullYear(),
    result.getMonth() + 1,
    0
  ).getDate();
  result.setDate(Math.min(day, lastDay));
  return result;
}

/** Days from `from` to `to`. Negative if `to` is earlier. */
export function daysBetween(from: Date, to: Date): number {
  const ms = startOfDay(to).getTime() - startOfDay(from).getTime();
  return Math.round(ms / 86400000);
}

export function formatMoney(amount: number, currency: string = "PKR"): string {
  const symbol = currency === "PKR" ? "Rs" : currency;
  return `${symbol} ${amount.toLocaleString("en-US")}`;
}

export function formatDate(iso: string): string {
  return parseDate(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Date and time, e.g. attendance: "03 Dec, 06:10 am" */
export function formatDateTime(iso: string, tz: string = DEFAULT_TIMEZONE): string {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: tz,
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/** 1250000 -> "1.25M", 85000 -> "85k" (for chart axes) */
export function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${+(n / 1_000).toFixed(1)}k`;
  return String(n);
}

/** "2026-12-01" -> "Dec" */
export function formatMonthShort(iso: string): string {
  return parseDate(iso).toLocaleDateString("en-GB", { month: "short" });
}

/** "2026-12" -> "December 2026" */
export function formatMonthLong(ym: string): string {
  return parseDate(`${ym}-01`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

/** Time only, in the gym timezone: "06:10 am" */
export function formatTime(iso: string, tz: string = DEFAULT_TIMEZONE): string {
  return new Date(iso).toLocaleTimeString("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/** 03001234567 -> https://api.whatsapp.com/send?phone=923001234567 (optionally with a ready-made message) */
export function whatsappLink(
  phone: string,
  text?: string,
  countryCode: string = DEFAULT_COUNTRY_CODE
): string {
  const digits = phone.replace(/\D/g, "");
  const international = digits.startsWith("0") ? countryCode + digits.slice(1) : digits;
  const params = new URLSearchParams({ phone: international });
  if (text) params.set("text", text);
  return `https://api.whatsapp.com/send?${params.toString()}`;
}
