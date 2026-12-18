// Fictional posts for the MOCK_N8N refresh. Real competitions and clubs, no real people or events.

export interface MockPostTemplate {
  // Source id from config/sections.ts; the section and tab are taken from the config.
  sourceId: string;
  slug: string;
  originalTitle: string;
  titleUk: string;
  summaryUk: string;
  tags: string[];
  importance: number;
}

export const mockHomePosts: MockPostTemplate[] = [
  {
    sourceId: "home-top",
    slug: "public-transport-night-routes",
    originalTitle: "City adds night public transport routes for the holidays",
    titleUk: "Місто запускає нічні маршрути громадського транспорту на свята",
    summaryUk:
      "На період свят у місті запрацюють додаткові нічні маршрути автобусів і тролейбусів. " +
      "Інтервал руху вночі становитиме близько 30 хвилин, а розклад опублікують у застосунку перевізника. " +
      "Оплата проїзду — за звичайним тарифом, діють ті самі пільги. Перевізник просить пасажирів " +
      "перевіряти актуальний розклад перед поїздкою: під час тривог рух може тимчасово зупинятися.",
    tags: ["транспорт", "місто", "свята"],
    importance: 7,
  },
  {
    sourceId: "home-top",
    slug: "winter-weather-warning",
    originalTitle: "Forecasters warn of icy roads this weekend",
    titleUk: "Синоптики попереджають про ожеледицю на вихідних",
    summaryUk:
      "У більшості областей на вихідних очікується мокрий сніг і ожеледиця на дорогах. " +
      "Водіям радять не вирушати в далекі поїздки без потреби та перевірити зимові шини. " +
      "Комунальні служби обіцяють заздалегідь обробити основні магістралі й мости протиожеледними сумішами. " +
      "Потепління прогнозують із середини наступного тижня.",
    tags: ["погода", "дороги"],
    importance: 8,
  },
  {
    sourceId: "home-top",
    slug: "digital-services-update",
    originalTitle: "Government portal adds new digital services",
    titleUk: "На державному порталі з'явилися нові цифрові послуги",
    summaryUk:
      "Державний портал додав кілька послуг, які раніше потребували візиту до установи: " +
      "зміну адреси для листування, замовлення довідок і запис на прийом. " +
      "Заяви можна подати онлайн, а статус перевіряти в особистому кабінеті. " +
      "Розробники обіцяють поступово перевести в онлайн і решту поширених звернень.",
    tags: ["цифровізація", "держпослуги"],
    importance: 6,
  },
];

export const mockSectionPosts: MockPostTemplate[] = [
  {
    sourceId: "ai-automation-stub",
    slug: "workflow-retry-patterns",
    originalTitle: "Retry patterns that keep automation workflows reliable",
    titleUk: "Як налаштувати повтори, щоб автоматизації не падали",
    summaryUk:
      "Практичний розбір повторних спроб у воркфлоу автоматизації: коли повторювати запит одразу, " +
      "коли з експоненційною затримкою, а коли краще зупинитися й сповістити людину. " +
      "Автор радить робити кроки ідемпотентними, щоб повтор не створював дублікатів, " +
      "і логувати кожну невдалу спробу з причиною. Окремо — про ліміти зовнішніх API.",
    tags: ["автоматизація", "надійність", "API"],
    importance: 7,
  },
  {
    sourceId: "ai-automation-stub",
    slug: "agent-human-approval",
    originalTitle: "Adding a human approval step to AI agents",
    titleUk: "Крок підтвердження людиною для AI-агентів: навіщо і як",
    summaryUk:
      "AI-агенти дедалі частіше виконують дії в реальних системах, тому важливо вирішити, " +
      "які з них потребують підтвердження людини. Пропонують простий поділ: читання — без підтвердження, " +
      "зміни в даних — з чернеткою на перевірку, платежі й розсилки — лише вручну. " +
      "Такий підхід мало сповільнює роботу, зате різко зменшує ціну помилки.",
    tags: ["AI-агенти", "безпека", "процеси"],
    importance: 8,
  },
  {
    sourceId: "ai-automation-stub",
    slug: "summaries-quality-check",
    originalTitle: "How to check the quality of LLM summaries automatically",
    titleUk: "Як автоматично перевіряти якість скорочень від LLM",
    summaryUk:
      "Щоб скорочення статей не спотворювали зміст, їх варто перевіряти окремим кроком: " +
      "чи збережено ключові факти, чи немає вигаданих деталей, чи вкладається текст у ліміт символів. " +
      "Частину перевірок можна зробити простими правилами, решту — другим запитом до моделі " +
      "з чіткими критеріями. Сумнівні результати краще позначати, а не публікувати мовчки.",
    tags: ["LLM", "якість", "автоматизація"],
    importance: 6,
  },
  {
    sourceId: "football-epl-stub",
    slug: "epl-matchday-roundup",
    originalTitle: "Premier League matchday roundup: tight race at the top",
    titleUk: "Тур АПЛ: щільна боротьба на вершині таблиці",
    summaryUk:
      "Черговий тур Прем'єр-ліги залишив лідерів на відстані кількох очок один від одного. " +
      "Більшість матчів вирішили стандарти: шість із одинадцяти голів забито після кутових і штрафних. " +
      "Команди з нижньої частини таблиці набрали несподівано багато очок, тож боротьба за виживання " +
      "теж загострюється. Наступний тур — уже в середу.",
    tags: ["АПЛ", "огляд туру"],
    importance: 7,
  },
  {
    sourceId: "football-chelsea-stub",
    slug: "chelsea-training-update",
    originalTitle: "Chelsea training update ahead of the weekend fixture",
    titleUk: "Челсі перед матчем вихідних: новини з тренування",
    summaryUk:
      "Клуб повідомив, що двоє гравців основи повернулися до загальних тренувань після незначних ушкоджень, " +
      "але їхня участь у найближчому матчі вирішиться після останнього заняття. " +
      "Тренерський штаб готує ротацію через щільний графік грудня. " +
      "Про нові травми не повідомляється.",
    tags: ["Челсі", "склад", "травми"],
    importance: 6,
  },
  {
    sourceId: "football-ucl-stub",
    slug: "ucl-knockout-preview",
    originalTitle: "Champions League knockout stage: what to expect",
    titleUk: "Плей-оф Ліги чемпіонів: чого чекати від стадії на вибування",
    summaryUk:
      "Після завершення основного етапу визначилися учасники плей-оф Ліги чемпіонів. " +
      "Аналітики звертають увагу на команди, що набрали форму наприкінці осені, " +
      "і на клуби, яким доведеться поєднувати єврокубки з боротьбою в національних чемпіонатах. " +
      "Жеребкування відбудеться в середині січня.",
    tags: ["Ліга чемпіонів", "плей-оф"],
    importance: 7,
  },
];
