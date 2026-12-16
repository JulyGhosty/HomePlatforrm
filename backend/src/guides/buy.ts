import { h, ol, p, tip, ul, warn, type GuideCard } from './types.js';

/** Static buying guide. General information, not legal or financial advice. */
export const BUY_GUIDES: GuideCard[] = [
  {
    id: 'buy-overview',
    topic: 'buy',
    category: 'overview',
    featured: true,
    readMinutes: 5,
    title: { en: 'Buying a home: a road map', ru: 'Покупка жилья: дорожная карта' },
    summary: {
      en: 'From the first budget to the keys: the stages of a purchase and how long each tends to take.',
      ru: 'От первого бюджета до ключей: этапы покупки и сколько времени обычно занимает каждый.',
    },
    body: [
      p(
        'Buying is slower and more document-heavy than renting. A clear order of steps keeps you from paying twice for the same mistake.',
        'Покупка идёт медленнее аренды и требует больше документов. Чёткий порядок шагов не даёт заплатить дважды за одну ошибку.',
      ),
      ol(
        [
          'Work out what you can afford, including purchase costs and a reserve.',
          'Get a mortgage pre-approval if you will borrow.',
          'Shortlist homes and compare them on price per square metre.',
          'Do your due diligence: ownership, debts, permits, building condition.',
          'Make an offer and agree the conditions and timetable.',
          'Sign a preliminary agreement and pay the agreed advance.',
          'Complete the purchase, register the ownership and collect the keys.',
        ],
        [
          'Рассчитайте, что вам по карману, включая расходы на сделку и резерв.',
          'Если берёте ипотеку — получите предварительное одобрение.',
          'Отберите варианты и сравните их по цене за квадратный метр.',
          'Проведите проверку: права собственности, долги, разрешения, состояние дома.',
          'Сделайте предложение и согласуйте условия и сроки.',
          'Подпишите предварительный договор и внесите оговорённый аванс.',
          'Завершите сделку, зарегистрируйте право собственности и получите ключи.',
        ],
      ),
      tip(
        'A listing’s price badge compares its price per square metre with similar homes for sale nearby. "Well above median" is a reason to ask why, not an automatic no.',
        'Плашка цены в объявлении сравнивает цену за квадратный метр с похожими объектами на продажу рядом. «Заметно выше медианы» — повод спросить почему, а не автоматический отказ.',
      ),
    ],
  },
  {
    id: 'buy-budget',
    topic: 'buy',
    category: 'advice',
    readMinutes: 4,
    title: { en: 'Budgeting beyond the price tag', ru: 'Бюджет — это не только цена в объявлении' },
    summary: {
      en: 'The extra costs that add up on top of the price, and how to plan a safety margin.',
      ru: 'Дополнительные расходы, которые набегают сверх цены, и как заложить запас.',
    },
    body: [
      p(
        'Plan for the purchase costs before you fall in love with a home. They vary by country and by property, so ask a notary or an adviser for an estimate on your shortlist.',
        'Заложите расходы на сделку до того, как влюбитесь в объект. Они зависят от страны и типа жилья, поэтому попросите нотариуса или консультанта оценить их для вашего списка.',
      ),
      ul(
        [
          'Transfer taxes and registration fees.',
          'Notary and legal fees.',
          'Agency commission, if the buyer pays part of it.',
          'Valuation and survey for the bank and for yourself.',
          'Renovation, furniture and moving.',
          'Yearly property tax, building fees and insurance.',
        ],
        [
          'Налоги и сборы на переход права и регистрацию.',
          'Услуги нотариуса и юриста.',
          'Комиссия агентства, если часть платит покупатель.',
          'Оценка и техническое обследование — для банка и для себя.',
          'Ремонт, мебель и переезд.',
          'Ежегодный налог на недвижимость, взносы за дом и страховка.',
        ],
      ),
      tip(
        'Keep a reserve of a few months of running costs after the purchase. A roof or a boiler does not wait for payday.',
        'Оставьте после покупки резерв на несколько месяцев расходов. Крыша или котёл не ждут зарплаты.',
      ),
    ],
  },
  {
    id: 'buy-mortgage',
    topic: 'buy',
    category: 'advice',
    readMinutes: 4,
    title: { en: 'Mortgage basics', ru: 'Основы ипотеки' },
    summary: {
      en: 'Fixed or variable, how much banks lend, and what to compare besides the rate.',
      ru: 'Фиксированная или плавающая ставка, сколько дают банки и что сравнивать кроме ставки.',
    },
    body: [
      ul(
        [
          'Banks usually lend a share of the value (often 70–90%); the rest is your down payment.',
          'A fixed rate gives a stable payment; a variable rate starts lower but can rise.',
          'Compare the total cost of the loan — fees, insurance and early-repayment charges — not only the headline rate.',
          'Your monthly payment should leave room for the rest of life; many lenders cap total debt payments at about a third of income.',
          'Non-residents and people with foreign income may face stricter terms — ask early.',
        ],
        [
          'Банки обычно кредитуют часть стоимости (часто 70–90%); остальное — ваш первоначальный взнос.',
          'Фиксированная ставка даёт стабильный платёж; плавающая начинается ниже, но может вырасти.',
          'Сравнивайте полную стоимость кредита — комиссии, страховку и штрафы за досрочное погашение, — а не только заявленную ставку.',
          'Платёж должен оставлять место для остальной жизни; многие кредиторы ограничивают долговую нагрузку примерно третью дохода.',
          'Нерезидентам и тем, у кого доход из-за границы, условия могут быть жёстче — уточните заранее.',
        ],
      ),
      warn(
        'Get the pre-approval in writing before making offers; otherwise a deal can fall through at the last step.',
        'Получите предварительное одобрение в письменном виде до того, как делать предложения, иначе сделка может сорваться на последнем шаге.',
      ),
    ],
  },
  {
    id: 'buy-due-diligence',
    topic: 'buy',
    category: 'checklist',
    readMinutes: 4,
    title: { en: 'Due-diligence checklist', ru: 'Чек-лист проверки перед покупкой' },
    summary: {
      en: 'Documents to ask for and facts to verify before you pay an advance.',
      ru: 'Документы, которые нужно запросить, и факты, которые стоит проверить до аванса.',
    },
    body: [
      h('Ownership and debts', 'Права и долги'),
      ul(
        [
          'The seller is the registered owner (or has a valid power of attorney).',
          'No mortgage, lien, seizure or lawsuit is registered against the property.',
          'Co-owners and any tenants agree to the sale, and the tenancy ends on completion.',
          'Building fees, utilities and taxes are paid up to date.',
        ],
        [
          'Продавец — зарегистрированный собственник (или у него действующая доверенность).',
          'На объект не зарегистрированы ипотека, залог, арест или иск.',
          'Совладельцы и арендаторы согласны на продажу, а аренда заканчивается к сделке.',
          'Взносы за дом, коммунальные услуги и налоги оплачены.',
        ],
      ),
      h('Permits and condition', 'Разрешения и состояние'),
      ul(
        [
          'The use permit and floor plan match what is actually there.',
          'The energy performance certificate is valid.',
          'Any extension, loft or terrace was built with permission.',
          'The roof, damp, wiring, plumbing and windows were inspected by someone independent.',
          'The building’s minutes and planned works or special charges are known.',
        ],
        [
          'Разрешение на использование и планировка соответствуют реальности.',
          'Сертификат энергоэффективности действителен.',
          'Пристройки, мансарда и террасы возведены с разрешения.',
          'Крышу, сырость, проводку, трубы и окна осмотрел независимый специалист.',
          'Известны протоколы собраний дома, а также запланированные работы и целевые сборы.',
        ],
      ),
    ],
  },
  {
    id: 'buy-offer',
    topic: 'buy',
    category: 'howto',
    readMinutes: 3,
    title: { en: 'Making an offer', ru: 'Как сделать предложение' },
    summary: {
      en: 'How to decide on a price, what to put in writing and when to walk away.',
      ru: 'Как определить цену, что зафиксировать письменно и когда отказаться.',
    },
    body: [
      ol(
        [
          'Compare price per square metre with similar listings, and look at how long the home has been online and whether the price was reduced.',
          'Decide your top price before the conversation and do not go beyond it.',
          'Put the offer in writing with conditions: financing, inspection, a completion date and what stays in the home.',
          'Ask for a short exclusivity period while you complete your checks.',
          'If the seller counters, change one thing at a time — price, date or contents.',
        ],
        [
          'Сравните цену за квадратный метр с похожими объявлениями, посмотрите, как давно объект в продаже и снижалась ли цена.',
          'Определите максимальную цену до разговора и не выходите за неё.',
          'Оформите предложение письменно с условиями: финансирование, осмотр, дата сделки и что остаётся в доме.',
          'Попросите короткий срок эксклюзивности, пока вы проводите проверки.',
          'Если продавец отвечает встречным предложением, меняйте что-то одно: цену, дату или состав имущества.',
        ],
      ),
      tip(
        'A reduced price is information: ask the agent what changed, and whether other buyers have already made offers.',
        'Сниженная цена — это информация: спросите агента, что изменилось и делали ли предложения другие покупатели.',
      ),
    ],
  },
  {
    id: 'buy-inspection',
    topic: 'buy',
    category: 'checklist',
    readMinutes: 3,
    title: { en: 'Inspection checklist', ru: 'Чек-лист осмотра' },
    summary: {
      en: 'What to look at on a second viewing — the problems that are expensive to fix.',
      ru: 'На что смотреть при повторном просмотре — проблемы, которые дорого исправлять.',
    },
    body: [
      ul(
        [
          'Ceilings and walls: stains, bubbling paint, cracks wider than a coin.',
          'Windows and doors: closing properly, no condensation between panes.',
          'Floors: slopes, soft spots, creaks over a large area.',
          'Bathroom and kitchen: silicone, tile joints, water pressure and drainage.',
          'Electrics: old fuse boxes, missing earthing, overloaded sockets.',
          'Roof, terrace and shared parts: leaks, drainage, facade condition.',
          'Neighbourhood: visit in the evening and on a weekend.',
        ],
        [
          'Потолки и стены: пятна, пузырящаяся краска, трещины шире монеты.',
          'Окна и двери: плотно ли закрываются, нет ли конденсата между стёклами.',
          'Полы: уклоны, «мягкие» места, скрип на большой площади.',
          'Ванная и кухня: силикон, швы плитки, напор и слив.',
          'Электрика: старый щиток, нет заземления, перегруженные розетки.',
          'Крыша, терраса и общие зоны: протечки, водоотвод, состояние фасада.',
          'Окружение: приезжайте вечером и в выходной день.',
        ],
      ),
    ],
  },
  {
    id: 'buy-pitfalls',
    topic: 'buy',
    category: 'warning',
    readMinutes: 3,
    title: { en: 'Common pitfalls', ru: 'Типичные ошибки покупателей' },
    summary: {
      en: 'The mistakes that cost buyers the most — and how to avoid them.',
      ru: 'Ошибки, которые обходятся покупателям дороже всего, и как их избежать.',
    },
    body: [
      warn(
        'Never pay an advance before you have seen the ownership documents and agreed a written preliminary contract.',
        'Не вносите аванс, пока не увидели документы на собственность и не согласовали предварительный договор письменно.',
      ),
      ul(
        [
          'Buying on photos alone: a pin that shows only an area is not an address — visit.',
          'Skipping the independent survey to save a small fee.',
          'Ignoring running costs: building fees, taxes and heating can change the real price of ownership.',
          'Falling for urgency: "another buyer is coming today" is a negotiating tactic more often than a fact.',
          'Paying cash outside the contract, or signing a contract with a lower declared price.',
        ],
        [
          'Покупка только по фото: метка, показывающая лишь район, — не адрес, обязательно приезжайте.',
          'Отказ от независимого обследования ради небольшой экономии.',
          'Игнорирование текущих расходов: взносы за дом, налоги и отопление меняют реальную цену владения.',
          'Поддаться спешке: «сегодня приедет другой покупатель» чаще приём в торге, чем факт.',
          'Оплата наличными вне договора или договор с заниженной заявленной ценой.',
        ],
      ),
    ],
  },
  {
    id: 'buy-glossary',
    topic: 'buy',
    category: 'reference',
    readMinutes: 2,
    title: { en: 'Buying terms, explained', ru: 'Термины покупки простыми словами' },
    summary: {
      en: 'A short glossary of words you will meet when buying.',
      ru: 'Краткий словарь слов, которые встретятся при покупке.',
    },
    body: [
      ul(
        [
          'Preliminary agreement — a contract that commits both sides to complete the sale under set conditions.',
          'Advance (down payment) — part of the price paid at signing the preliminary agreement.',
          'Notary — a public official who checks documents and certifies the final deed.',
          'Land registry — the public record of who owns what and which debts are attached.',
          'Energy certificate — a rating of how much energy the home needs.',
          'Gross and usable area — gross includes walls and shared parts; usable is what you actually live in.',
          'Price per square metre — the price divided by the area; the simplest way to compare homes.',
          'Closing (completion) — the day ownership is transferred and the balance is paid.',
        ],
        [
          'Предварительный договор — соглашение, обязывающее стороны совершить сделку на оговорённых условиях.',
          'Аванс (задаток) — часть цены, вносимая при подписании предварительного договора.',
          'Нотариус — должностное лицо, проверяющее документы и удостоверяющее итоговый договор.',
          'Реестр недвижимости — публичная запись о том, кто чем владеет и какие обременения есть.',
          'Сертификат энергоэффективности — оценка того, сколько энергии требует жильё.',
          'Общая и полезная площадь — общая включает стены и общие зоны; полезная — та, где вы живёте.',
          'Цена за квадратный метр — цена, делённая на площадь; самый простой способ сравнить объекты.',
          'Закрытие сделки — день перехода права собственности и окончательного расчёта.',
        ],
      ),
    ],
  },
];
