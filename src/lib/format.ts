import { siteConfig } from "@config/site";

// Date/time helpers for the UI. Everything is rendered in siteConfig.timezone,
// so the server output does not depend on the timezone of the host or the container.

const { locale, timezone } = siteConfig;

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

const hourFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone: timezone,
});

const longDateFormat = new Intl.DateTimeFormat(locale, {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: timezone,
});

const dateTimeFormat = new Intl.DateTimeFormat(locale, {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: timezone,
});

const shortDateFormat = new Intl.DateTimeFormat(locale, {
  day: "numeric",
  month: "long",
  timeZone: timezone,
});

const relativeFormat = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });

function hourInTimezone(date: Date): number {
  return Number(hourFormat.format(date));
}

// "Доброго ранку" / "Доброго дня" / "Доброго вечора" by the hour in the site timezone.
export function greetingFor(date: Date): string {
  const hour = hourInTimezone(date);
  if (hour >= 5 && hour < 12) return "Доброго ранку";
  if (hour >= 12 && hour < 18) return "Доброго дня";
  return "Доброго вечора";
}

// "середа, 2 грудня 2026" — without the "р." suffix that uk-UA adds after the year.
export function formatLongDate(date: Date): string {
  return longDateFormat
    .formatToParts(date)
    .filter((part, index, parts) => !(part.type === "literal" && index === parts.length - 1))
    .map((part) => part.value)
    .join("")
    .trim();
}

// "18 грудня о 10:59"
export function formatDateTime(date: Date): string {
  return dateTimeFormat.format(date);
}

// True when data last updated at `date` is older than siteConfig.staleAfterHours.
export function isStale(date: Date, now: Date): boolean {
  return now.getTime() - date.getTime() > siteConfig.staleAfterHours * HOUR_MS;
}

// "щойно", "5 хв тому", "3 год тому", "учора", "4 дн. тому"; older than a week: "12 грудня".
export function formatRelative(date: Date, now: Date): string {
  const diff = now.getTime() - date.getTime();
  if (diff < MINUTE_MS) return "щойно";
  if (diff < HOUR_MS) return relativeFormat.format(-Math.floor(diff / MINUTE_MS), "minute");
  if (diff < DAY_MS) return relativeFormat.format(-Math.floor(diff / HOUR_MS), "hour");
  if (diff < 7 * DAY_MS) return relativeFormat.format(-Math.floor(diff / DAY_MS), "day");
  return shortDateFormat.format(date);
}

const pluralRules = new Intl.PluralRules("uk");

// Ukrainian noun form for a count: pluralUk(1 | 2 | 5, "новий пост", "нові пости", "нових постів").
export function pluralUk(count: number, one: string, few: string, many: string): string {
  switch (pluralRules.select(count)) {
    case "one":
      return one;
    case "few":
      return few;
    default:
      return many;
  }
}
