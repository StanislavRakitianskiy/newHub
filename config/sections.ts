import { parseSectionsConfig, type SectionsConfigInput } from "@/lib/config";

// Single source of truth for sections, tabs and sources.
// n8n reads it through GET /api/internal/config and must not duplicate it.
const rawSectionsConfig = {
  home: {
    topNews: {
      count: 3,
      source: {
        id: "home-top",
        name: "Головні новини (заглушка)",
        // TODO: replace with real source
        url: "https://example.com/top-news/rss.xml",
        type: "rss",
      },
      ai: {
        interests:
          "Найважливіші новини дня для мешканця України: події в Україні та світі, " +
          "що реально впливають на життя, економіку, технології чи безпеку. " +
          "Лише перевірені факти, без сенсацій, чуток і клікбейту.",
        targetChars: 1000,
      },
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
          id: "ai-automation-stub",
          name: "AI Automation (заглушка)",
          // TODO: replace with real source
          url: "https://example.com/ai-automation/rss.xml",
          type: "rss",
          maxItems: 10,
          language: "en",
        },
      ],
      ai: {
        interests:
          "n8n та інші платформи автоматизації: нові вузли, релізи, практичні сценарії. " +
          "AI-агенти: архітектури, інструменти, реальні кейси впровадження. " +
          "Автоматизація бізнес-процесів: що працює на практиці, які результати й обмеження. " +
          "Нові моделі та інструменти, корисні для автоматизації. " +
          "Без маркетингової води, прес-релізів заради реклами та загальних слів про «революцію ШІ».",
        targetChars: 1000,
      },
    },
    {
      id: "football",
      title: "Футбол",
      order: 2,
      tabs: [
        { id: "epl", title: "АПЛ" },
        { id: "chelsea", title: "ФК Челсі" },
        { id: "ucl", title: "Ліга Чемпіонів" },
      ],
      sources: [
        {
          id: "football-epl-stub",
          name: "АПЛ (заглушка)",
          // TODO: replace with real source
          url: "https://example.com/football/epl/rss.xml",
          type: "rss",
          tabId: "epl",
          maxItems: 10,
          language: "en",
        },
        {
          id: "football-chelsea-stub",
          name: "ФК Челсі (заглушка)",
          // TODO: replace with real source
          url: "https://example.com/football/chelsea/rss.xml",
          type: "rss",
          tabId: "chelsea",
          maxItems: 10,
          language: "en",
        },
        {
          id: "football-ucl-stub",
          name: "Ліга Чемпіонів (заглушка)",
          // TODO: replace with real source
          url: "https://example.com/football/ucl/rss.xml",
          type: "rss",
          tabId: "ucl",
          maxItems: 10,
          language: "en",
        },
      ],
      ai: {
        interests:
          "Результати матчів і ключові моменти, трансфери, що відбулися або офіційно підтверджені, " +
          "травми та повернення гравців, тактична аналітика матчів і статистика. " +
          "Без чуток, непідтверджених трансферних пліток і клікбейту.",
        targetChars: 1000,
      },
    },
  ],
} satisfies SectionsConfigInput;

// Validated once when the module is loaded: an invalid config fails the build and the server start.
export const sectionsConfig = parseSectionsConfig(rawSectionsConfig);
