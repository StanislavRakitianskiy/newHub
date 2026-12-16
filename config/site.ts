// Site-wide settings that are not tied to a particular section.
export const siteConfig = {
  // Used in the home page greeting (vocative case).
  greetingName: "Станіславе",
  timezone: "Europe/Kyiv",
  locale: "uk-UA",
  // Data older than this is shown as stale and invites a refresh.
  staleAfterHours: 12,
  // Articles are removed by the TTL index on `fetchedAt` after this many days.
  retentionDays: 45,
} as const;

export type SiteConfig = typeof siteConfig;
