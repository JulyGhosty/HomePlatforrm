import { h, ol, p, tip, ul, warn, type GuideCard } from './types.js';

/** Static renting guide. General information, not legal advice. */
export const RENT_GUIDES: GuideCard[] = [
  {
    id: 'rent-overview',
    topic: 'rent',
    category: 'overview',
    featured: true,
    readMinutes: 4,
    title: { en: 'Renting a home: the whole journey', ru: 'Аренда жилья: путь от поиска до ключей' },
    summary: {
      en: 'Six steps from setting a budget to picking up the keys, and where people usually lose time or money.',
      ru: 'Шесть шагов от бюджета до получения ключей и места, где чаще всего теряют время и деньги.',
    },
    body: [
      p(
        'Most rentals follow the same path. Knowing the steps in advance lets you move quickly when a good place appears — the best ones are often gone within days.',
        'Почти любая аренда проходит одни и те же этапы. Если знать их заранее, можно действовать быстро: хорошие варианты уходят за несколько дней.',
      ),
      ol(
        [
          'Set a budget: rent plus utilities should stay near a third of your net income.',
          'Decide what matters most: commute, size, outdoor space, pets, furnishing.',
          'Shortlist listings and book viewings in one day to compare fairly.',
          'Check the documents and the building before you commit.',
          'Agree the terms in writing: rent, deposit, duration, notice period.',
          'Sign, pay the deposit against a receipt and record the condition on move-in day.',
        ],
        [
          'Определите бюджет: аренда вместе с коммунальными расходами — не больше трети чистого дохода.',
          'Решите, что важнее всего: дорога до работы, площадь, балкон или двор, питомцы, мебель.',
          'Отберите объявления и запишитесь на просмотры в один день, чтобы честно сравнить.',
          'Проверьте документы и сам дом до того, как принимать решение.',
          'Зафиксируйте условия письменно: арендная плата, залог, срок, срок предупреждения.',
          'Подпишите договор, внесите залог под расписку и в день заезда зафиксируйте состояние жилья.',
        ],
      ),
      tip(
        'Use the price badge on each listing as a hint, not a verdict: it compares price per square metre with similar homes nearby.',
        'Используйте плашку цены в объявлении как подсказку, а не приговор: она сравнивает цену за квадратный метр с похожими объектами рядом.',
      ),
    ],
  },
  {
    id: 'rent-viewing-checklist',
    topic: 'rent',
    category: 'checklist',
    readMinutes: 3,
    title: { en: 'Viewing checklist', ru: 'Чек-лист для просмотра' },
    summary: {
      en: 'Fifteen things to test in the first ten minutes inside a flat or house.',
      ru: 'Пятнадцать вещей, которые стоит проверить за первые десять минут на месте.',
    },
    body: [
      h('Water and power', 'Вода и электричество'),
      ul(
        [
          'Run the hot and cold taps; check pressure and how long hot water takes.',
          'Flush the toilet and look under sinks for damp or stains.',
          'Switch on lights and try every socket with your phone charger.',
          'Ask where the fuse board is and how the heating works.',
        ],
        [
          'Откройте горячую и холодную воду: проверьте напор и как быстро идёт горячая.',
          'Смойте унитаз и загляните под раковины — нет ли сырости и пятен.',
          'Включите свет и проверьте розетки зарядкой от телефона.',
          'Спросите, где электрощиток и как устроено отопление.',
        ],
      ),
      h('Comfort', 'Комфорт'),
      ul(
        [
          'Open and close every window and door; look for drafts and mould in corners.',
          'Check mobile signal and, if you work from home, internet options.',
          'Stand quietly for a minute: traffic, neighbours, building noise.',
          'Look at the light at your usual hours; ask which way the windows face.',
        ],
        [
          'Откройте и закройте все окна и двери; посмотрите, нет ли сквозняков и плесени в углах.',
          'Проверьте сотовую связь и, если работаете из дома, варианты интернета.',
          'Постойте минуту в тишине: шум улицы, соседей, дома.',
          'Посмотрите на свет в привычные вам часы; спросите, куда выходят окна.',
        ],
      ),
      h('The building', 'Дом'),
      ul(
        [
          'Walk the stairs and entrance; test the elevator and the intercom.',
          'Ask about bins, storage, bike parking and laundry.',
          'Take photos of anything already damaged — you will want them later.',
        ],
        [
          'Пройдите по лестнице и подъезду; проверьте лифт и домофон.',
          'Узнайте про мусор, кладовую, парковку для велосипеда и стирку.',
          'Сфотографируйте всё, что уже повреждено, — потом пригодится.',
        ],
      ),
    ],
  },
  {
    id: 'rent-red-flags',
    topic: 'rent',
    category: 'warning',
    readMinutes: 3,
    title: { en: 'Red flags in a rental listing', ru: 'Тревожные признаки в объявлении об аренде' },
    summary: {
      en: 'Signs of a scam or a problem landlord — and what to do when you spot them.',
      ru: 'Признаки мошенничества или проблемного арендодателя и что делать, если вы их заметили.',
    },
    body: [
      warn(
        'Never pay a deposit, a "reservation fee" or a booking fee for a home you have not seen in person.',
        'Никогда не переводите залог или «бронь» за жильё, которое вы не видели лично.',
      ),
      ul(
        [
          'The price is far below similar homes nearby, and the owner is "abroad" and can only send keys by post.',
          'The photos look professional but the address is vague, or the same photos appear under different addresses.',
          'You are pushed to decide today, or asked to pay in cash or by gift cards.',
          'The person showing the home cannot show an ID or proof that they may rent it out.',
          'The contract is missing, "to be signed later", or does not match what was promised.',
          'The landlord refuses to put the deposit amount and the return conditions in writing.',
        ],
        [
          'Цена намного ниже, чем у похожих вариантов рядом, а хозяин «за границей» и готов выслать ключи только почтой.',
          'Фотографии как из каталога, но адрес размыт, или те же фото встречаются под другими адресами.',
          'Вас торопят принять решение сегодня или просят платить наличными либо подарочными картами.',
          'Человек, который показывает жильё, не может показать документ, удостоверяющий личность, и право сдавать.',
          'Договора нет, его «подпишем потом» или он не совпадает с обещанным.',
          'Арендодатель отказывается письменно указать размер залога и условия его возврата.',
        ],
      ),
      tip(
        'Check the exact pin on the listing: "Area only" means the position is the centre of a neighbourhood, not the property. Ask for the address and look it up yourself.',
        'Обратите внимание на метку на карте: «Только район» означает центр района, а не сам объект. Попросите точный адрес и проверьте его самостоятельно.',
      ),
    ],
  },
  {
    id: 'rent-documents',
    topic: 'rent',
    category: 'checklist',
    readMinutes: 2,
    title: { en: 'Documents to have ready', ru: 'Какие документы подготовить' },
    summary: {
      en: 'What landlords commonly ask for, so your application is not the slowest one.',
      ru: 'Что обычно просят арендодатели, чтобы ваша заявка не оказалась самой медленной.',
    },
    body: [
      ul(
        [
          'Photo ID or passport, and a residence permit if you are not a citizen.',
          'Proof of income: recent payslips, an employment contract or tax returns.',
          'A reference from a previous landlord, if you have one.',
          'A tax identification number, where required for the contract.',
          'A guarantor’s details, when your income is irregular or you are new to the country.',
        ],
        [
          'Удостоверение личности или паспорт, а для неграждан — вид на жительство.',
          'Подтверждение дохода: свежие расчётные листки, трудовой договор или налоговая декларация.',
          'Рекомендация от прежнего арендодателя, если она есть.',
          'Налоговый номер, если он нужен для договора.',
          'Данные поручителя, если доход нерегулярный или вы недавно в стране.',
        ],
      ),
      tip(
        'Keep scans in one folder on your phone. Sending a complete set within an hour of a viewing often decides who gets the flat.',
        'Держите сканы в одной папке на телефоне. Полный комплект в течение часа после просмотра нередко решает, кому достанется квартира.',
      ),
    ],
  },
  {
    id: 'rent-contract',
    topic: 'rent',
    category: 'howto',
    readMinutes: 4,
    title: { en: 'How to read a rental contract', ru: 'Как читать договор аренды' },
    summary: {
      en: 'The clauses that matter most: term, rent changes, deposit, repairs and ending the lease.',
      ru: 'Самые важные пункты: срок, изменение платы, залог, ремонт и расторжение.',
    },
    body: [
      p(
        'A contract is only useful if it answers the questions you will have in month eight. Read it slowly and ask for changes before you sign — afterwards they cost more.',
        'Договор полезен, только если отвечает на вопросы, которые возникнут на восьмом месяце. Читайте не торопясь и просите правки до подписания: потом они обходятся дороже.',
      ),
      h('Clauses to find', 'Что найти в договоре'),
      ul(
        [
          'Term: fixed length or open-ended, and what happens when it ends.',
          'Rent: amount, due date, payment method and how and when it may be raised.',
          'Deposit: amount, where it is held and the conditions and deadline for returning it.',
          'Included costs: which utilities, building fees and taxes are yours.',
          'Repairs: who pays for what — small fixes versus appliance or structural failures.',
          'Ending early: notice periods for both sides and any penalty.',
          'Subletting, guests and pets: allowed or not.',
        ],
        [
          'Срок: фиксированный или бессрочный и что происходит по его окончании.',
          'Плата: сумма, срок внесения, способ оплаты, когда и как её могут повысить.',
          'Залог: сумма, где он хранится, условия и срок возврата.',
          'Включённые расходы: какие коммунальные услуги, взносы и налоги платите вы.',
          'Ремонт: кто и за что платит — мелкий ремонт, поломка техники, капитальные проблемы.',
          'Досрочное прекращение: сроки предупреждения для обеих сторон и штрафы.',
          'Субаренда, гости и животные: разрешены или нет.',
        ],
      ),
      warn(
        'Do not sign anything you do not fully understand. If the language is not yours, get a trusted translation or a professional to read it.',
        'Не подписывайте то, что не поняли полностью. Если договор не на вашем языке, закажите надёжный перевод или покажите юристу.',
      ),
    ],
  },
  {
    id: 'rent-negotiation',
    topic: 'rent',
    category: 'advice',
    readMinutes: 3,
    title: { en: 'Negotiating rent and deposit', ru: 'Как договариваться об арендной плате и залоге' },
    summary: {
      en: 'What is realistic to ask for, and what you can offer in return.',
      ru: 'О чём реально просить и что можно предложить взамен.',
    },
    body: [
      p(
        'Landlords prefer a reliable tenant to the highest possible rent. That is your leverage.',
        'Арендодатели ценят надёжного жильца больше, чем максимальную цену. Это ваш главный аргумент.',
      ),
      ul(
        [
          'Look at how long a listing has been online and whether the price was cut — long-standing or reduced listings leave more room.',
          'Offer something concrete: a longer term, payment several months ahead, or flexibility on the move-in date.',
          'Ask for the small things that cost the landlord little: a repainted wall, a fixed shutter, an extra key.',
          'Negotiate before you show how much you like the place.',
        ],
        [
          'Посмотрите, как давно висит объявление и снижалась ли цена: у «залежавшихся» и подешевевших вариантов больше пространства для торга.',
          'Предложите конкретное: более долгий срок, оплату на несколько месяцев вперёд или гибкую дату заезда.',
          'Просите то, что мало стоит владельцу: покрасить стену, починить жалюзи, сделать лишний комплект ключей.',
          'Торгуйтесь до того, как покажете, насколько вам понравилось жильё.',
        ],
      ),
      tip(
        'Short-term and daily rentals cost noticeably more per month than a long lease; compare listings on the same rent term.',
        'Краткосрочная и посуточная аренда заметно дороже в пересчёте на месяц, чем долгий договор: сравнивайте объявления с одним и тем же сроком.',
      ),
    ],
  },
  {
    id: 'rent-move-in',
    topic: 'rent',
    category: 'howto',
    readMinutes: 3,
    title: { en: 'Move-in day: inventory and utilities', ru: 'День заезда: опись и коммунальные услуги' },
    summary: {
      en: 'How to protect your deposit from the first hour and get the utilities running.',
      ru: 'Как защитить залог с первого часа и подключить коммунальные услуги.',
    },
    body: [
      ol(
        [
          'Walk through with the landlord and photograph every room, appliance and existing defect with a date.',
          'Write the inventory down, sign it together and keep a copy each.',
          'Record meter readings for electricity, water and gas.',
          'Get the keys counted and note how many you received.',
          'Transfer utility accounts into your name or agree in writing how bills are shared.',
          'Keep the deposit receipt and the contract together in one place.',
        ],
        [
          'Пройдите по жилью вместе с арендодателем и сфотографируйте каждую комнату, технику и существующие дефекты с датой.',
          'Составьте опись, подпишите её вместе и оставьте по экземпляру.',
          'Зафиксируйте показания счётчиков электричества, воды и газа.',
          'Пересчитайте ключи и запишите, сколько получили.',
          'Переоформите лицевые счета на себя или письменно договоритесь, как делите платежи.',
          'Храните расписку о залоге и договор в одном месте.',
        ],
      ),
    ],
  },
  {
    id: 'rent-glossary',
    topic: 'rent',
    category: 'reference',
    readMinutes: 2,
    title: { en: 'Rental terms, explained', ru: 'Арендные термины простыми словами' },
    summary: {
      en: 'A short glossary of words you will meet in listings and contracts.',
      ru: 'Краткий словарь слов, которые встретятся в объявлениях и договорах.',
    },
    body: [
      ul(
        [
          'Deposit — money you pay at the start and get back, minus justified deductions, when you leave.',
          'Long-term lease — a contract of a year or more, usually the cheapest per month.',
          'Short-term lease — a few months, often furnished and pricier per month.',
          'Daily rental — priced per night; shown with a "/day" price.',
          'Furnished — comes with furniture and, usually, basic appliances.',
          'Utilities — electricity, water, gas, internet; sometimes included, often not.',
          'Notice period — how far ahead either side must announce that the lease will end.',
          'Guarantor — a person who promises to pay if you cannot.',
        ],
        [
          'Залог — деньги, которые вы вносите в начале и получаете обратно при выезде за вычетом обоснованных удержаний.',
          'Долгосрочная аренда — договор на год и больше, обычно самый выгодный помесячно.',
          'Краткосрочная аренда — несколько месяцев, чаще с мебелью и дороже в месяц.',
          'Посуточная аренда — цена за сутки; в объявлении указана как «/сутки».',
          'С мебелью — есть мебель и, как правило, базовая техника.',
          'Коммунальные услуги — электричество, вода, газ, интернет; иногда включены, чаще нет.',
          'Срок предупреждения — за сколько нужно сообщить, что договор будет прекращён.',
          'Поручитель — человек, обещающий заплатить, если не сможете вы.',
        ],
      ),
    ],
  },
];
