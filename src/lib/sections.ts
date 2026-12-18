import { sectionsConfig } from "@config/sections";
import type { Section, Tab } from "@/lib/config";

// Articles per "Показати ще" page on section pages.
export const SECTION_PAGE_SIZE = 20;

export function getSection(sectionId: string): Section | undefined {
  return sectionsConfig.sections.find((section) => section.id === sectionId);
}

// The tab from ?tab=…; a missing or unknown value falls back to the first tab.
// Undefined for sections without tabs.
export function resolveTab(section: Section, tabParam: unknown): Tab | undefined {
  const requested =
    typeof tabParam === "string" ? section.tabs.find((tab) => tab.id === tabParam) : undefined;
  return requested ?? section.tabs[0];
}
