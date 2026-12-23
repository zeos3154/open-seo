import { currentLocale } from "@/client/lib/i18n";

const numberFormats = new Map<string, Intl.NumberFormat>();
const dateFormats = new Map<string, Intl.DateTimeFormat>();
const relativeFormats = new Map<string, Intl.RelativeTimeFormat>();
const collators = new Map<string, Intl.Collator>();

function cacheKey(options: unknown) {
  return `${currentLocale()}:${JSON.stringify(options ?? null)}`;
}

/** Intl formatters follow the app's UI locale, not the browser default. */
export function numberFormat(options?: Intl.NumberFormatOptions) {
  const key = cacheKey(options);
  let formatter = numberFormats.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(currentLocale(), options);
    numberFormats.set(key, formatter);
  }
  return formatter;
}

export function dateFormat(options?: Intl.DateTimeFormatOptions) {
  const key = cacheKey(options);
  let formatter = dateFormats.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(currentLocale(), options);
    dateFormats.set(key, formatter);
  }
  return formatter;
}

export function relativeTimeFormat(options?: Intl.RelativeTimeFormatOptions) {
  const key = cacheKey(options);
  let formatter = relativeFormats.get(key);
  if (!formatter) {
    formatter = new Intl.RelativeTimeFormat(currentLocale(), options);
    relativeFormats.set(key, formatter);
  }
  return formatter;
}

export function collator(options?: Intl.CollatorOptions) {
  const key = cacheKey(options);
  let formatter = collators.get(key);
  if (!formatter) {
    formatter = new Intl.Collator(currentLocale(), options);
    collators.set(key, formatter);
  }
  return formatter;
}
