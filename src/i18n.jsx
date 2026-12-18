import { createContext, useContext, useEffect, useMemo, useState } from 'react';

// ============================================================
//  SAYTDAGI UMUMIY MATNLAR (o'zbekcha / ruscha)
// ============================================================

export const ui = {
  nav: {
    home: { uz: 'Bosh sahifa', ru: 'Главная' },
    branches: { uz: 'Manzillar', ru: 'Адреса' },
    prices: { uz: 'Narxlar', ru: 'Цены' },
    vaccination: { uz: 'Emlash', ru: 'Вакцинация' },
    ai: { uz: 'AI yordamchi', ru: 'AI-помощник' },
    aiShort: { uz: 'AI Bot', ru: 'AI Бот' },
    contact: { uz: 'Aloqa', ru: 'Контакты' },
    call: { uz: 'Qoʻngʻiroq qilish:', ru: 'Позвонить:' },
    menu: { uz: 'Menyu', ru: 'Меню' },
  },
  brandSub: { uz: 'Tibbiy Laboratoriya', ru: 'Медицинская лаборатория' },
  hero: {
    title1: { uz: 'Aniq tahlil —', ru: 'Точный анализ —' },
    title2: { uz: 'toʻgʻri tashxis', ru: 'верный диагноз' },
    text: {
      uz: 'Zamonaviy uskunalar, tez natijalar va ishonchli xizmat. Sirdaryo viloyatidagi 4 ta filial.',
      ru: 'Современное оборудование, быстрые результаты и надёжный сервис. 4 филиала в Сырдарьинской области.',
    },
    ctaBranches: { uz: 'Manzillarni koʻrish', ru: 'Смотреть адреса' },
    ctaResult: { uz: 'Natijani AI bilan tushunish', ru: 'Разбор анализов с AI' },
    stats: [
      {
        value: { uz: '{year}-yildan', ru: 'С {year} года' },
        title: { uz: 'Tajriba va ishonch', ru: 'Опыт и доверие' },
        sub: { uz: 'Sifatli tibbiy xizmat', ru: 'Качественный медицинский сервис' },
        color: 'primary',
      },
      {
        value: { uz: '4 ta filial', ru: '4 филиала' },
        title: { uz: 'Guliston va tumanlarda', ru: 'В Гулистане и районах' },
        sub: { uz: 'Aholiga qulay joylashuv', ru: 'Удобное расположение' },
        color: 'secondary',
      },
      {
        title: { uz: 'Tez va aniq natijalar', ru: 'Быстрые и точные результаты' },
        color: 'primary',
      },
    ],
  },
  adv: {
    eyebrow: { uz: 'Nega aynan biz?', ru: 'Почему мы?' },
    title: { uz: 'Bizning afzalliklarimiz', ru: 'Наши преимущества' },
    text: {
      uz: 'Sizning va oilangiz salomatligi uchun laboratoriya diagnostikasining eng yuqori standartlarini taqdim etamiz.',
      ru: 'Мы предлагаем высокие стандарты лабораторной диагностики для вашего здоровья и здоровья вашей семьи.',
    },
    items: [
      {
        icon: 'precision_manufacturing',
        tone: 'primary',
        title: { uz: 'Zamonaviy uskunalar', ru: 'Современное оборудование' },
        text: {
          uz: 'Toʻliq avtomatlashtirilgan biokimyoviy va immunoxemilyuminessent analizatorlar (Snibe Maglumi X3) hamda PZR laboratoriyasi.',
          ru: 'Полностью автоматизированные биохимические и иммунохемилюминесцентные анализаторы (Snibe Maglumi X3) и ПЦР-лаборатория.',
        },
      },
      {
        icon: 'biotech',
        tone: 'secondary',
        title: { uz: 'Keng qamrovli tahlillar', ru: 'Широкий спектр анализов' },
        text: {
          uz: 'Biokimyo, gormonlar, PZR, onkomarkerlar, allergopanellar va 160 dan ortiq turdagi laboratoriya tekshiruvlari.',
          ru: 'Биохимия, гормоны, ПЦР, онкомаркеры, аллергопанели и более 160 видов лабораторных исследований.',
        },
      },
      {
        icon: 'timer',
        tone: 'primary',
        title: { uz: 'Natijalar tez tayyor boʻladi', ru: 'Быстрые результаты' },
        text: {
          uz: 'Shoshilinch (CITO) tahlillar 2 soat ichida, standart tahlillar esa topshirilgan kunning oʻzidayoq taqdim qilinadi.',
          ru: 'Срочные (CITO) анализы — за 2 часа, стандартные — в день сдачи.',
        },
      },
      {
        icon: 'send',
        tone: 'secondary',
        title: { uz: 'Telegram orqali olish', ru: 'Результаты в Telegram' },
        text: {
          uz: 'Klinikaga qayta kelmasdan shaxsiy QR-kod yoki rasmiy Telegram botimiz orqali PDF shaklda qulay yuklab oling.',
          ru: 'Получайте результаты в PDF по личному QR-коду или через наш Telegram-бот — без повторного визита.',
        },
      },
    ],
  },
  branches: {
    mapError: {
      uz: 'Xarita hozir yuklanmadi. Manzillar roʻyxatidan foydalaning yoki sahifani yangilang.',
      ru: 'Карта сейчас не загрузилась. Воспользуйтесь списком адресов или обновите страницу.',
    },
    mapRetry: { uz: 'Sahifani yangilash', ru: 'Обновить страницу' },
    eyebrow: { uz: 'Filiallar tarmogʻi', ru: 'Сеть филиалов' },
    title: { uz: 'Bizning manzillarimiz', ru: 'Наши адреса' },
    text: {
      uz: 'Sirdaryo viloyatidagi bosh ofis va tumanlardagi qulay qabul punktlari',
      ru: 'Головной офис и удобные пункты приёма в районах Сырдарьинской области',
    },
    mainBadge: { uz: 'Asosiy ofis', ru: 'Главный офис' },
    parking: { uz: 'Avtoturargoh mavjud', ru: 'Есть парковка' },
    onMap: { uz: 'Xaritada koʻrish', ru: 'На карте' },
    route: { uz: 'Yoʻnalish olish', ru: 'Маршрут' },
    mapTitle: { uz: 'Sirdaryo viloyati boʻyicha filiallar', ru: 'Филиалы по Сырдарьинской области' },
    selected: { uz: 'tanlandi', ru: 'выбран' },
    call: { uz: 'Qoʻngʻiroq', ru: 'Позвонить' },
    landmark: { uz: 'Moʻljal', ru: 'Ориентир' },
  },
  prices: {
    eyebrow: { uz: 'Laboratoriya katalogi', ru: 'Каталог лаборатории' },
    title: { uz: 'Xizmatlar narxlari', ru: 'Цены на услуги' },
    text: {
      uz: 'Shaffof narxlar, yuqori sifatli reaktivlar va sertifikatlangan natijalar',
      ru: 'Прозрачные цены, качественные реагенты и сертифицированные результаты',
    },
    search: {
      uz: 'Tahlil nomini qidiring... (masalan: HbA1c, TSH, Ferritin)',
      ru: 'Поиск анализа... (например: HbA1c, ТТГ, ферритин)',
    },
    colName: { uz: 'Tahlil nomi va tavsifi', ru: 'Название и описание' },
    colTime: { uz: 'Natija muddati', ru: 'Срок' },
    colPrice: { uz: 'Narxi (soʻmda)', ru: 'Цена (сум)' },
    colAction: { uz: 'Harakat', ru: 'Действие' },
    day: { uz: 'kun', ru: 'дн.' },
    more: { uz: 'Yana koʻrsatish (yana {n} ta)', ru: 'Показать ещё (ещё {n})' },
    select: { uz: 'Tanlash', ru: 'Выбрать' },
    selected: { uz: 'Tanlandi', ru: 'Выбрано' },
    empty: { uz: 'Hech narsa topilmadi. Boshqa nom bilan qidirib koʻring yoki bizga qoʻngʻiroq qiling.', ru: 'Ничего не найдено. Попробуйте другое название или позвоните нам.' },
    notice: {
      uz: 'Eslatma: Narxlar oʻzgarishi mumkin. Aniq narx va shoshilinch tekshiruvlar uchun eng yaqin filialga murojaat qiling.',
      ru: 'Примечание: цены могут меняться. Точную стоимость и срочные исследования уточняйте в ближайшем филиале.',
    },
    pkgEyebrow: { uz: 'Tayyor toʻplamlar', ru: 'Готовые пакеты' },
    pkgTitle: { uz: 'Check-up kompleks profilaktik paketlar', ru: 'Комплексные check-up пакеты' },
    pkgPrice: { uz: 'Kompleks narxi:', ru: 'Стоимость пакета:' },
    order: { uz: 'Buyurtma berish', ru: 'Заказать' },
    cartCount: { uz: '{n} ta tanlandi', ru: 'Выбрано: {n}' },
    cartTotal: { uz: 'Jami', ru: 'Итого' },
    cartGo: { uz: 'Buyurtmani rasmiylashtirish', ru: 'Оформить заявку' },
    cartClear: { uz: 'Tozalash', ru: 'Очистить' },
    rx: {
      title: { uz: 'Shifokor yoʻllanmasi bormi?', ru: 'Есть направление от врача?' },
      text: {
        uz: 'Suratga oling — AI tahlillarni oʻqib, narxi bilan roʻyxat tuzib beradi.',
        ru: 'Сфотографируйте — AI прочитает анализы и составит список с ценами.',
      },
      button: { uz: 'Yoʻllanmani suratga olish', ru: 'Сфотографировать направление' },
      privacy: {
        uz: 'Ism-familiyangizni yoping. Surat saqlanmaydi. Kuniga {n} ta surat.',
        ru: 'Закройте ФИО. Фото не сохраняется. До {n} фото в день.',
      },
      reading: { uz: 'AI yoʻllanmani oʻqiyapti… (10–30 soniya)', ru: 'AI читает направление… (10–30 секунд)' },
      found: { uz: 'Yoʻllanmada topilgan tahlillar', ru: 'Анализы из направления' },
      check: { uz: 'tekshiring', ru: 'проверьте' },
      written: { uz: 'Yozilgan', ru: 'Написано' },
      notInList: {
        uz: 'Narxlar roʻyxatida topilmadi — administratordan soʻrang',
        ru: 'Нет в прайсе или не разобрано — уточните у администратора',
      },
      total: { uz: 'Belgilanganlar jami', ru: 'Итого за отмеченные' },
      add: { uz: 'Savatga qoʻshish', ru: 'Добавить в корзину' },
      again: { uz: 'Boshqa surat', ru: 'Другое фото' },
      close: { uz: 'Yopish', ru: 'Закрыть' },
      warn: {
        uz: 'AI xato qilishi mumkin — roʻyxatni yoʻllanma bilan solishtiring. Aniq roʻyxatni filialda tasdiqlaydi.',
        ru: 'AI может ошибиться — сверьте список с направлением. Окончательный список подтвердят в филиале.',
      },
      errEmpty: {
        uz: 'Suratda tahlillar topilmadi. Yoʻllanmani yorugʻ joyda, yaqinroqdan, toʻgʻri suratga oling.',
        ru: 'На фото не найдено анализов. Сфотографируйте направление ближе, при хорошем свете и ровно.',
      },
      errDevice: {
        uz: 'Bugungi surat limiti tugadi. Ertaga urinib koʻring yoki tahlillarni qidiruvdan toping.',
        ru: 'Лимит фото на сегодня исчерпан. Попробуйте завтра или найдите анализы через поиск.',
      },
      errSite: {
        uz: 'Bugun xizmat band. Tahlillarni qidiruvdan toping yoki bizga qoʻngʻiroq qiling.',
        ru: 'Сегодня сервис перегружен. Найдите анализы через поиск или позвоните нам.',
      },
      errAi: {
        uz: 'AI hozir javob bermadi. Birozdan keyin qayta urinib koʻring (urinish hisobga olinmadi).',
        ru: 'AI сейчас не ответил. Попробуйте чуть позже (попытка не засчитана).',
      },
      errImage: { uz: 'Suratni ochib boʻlmadi. Boshqa surat tanlang.', ru: 'Не удалось открыть фото. Выберите другое.' },
      errNet: { uz: 'Internet bilan bogʻlanishda xato. Qayta urinib koʻring.', ru: 'Ошибка связи. Попробуйте ещё раз.' },
    },
    list: {
      title: { uz: 'Tahlillar roʻyxatini ayting yoki yozing', ru: 'Надиктуйте или напишите список анализов' },
      hint: {
        uz: '«Ovoz bilan aytish» tugmasini bosing va ayting: «TTG, T4 erkin, prolaktin, glyukoza». Narxi va jami summa darhol chiqadi.',
        ru: 'Нажмите «Диктовать» и скажите: «ТТГ, Т4 свободный, пролактин, глюкоза». Цены и сумма появятся сразу.',
      },
      placeholder: { uz: 'Masalan: TTG, T4 erkin, prolaktin, glyukoza', ru: 'Например: ТТГ, Т4 свободный, пролактин, глюкоза' },
      dictate: { uz: 'Ovoz bilan aytish', ru: 'Диктовать' },
      listening: { uz: 'Eshityapman ({s}) — tugatgach bosing', ru: 'Слушаю ({s}) — нажмите, когда закончите' },
      speechLang: { uz: 'Qaysi tilda aytasiz:', ru: 'На каком языке говорите:' },
      speechRu: { uz: 'Ruscha', ru: 'Русский' },
      speechUz: { uz: 'Oʻzbekcha', ru: 'Узбекский' },
      tip: {
        uz: 'Aniq va shoshmasdan ayting, har tahlildan keyin biroz toʻxtang. 2 daqiqagacha gapirish mumkin.',
        ru: 'Говорите чётко, не спеша, с небольшой паузой после каждого анализа. Можно говорить до 2 минут.',
      },
      micKeyboard: {
        uz: 'Bu brauzerda ovoz tugmasi ishlamaydi. Pastdagi maydonni bosing va klaviaturadagi mikrofon belgisini bosing.',
        ru: 'В этом браузере кнопка голоса не работает. Нажмите на поле ниже и затем на значок микрофона на клавиатуре.',
      },
      micDenied: {
        uz: 'Mikrofonga ruxsat berilmagan. Brauzer sozlamalarida ruxsat bering yoki klaviaturadagi mikrofondan foydalaning.',
        ru: 'Нет доступа к микрофону. Разрешите его в настройках браузера или используйте микрофон на клавиатуре.',
      },
      micError: {
        uz: 'Ovozni aniqlab boʻlmadi. Yana urinib koʻring yoki klaviaturadagi mikrofondan foydalaning.',
        ru: 'Не удалось распознать голос. Попробуйте ещё раз или используйте микрофон на клавиатуре.',
      },
      recording: { uz: 'Yozyapman ({s}) — tugatgach bosing', ru: 'Записываю ({s}) — нажмите, когда закончите' },
      sending: { uz: 'Matnga aylantirilmoqda…', ru: 'Распознаю…' },
      recTip: {
        uz: 'Tahlillarni ketma-ket ayting, tugatgach tugmani bosing — matn 1–3 soniyada chiqadi. 2 daqiqagacha. Bemor ism-familiyasini aytmang.',
        ru: 'Перечислите анализы и нажмите кнопку — текст появится через 1–3 секунды. До 2 минут. ФИО пациента не называйте.',
      },
      micEmpty: {
        uz: 'Hech narsa eshitilmadi. Yana urinib koʻring, telefonni yaqinroq tuting.',
        ru: 'Ничего не услышано. Попробуйте ещё раз, держите телефон ближе.',
      },
      micCloud: {
        uz: 'Ovozni serverda aniqlab boʻlmadi. Yana bosing — endi telefonning oʻzi aniqlaydi.',
        ru: 'Сервер не смог распознать голос. Нажмите ещё раз — теперь распознает сам телефон.',
      },
      heard: { uz: 'Aytilgan', ru: 'Сказано' },
      choose: { uz: 'Qaysi biri?', ru: 'Какой именно?' },
      notFound: {
        uz: 'Narxlar roʻyxatida topilmadi — boshqacha ayting yoki qidiruvdan toping',
        ru: 'Не найдено в прайсе — скажите иначе или найдите через поиск',
      },
      maybe: { uz: 'Balki:', ru: 'Возможно:' },
      total: { uz: 'Jami', ru: 'Итого' },
      count: { uz: '{n} ta tahlil', ru: 'Анализов: {n}' },
      add: { uz: 'Savatga qoʻshish', ru: 'Добавить в корзину' },
      copy: { uz: 'Nusxa olish', ru: 'Скопировать' },
      copied: { uz: 'Nusxa olindi', ru: 'Скопировано' },
      clear: { uz: 'Tozalash', ru: 'Очистить' },
      copyTitle: { uz: 'Tahlillar', ru: 'Анализы' },
      pageTitle: { uz: 'Tahlillar kalkulyatori', ru: 'Калькулятор анализов' },
      pageText: {
        uz: 'Roʻyxatni ayting yoki yozing — narxlar va jami summani koʻrsatadi. Narxlar saytdagi bilan bir xil.',
        ru: 'Надиктуйте или напишите список — покажет цены и сумму. Цены те же, что на сайте.',
      },
      toSite: { uz: 'Barcha narxlar', ru: 'Все цены' },
    },
  },
  vacc: {
    eyebrow: { uz: 'Xavfsiz profilaktika', ru: 'Безопасная профилактика' },
    title: { uz: 'Emlash xizmati', ru: 'Вакцинация' },
    text: {
      uz: 'Oilangiz salomatligi uchun xavfsiz va ishonchli emlash. Sertifikatlangan xalqaro vaksinalar.',
      ru: 'Безопасная и надёжная вакцинация для всей семьи. Сертифицированные международные вакцины.',
    },
    from: { uz: 'dan', ru: 'от' },
    rulesTitle: { uz: 'Emlashdan oldin nimalarni bilish kerak:', ru: 'Что важно знать перед прививкой:' },
    formTitle: { uz: 'Emlashga yozilish', ru: 'Запись на прививку' },
    formSub: { uz: 'Navbatsiz va qulay vaqtda qabul', ru: 'Без очереди в удобное время' },
    name: { uz: 'Toʻliq ismingiz', ru: 'Ваше полное имя' },
    namePh: { uz: 'Masalan: Sardor Aliyev', ru: 'Например: Сардор Алиев' },
    phone: { uz: 'Telefon raqamingiz', ru: 'Номер телефона' },
    type: { uz: 'Vaksina turini tanlang', ru: 'Выберите вакцину' },
    time: { uz: 'Qulay sana va vaqt', ru: 'Удобные дата и время' },
    branch: { uz: 'Qaysi filial sizga qulay?', ru: 'Какой филиал вам удобен?' },
    submit: { uz: 'Yozilishni tasdiqlash', ru: 'Подтвердить запись' },
    success: {
      uz: 'Rahmat! Arizangiz qabul qilindi. Tez orada operatorimiz siz bilan bogʻlanadi.',
      ru: 'Спасибо! Заявка принята. Наш оператор скоро свяжется с вами.',
    },
    again: { uz: 'Yana ariza yuborish', ru: 'Отправить ещё' },
  },
  ai: {
    badge: { uz: 'Hayot Plus AI Assistent', ru: 'Hayot Plus AI-ассистент' },
    title: { uz: 'AI yordamchi — savollaringizga javob beradi', ru: 'AI-помощник ответит на ваши вопросы' },
    text: {
      uz: 'Tahlillarga tayyorgarlik, narxlar va filiallar haqida darhol aniq maʼlumot oling.',
      ru: 'Мгновенно узнайте о подготовке к анализам, ценах и филиалах.',
    },
    botName: { uz: 'Hayot Plus Med AI Konsultant', ru: 'AI-консультант Hayot Plus Med' },
    online: { uz: 'Onlayn 24/7', ru: 'Онлайн 24/7' },
    fast: { uz: 'Tezkor AI', ru: 'Быстрый AI' },
    welcome: {
      uz: 'Assalomu alaykum! Men Hayot Plus laboratoriyasining sunʼiy intellekt yordamchisiman. Tahlillarga toʻgʻri tayyorgarlik koʻrish, narxlar yoki filiallarimiz boʻyicha qanday savolingiz bor?',
      ru: 'Здравствуйте! Я AI-помощник лаборатории Hayot Plus. Есть вопросы о подготовке к анализам, ценах или наших филиалах?',
    },
    placeholder: { uz: 'Savolingizni yozing...', ru: 'Напишите ваш вопрос...' },
    send: { uz: 'Yuborish', ru: 'Отправить' },
    disclaimer: {
      uz: 'Bu yordamchi sunʼiy intellekt boʻlib, rasmiy tibbiy tashxis qoʻymaydi. Aniq tavsiyalar va davolash uchun davolovchi shifokorga murojaat qiling.',
      ru: 'Помощник работает на основе ИИ и не ставит медицинских диагнозов. За рекомендациями и лечением обращайтесь к лечащему врачу.',
    },
  },
  contact: {
    eyebrow: { uz: 'Aloqa va qoʻllab-quvvatlash', ru: 'Связь и поддержка' },
    title: { uz: 'Biz bilan bogʻlaning', ru: 'Свяжитесь с нами' },
    text: {
      uz: 'Mutaxassislarimiz barcha savollaringizga batafsil javob berishga doim tayyor',
      ru: 'Наши специалисты всегда готовы подробно ответить на ваши вопросы',
    },
    infoTitle: { uz: 'Bogʻlanish maʼlumotlari', ru: 'Контактная информация' },
    phones: { uz: 'Telefon raqamlar', ru: 'Телефоны' },
    hours: { uz: 'Ish tartibi', ru: 'Режим работы' },
    address: { uz: 'Asosiy ofis manzili', ru: 'Адрес головного офиса' },
    social: { uz: 'Ijtimoiy tarmoqlar:', ru: 'Соцсети:' },
    formTitle: { uz: 'Savol yoki murojaat yuborish', ru: 'Отправить вопрос или заявку' },
    formSub: {
      uz: 'Maʼlumotlaringizni qoldiring, mutaxassisimiz 15 daqiqada sizga qayta qoʻngʻiroq qiladi.',
      ru: 'Оставьте контакты — специалист перезвонит в течение 15 минут.',
    },
    name: { uz: 'Ism va familiyangiz', ru: 'Имя и фамилия' },
    namePh: { uz: 'Masalan: Nodirbek Karimov', ru: 'Например: Нодирбек Каримов' },
    phone: { uz: 'Telefon raqamingiz', ru: 'Номер телефона' },
    msg: { uz: 'Xabar yoki savolingiz', ru: 'Сообщение или вопрос' },
    msgPh: {
      uz: 'Qaysi tahlil haqida maʼlumot kerak yoki qaysi filialimizga kelmoqchisiz?',
      ru: 'Какой анализ вас интересует или в какой филиал хотите прийти?',
    },
    selectedTests: { uz: 'Tanlangan tahlillar', ru: 'Выбранные анализы' },
    submit: { uz: 'Yuborish', ru: 'Отправить' },
    telegram: { uz: 'Telegram orqali yozish', ru: 'Написать в Telegram' },
    success: {
      uz: 'Murojaatingiz muvaffaqiyatli qabul qilindi. Tez orada operatorimiz siz bilan bogʻlanadi!',
      ru: 'Ваша заявка принята. Оператор скоро свяжется с вами!',
    },
  },
  form: {
    sending: { uz: 'Yuborilmoqda...', ru: 'Отправка...' },
    error: {
      uz: 'Arizani yuborib boʻlmadi. Iltimos, bizga qoʻngʻiroq qiling: {phone}',
      ru: 'Не удалось отправить заявку. Пожалуйста, позвоните нам: {phone}',
    },
    phoneInvalid: { uz: 'Telefon raqamini toʻliq kiriting', ru: 'Введите номер телефона полностью' },
  },
  footer: {
    about: {
      uz: 'Sirdaryo viloyati boʻylab zamonaviy diagnostika va yuqori aniqlikdagi laboratoriya xizmatlari tarmogʻi.',
      ru: 'Сеть современной диагностики и высокоточных лабораторных услуг по всей Сырдарьинской области.',
    },
    region: { uz: 'Sirdaryo viloyati', ru: 'Сырдарьинская область' },
    branchesTitle: { uz: 'Filiallarimiz', ru: 'Наши филиалы' },
    quickTitle: { uz: 'Tezkor boʻlimlar', ru: 'Быстрые ссылки' },
    contactTitle: { uz: 'Bogʻlanish va ish vaqti', ru: 'Контакты и режим работы' },
    license: { uz: 'Litsenziya', ru: 'Лицензия' },
    rights: { uz: 'Barcha huquqlar himoyalangan.', ru: 'Все права защищены.' },
    quick: [
      { href: '#narxlar', label: { uz: 'Umumiy qon va biokimyo tahlillari', ru: 'Общие и биохимические анализы' } },
      { href: '#narxlar', label: { uz: 'Gormonlar va check-up paketlar', ru: 'Гормоны и check-up пакеты' } },
      { href: '#emlash', label: { uz: 'Emlash xizmatlari', ru: 'Вакцинация' } },
      { href: '#ai-yordamchi', label: { uz: 'AI yordamchi', ru: 'AI-помощник' } },
      { href: '#manzillar', label: { uz: 'Filiallar xaritasi', ru: 'Карта филиалов' } },
    ],
  },
  result: {
    back: { uz: 'Bosh sahifa', ru: 'На главную' },
    title: { uz: 'Tahlil natijalari va AI izohi', ru: 'Результаты анализов и разбор AI' },
    intro: {
      uz: 'Kvitansiyadagi QR-kodni skanerlang — natijalaringiz va ularning oddiy tildagi izohi shu yerda chiqadi.',
      ru: 'Отсканируйте QR-код с квитанции — здесь появятся ваши результаты и их объяснение простым языком.',
    },
    scan: { uz: 'QR-kodni skanerlash', ru: 'Сканировать QR-код' },
    scanStop: { uz: 'Toʻxtatish', ru: 'Остановить' },
    scanHint: {
      uz: 'QR-kodni ramkaga joylang, telefonni 10–20 sm masofada qimirlatmay tuting. Xira boʻlsa — biroz uzoqlashtiring yoki ekranga bosing (fokus).',
      ru: 'Поместите QR-код в рамку и держите телефон неподвижно в 10–20 см. Если размыто — чуть отодвиньте или коснитесь экрана (фокус).',
    },
    switchCamera: { uz: 'Boshqa kamera', ru: 'Другая камера' },
    searching: { uz: 'QR qidirilmoqda', ru: 'Ищем QR' },
    badLinkHost: {
      uz: 'QR-kod oʻqildi, lekin u boshqa saytga olib boradi ({host}). Kvitansiyadagi natijalar QR-kodini skanerlang.',
      ru: 'QR-код прочитан, но он ведёт на другой сайт ({host}). Отсканируйте QR-код результатов с квитанции.',
    },
    notLink: {
      uz: 'QR-kod oʻqildi, lekin unda havola yoʻq. Kvitansiyadagi natijalar QR-kodini skanerlang.',
      ru: 'QR-код прочитан, но в нём нет ссылки. Отсканируйте QR-код результатов с квитанции.',
    },
    scanSlow: {
      uz: 'Oʻqiy olmayapsizmi? Pastdagi «QR-kodni suratga olish» tugmasini bosing.',
      ru: 'Не получается? Нажмите «Сфотографировать QR-код» ниже.',
    },
    zoom: { uz: 'Yaqinlashtirish', ru: 'Увеличение' },
    torch: { uz: 'Chiroq', ru: 'Фонарик' },
    photo: { uz: 'QR-kodni suratga olish', ru: 'Сфотографировать QR-код' },
    photoReading: { uz: 'Surat oʻqilmoqda...', ru: 'Читаем фото...' },
    photoNotFound: {
      uz: 'Suratda QR-kod topilmadi. Kvitansiyani yorugʻ joyda, QR-kod butun koʻrinadigan qilib qayta suratga oling.',
      ru: 'На фото не найден QR-код. Сфотографируйте квитанцию при хорошем свете так, чтобы QR-код был виден целиком.',
    },
    cameraError: {
      uz: 'Kamerani ochib boʻlmadi. Brauzerga kamera uchun ruxsat bering yoki havolani pastga qoʻying.',
      ru: 'Не удалось открыть камеру. Разрешите доступ к камере или вставьте ссылку ниже.',
    },
    pasteLabel: { uz: 'Yoki QR-koddagi havolani qoʻying', ru: 'Или вставьте ссылку из QR-кода' },
    pasteButton: { uz: 'Ochish', ru: 'Открыть' },
    badLink: { uz: 'Bu Hayot Plus natijalari havolasi emas', ru: 'Это не ссылка на результаты Hayot Plus' },
    loading: { uz: 'Natijalar yuklanmoqda...', ru: 'Загружаем результаты...' },
    notFound: {
      uz: 'Natijalar topilmadi. Havola eskirgan boʻlishi mumkin — laboratoriyaga qoʻngʻiroq qiling: {phone}',
      ru: 'Результаты не найдены. Возможно, ссылка устарела — позвоните в лабораторию: {phone}',
    },
    lisError: {
      uz: 'Laboratoriya dasturi hozir javob bermayapti. Birozdan keyin urinib koʻring.',
      ru: 'Лабораторная программа сейчас не отвечает. Попробуйте чуть позже.',
    },
    pending: {
      uz: 'Natijalar hali tayyor emas. Kvitansiya haqiqiy — tahlillar laboratoriyada bajarilmoqda.',
      ru: 'Результаты ещё не готовы. Квитанция действительна — анализы выполняются в лаборатории.',
    },
    pendingNoBot: {
      uz: 'Tayyor boʻlgach, shu QR-kodni qayta skanerlang. Savollar boʻlsa: {phone}',
      ru: 'Когда будут готовы, отсканируйте этот QR-код ещё раз. Если есть вопросы: {phone}',
    },
    telegram: { uz: 'Telegram’ga yuborish', ru: 'Отправить в Telegram' },
    telegramOpening: { uz: 'Telegram ochilmoqda...', ru: 'Открываем Telegram...' },
    telegramHint: {
      uz: 'Natijalar PDF fayl koʻrinishida Telegram’ga keladi. Botda «Start» tugmasini bosing.',
      ru: 'Результаты придут в Telegram файлом PDF. В боте нажмите «Start».',
    },
    telegramPendingHint: {
      uz: 'Hozir Telegram’ga ulaning — natija tayyor boʻlishi bilan bot uni PDF qilib oʻzi yuboradi. Kvitansiyani qayta skanerlash shart emas. Botda «Start» tugmasini bosing.',
      ru: 'Подключитесь к Telegram сейчас — как только результат будет готов, бот сам пришлёт его файлом PDF. Сканировать квитанцию заново не нужно. В боте нажмите «Start».',
    },
    telegramError: {
      uz: 'Telegram havolasini yaratib boʻlmadi. Birozdan keyin urinib koʻring yoki qoʻngʻiroq qiling: {phone}',
      ru: 'Не удалось создать ссылку на Telegram. Попробуйте чуть позже или позвоните: {phone}',
    },
    telegramFallback: { uz: 'Telegram ochilmasa, shu havolani bosing', ru: 'Если Telegram не открылся, нажмите эту ссылку' },
    blank: { uz: 'Blank №{n}', ru: 'Бланк №{n}' },
    date: { uz: 'Sana: {d}', ru: 'Дата: {d}' },
    age: { uz: 'Yoshi: {n}', ru: 'Возраст: {n}' },
    colName: { uz: 'Koʻrsatkich', ru: 'Показатель' },
    colValue: { uz: 'Natija', ru: 'Результат' },
    colRef: { uz: 'Meʼyor', ru: 'Норма' },
    aiTitle: { uz: 'AI izohi', ru: 'Разбор AI' },
    sexQuestion: { uz: 'Meʼyorlar jinsga bogʻliq. Jinsingizni tanlang:', ru: 'Нормы зависят от пола. Выберите пол:' },
    male: { uz: 'Erkak', ru: 'Мужчина' },
    female: { uz: 'Ayol', ru: 'Женщина' },
    ask: { uz: 'AI izohini olish', ru: 'Получить разбор AI' },
    asking: { uz: 'AI natijalarni oʻqimoqda, 10–30 soniya...', ru: 'AI изучает результаты, 10–30 секунд...' },
    aiOff: {
      uz: 'AI izohi hozircha ishlamayapti. Savollar boʻlsa, qoʻngʻiroq qiling: {phone}',
      ru: 'Разбор AI пока недоступен. Если есть вопросы, позвоните: {phone}',
    },
    aiError: {
      uz: 'Izohni olib boʻlmadi. Birozdan keyin qayta urinib koʻring.',
      ru: 'Не удалось получить разбор. Попробуйте ещё раз чуть позже.',
    },
    limit: {
      uz: 'Bugungi izohlar chegarasi tugadi. Ertaga urinib koʻring yoki qoʻngʻiroq qiling: {phone}',
      ru: 'Лимит разборов на сегодня исчерпан. Попробуйте завтра или позвоните: {phone}',
    },
    tooMany: { uz: 'Juda koʻp soʻrov. Bir necha daqiqadan keyin urinib koʻring.', ru: 'Слишком много запросов. Попробуйте через несколько минут.' },
    retry: { uz: 'Qayta urinish', ru: 'Попробовать снова' },
    allNormal: { uz: 'Barcha koʻrsatkichlar meʼyorda.', ru: 'Все показатели в пределах нормы.' },
    aiWarning: {
      uz: 'Izohni sunʼiy intellekt (AI) beradi va u xato qilishi mumkin. AI tashxis qoʻymaydi: bu yakuniy xulosa emas, maʼlumot faqat tanishish uchun beriladi. Yakuniy xulosani shifokor chiqaradi.',
      ru: 'Разбор даёт искусственный интеллект (ИИ), и он может ошибаться. ИИ не ставит диагнозы: это не окончательный диагноз, информация дана в ознакомительных целях. Окончательное заключение делает врач.',
    },
    specialist: { uz: 'Tavsiya: {s} koʻrigidan oʻting', ru: 'Рекомендуем консультацию: {s}' },
    urgent: {
      uz: 'Baʼzi koʻrsatkichlar xavfli darajada. Zudlik bilan shifokorga murojaat qiling yoki 103 ga qoʻngʻiroq qiling.',
      ru: 'Некоторые показатели на опасном уровне. Срочно обратитесь к врачу или позвоните 103.',
    },
    questions: { uz: 'Savollar boʻlsa, laboratoriyaga qoʻngʻiroq qiling:', ru: 'Есть вопросы — позвоните в лабораторию:' },
    another: { uz: 'Boshqa natijani ochish', ru: 'Открыть другой результат' },
    howItWorks: { uz: 'Qanday ishlaydi? Qoʻllanma', ru: 'Как это работает? Инструкция' },
  },
  // /yordam — qoʻllanma (matnning asosiy qismi src/data/guide.js da)
  guide: {
    title: { uz: 'Qanday foydalaniladi', ru: 'Как пользоваться' },
    openScanner: { uz: 'QR-kodni skanerlash', ru: 'Сканировать QR-код' },
    download: { uz: 'Listovka A5 (PDF, tipografiya uchun)', ru: 'Листовка A5 (PDF, для типографии)' },
    downloadA4: { uz: 'Bitta A4 varaqda (PDF, printer uchun)', ru: 'На одном листе A4 (PDF, для принтера)' },
    questions: { uz: 'Savollar boʻlsa, laboratoriyaga qoʻngʻiroq qiling:', ru: 'Есть вопросы — позвоните в лабораторию:' },
  },
};

// ------------------------------------------------------------

const LangContext = createContext(null);
const STORAGE_KEY = 'hayot-lang';

function readSavedLang() {
  // Botdan kelgan havola: /yordam?lang=ru
  const fromLink = new URLSearchParams(window.location.search).get('lang');
  if (fromLink === 'ru' || fromLink === 'uz') return fromLink;
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === 'ru' || v === 'uz' ? v : 'uz';
  } catch {
    return 'uz';
  }
}

export function LangProvider({ children }) {
  const [lang, setLang] = useState(readSavedLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* brauzer xotirasi yopiq bo'lsa — e'tiborsiz */
    }
  }, [lang]);

  const value = useMemo(() => {
    // t({uz, ru}, {n: 3}) → tanlangan tildagi matn, {n} o'rniga 3
    const t = (obj, vars) => {
      let s = obj && typeof obj === 'object' ? obj[lang] ?? obj.uz : obj ?? '';
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
      return s;
    };
    return { lang, setLang, t };
  }, [lang]);

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
