import { z } from "zod";

// Section id reserved for the home page top news (stored as articles.sectionId).
export const HOME_SECTION_ID = "home";

const idSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "id must be kebab-case: a-z, 0-9 and '-'");

const sourceTypeSchema = z.enum(["rss", "html"]);

const aiSchema = z.object({
  // Free-form description of what matters to the reader; passed to the LLM.
  interests: z.string().trim().min(1),
  // Target length of the Ukrainian summary, in characters.
  targetChars: z.number().int().positive(),
});

export const homeSourceSchema = z.object({
  id: idSchema,
  name: z.string().min(1),
  url: z.url(),
  type: sourceTypeSchema,
  // CSS selector for the article body on the source site (when the default extraction is not enough).
  contentSelector: z.string().min(1).optional(),
});

export const sourceSchema = homeSourceSchema.extend({
  tabId: idSchema.optional(),
  maxItems: z.number().int().positive(),
  language: z.enum(["en", "uk"]),
});

export const tabSchema = z.object({
  id: idSchema,
  title: z.string().min(1),
});

export const sectionSchema = z.object({
  id: idSchema.refine((id) => id !== HOME_SECTION_ID, {
    message: `"${HOME_SECTION_ID}" is reserved for the home page`,
  }),
  title: z.string().min(1),
  order: z.number().int(),
  tabs: z.array(tabSchema),
  sources: z.array(sourceSchema).min(1),
  ai: aiSchema,
});

export const homeSchema = z.object({
  topNews: z.object({
    count: z.number().int().positive(),
    source: homeSourceSchema,
    ai: aiSchema,
  }),
});

export const sectionsConfigSchema = z
  .object({
    home: homeSchema,
    sections: z.array(sectionSchema).min(1),
  })
  .superRefine((config, ctx) => {
    const sectionIds = new Set<string>();
    // Source ids are global: articles.sourceId must point to exactly one source.
    const sourceIds = new Set<string>([config.home.topNews.source.id]);

    config.sections.forEach((section, sectionIndex) => {
      if (sectionIds.has(section.id)) {
        ctx.addIssue({
          code: "custom",
          message: `Duplicate section id "${section.id}"`,
          path: ["sections", sectionIndex, "id"],
        });
      }
      sectionIds.add(section.id);

      const tabIds = new Set<string>();
      section.tabs.forEach((tab, tabIndex) => {
        if (tabIds.has(tab.id)) {
          ctx.addIssue({
            code: "custom",
            message: `Duplicate tab id "${tab.id}" in section "${section.id}"`,
            path: ["sections", sectionIndex, "tabs", tabIndex, "id"],
          });
        }
        tabIds.add(tab.id);
      });

      section.sources.forEach((source, sourceIndex) => {
        const path = ["sections", sectionIndex, "sources", sourceIndex];
        if (sourceIds.has(source.id)) {
          ctx.addIssue({
            code: "custom",
            message: `Duplicate source id "${source.id}"`,
            path: [...path, "id"],
          });
        }
        sourceIds.add(source.id);

        if (source.tabId !== undefined && !tabIds.has(source.tabId)) {
          ctx.addIssue({
            code: "custom",
            message: `Source "${source.id}" refers to unknown tab "${source.tabId}" in section "${section.id}"`,
            path: [...path, "tabId"],
          });
        }
      });
    });
  })
  .transform((config) => ({
    ...config,
    sections: [...config.sections].sort((a, b) => a.order - b.order),
  }));

export type SectionsConfigInput = z.input<typeof sectionsConfigSchema>;
export type SectionsConfig = z.output<typeof sectionsConfigSchema>;
export type HomeConfig = z.output<typeof homeSchema>;
export type Section = z.output<typeof sectionSchema>;
export type Tab = z.output<typeof tabSchema>;
export type Source = z.output<typeof sourceSchema>;
export type HomeSource = z.output<typeof homeSourceSchema>;

export function parseSectionsConfig(raw: unknown): SectionsConfig {
  const result = sectionsConfigSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`Invalid sections config:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
