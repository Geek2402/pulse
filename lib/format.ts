import type { Lang, Localized } from "./types";

/**
 * Resolves a bilingual value for the active language.
 * @param value - The localized `{ fr, en }` value.
 * @param lang - The active UI language.
 * @returns The string in the requested language.
 */
export function localized(value: Localized, lang: Lang): string {
  return value[lang];
}

/**
 * Formats a numeric value with a fixed number of decimals.
 * @param value - The value to format.
 * @param decimals - Decimal places to keep.
 * @returns The formatted string (e.g. "6.2").
 */
export function fmt(value: number, decimals: number): string {
  return Number(value).toFixed(decimals);
}

/**
 * Bilingual relative-time label from an epoch-ms timestamp, at second/minute
 * granularity (matches the dashboard prototype).
 * @param ms - The past timestamp in epoch milliseconds.
 * @param lang - The active UI language.
 * @returns A relative label such as "il y a 3 s" / "3 s ago".
 */
export function relativeTime(ms: number, lang: Lang): string {
  const d = (Date.now() - ms) / 1000;
  if (d < 5) return lang === "fr" ? "à l'instant" : "just now";
  if (d < 60) {
    const s = Math.floor(d);
    return lang === "fr" ? `il y a ${s} s` : `${s} s ago`;
  }
  const m = Math.floor(d / 60);
  return lang === "fr" ? `il y a ${m} min` : `${m} min ago`;
}

/**
 * Bilingual coarse relative-time label (minutes → hours → days), used by the
 * Alert center.
 * @param ms - The past timestamp in epoch milliseconds.
 * @param lang - The active UI language.
 * @returns A relative label such as "il y a 3 h" / "3 h ago".
 */
export function relativeTimeCoarse(ms: number, lang: Lang): string {
  const min = (Date.now() - ms) / 60000;
  if (min < 60) {
    const v = Math.round(min);
    return lang === "fr" ? `il y a ${v} min` : `${v} min ago`;
  }
  const h = min / 60;
  if (h < 24) {
    const v = Math.round(h);
    return lang === "fr" ? `il y a ${v} h` : `${v} h ago`;
  }
  const days = Math.round(h / 24);
  return lang === "fr" ? `il y a ${days} j` : `${days} d ago`;
}

/** Pads a number to two digits. */
const pad = (n: number) => String(n).padStart(2, "0");

/** Formats an epoch-ms timestamp as HH:MM. */
export function fmtTime(ms: number): string {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Formats an epoch-ms timestamp as DD/MM HH:MM. */
export function fmtDateTime(ms: number): string {
  const d = new Date(ms);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(
    d.getMinutes(),
  )}`;
}

/** Formats an epoch-ms timestamp for a `datetime-local` input value. */
export function toDatetimeLocal(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours(),
  )}:${pad(d.getMinutes())}`;
}
