import { sectionsConfig } from "@config/sections";

// sourceId → display name, built once from config/sections.ts.
const sourceNames = new Map<string, string>([
  [sectionsConfig.home.topNews.source.id, sectionsConfig.home.topNews.source.name],
  ...sectionsConfig.sections.flatMap((section) =>
    section.sources.map((source) => [source.id, source.name] as const),
  ),
]);

// Falls back to the id for sources that were removed from the config after the article was saved.
export function getSourceName(sourceId: string): string {
  return sourceNames.get(sourceId) ?? sourceId;
}
