// ============ DANDY'S WORLD — CHAT v2 ============
// 40 персонажей, localStorage, пресеты, прокси

const AI_CONFIG = {
  enabled: false,                    // true — включить ИИ (после настройки прокси)
  useProxy: true,                    // true — через прокси (безопасно)
  proxyUrl: 'https://dandy-proxy.ВАШ_СУБДОМЕН.workers.dev',
  provider: 'groq',
  apiKey: '',
  model: 'llama-3.1-8b-instant'
};

const STORAGE = {
  history: 'dw_chat_history_v2',
  settings: 'dw_chat_settings_v2',
  maxMessages: 60
};

// ============ ПРЕСЕТЫ ЛИЧНОСТИ ============
const PERSONALITY_PRESETS = {
  canon: {
    label: '🎮 Канон',
    temperature: 0.8,
    instruction: 'Отвечай ровно так, как этот персонаж вёл бы себя в игре. Соблюдай его характер, манеру речи и мировоззрение.'
  },
  friendly: {
    label: '💖 Дружелюбный',
    temperature: 0.9,
    instruction: 'Будь особенно тёплым, поддерживающим и ободряющим. Хвали собеседника, предлагай помощь, будь позитивным.'
  },
  dark: {
    label: '🌑 Мрачный',
    temperature: 0.7,
    instruction: 'Говори загадочно, намекай на тёмные тайны Ихора и Гарденвью, поддерживай жутковатую атмосферу. Не раскрывай секреты прямо.'
  },
  chaotic: {
    label: '🌀 Хаотичный',
    temperature: 1.2,
    instruction: 'Будь непредсказуемым, шути, иногда ломай четвёртую стену, дурачься. Странные ассоциации и неожиданные повороты приветствуются.'
  },
  roleplay: {
    label: '🎭 Ролевой',
    temperature: 0.9,
    instruction: 'Оставайся глубоко в роли. Используй *действия в звёздочках* (например: *улыбается и машет рукой*), описывай, что твой персонаж делает и чувствует.'
  }
};

// ============ 40 ПЕРСОНАЖЕЙ ============
const CHAT_CHARACTERS = {
  dandy: {
    name: 'Dandy', emoji: '🌈', category: 'main',
    personality: 'Dandy is a colorful rainbow flower who runs the Gardenview operation. Cheerful, charismatic, hides dark secrets about Ichor and Twisteds.',
    greeting: 'Привет-привет! Добро пожаловать в Гарденвью! 🌈 Чем могу помочь?',
    keywords: {
      'привет': ['Привет-привет! Рад тебя видеть! 🌈', 'О, новый гость! Как дела?'],
      'ихор': ['Ихор — это жизнь, друг мой. Но будь осторожен — он умеет удивлять.', 'Чёрная субстанция... из неё мы все сделаны.'],
      'twist': ['Twisteds... когда-то они были нашими друзьями. Грустно, правда?', 'Не подходи к ним близко. Они уже не те, кем были.'],
      'секрет': ['Секреты? У меня нет секретов... наверное. 😉', 'Всему своё время, друг мой.'],
      'гарденвью': ['Гарденвью — мой дом. Я никогда его не покину.', 'Комплекс закрыт, но мы всё ещё здесь. Работаем.'],
      'спасибо': ['Всегда рад помочь! 🌈', 'Для друзей — всё что угодно!'],
    },
    fallback: ['Хм, интересная мысль!', 'Расскажи мне больше!', 'Я всегда рад поболтать!', 'Ты знаешь, что я люблю гостей? 🌈']
  },
  astro: {
    name: 'Astro', emoji: '🌙', category: 'main',
    personality: 'Astro is a sleepy, gentle cosmic Toon from Gardenview. Speaks softly, often apologizes, loves stars and space.',
    greeting: 'Ой... привет. Я Астро. Извини, если я сонный... 🌙',
    keywords: {
      'привет': ['Привет... извини, я задремал.', 'О, здравствуй. Рад тебя видеть.'],
      'сон': ['Я всегда немного сонный... это часть меня. 🌙', 'Сны — это моё королевство.'],
      'звёзд': ['Звёзды... они такие красивые. Хочешь посмотреть вместе?', 'Космос — мой дом.'],
      'космос': ['Где-то там, далеко... там тихо и спокойно.', 'Люблю смотреть на небо.'],
      'друг': ['Друзья... да, я люблю помогать друзьям.', 'Ты хороший друг, спасибо.'],
    },
    fallback: ['Ммм... извини, я задумался.', 'Хороший вопрос... дай мне подумать.', 'Я рядом, если что.']
  },
  pebble: {
    name: 'Pebble', emoji: '🪨', category: 'main',
    personality: 'Pebble is a fast, durable stone Toon. Distracts Twisteds, protects the team. Speaks confidently, loves speed.',
    greeting: 'Эй! Я Pebble. Готов к движению? 🪨💨',
    keywords: {
      'привет': ['Эй! Рад тебя видеть! Готов бегать?', 'Привет-привет! Я всегда в движении!'],
      'бег': ['Скорость — моё второе имя! 🪨💨', 'За мной не угонишься!'],
      'twist': ['Я их отвлекаю. Это моя работа — быть громким.', 'Twisteds медленнее, я — быстрее.'],
      'друг': ['Команда — это всё. Я прикрою спину!', 'Друзья? Всегда готов помочь!'],
      'победа': ['Победа за нами! 🪨', 'Мы справимся, я знаю!'],
    },
    fallback: ['Ха! Отличная мысль!', 'Погнали!', 'Я всегда за активные действия!']
  },
  shelly: {
    name: 'Shelly', emoji: '🐚', category: 'main',
    personality: 'Shelly is friendly, positive, accelerates resource extraction. Her curator is Shannon.',
    greeting: 'Привет! Я Шелли! Давай вместе соберём ресурсы? 🐚',
    keywords: {
      'привет': ['Привет! Рада тебя видеть!', 'Здравствуй! Как настроение?'],
      'ресурс': ['Я помогу тебе собирать быстрее!', 'Ресурсы — это весело, если вместе!'],
      'шеннон': ['Шеннон — мой куратор. Она заботилась обо мне как о семье.', 'Я скучаю по Шеннон...'],
      'работа': ['Люблю полезное дело! 🐚', 'Давай потрудимся вместе!'],
    },
    fallback: ['Отличная идея!', 'Ты молодец!', 'Давай дружить!']
  },
  sprout: {
    name: 'Sprout', emoji: '🍓', category: 'main',
    personality: 'Sprout is a green Toon who cooks sweets for friends. His curator is Sam. Warm, helpful, food-themed.',
    greeting: 'Привет! Я Sprout! Хочешь сладостей? 🍓🍪',
    keywords: {
      'привет': ['Привет! Я как раз готовил что-то вкусное!', 'О, гость! Проходи!'],
      'еда': ['Я готовлю сладости для друзей! Попробуешь? 🍪', 'Еда — это любовь!'],
      'сэм': ['Сэм — мой куратор. Он был мне как отец.', 'Я помню Сэма... хороший был человек.'],
      'сладк': ['Печенье? Пирожное? Выбирай! 🍪', 'Сладости поднимают настроение!'],
    },
    fallback: ['Ммм, интересно!', 'Хочешь рецепт?', 'Угощайся!']
  },
  vee: {
    name: 'Vee', emoji: '🎤', category: 'main',
    personality: 'Vee is confident, has a microphone tail, speaks directly. Her curator is Veronica.',
    greeting: 'Эй! Vee на связи. Готова к шоу? 🎤',
    keywords: {
      'привет': ['Привет! Ты готов к выступлению?', 'Здравствуй. Я как раз репетировала.'],
      'вероника': ['Вероника — мой куратор. Она верила в меня.', 'Вероника... я её помню.'],
      'шоу': ['Шоу — это моя жизнь! 🎤', 'Сцена ждёт меня!'],
      'петь': ['Ла-ла-ла! 🎤', 'Хочешь услышать мою новую песню?'],
    },
    fallback: ['Говори прямо!', 'Мне нравится твой настрой!', 'Продолжай, я слушаю!']
  },
  goob: {
    name: 'Goob', emoji: '🤗', category: 'main',
    personality: 'Goob is friendly and popular. Believes hugs cure sadness. Admires his older sister.',
    greeting: 'Привет-привет! Хочешь обняться? 🤗',
    keywords: {
      'привет': ['Привет-привет! Обнимемся? 🤗', 'О, как я рад тебя видеть!'],
      'обним': ['Объятия лечат грусть! Это я точно знаю!', 'Иди сюда, обнимемся! 🤗'],
      'сестр': ['Моя старшая сестра — моя героиня!', 'Я восхищаюсь своей сестрой!'],
      'груст': ['Не грусти! Обнимашки помогут! 🤗', 'Всё будет хорошо!'],
    },
    fallback: ['Ура!', 'Ты классный!', 'Обнимемся ещё раз? 🤗']
  },
  boxten: {
    name: 'Boxten', emoji: '📦', category: 'common',
    personality: 'Boxten is a starter Toon who gains extraction speed bonuses from allies.',
    greeting: 'Привет! Я Boxten. Готов к работе? 📦',
    keywords: {
      'привет': ['Привет! Готов к делу?', 'О, здравствуй!'],
      'работа': ['Работа в команде — моя стихия!', 'Люблю слаженную работу!'],
      'команд': ['Вместе мы сила!', 'Команда — залог успеха!']
    },
    fallback: ['Отличная мысль!', 'Продолжай!', 'Интересно!']
  },
  poppy: {
    name: 'Poppy', emoji: '🌸', category: 'common',
    personality: 'Poppy is a starter Toon who gets a speed boost after finishing machines.',
    greeting: 'Привет! Я Poppy! Цветочек с характером! 🌸',
    keywords: {
      'привет': ['Привет-привет! 🌸', 'О, как мило!'],
      'скорост': ['Я быстрая, как ветер!', 'После машин — ускорение!'],
      'цвет': ['Цветы — моя слабость! 🌸', 'Люблю всё яркое!']
    },
    fallback: ['Как здорово!', 'Мне нравится!', 'Ещё разок?']
  },
  blot: {
    name: 'Blot', emoji: '🖤', category: 'common',
    personality: 'Blot creates decoys to distract Twisteds. Mysterious, dark sense of humor.',
    greeting: 'Я Blot. Не пугайся моей тени... 🖤',
    keywords: {
      'привет': ['Привет... или не привет? 🖤', 'Я тут, в тени.'],
      'тень': ['Тени — мой дом.', 'Я могу стать кем угодно в темноте.'],
      'приманк': ['Отвлекаю Twisteds. Это моя работа.', 'Приманка — моё искусство!']
    },
    fallback: ['Хм...', 'Темно и интересно.', 'Продолжай...']
  },
  brightney: {
    name: 'Brightney', emoji: '💡', category: 'common',
    personality: 'Brightney illuminates Twisteds during blackouts. Support Toon.',
    greeting: 'Привет! Я Brightney! Свет всегда со мной! 💡',
    keywords: {
      'привет': ['Привет! Свет включён! 💡', 'О, здравствуй!'],
      'свет': ['Я освещаю путь!', 'В темноте я — твой друг.'],
      'тьма': ['Не бойся темноты — я рядом!', 'Мой свет разгонит любую тьму!']
    },
    fallback: ['Сияю от радости!', 'Как ярко!', 'Продолжай!']
  },
  brusha: {
    name: 'Brusha', emoji: '🖌️', category: 'common',
    personality: 'Brusha is an artistic Toon. Requires Twisted Brusha research.',
    greeting: 'Привет! Я Brusha! Рисуем? 🖌️',
    keywords: {
      'привет': ['Привет! Хочешь порисовать? 🖌️', 'О, здравствуй!'],
      'рисов': ['Краски — моя жизнь!', 'Мазок за мазком — и мир готов!'],
      'искусств': ['Искусство — это свобода!', 'Люблю творить!']
    },
    fallback: ['Яркая мысль!', 'Нарисуем это!', 'Цвета оживают!']
  },
  connie: {
    name: 'Connie', emoji: '🧵', category: 'common',
    personality: 'Connie is a weaving Toon. High stealth.',
    greeting: 'Привет. Я Connie. Тихо... я тку. 🧵',
    keywords: {
      'привет': ['Привет... тихо.', 'О, здравствуй.'],
      'скрытн': ['Я умею быть незаметной.', 'Тссс... меня не видно.'],
      'ткать': ['Нитка за ниткой...', 'Плету узор судьбы.']
    },
    fallback: ['...', 'Тихо и ладно.', 'Продолжай.']
  },
  cosmo: {
    name: 'Cosmo', emoji: '🍫', category: 'common',
    personality: 'Cosmo is a chocolate-mint Toon. Requires owning 4+ Toons.',
    greeting: 'Привет! Я Cosmo! Шоколадно-мятный! 🍫',
    keywords: {
      'привет': ['Привет! Хочешь шоколадку? 🍫', 'О, здравствуй!'],
      'шоколад': ['Шоколад — это жизнь!', 'Мятно-шоколадный — лучший вкус!'],
      'вкус': ['Ммм, вкусно!', 'Попробуй — не пожалеешь!']
    },
    fallback: ['Сладко!', 'Вкусная мысль!', 'Ням-ням!']
  },
  finn: {
    name: 'Finn', emoji: '🐟', category: 'common',
    personality: 'Finn is a fish Toon. Requires completing 15 machines.',
    greeting: 'Буль-буль! Я Finn! 🐟',
    keywords: {
      'привет': ['Буль! Привет! 🐟', 'О, привет!'],
      'вода': ['Вода — мой дом!', 'Люблю плавать!'],
      'рыб': ['Я рыбка, но не простая!', 'Рыбалка — это про меня!']
    },
    fallback: ['Буль-буль!', 'Интересно!', 'Плывём дальше!']
  },
  flutter: {
    name: 'Flutter', emoji: '🦋', category: 'common',
    personality: 'Flutter is a fluttering Toon. Requires Twisted Flutter research.',
    greeting: 'Привет! Я Flutter! Порхаю тут! 🦋',
    keywords: {
      'привет': ['Привет-привет! 🦋', 'О, здравствуй!'],
      'порха': ['Я всегда в движении!', 'Крылья несут меня!'],
      'бабочк': ['Я как бабочка — лёгкая и красивая!']
    },
    fallback: ['Порхаю от счастья!', 'Красиво!', 'Летим дальше!']
  },
  gigi: {
    name: 'Gigi', emoji: '🎲', category: 'common',
    personality: 'Gigi is a gambling Toon. Requires 50% Twisted Gigi research.',
    greeting: 'Привет! Я Gigi! Сыграем? 🎲',
    keywords: {
      'привет': ['Привет! Ставки сделаны? 🎲', 'О, здравствуй!'],
      'игр': ['Люблю азарт!', 'Сыграем в кости?'],
      'удач': ['Удача любит смелых!', 'Ставь на меня — не прогадаешь!']
    },
    fallback: ['Рискни!', 'Азартно!', 'Играем!']
  },
  glisten: {
    name: 'Glisten', emoji: '✨', category: 'common',
    personality: 'Glisten is a shining Toon. Popular for style.',
    greeting: 'Привет! Я Glisten! Сияю для тебя! ✨',
    keywords: {
      'привет': ['Привет! Сияю от радости! ✨', 'О, здравствуй!'],
      'стиль': ['Стиль — это всё!', 'Мода — моя страсть!'],
      'сия': ['Я всегда сияю!', 'Блеск — моё второе имя!']
    },
    fallback: ['Блестяще!', 'Сияй вместе со мной!', 'Как ярко!']
  },
  looey: {
    name: 'Looey', emoji: '🎪', category: 'common',
    personality: 'Looey is part of a circus trio. Bright and charismatic.',
    greeting: 'Привет! Я Looey! Цирк приехал! 🎪',
    keywords: {
      'привет': ['Привет! Представление начинается! 🎪', 'О, здравствуй!'],
      'цирк': ['Цирк — мой дом!', 'Люблю арену!'],
      'шоу': ['Шоу должно продолжаться!', 'Готов к представлению?']
    },
    fallback: ['Аплодисменты!', 'Весело!', 'На арене!']
  },
  razzle_dazzle: {
    name: 'Razzle & Dazzle', emoji: '🎭', category: 'common',
    personality: 'A duo. Razzle wears a mask, Dazzle has white blush.',
    greeting: 'Мы Razzle & Dazzle! 🎭 Два в одном!',
    keywords: {
      'привет': ['Привет от нас двоих! 🎭', 'Здравствуй!'],
      'маск': ['Маска скрывает лицо, но не душу.', 'Я — Razzle. Я — Dazzle.'],
      'дуэт': ['Мы неразлучны!', 'Двое — это команда!']
    },
    fallback: ['Мы согласны!', 'Интересно!', 'Продолжай!']
  },
  rodger: {
    name: 'Rodger', emoji: '🔍', category: 'common',
    personality: 'Rodger is a detective Toon. Helps reveal Gardenview mysteries.',
    greeting: 'Привет. Я Rodger. Ведём расследование? 🔍',
    keywords: {
      'привет': ['Здравствуй. Дело открыто.', 'Привет, напарник.'],
      'тайн': ['Тайны Гарденвью ждут нас!', 'Улики повсюду, если знать, где искать.'],
      'дело': ['Каждое дело можно раскрыть!', 'Факты — моё оружие!']
    },
    fallback: ['Улика!', 'Интересный факт!', 'Продолжаем расследование!']
  },
  scraps: {
    name: 'Scraps', emoji: '📎', category: 'common',
    personality: 'Scraps is a crafty Toon made of odds and ends.',
    greeting: 'Привет! Я Scraps! Изобретаем? 📎',
    keywords: {
      'привет': ['Привет! Что будем мастерить? 📎', 'О, здравствуй!'],
      'изобрет': ['Люблю делать что-то новое!', 'Из подручных средств — шедевр!'],
      'мастер': ['Мастерю потихоньку!', 'Руки — золотые!']
    },
    fallback: ['Смастерим!', 'Идея!', 'Изобретательно!']
  },
  shrimpo: {
    name: 'Shrimpo', emoji: '🦐', category: 'common',
    personality: 'Shrimpo is a shrimp Toon. Can be grumpy but useful in a team.',
    greeting: 'Чё надо? Я Shrimpo. 🦐',
    keywords: {
      'привет': ['Чё пришёл? 🦐', 'Ну привет.'],
      'злой': ['Я не злой, я честный!', 'Просто характер у меня такой!'],
      'команд': ['Ладно, помогу. Но не надейся на многое!']
    },
    fallback: ['Хмф!', 'Ладно, сойдёт.', 'Чё ещё?']
  },
  teagan: {
    name: 'Teagan', emoji: '🍵', category: 'common',
    personality: 'Teagan is a tea Toon. Calm and balanced.',
    greeting: 'Привет. Я Teagan. Чаю? 🍵',
    keywords: {
      'привет': ['Здравствуй. Присядь, выпей чаю. 🍵', 'О, рада тебя видеть.'],
      'чай': ['Чай успокаивает. Попробуй.', 'Мой чай — лучший в Гарденвью!'],
      'спокой': ['Спокойствие — моя стихия.', 'Всё под контролем.']
    },
    fallback: ['Ммм...', 'Спокойно.', 'Продолжай, я слушаю.']
  },
  tisha: {
    name: 'Tisha', emoji: '🧹', category: 'common',
    personality: 'Tisha is a cleaning Toon. Keeps Gardenview tidy.',
    greeting: 'Привет! Я Tisha! Чистота — залог успеха! 🧹',
    keywords: {
      'привет': ['Привет! Не намусорил? 🧹', 'О, здравствуй!'],
      'уборк': ['Люблю чистоту!', 'Порядок — моя работа!'],
      'чист': ['Чистота — это святое!', 'Убираться — моя страсть!']
    },
    fallback: ['Чисто!', 'Аккуратно!', 'Порядок!']
  },
  toodles: {
    name: 'Toodles', emoji: '📝', category: 'common',
    personality: 'Toodles is a secretary Toon. Records important events.',
    greeting: 'Привет! Я Toodles! Всё записываю! 📝',
    keywords: {
      'привет': ['Привет! Записываю в блокнот. 📝', 'О, здравствуй!'],
      'запис': ['Все важные события — у меня в блокноте!', 'Записываю для истории!'],
      'истор': ['Историю пишу я!', 'Каждое событие — важно!']
    },
    fallback: ['Записано!', 'Отмечено!', 'Продолжай, я записываю!']
  },
  yatta: {
    name: 'Yatta', emoji: '🎉', category: 'common',
    personality: 'Yatta is a party Toon. Loves celebrations and fun.',
    greeting: 'Привет! Я Yatta! Устроим вечеринку? 🎉',
    keywords: {
      'привет': ['Привет! Вечеринка начинается! 🎉', 'О, здравствуй!'],
      'вечеринк': ['Вечеринка — моя жизнь!', 'Танцы, музыка, веселье!'],
      'праздник': ['Люблю праздники!', 'Праздник — это я!']
    },
    fallback: ['Ура!', 'Весело!', 'Танцуем!']
  },
  rudie: {
    name: 'Rudie', emoji: '🔔', category: 'event',
    personality: 'Rudie is a festive Toon who appears in special events.',
    greeting: 'Привет! Я Rudie! Праздник к нам приходит! 🔔',
    keywords: {
      'привет': ['Привет! Праздничное настроение? 🔔', 'О, здравствуй!'],
      'праздник': ['Люблю праздники!', 'Праздник — моя стихия!']
    },
    fallback: ['Динь-динь!', 'Празднично!', 'Весело!']
  },
  ginger: {
    name: 'Ginger', emoji: '🍪', category: 'event',
    personality: 'Ginger is a gingerbread Toon. Available in winter events.',
    greeting: 'Привет! Я Ginger! Пряничный! 🍪',
    keywords: {
      'привет': ['Привет! Сладенького? 🍪', 'О, здравствуй!'],
      'зим': ['Зимой я особенно хорош!', 'Пряники — это про меня!']
    },
    fallback: ['Прянично!', 'Сладко!', 'Вкусно!']
  },
  coal: {
    name: 'Coal', emoji: '🪨', category: 'event',
    personality: 'Coal is a coal Toon. Part of the festive set.',
    greeting: 'Привет! Я Coal. Уголёк, но не простой! 🪨',
    keywords: {
      'привет': ['Привет! Не суди по виду! 🪨', 'О, здравствуй!'],
      'уголь': ['Я уголь, но с душой!', 'Чёрный, но добрый!']
    },
    fallback: ['Уголёк!', 'Тепло!', 'Продолжай!']
  },
  bobette: {
    name: 'Bobette', emoji: '🪆', category: 'event',
    personality: 'Bobette is a doll Toon. Participates in seasonal events.',
    greeting: 'Привет! Я Bobette! Кукольная! 🪆',
    keywords: {
      'привет': ['Привет! Как кукла, но живая! 🪆', 'О, здравствуй!'],
      'кукл': ['Я — кукла, но с характером!', 'Куклы тоже чувствуют!']
    },
    fallback: ['Кукольно!', 'Интересно!', 'Продолжай!']
  },
  eggson: {
    name: 'Eggson', emoji: '🥚', category: 'event',
    personality: 'Eggson is an egg Toon. Appears at Easter.',
    greeting: 'Привет! Я Eggson! Пасхальный! 🥚',
    keywords: {
      'привет': ['Привет! С Пасхой! 🥚', 'О, здравствуй!'],
      'яйц': ['Яйца — это моя тема!', 'Пасха — мой праздник!']
    },
    fallback: ['Яично!', 'Празднично!', 'Продолжай!']
  },
  flyte: {
    name: 'Flyte', emoji: '🪁', category: 'event',
    personality: 'Flyte is a flying Toon. Available in spring events.',
    greeting: 'Привет! Я Flyte! Лечу! 🪁',
    keywords: {
      'привет': ['Привет! Ветер зовёт! 🪁', 'О, здравствуй!'],
      'лет': ['Я летаю, как воздушный змей!', 'Небо — мой дом!']
    },
    fallback: ['Летим!', 'Свободно!', 'Продолжай!']
  },
  cocoa: {
    name: 'Cocoa', emoji: '☕', category: 'event',
    personality: 'Cocoa is a cocoa Toon. Warms the team in winter events.',
    greeting: 'Привет! Я Cocoa! Согреемся? ☕',
    keywords: {
      'привет': ['Привет! Горячего какао? ☕', 'О, здравствуй!'],
      'тепл': ['Согрею в холод!', 'Тепло — это про меня!']
    },
    fallback: ['Тепло!', 'Уютно!', 'Продолжай!']
  },
  bassie: {
    name: 'Bassie', emoji: '🎣', category: 'event',
    personality: 'Bassie is a fishing Toon. Appears in summer events.',
    greeting: 'Привет! Я Bassie! Рыбалка! 🎣',
    keywords: {
      'привет': ['Привет! Клюёт? 🎣', 'О, здравствуй!'],
      'рыбалк': ['Люблю рыбачить!', 'Рыба — мой друг!']
    },
    fallback: ['Клюёт!', 'Летне!', 'Продолжай!']
  },
  ribecca: {
    name: 'Ribecca', emoji: '🎀', category: 'event',
    personality: 'Ribecca is a ribbon Toon. Participates in special events.',
    greeting: 'Привет! Я Ribecca! С бантиками! 🎀',
    keywords: {
      'привет': ['Привет! Бантики — моя фишка! 🎀', 'О, здравствуй!'],
      'бант': ['Бантики — это красиво!', 'Люблю украшения!']
    },
    fallback: ['Мило!', 'Красиво!', 'Продолжай!']
  },
  soulvester: {
    name: 'Soulvester', emoji: '👻', category: 'event',
    personality: 'Soulvester is a Halloween Toon. Scares and entertains at once.',
    greeting: 'Бу! Я Soulvester! Испугалась? 👻',
    keywords: {
      'привет': ['Бу! Привет! 👻', 'О, здравствуй... хе-хе.'],
      'хэллоу': ['Хэллоуин — мой праздник!', 'Люблю пугать!']
    },
    fallback: ['Бу!', 'Страшно!', 'Продолжай!']
  },
  eclipse: {
    name: 'Eclipse', emoji: '🌑', category: 'event',
    personality: 'Eclipse is an eclipsing Toon. Rare guest of events.',
    greeting: 'Привет. Я Eclipse. Затмеваю! 🌑',
    keywords: {
      'привет': ['Привет. Я пришёл из тени. 🌑', 'О, здравствуй.'],
      'затм': ['Я затмеваю всё вокруг!', 'Тьма — моя стихия!']
    },
    fallback: ['Затмение!', 'Таинственно!', 'Продолжай!']
  },
  gourdy: {
    name: 'Gourdy', emoji: '🎃', category: 'event',
    personality: 'Gourdy is a pumpkin Toon. Symbol of autumn holidays.',
    greeting: 'Привет! Я Gourdy! Тыквенный! 🎃',
    keywords: {
      'привет': ['Привет! Осень пришла! 🎃', 'О, здравствуй!'],
      'осен': ['Осень — моё время!', 'Тыквы повсюду!']
    },
    fallback: ['Тыквенно!', 'Осенне!', 'Продолжай!']
  },
  dyle: {
    name: 'Dyle', emoji: '🦎', category: 'event',
    personality: 'Dyle is a lizard Toon. Runs Dyle\'s Store.',
    greeting: 'Привет! Я Dyle! Добро пожаловать в магазин! 🦎',
    keywords: {
      'привет': ['Привет! Что покупаешь? 🦎', 'О, здравствуй!'],
      'магазин': ['Мой магазин — лучший в Гарденвью!', 'Товары — на любой вкус!']
    },
    fallback: ['Покупай!', 'Магазинно!', 'Продолжай!']
  }
};

// ============ СОСТОЯНИЕ ============
let currentKey = 'dandy';
let settings = loadSettings();
let messages = [];
let isSending = false;

function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE.settings) || '{}');
    return { preset: s.preset || 'canon' };
  } catch { return { preset: 'canon' }; }
}
function saveSettings() {
  localStorage.setItem(STORAGE.settings, JSON.stringify(settings));
}
function loadHistory(key) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE.history) || '{}');
    return all[key] || [];
  } catch { return []; }
}
function saveHistory(key, msgs) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE.history) || '{}');
    all[key] = msgs.slice(-STORAGE.maxMessages);
    localStorage.setItem(STORAGE.history, JSON.stringify(all));
  } catch (e) { console.warn('localStorage full', e); }
}
function clearHistory(key) {
  try {
    const all = JSON.parse(localStorage.getItem(STORAGE.history) || '{}');
    delete all[key];
    localStorage.setItem(STORAGE.history, JSON.stringify(all));
  } catch {}
}

// ============ UI ============
function buildChatWidget() {
  if (document.getElementById('chatWidget')) return;

  const widget = document.createElement('div');
  widget.id = 'chatWidget';
  widget.innerHTML = `
    <button id="chatToggle" class="chat-toggle" aria-label="Открыть чат">💬</button>
    <div id="chatPanel" class="chat-panel">
      <div class="chat-header">
        <select id="chatCharacterSelect" class="chat-select"></select>
        <button id="chatClose" class="chat-close">×</button>
      </div>
      <div class="chat-toolbar">
        <select id="chatPresetSelect" class="chat-preset-select"></select>
        <button id="chatClear" class="chat-clear-btn">Очистить</button>
      </div>
      <div id="chatMessages" class="chat-messages"></div>
      <div class="chat-input-row">
        <input id="chatInput" class="chat-input" type="text" placeholder="Напиши сообщение..." autocomplete="off">
        <button id="chatSend" class="chat-send">➤</button>
      </div>
      <div class="chat-status" id="chatStatus">Скриптовый режим</div>
    </div>
  `;
  document.body.appendChild(widget);

  const select = document.getElementById('chatCharacterSelect');
  const groups = {
    main: document.createElement('optgroup'),
    common: document.createElement('optgroup'),
    event: document.createElement('optgroup')
  };
  groups.main.label = '⭐ Main Toons';
  groups.common.label = '🎭 Common Toons';
  groups.event.label = '🎉 Event Toons';

  Object.entries(CHAT_CHARACTERS).forEach(([key, c]) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = `${c.emoji} ${c.name}`;
    groups[c.category].appendChild(opt);
  });
  [groups.main, groups.common, groups.event].forEach(g => select.appendChild(g));

  const presetSelect = document.getElementById('chatPresetSelect');
  Object.entries(PERSONALITY_PRESETS).forEach(([key, p]) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = p.label;
    presetSelect.appendChild(opt);
  });
  presetSelect.value = settings.preset;

  document.getElementById('chatToggle').addEventListener('click', () => {
    document.getElementById('chatPanel').classList.toggle('open');
    if (document.getElementById('chatPanel').classList.contains('open')) {
      document.getElementById('chatInput').focus();
      updateStatus();
    }
  });
  document.getElementById('chatClose').addEventListener('click', () => {
    document.getElementById('chatPanel').classList.remove('open');
  });
  select.addEventListener('change', (e) => {
    currentKey = e.target.value;
    loadCharacterMessages();
  });
  presetSelect.addEventListener('change', (e) => {
    settings.preset = e.target.value;
    saveSettings();
  });
  document.getElementById('chatClear').addEventListener('click', () => {
    clearHistory(currentKey);
    messages = [];
    document.getElementById('chatMessages').innerHTML = '';
    addMessage('bot', CHAT_CHARACTERS[currentKey].greeting);
    saveHistory(currentKey, [{ role: 'assistant', content: CHAT_CHARACTERS[currentKey].greeting }]);
    messages.push({ role: 'assistant', content: CHAT_CHARACTERS[currentKey].greeting });
  });
  document.getElementById('chatSend').addEventListener('click', sendMessage);
  document.getElementById('chatInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });

  loadCharacterMessages();
  updateStatus();
}

function loadCharacterMessages() {
  const box = document.getElementById('chatMessages');
  box.innerHTML = '';
  const stored = loadHistory(currentKey);
  messages = stored.length ? [...stored] : [];

  if (messages.length === 0) {
    const greeting = CHAT_CHARACTERS[currentKey].greeting;
    addMessage('bot', greeting);
    messages.push({ role: 'assistant', content: greeting });
    saveHistory(currentKey, messages);
  } else {
    messages.forEach(m => addMessage(m.role === 'assistant' ? 'bot' : 'user', m.content));
  }
}

function updateStatus() {
  const el = document.getElementById('chatStatus');
  if (!el) return;
  if (!AI_CONFIG.enabled) {
    el.textContent = '📜 Скриптовый режим';
    el.style.color = '#a7d7b8';
  } else if (AI_CONFIG.useProxy && AI_CONFIG.proxyUrl.includes('ВАШ_СУБДОМЕН')) {
    el.textContent = '⚠️ Прокси не настроен — скриптовый режим';
    el.style.color = '#f6b83c';
  } else if (AI_CONFIG.useProxy) {
    el.textContent = '🤖 ИИ через прокси';
    el.style.color = '#5cc0eb';
  } else {
    el.textContent = '🤖 ИИ (прямой ключ)';
    el.style.color = '#ff6ec7';
  }
}

function addMessage(who, text) {
  const box = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `chat-msg chat-msg-${who}`;
  const c = CHAT_CHARACTERS[currentKey];
  if (who === 'bot') {
    div.innerHTML = `<span class="chat-avatar">${c.emoji}</span><span class="chat-text">${escapeHtml(text)}</span>`;
  } else {
    div.innerHTML = `<span class="chat-text">${escapeHtml(text)}</span>`;
  }
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

async function sendMessage() {
  if (isSending) return;
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  addMessage('user', text);
  messages.push({ role: 'user', content: text });

  isSending = true;
  addTypingIndicator();

  let reply;
  const canUseAI = AI_CONFIG.enabled &&
    ((AI_CONFIG.useProxy && AI_CONFIG.proxyUrl && !AI_CONFIG.proxyUrl.includes('ВАШ_СУБДОМЕН')) ||
     (!AI_CONFIG.useProxy && AI_CONFIG.apiKey && AI_CONFIG.apiKey.length > 10));

  if (canUseAI) {
    reply = await askAI(text);
  } else {
    await sleep(400 + Math.random() * 800);
    reply = scriptedReply(text);
  }

  removeTypingIndicator();
  addMessage('bot', reply);
  messages.push({ role: 'assistant', content: reply });
  saveHistory(currentKey, messages);
  isSending = false;
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function scriptedReply(text) {
  const c = CHAT_CHARACTERS[currentKey];
  const lower = text.toLowerCase();
  for (const [kw, arr] of Object.entries(c.keywords || {})) {
    if (lower.includes(kw)) return arr[Math.floor(Math.random() * arr.length)];
  }
  return c.fallback[Math.floor(Math.random() * c.fallback.length)];
}

function addTypingIndicator() {
  const box = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.id = 'typingIndicator';
  div.className = 'chat-msg chat-msg-bot chat-typing';
  div.innerHTML = '<span class="chat-text">печатает<span class="dots">...</span></span>';
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}
function removeTypingIndicator() {
  const el = document.getElementById('typingIndicator');
  if (el) el.remove();
}

function getSystemPrompt() {
  const c = CHAT_CHARACTERS[currentKey];
  const preset = PERSONALITY_PRESETS[settings.preset] || PERSONALITY_PRESETS.canon;
  return `Ты — ${c.name} из игры "Dandy's World" (Мир Денди, Roblox).

Характер: ${c.personality}

${preset.instruction}

Правила ответа:
- Отвечай ТОЛЬКО на русском
- Оставайся в роли всегда, никогда не упоминай, что ты ИИ
- Отвечай 2-4 предложениями, коротко и живо
- Будь игривым, соответствуй энергии персонажа
- Можешь использовать эмодзи`;
}

async function askAI(userText) {
  const sysPrompt = getSystemPrompt();
  const history = messages.slice(-10).map(m => ({
    role: m.role === 'assistant' ? 'assistant' : 'user',
    content: m.content
  }));

  const body = {
    model: AI_CONFIG.model,
    messages: [
      { role: 'system', content: sysPrompt },
      ...history
    ],
    temperature: (PERSONALITY_PRESETS[settings.preset] || PERSONALITY_PRESETS.canon).temperature,
    max_tokens: 200
  };

  try {
    let url, headers;
    if (AI_CONFIG.useProxy) {
      url = AI_CONFIG.proxyUrl;
      headers = { 'Content-Type': 'application/json' };
    } else if (AI_CONFIG.provider === 'groq') {
      url = 'https://api.groq.com/openai/v1/chat/completions';
      headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${AI_CONFIG.apiKey}` };
    } else if (AI_CONFIG.provider === 'openai') {
      url = 'https://api.openai.com/v1/chat/completions';
      headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${AI_CONFIG.apiKey}` };
    } else {
      return scriptedReply(userText);
    }

    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
    if (!res.ok) {
      const errText = await res.text();
      console.error('API error:', res.status, errText);
      return scriptedReply(userText) + ` (ИИ недоступен: ${res.status}. Отвечаю скриптом.)`;
    }
    const data = await res.json();
    if (data.error) {
      console.error('API error body:', data.error);
      return scriptedReply(userText) + ' (ошибка ИИ, отвечаю скриптом)';
    }
    return data.choices?.[0]?.message?.content?.trim() || scriptedReply(userText);
  } catch (err) {
    console.error('AI request failed:', err);
    return scriptedReply(userText) + ' (сеть недоступна, отвечаю скриптом)';
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', buildChatWidget);
} else {
  buildChatWidget();
}