// Demo posts for scripts/seed-demo.ts. Fictional content: real competitions and clubs,
// but no real people and no real events. Every record gets demo: true.

export interface DemoPost {
  sectionId: string;
  tabId?: string;
  sourceId: string;
  slug: string;
  originalTitle: string;
  titleUk: string;
  summaryUk: string;
  tags: string[];
  importance: number;
  // Publication time relative to the seed run.
  hoursAgo: number;
}

const home: DemoPost[] = [
  {
    sectionId: "home",
    sourceId: "home-top",
    slug: "energy-grid-winter-plan",
    originalTitle: "Grid operator publishes winter resilience plan",
    titleUk: "Оператор енергосистеми оприлюднив план стійкості на зиму",
    summaryUk:
      "Оператор енергосистеми представив план проходження зими: резервні потужності, графік ремонтів " +
      "і пріоритети підключення критичної інфраструктури. За оцінками, планові відключення можна звести " +
      "до мінімуму, якщо не буде масованих пошкоджень. Окремо описано механізм швидкого відновлення " +
      "живлення для лікарень і водоканалів. Споживачам радять стежити за офіційними повідомленнями " +
      "обленерго, а не за чутками в соцмережах.",
    tags: ["енергетика", "Україна", "зима"],
    importance: 9,
    hoursAgo: 2,
  },
  {
    sectionId: "home",
    sourceId: "home-top",
    slug: "central-bank-rate-decision",
    originalTitle: "Central bank keeps key rate unchanged",
    titleUk: "Нацбанк залишив облікову ставку без змін",
    summaryUk:
      "Національний банк зберіг облікову ставку на попередньому рівні. У поясненні регулятор вказує, " +
      "що інфляція сповільнюється повільніше, ніж очікувалось, тож пом'якшення політики поки передчасне. " +
      "Прогноз курсу та інфляції на наступний рік суттєво не змінився. Для позичальників це означає, " +
      "що ставки за кредитами найближчими місяцями навряд чи знизяться.",
    tags: ["економіка", "НБУ", "ставка"],
    importance: 8,
    hoursAgo: 5,
  },
  {
    sectionId: "home",
    sourceId: "home-top",
    slug: "eu-digital-services-agreement",
    originalTitle: "EU and Ukraine sign digital services agreement",
    titleUk: "Україна та ЄС підписали угоду про цифрові послуги",
    summaryUk:
      "Україна та Європейський Союз підписали угоду, що спрощує взаємне визнання електронних підписів " +
      "і цифрових документів. Українські компанії зможуть простіше надавати онлайн-послуги клієнтам у ЄС, " +
      "а громадяни — користуватися частиною державних сервісів за кордоном. Угода набуде чинності після " +
      "ратифікації; перші зміни очікують упродовж кількох місяців.",
    tags: ["ЄС", "цифровізація", "Україна"],
    importance: 7,
    hoursAgo: 9,
  },
];

const aiAutomation: DemoPost[] = [
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "n8n-ai-agent-node-memory",
    originalTitle: "n8n adds persistent memory options to the AI Agent node",
    titleUk: "n8n додав постійну пам'ять до вузла AI Agent",
    summaryUk:
      "У новій версії n8n вузол AI Agent отримав вбудовані варіанти постійної пам'яті: агент може " +
      "зберігати контекст розмови між запусками воркфлоу в Postgres або Redis без додаткових вузлів. " +
      "Це спрощує сценарії підтримки клієнтів і внутрішніх асистентів, де важлива історія звернень. " +
      "Розробники радять обмежувати розмір вікна пам'яті, щоб не роздувати вартість запитів до моделі.",
    tags: ["n8n", "AI-агенти", "пам'ять"],
    importance: 8,
    hoursAgo: 3,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "invoice-processing-case-study",
    originalTitle: "How a logistics firm automated 80% of invoice processing",
    titleUk: "Як логістична компанія автоматизувала 80% обробки рахунків",
    summaryUk:
      "Логістична компанія середнього розміру описала, як перевела обробку вхідних рахунків на зв'язку " +
      "OCR, LLM-екстракції та ручної перевірки винятків. Автоматично проходить близько 80% документів, " +
      "решта потрапляє до бухгалтера з уже заповненими полями. Ключовий урок: найбільше часу пішло не на " +
      "модель, а на правила валідації та обробку нестандартних форматів від постачальників.",
    tags: ["автоматизація", "бухгалтерія", "кейс"],
    importance: 7,
    hoursAgo: 11,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "structured-outputs-reliability",
    originalTitle: "Structured outputs cut parsing errors in production pipelines",
    titleUk: "Структуровані відповіді моделей зменшують помилки парсингу в продакшні",
    summaryUk:
      "Команди, що перейшли з «JSON у промпті» на режим структурованих відповідей зі схемою, повідомляють " +
      "про майже повне зникнення помилок парсингу. Модель гарантовано повертає об'єкт, що відповідає " +
      "схемі, тож у воркфлоу можна прибрати вузли повторних спроб. Обмеження: занадто складні схеми " +
      "з глибокою вкладеністю погіршують якість змісту, тому краще розбивати задачу на кроки.",
    tags: ["LLM", "JSON", "надійність"],
    importance: 6,
    hoursAgo: 20,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "small-models-for-classification",
    originalTitle: "Small open models match large ones on ticket classification",
    titleUk: "Малі відкриті моделі не поступаються великим у класифікації звернень",
    summaryUk:
      "Порівняння на реальних даних служби підтримки показало: для класифікації звернень за категоріями " +
      "невеликі відкриті моделі після короткого донавчання дають точність на рівні великих комерційних, " +
      "при цьому в рази дешевші та працюють локально. Для генерації відповідей клієнтам великі моделі " +
      "поки помітно кращі. Висновок: розділяти задачі й не використовувати найдорожчу модель усюди.",
    tags: ["моделі", "класифікація", "вартість"],
    importance: 6,
    hoursAgo: 28,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "mcp-servers-for-internal-tools",
    originalTitle: "Teams adopt MCP servers to expose internal tools to agents",
    titleUk: "Команди відкривають внутрішні інструменти агентам через MCP-сервери",
    summaryUk:
      "Дедалі більше компаній загортають внутрішні API в MCP-сервери, щоб AI-агенти могли викликати їх " +
      "без окремої інтеграції під кожну модель. Практики радять починати з інструментів лише для читання, " +
      "журналювати кожен виклик і вимагати підтвердження людини для дій, що змінюють дані. Так агент " +
      "швидко стає корисним, а ризики лишаються під контролем.",
    tags: ["MCP", "AI-агенти", "безпека"],
    importance: 7,
    hoursAgo: 36,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "n8n-queue-mode-scaling",
    originalTitle: "Scaling n8n with queue mode: lessons from 1M executions a month",
    titleUk: "Масштабування n8n у режимі черги: досвід мільйона запусків на місяць",
    summaryUk:
      "Інженер описав, як перевів self-hosted n8n у режим черги з Redis і кількома воркерами, щоб " +
      "витримувати близько мільйона запусків на місяць. Головні поради: виносити важкі воркфлоу в окремі " +
      "черги, чистити історію виконань за розкладом і моніторити довжину черги, а не лише CPU. " +
      "Без чистки історії база даних n8n росла на десятки гігабайтів щомісяця.",
    tags: ["n8n", "масштабування", "DevOps"],
    importance: 6,
    hoursAgo: 50,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "evaluating-agent-workflows",
    originalTitle: "Why your agent workflow needs an evaluation set",
    titleUk: "Навіщо агентному воркфлоу власний набір тестових прикладів",
    summaryUk:
      "Автори практичного гайду наполягають: перед зміною промпту чи моделі в агентному воркфлоу потрібен " +
      "фіксований набір із 30–100 реальних прикладів з очікуваними результатами. Без нього покращення " +
      "в одному сценарії непомітно ламає інші. Найпростіший старт — зберігати складні випадки з продакшну " +
      "і проганяти їх автоматично після кожної зміни.",
    tags: ["оцінювання", "AI-агенти", "якість"],
    importance: 5,
    hoursAgo: 62,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "email-triage-automation",
    originalTitle: "Automating inbox triage without losing important emails",
    titleUk: "Автоматичне сортування пошти без втрати важливих листів",
    summaryUk:
      "Розібрано сценарій, де LLM сортує вхідну пошту відділу продажів: заявки, рахунки, спам, питання " +
      "клієнтів. Модель не відповідає сама, а лише ставить мітки й готує чернетку. Невпевнені рішення " +
      "позначаються для ручного перегляду. За місяць менеджери витрачали на пошту приблизно вдвічі менше " +
      "часу, а пропущених важливих листів не було.",
    tags: ["пошта", "автоматизація", "продажі"],
    importance: 5,
    hoursAgo: 75,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "prompt-caching-costs",
    originalTitle: "Prompt caching halves LLM costs for long-context workflows",
    titleUk: "Кешування промптів удвічі знижує витрати на довгий контекст",
    summaryUk:
      "У воркфлоу, які багато разів надсилають моделі однакову довгу інструкцію чи документ, кешування " +
      "префікса промпту зменшує вартість і затримку. На прикладі обробки договорів витрати впали приблизно " +
      "вдвічі. Щоб кеш спрацьовував, незмінна частина має йти на початку запиту, а змінні дані — в кінці.",
    tags: ["LLM", "вартість", "оптимізація"],
    importance: 6,
    hoursAgo: 96,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "rpa-vs-ai-agents",
    originalTitle: "RPA or AI agents? Choosing the right tool for back-office work",
    titleUk: "RPA чи AI-агенти: що обрати для бек-офісу",
    summaryUk:
      "Аналітики порівняли класичну RPA і AI-агентів на типових задачах бек-офісу. RPA досі краща для " +
      "стабільних інтерфейсів і чітких правил: дешевша й передбачуваніша. Агенти виграють там, де вхідні " +
      "дані неструктуровані: листи, PDF, довільні запити. Найкращі результати дає поєднання, де агент " +
      "розбирає вхід, а детермінований процес виконує дії.",
    tags: ["RPA", "AI-агенти", "бек-офіс"],
    importance: 5,
    hoursAgo: 120,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "webhook-security-checklist",
    originalTitle: "A security checklist for public automation webhooks",
    titleUk: "Чекліст безпеки для публічних вебхуків автоматизації",
    summaryUk:
      "Публічні вебхуки — найчастіша точка атаки на системи автоматизації. Мінімальний набір: секрет " +
      "у заголовку або підпис запиту, перевірка розміру тіла, обмеження частоти, відмова від виконання " +
      "довільного коду з вхідних даних і окремі облікові дані з мінімальними правами для кожного " +
      "воркфлоу. Також варто не повертати в відповіді внутрішні помилки.",
    tags: ["безпека", "вебхуки", "n8n"],
    importance: 7,
    hoursAgo: 150,
  },
  {
    sectionId: "ai-automation",
    sourceId: "ai-automation-stub",
    slug: "document-extraction-benchmark",
    originalTitle: "New benchmark compares models on document data extraction",
    titleUk: "Новий бенчмарк порівнює моделі у вилученні даних з документів",
    summaryUk:
      "Відкритий бенчмарк оцінює моделі на вилученні полів із рахунків, накладних і договорів різними " +
      "мовами. Мультимодальні моделі, що читають зображення сторінки напряму, обійшли зв'язку OCR+LLM " +
      "на сканах поганої якості, але програли на довгих багатосторінкових документах. Набір даних " +
      "доступний для перевірки власних пайплайнів.",
    tags: ["бенчмарк", "документи", "моделі"],
    importance: 6,
    hoursAgo: 190,
  },
];

const epl: DemoPost[] = [
  {
    sectionId: "football",
    tabId: "epl",
    sourceId: "football-epl-stub",
    slug: "epl-matchday-roundup",
    originalTitle: "Premier League roundup: leaders drop points away",
    titleUk: "Огляд туру АПЛ: лідер втратив очки на виїзді",
    summaryUk:
      "Лідер Прем'єр-ліги лише зіграв унічию на виїзді з командою з нижньої половини таблиці, тож відрив " +
      "від переслідувачів скоротився до двох очок. Господарі відкрили рахунок після стандарту, гості " +
      "зрівняли наприкінці першого тайму і створили більше моментів, але реалізація підвела. У турі " +
      "забили 27 голів, три матчі завершилися з різницею в один м'яч.",
    tags: ["АПЛ", "огляд туру"],
    importance: 7,
    hoursAgo: 6,
  },
  {
    sectionId: "football",
    tabId: "epl",
    sourceId: "football-epl-stub",
    slug: "epl-promoted-side-pressing",
    originalTitle: "How a promoted side's high press is unsettling bigger clubs",
    titleUk: "Як високий пресинг новачка ліги збиває з ритму топ-клуби",
    summaryUk:
      "Аналітики розібрали гру одного з новачків АПЛ: команда займає одне з перших місць у лізі за " +
      "кількістю відборів на чужій половині поля. Тренер будує пресинг навколо пасток на флангах, " +
      "змушуючи суперника грати довгими передачами. Слабке місце — простір за спинами захисників, " +
      "яким уже скористалися дві команди з першої шістки.",
    tags: ["АПЛ", "тактика", "аналітика"],
    importance: 5,
    hoursAgo: 30,
  },
  {
    sectionId: "football",
    tabId: "epl",
    sourceId: "football-epl-stub",
    slug: "epl-injury-update-weekend",
    originalTitle: "Injury round-up ahead of the weekend fixtures",
    titleUk: "Травми перед вихідними: хто пропустить тур",
    summaryUk:
      "Перед новим туром клуби АПЛ оновили лазарети. Одна з команд першої четвірки втратила основного " +
      "центрального захисника на три-чотири тижні через пошкодження підколінного сухожилля. Ще у двох " +
      "клубів повертаються після травм опорні півзахисники, але тренери не гарантують їм місця в старті. " +
      "Загалом через травми пропустять тур понад 40 гравців.",
    tags: ["АПЛ", "травми"],
    importance: 6,
    hoursAgo: 54,
  },
  {
    sectionId: "football",
    tabId: "epl",
    sourceId: "football-epl-stub",
    slug: "epl-xg-table-analysis",
    originalTitle: "What the expected goals table says about the title race",
    titleUk: "Що таблиця очікуваних голів каже про боротьбу за титул",
    summaryUk:
      "За показником очікуваних голів картина в АПЛ відрізняється від турнірної таблиці. Команда з " +
      "третього місця має найкращу різницю xG у лізі, тоді як лідер набирає очки завдяки високій " +
      "реалізації, що історично важко втримати весь сезон. Аналітики очікують, що відрив між ними " +
      "скоротиться в другому колі.",
    tags: ["АПЛ", "xG", "статистика"],
    importance: 5,
    hoursAgo: 80,
  },
  {
    sectionId: "football",
    tabId: "epl",
    sourceId: "football-epl-stub",
    slug: "epl-manager-sacked",
    originalTitle: "Club parts ways with manager after winless run",
    titleUk: "Клуб АПЛ звільнив головного тренера після серії без перемог",
    summaryUk:
      "Один із клубів нижньої частини таблиці офіційно оголосив про відставку головного тренера після " +
      "восьми матчів без перемог. Тимчасово команду очолить асистент. Клуб пояснив рішення падінням " +
      "результатів і бажанням змінити ігрову модель до зимового трансферного вікна. Ім'я нового тренера " +
      "обіцяють назвати впродовж двох тижнів.",
    tags: ["АПЛ", "тренери"],
    importance: 6,
    hoursAgo: 130,
  },
  {
    sectionId: "football",
    tabId: "epl",
    sourceId: "football-epl-stub",
    slug: "epl-boxing-day-fixtures",
    originalTitle: "Boxing Day fixtures confirmed with TV picks",
    titleUk: "АПЛ затвердила розклад святкових турів",
    summaryUk:
      "Ліга оприлюднила остаточний розклад матчів на 26 грудня та наступні святкові тури з урахуванням " +
      "телетрансляцій. Командам доведеться зіграти три матчі за вісім днів, тож тренери очікують активну " +
      "ротацію складу. Центральний матч святкового туру — дербі двох лондонських клубів.",
    tags: ["АПЛ", "розклад"],
    importance: 4,
    hoursAgo: 170,
  },
];

const chelsea: DemoPost[] = [
  {
    sectionId: "football",
    tabId: "chelsea",
    sourceId: "football-chelsea-stub",
    slug: "chelsea-home-win",
    originalTitle: "Chelsea control the game to claim home win",
    titleUk: "«Челсі» впевнено обіграв суперника на «Стемфорд Брідж»",
    summaryUk:
      "«Челсі» здобув перемогу 2:0 у домашньому матчі АПЛ, контролюючи м'яч понад 60% часу. Перший гол " +
      "з'явився після швидкої комбінації через правий фланг, другий — з пенальті наприкінці матчу. " +
      "Суперник за весь матч завдав лише одного удару в площину воріт. Перемога дозволила «синім» " +
      "піднятися в зону Ліги чемпіонів.",
    tags: ["Челсі", "АПЛ", "результат"],
    importance: 7,
    hoursAgo: 8,
  },
  {
    sectionId: "football",
    tabId: "chelsea",
    sourceId: "football-chelsea-stub",
    slug: "chelsea-academy-debut",
    originalTitle: "Academy graduate impresses on first-team debut",
    titleUk: "Вихованець академії «Челсі» вдало дебютував за основу",
    summaryUk:
      "18-річний півзахисник з академії «Челсі» вийшов у стартовому складі в кубковому матчі та провів " +
      "на полі 70 хвилин. Він виконав найбільше результативних передач у команді й заробив штрафний, " +
      "після якого був забитий гол. Тренер після гри сказав, що молодий гравець продовжить тренуватися " +
      "з основою.",
    tags: ["Челсі", "академія"],
    importance: 5,
    hoursAgo: 40,
  },
  {
    sectionId: "football",
    tabId: "chelsea",
    sourceId: "football-chelsea-stub",
    slug: "chelsea-injury-winger",
    originalTitle: "Chelsea winger ruled out for several weeks",
    titleUk: "Вінгер «Челсі» вибув на кілька тижнів",
    summaryUk:
      "Клуб підтвердив, що один з основних вінгерів пошкодив м'яз стегна на тренуванні й пропустить " +
      "кілька тижнів. Операція не потрібна. Без нього тренерський штаб, найімовірніше, змістить на фланг " +
      "атакувального півзахисника або дасть шанс молодому гравцеві. Повернення очікують до середини " +
      "січня.",
    tags: ["Челсі", "травми"],
    importance: 6,
    hoursAgo: 70,
  },
  {
    sectionId: "football",
    tabId: "chelsea",
    sourceId: "football-chelsea-stub",
    slug: "chelsea-tactical-shift",
    originalTitle: "Analysis: Chelsea's switch to a back three",
    titleUk: "Аналіз: навіщо «Челсі» перейшов на трьох центральних захисників",
    summaryUk:
      "В останніх трьох матчах «Челсі» грав зі схемою з трьома центральними захисниками. Аналіз показує, " +
      "що команда стала рідше пропускати після втрат м'яча, а латералі отримали більше простору для " +
      "підключень. Ціна — менше гравців у центрі поля, через що «сині» гірше контролюють темп проти " +
      "суперників з сильною середньою лінією.",
    tags: ["Челсі", "тактика", "аналітика"],
    importance: 5,
    hoursAgo: 100,
  },
  {
    sectionId: "football",
    tabId: "chelsea",
    sourceId: "football-chelsea-stub",
    slug: "chelsea-women-league-lead",
    originalTitle: "Chelsea Women extend lead at the top",
    titleUk: "Жіноча команда «Челсі» збільшила відрив у чемпіонаті",
    summaryUk:
      "Жіноча команда «Челсі» здобула шосту перемогу поспіль у WSL і тепер випереджає найближчого " +
      "переслідувача на п'ять очок. Команда має найкращу оборону ліги: лише чотири пропущені голи за " +
      "сезон. Наступний матч — виїзний, проти одного з претендентів на медалі.",
    tags: ["Челсі", "жіночий футбол"],
    importance: 4,
    hoursAgo: 140,
  },
  {
    sectionId: "football",
    tabId: "chelsea",
    sourceId: "football-chelsea-stub",
    slug: "chelsea-loan-recall",
    originalTitle: "Chelsea recall defender from loan spell",
    titleUk: "«Челсі» достроково повернув захисника з оренди",
    summaryUk:
      "Клуб скористався пунктом в орендній угоді й достроково повертає центрального захисника, який " +
      "провів пів сезону в Чемпіоншипі. Гравець був основним у своїй команді й зіграв понад 1500 хвилин. " +
      "Повернення пов'язують із травмами в обороні «Челсі»; рішення про його майбутнє ухвалять після " +
      "зимового вікна.",
    tags: ["Челсі", "оренда", "трансфери"],
    importance: 5,
    hoursAgo: 200,
  },
];

const ucl: DemoPost[] = [
  {
    sectionId: "football",
    tabId: "ucl",
    sourceId: "football-ucl-stub",
    slug: "ucl-league-phase-final-table",
    originalTitle: "Champions League league phase: who goes straight to the last 16",
    titleUk: "Ліга чемпіонів: хто напряму вийшов до 1/8 фіналу",
    summaryUk:
      "Завершився основний етап Ліги чемпіонів. Вісім найкращих команд загальної таблиці напряму пройшли " +
      "до 1/8 фіналу, клуби з 9-го по 24-те місце зіграють у плей-оф раунді. Три англійські клуби " +
      "потрапили до топ-8. Найбільшою несподіванкою стала команда з невеликої ліги, що фінішувала " +
      "в першій десятці.",
    tags: ["Ліга чемпіонів", "таблиця"],
    importance: 8,
    hoursAgo: 14,
  },
  {
    sectionId: "football",
    tabId: "ucl",
    sourceId: "football-ucl-stub",
    slug: "ucl-playoff-draw",
    originalTitle: "Knockout play-off draw: the ties to watch",
    titleUk: "Жеребкування плей-оф раунду: найцікавіші пари",
    summaryUk:
      "У Ньйоні провели жеребкування плей-оф раунду Ліги чемпіонів. Найгучніша пара — протистояння двох " +
      "колишніх переможців турніру, які несподівано не потрапили до топ-8. Перші матчі зіграють у " +
      "середині лютого, матчі-відповіді — через тиждень. Переможці пар дізнаються суперників по 1/8 " +
      "одразу за сіткою.",
    tags: ["Ліга чемпіонів", "жеребкування"],
    importance: 7,
    hoursAgo: 45,
  },
  {
    sectionId: "football",
    tabId: "ucl",
    sourceId: "football-ucl-stub",
    slug: "ucl-comeback-night",
    originalTitle: "Remarkable comeback seals qualification",
    titleUk: "Камбек у другому таймі приніс вихід до плей-оф",
    summaryUk:
      "У заключному турі основного етапу одна з команд програвала 0:2 після першого тайму, але забила " +
      "тричі після перерви й гарантувала собі місце в плей-оф. Переламним моментом стала заміна на " +
      "55-й хвилині, після якої команда перейшла на схему з двома нападниками. Суперник завершив матч " +
      "без жодного удару в площину воріт у другому таймі.",
    tags: ["Ліга чемпіонів", "результат"],
    importance: 6,
    hoursAgo: 66,
  },
  {
    sectionId: "football",
    tabId: "ucl",
    sourceId: "football-ucl-stub",
    slug: "ucl-set-pieces-analysis",
    originalTitle: "Set pieces are deciding more Champions League games",
    titleUk: "Стандарти дедалі частіше вирішують долю матчів Ліги чемпіонів",
    summaryUk:
      "Статистичний огляд сезону показує, що близько третини голів у Лізі чемпіонів забито після " +
      "стандартних положень — більше, ніж у попередні роки. Клуби, що мають окремого тренера зі " +
      "стандартів, у середньому забивають після кутових удвічі частіше. Найефективніший прийом сезону — " +
      "розіграш кутового з блокуванням біля ближньої стійки.",
    tags: ["Ліга чемпіонів", "статистика", "аналітика"],
    importance: 5,
    hoursAgo: 110,
  },
  {
    sectionId: "football",
    tabId: "ucl",
    sourceId: "football-ucl-stub",
    slug: "ucl-final-venue-ticketing",
    originalTitle: "UEFA opens ticket ballot for the final",
    titleUk: "УЄФА відкрив продаж квитків на фінал Ліги чемпіонів",
    summaryUk:
      "УЄФА розпочав лотерею квитків на фінал Ліги чемпіонів для вболівальників з усього світу. Заявки " +
      "прийматимуть упродовж двох тижнів, результати повідомлять електронною поштою. Значну частину " +
      "квитків зарезервовано для вболівальників клубів-фіналістів. УЄФА нагадує, що квитки з неофіційних " +
      "джерел можуть бути анульовані.",
    tags: ["Ліга чемпіонів", "фінал", "квитки"],
    importance: 4,
    hoursAgo: 160,
  },
  {
    sectionId: "football",
    tabId: "ucl",
    sourceId: "football-ucl-stub",
    slug: "ucl-goalkeeper-saves-record",
    originalTitle: "Goalkeeper sets league phase record for saves",
    titleUk: "Воротар встановив рекорд основного етапу за кількістю сейвів",
    summaryUk:
      "Воротар команди-дебютанта Ліги чемпіонів зробив найбільше сейвів в основному етапі в історії " +
      "нового формату. Саме його гра дозволила команді набрати очки у двох матчах, де суперник мав " +
      "перевагу за очікуваними голами більш ніж у два м'ячі. Клуб уже отримав запити щодо воротаря від " +
      "кількох європейських команд.",
    tags: ["Ліга чемпіонів", "рекорд"],
    importance: 5,
    hoursAgo: 210,
  },
];

export const demoPosts: DemoPost[] = [...home, ...aiAutomation, ...epl, ...chelsea, ...ucl];
