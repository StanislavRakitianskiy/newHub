import { describe, expect, it } from "vitest";
import { sectionsConfig } from "@config/sections";
import { parseSectionsConfig, sectionsConfigSchema, type SectionsConfigInput } from "./schema";

function validConfig(): SectionsConfigInput {
  return {
    home: {
      topNews: {
        count: 3,
        source: { id: "home-top", name: "Top", url: "https://example.com/top.xml", type: "rss" },
        ai: { interests: "Головне за день", targetChars: 1000 },
      },
    },
    sections: [
      {
        id: "ai-automation",
        title: "AI Automation",
        order: 1,
        tabs: [],
        sources: [
          {
            id: "ai-src",
            name: "AI",
            url: "https://example.com/ai.xml",
            type: "rss",
            maxItems: 10,
            language: "en",
          },
        ],
        ai: { interests: "Автоматизація", targetChars: 1000 },
      },
      {
        id: "football",
        title: "Футбол",
        order: 2,
        tabs: [
          { id: "epl", title: "АПЛ" },
          { id: "ucl", title: "Ліга Чемпіонів" },
        ],
        sources: [
          {
            id: "epl-src",
            name: "EPL",
            url: "https://example.com/epl.xml",
            type: "html",
            tabId: "epl",
            maxItems: 5,
            language: "en",
            contentSelector: "article",
          },
        ],
        ai: { interests: "Результати", targetChars: 1000 },
      },
    ],
  };
}

function issueMessages(config: SectionsConfigInput): string[] {
  const result = sectionsConfigSchema.safeParse(config);
  expect(result.success).toBe(false);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe("sectionsConfigSchema", () => {
  it("accepts a valid config", () => {
    expect(sectionsConfigSchema.safeParse(validConfig()).success).toBe(true);
  });

  it("accepts the project config in config/sections.ts", () => {
    expect(sectionsConfig.sections.map((s) => s.id)).toEqual(["ai-automation", "football"]);
  });

  it("rejects a duplicate section id", () => {
    const config = validConfig();
    config.sections[1].id = "ai-automation";
    expect(issueMessages(config)).toContain('Duplicate section id "ai-automation"');
  });

  it("rejects a duplicate tab id within a section", () => {
    const config = validConfig();
    config.sections[1].tabs[1].id = "epl";
    expect(issueMessages(config)).toContain('Duplicate tab id "epl" in section "football"');
  });

  it("rejects a duplicate source id across sections and home", () => {
    const config = validConfig();
    config.sections[1].sources[0].id = "ai-src";
    expect(issueMessages(config)).toContain('Duplicate source id "ai-src"');

    const withHomeDuplicate = validConfig();
    withHomeDuplicate.sections[0].sources[0].id = "home-top";
    expect(issueMessages(withHomeDuplicate)).toContain('Duplicate source id "home-top"');
  });

  it("rejects a source that refers to an unknown tab", () => {
    const config = validConfig();
    config.sections[1].sources[0].tabId = "chelsea";
    expect(issueMessages(config)).toContain(
      'Source "epl-src" refers to unknown tab "chelsea" in section "football"',
    );
  });

  it("rejects a tabId in a section without tabs", () => {
    const config = validConfig();
    config.sections[0].sources[0].tabId = "epl";
    expect(issueMessages(config)).toContain(
      'Source "ai-src" refers to unknown tab "epl" in section "ai-automation"',
    );
  });

  it("rejects the reserved home section id", () => {
    const config = validConfig();
    config.sections[0].id = "home";
    expect(issueMessages(config).some((m) => m.includes("reserved"))).toBe(true);
  });

  it("parseSectionsConfig throws with a readable message", () => {
    const config = validConfig();
    config.sections[1].id = "ai-automation";
    expect(() => parseSectionsConfig(config)).toThrow(/Invalid sections config/);
  });
});
