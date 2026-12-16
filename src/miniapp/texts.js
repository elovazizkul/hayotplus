// Mini App "Mening tahlillarim" matnlari: o'zbekcha (lotin) va ruscha

export const T = {
  title: { uz: 'Mening tahlillarim', ru: 'Мои анализы' },
  loading: { uz: 'Yuklanmoqda...', ru: 'Загрузка...' },
  notInTelegram: {
    uz: 'Bu sahifa Telegram ichida, natijalar boti orqali ochiladi.',
    ru: 'Эта страница открывается внутри Telegram, через бот результатов.',
  },
  noUser: {
    uz: 'Avval natijangizni bot orqali oling: saytda QR-kodni skanerlang va «Telegram’ga yuborish» tugmasini bosing.',
    ru: 'Сначала получите результат через бот: отсканируйте QR-код на сайте и нажмите «Отправить в Telegram».',
  },
  error: { uz: 'Maʼlumotni olib boʻlmadi. Birozdan keyin qayta urinib koʻring.', ru: 'Не удалось загрузить данные. Попробуйте чуть позже.' },
  retry: { uz: 'Qayta urinish', ru: 'Повторить' },
  noConsent: {
    uz: 'Grafiklar uchun natijalaringiz raqamlarini saqlashga ruxsat kerak. Ism-familiya saqlanmaydi, istalgan vaqtda botda /ochirish bilan oʻchirasiz.',
    ru: 'Для графиков нужно разрешить сохранять цифры ваших результатов. ФИО не сохраняется, удалить можно в любой момент командой /ochirish в боте.',
  },
  enableConsent: { uz: 'Raqamlarni saqlashga ruxsat beraman', ru: 'Разрешаю сохранять цифры' },
  consentDone: {
    uz: 'Rahmat! Avvalgi natijalaringiz bir necha daqiqada shu yerda paydo boʻladi.',
    ru: 'Спасибо! Ваши прежние результаты появятся здесь через несколько минут.',
  },
  empty: {
    uz: 'Hali raqamlar yoʻq. Natija botga kelgach, shu yerda koʻrinadi.',
    ru: 'Цифр пока нет. Когда результат придёт в бот, он появится здесь.',
  },
  unassigned: { uz: 'Kimniki nomaʼlum', ru: 'Чьи — неизвестно' },
  unassignedHint: {
    uz: 'Bu tahlillar kimniki ekani hali belgilanmagan. Kvitansiyani oching va pastda «Kimniki ekanini oʻzgartirish» ni bosing.',
    ru: 'Для этих анализов ещё не указано, чьи они. Откройте квитанцию и внизу нажмите «Изменить, чей это анализ».',
  },
  tabAnalytes: { uz: 'Grafiklar', ru: 'Графики' },
  tabVisits: { uz: 'Kvitansiyalar', ru: 'Квитанции' },
  hintTitle: { uz: 'Bu yerda tahlillaringiz saqlanadi', ru: 'Здесь хранятся ваши анализы' },
  hint: {
    uz: '• Tepada — kimning tahlillari: siz va yaqinlaringiz. Bosib almashtiring.\n• Pastdagi tugmalar: koʻrsatkichlarim, grafiklar, barcha tahlillar, shifokor uchun PDF, eslatmalar.',
    ru: '• Вверху — чьи анализы: ваши и ваших близких. Нажмите, чтобы переключить.\n• Кнопки ниже: мои показатели, графики, все анализы, PDF для врача, напоминания.',
  },
  hello: { uz: 'Assalomu alaykum!', ru: 'Здравствуйте!' },
  whoseLabel: { uz: 'Kimning tahlillari:', ru: 'Чьи анализы:' },
  nameAsk: { uz: 'Bu odamni qanday ataymiz? Masalan: Buvim, Akam', ru: 'Как назвать этого человека? Например: Бабушка, Брат' },
  nameAskBtn: { uz: 'Ism berish', ru: 'Дать имя' },
  yearBorn: { uz: 'Blankdagi tugʻilgan yili: {y}', ru: 'Год рождения на бланке: {y}' },
  bornShort: { uz: '{y} y.t.', ru: '{y} г.р.' },
  lastVisit: { uz: 'Oxirgi tahlil — {d}', ru: 'Последний анализ — {d}' },
  // ruscha koʻplik: 1 результат, 2–4 результата, 5+ результатов (outOfRangeKey)
  outOfRange: { uz: '{n} ta natija meʼyorda emas', ru: '{n} результатов не в норме' },
  outOfRange1: { uz: '{n} ta natija meʼyorda emas', ru: '{n} результат не в норме' },
  outOfRange2: { uz: '{n} ta natija meʼyorda emas', ru: '{n} результата не в норме' },
  allInRange: { uz: 'Hammasi meʼyorda', ru: 'Всё в норме' },
  view: { uz: 'Koʻrish ›', ru: 'Посмотреть ›' },
  betaLine: { uz: 'Sinov rejimi — asl (qogʻoz) blank bilan solishtiring', ru: 'Тестовый режим — сверяйте с бумажным бланком' },
  tCharts: { uz: 'Grafiklar', ru: 'Графики' },
  sCharts: { uz: 'har bir koʻrsatkich alohida', ru: 'каждый показатель отдельно' },
  tVisits: { uz: 'Barcha tahlillar', ru: 'Все анализы' },
  sVisits: { uz: 'sanalar boʻyicha, PDF bilan', ru: 'по датам, с PDF' },
  tDoctor: { uz: 'Shifokorga koʻrsatish', ru: 'Показать врачу' },
  sDoctor: { uz: 'PDF hisobot', ru: 'PDF-отчёт' },
  tFavs: { uz: 'Koʻrsatkichlarim', ru: 'Мои показатели' },
  sFavs: { uz: 'vaqt oʻtishi bilan', ru: 'как меняются со временем' },
  m36: { uz: '3 yil', ru: '3 года' },
  modeTable: { uz: 'Jadval', ru: 'Таблица' },
  modeChart: { uz: 'Diagramma', ru: 'Диаграммы' },
  watchAdd: { uz: '+ Koʻrsatkich qoʻshish', ru: '+ Добавить показатель' },
  watchAddTitle: { uz: 'Koʻrsatkich qoʻshish', ru: 'Добавить показатель' },
  watchCount: { uz: '{n} ta koʻrsatkich', ru: 'показателей: {n}' },
  swipeHint: { uz: 'Jadvalni yon tomonga suring → · koʻrsatkichni bosing — grafik', ru: 'Таблицу можно листать вбок → · нажмите на показатель — график' },
  noPeriod: { uz: 'Bu davrda tanlangan koʻrsatkichlar boʻyicha natija yoʻq. Boshqa davrni tanlang.', ru: 'За этот период по выбранным показателям нет результатов. Выберите другой период.' },
  watchName: { uz: 'Koʻrsatkich', ru: 'Показатель' },
  watchAdded: { uz: 'Qoʻshildi', ru: 'Добавлено' },
  tRem: { uz: 'Eslatmalar', ru: 'Напоминания' },
  sRem: { uz: 'qachon qayta topshirish', ru: 'когда пересдать' },
  tProfile: { uz: 'Yaqinlarim', ru: 'Мои близкие' },
  sProfile: { uz: 'ismlar va rasmlar', ru: 'имена и значки' },
  favEmpty: {
    uz: 'Bu yerda hali koʻrsatkich yoʻq. Pastdagi tugma bilan muhimlarini qoʻshing — ularning barcha sanalar boʻyicha oʻzgarishi bitta jadvalda koʻrinadi.',
    ru: 'Здесь пока нет показателей. Добавьте важные кнопкой ниже — в одной таблице будет видно, как они менялись по всем датам.',
  },
  remEmpty: {
    uz: 'Bu profil uchun eslatmalar hali yoʻq. «+ Eslatma qoʻshish» tugmasini bosing va tahlil hamda muddatni tanlang.',
    ru: 'Для этого профиля напоминаний пока нет. Нажмите «+ Добавить напоминание» и выберите анализ и срок.',
  },
  remFor: { uz: 'Kim uchun eslatma?', ru: 'Для кого напоминание?' },
  remHelp: {
    uz: 'Tahlilni va muddatni tanlang — vaqti kelganda bot shu chatga eslatma yuboradi (soat 10:00 da). ⭐ — laboratoriya tavsiyasi.',
    ru: 'Выберите анализ и срок — когда придёт время, бот пришлёт напоминание в этот чат (в 10:00). ⭐ — рекомендация лаборатории.',
  },
  remAdd: { uz: '+ Eslatma qoʻshish', ru: '+ Добавить напоминание' },
  remAddTitle: { uz: 'Eslatma qoʻshish', ru: 'Добавить напоминание' },
  remEditTitle: { uz: 'Eslatma', ru: 'Напоминание' },
  remPick: { uz: 'Qaysi tahlil uchun eslatma kerak?', ru: 'Для какого анализа нужно напоминание?' },
  remAllSet: { uz: 'Bu profildagi barcha tahlillarga eslatma qoʻyilgan.', ru: 'Для всех анализов этого профиля напоминания уже есть.' },
  remNoAnalytes: {
    uz: 'Eslatma qoʻyish uchun shu profilda kamida bitta tahlil natijasi boʻlishi kerak.',
    ru: 'Чтобы поставить напоминание, в этом профиле должен быть хотя бы один результат анализа.',
  },
  remHow: { uz: 'Necha oydan keyin qayta topshirish kerak?', ru: 'Через сколько месяцев пересдать?' },
  remChip: { uz: '{m} oy', ru: '{m} мес.' },
  remLabTip: { uz: '⭐ Laboratoriya tavsiyasi: har {m} oyda', ru: '⭐ Рекомендация лаборатории: каждые {m} мес.' },
  remLabTag: { uz: 'laboratoriya tavsiyasi', ru: 'рекомендация лаборатории' },
  remDoctorTip: { uz: 'Muddatni shifokoringiz aytgan boʻlsa — shuni tanlang.', ru: 'Если срок назвал ваш врач — выберите его.' },
  remNextOn: { uz: 'Keyingi topshirish: {d}', ru: 'Следующая сдача: {d}' },
  remOverdue: { uz: 'Muddat oʻtgan — bot keyingi kuni soat 10:00 da eslatadi.', ru: 'Срок уже прошёл — бот напомнит в ближайший день в 10:00.' },
  remSave: { uz: 'Eslatmani saqlash', ru: 'Сохранить напоминание' },
  remReset: { uz: 'Laboratoriya tavsiyasiga qaytarish', ru: 'Вернуть рекомендацию лаборатории' },
  remDelete: { uz: 'Eslatmani oʻchirish', ru: 'Выключить напоминание' },
  remSet: { uz: 'Sozlash', ru: 'Настроить' },
  remNone: { uz: 'Eslatma qoʻyilmagan', ru: 'Напоминание не задано' },
  remCreate: { uz: 'Eslatma qoʻyish', ru: 'Поставить' },
  moreNormal: { uz: '+ yana {n} ta koʻrsatkich (meʼyorda) ›', ru: '+ ещё {n} показателей (в норме) ›' },
  moreHide: { uz: 'Faqat asosiylarini koʻrsatish ‹', ru: 'Показать только основные ‹' },
  otherGroup: { uz: 'Boshqa', ru: 'Другое' },
  remLast: { uz: 'oxirgi marta: {d}', ru: 'последний раз: {d}' },
  remNext: { uz: 'keyingisi: {d}', ru: 'следующий: {d}' },
  remDue: { uz: 'qayta topshirish vaqti keldi', ru: 'пора пересдать' },
  remEvery: { uz: 'har {m} oyda', ru: 'каждые {m} мес.' },
  hintOk: { uz: 'Tushunarli', ru: 'Понятно' },
  receiptsHint: {
    uz: 'Kvitansiyani bosing — natijalar va oldingi safar bilan farq ochiladi',
    ru: 'Нажмите на квитанцию — откроются результаты и разница с прошлым разом',
  },
  chartsHint: { uz: 'Koʻrsatkichni bosing — grafik ochiladi', ru: 'Нажмите на показатель — откроется график' },
  before: { uz: 'oldin ({d}): {v}', ru: 'раньше ({d}): {v}' },
  firstTime: { uz: 'birinchi marta', ru: 'впервые' },
  getPdf: { uz: 'PDF blankni chatga olish', ru: 'Получить PDF бланка в чат' },
  otherOwner: { uz: 'Bu tahlil boshqa oila aʼzosiniki boʻlsa:', ru: 'Если это анализ другого члена семьи:' },
  changeOwner: { uz: 'Kimniki ekanini oʻzgartirish ›', ru: 'Изменить, чей это анализ ›' },
  whose: { uz: 'Bu tahlil kimniki?', ru: 'Чей это анализ?' },
  goalTitle: { uz: 'Shaxsiy maqsad', ru: 'Личная цель' },
  goalNone: { uz: 'Belgilanmagan. Shifokoringiz maqsad aytgan boʻlsa, shu yerga yozing — grafikda toʻq sariq punktir boʻladi.', ru: 'Не задана. Если врач назвал цель, впишите её — на графике будет оранжевый пунктир.' },
  goalLow: { uz: 'Kamida (pastki)', ru: 'Не ниже' },
  goalHigh: { uz: 'Koʻpi bilan (yuqori)', ru: 'Не выше' },
  goalHint: { uz: 'Bittasini toʻldirsangiz ham boʻladi', ru: 'Можно заполнить только одно поле' },
  goalSet: { uz: 'Maqsadni belgilash', ru: 'Задать цель' },
  goalClear: { uz: 'Maqsadni oʻchirish', ru: 'Удалить цель' },
  goalBad: { uz: 'Pastki qiymat yuqoridan katta boʻlmasin', ru: 'Нижнее значение не должно быть больше верхнего' },
  goalLine: { uz: 'punktir — maqsad', ru: 'пунктир — цель' },
  remindOn: { uz: 'Eslatma: har {m} oyda qayta topshirish', ru: 'Напоминание: пересдать каждые {m} мес.' },
  remindOff: { uz: 'Eslatma oʻchirilgan (tavsiya: har {m} oyda)', ru: 'Напоминание выключено (рекомендуется каждые {m} мес.)' },
  turnOff: { uz: 'Oʻchirish', ru: 'Выключить' },
  turnOn: { uz: 'Yoqish', ru: 'Включить' },
  report: { uz: 'Shifokorga koʻrsatish (PDF)', ru: 'Показать врачу (PDF)' },
  reportTitle: { uz: 'Shifokorga koʻrsatish', ru: 'Показать врачу' },
  reportPick: { uz: 'Qaysi koʻrsatkichlar kerak?', ru: 'Какие показатели нужны?' },
  reportPeriod: { uz: 'Qaysi davr?', ru: 'За какой период?' },
  m6: { uz: '6 oy', ru: '6 мес.' },
  m12: { uz: '1 yil', ru: '1 год' },
  mAll: { uz: 'Hammasi', ru: 'Всё время' },
  reportMake: { uz: 'PDF tayyorlash', ru: 'Подготовить PDF' },
  reportSent: { uz: 'PDF tayyorlanmoqda — bir daqiqada bot chatiga keladi', ru: 'PDF готовится — через минуту придёт в чат с ботом' },
  reportNone: { uz: 'Kamida bitta koʻrsatkichni belgilang', ru: 'Отметьте хотя бы один показатель' },
  avatar: { uz: 'Rasm', ru: 'Значок' },
  color: { uz: 'Rang', ru: 'Цвет' },
  who: { uz: 'Kim', ru: 'Кто' },
  favorites: { uz: 'Koʻrsatkichlarim', ru: 'Мои показатели' },
  all: { uz: 'Barcha koʻrsatkichlar', ru: 'Все показатели' },
  times: { uz: '{n} marta', ru: '{n} раз' },
  sexAsk: {
    uz: 'Meʼyorlar jinsga bogʻliq. Bu profil kimniki — erkak yoki ayol?',
    ru: 'Нормы зависят от пола. Чей это профиль — мужчины или женщины?',
  },
  male: { uz: 'Erkak', ru: 'Мужчина' },
  female: { uz: 'Ayol', ru: 'Женщина' },
  norm: { uz: 'yashil — meʼyor', ru: 'зелёное — норма' },
  noNumbers: { uz: 'Bu koʻrsatkich raqam emas — qiymatlar pastdagi jadvalda.', ru: 'Этот показатель не числовой — значения в таблице ниже.' },
  // Umumiy qon/siydik, koagulogramma, gepatit va boshqa sifat tahlillari — egasi qarori
  noCompare: { uz: 'Bu koʻrsatkichlar solishtirilmaydi', ru: 'Эти показатели не сравниваются' },
  noCompareHint: {
    uz: 'Natijani shifokoringiz bilan blank boʻyicha muhokama qiling. Quyida — sanalar boʻyicha natijalar.',
    ru: 'Обсудите результат с вашим врачом по бланку. Ниже — результаты по датам.',
  },
  date: { uz: 'Sana', ru: 'Дата' },
  value: { uz: 'Natija', ru: 'Результат' },
  ref: { uz: 'Meʼyor', ru: 'Норма' },
  addFav: { uz: '«Koʻrsatkichlarim»ga qoʻshish', ru: 'Добавить в «Мои показатели»' },
  removeFav: { uz: '«Koʻrsatkichlarim»dan olib tashlash', ru: 'Убрать из «Мои показатели»' },
  blank: { uz: 'Blank №{n}', ru: 'Бланк №{n}' },
  items: { uz: '{n} ta koʻrsatkich', ru: 'показателей: {n}' },
  pdf: { uz: 'PDF', ru: 'PDF' },
  pdfSent: { uz: 'PDF bot chatiga yuborilmoqda', ru: 'PDF отправляется в чат с ботом' },
  pdfGone: { uz: 'Bu kvitansiya kaliti eskirgan — PDF ni olib boʻlmaydi', ru: 'Ключ этой квитанции устарел — PDF получить нельзя' },
  move: { uz: 'Koʻchirish', ru: 'Перенести' },
  moveTo: { uz: 'Qaysi profilga koʻchiramiz?', ru: 'В какой профиль перенести?' },
  moved: { uz: 'Koʻchirildi', ru: 'Перенесено' },
  cancel: { uz: 'Bekor qilish', ru: 'Отмена' },
  delOrder: { uz: 'Bu kvitansiyani oʻchirish', ru: 'Удалить эту квитанцию' },
  delOrderAsk: {
    uz: '{d} sanadagi kvitansiya va uning barcha raqamlari oʻchiriladi. Buni qaytarib boʻlmaydi.',
    ru: 'Квитанция от {d} и все её цифры будут удалены. Отменить нельзя.',
  },
  delProfile: { uz: '«{name}» profilini oʻchirish', ru: 'Удалить профиль «{name}»' },
  delProfileAsk: {
    uz: '«{name}» profili va undagi barcha tahlillar oʻchiriladi (kvitansiyalar: {n}). Buni qaytarib boʻlmaydi.',
    ru: 'Профиль «{name}» и все анализы в нём будут удалены (квитанций: {n}). Отменить нельзя.',
  },
  delNote: {
    uz: 'Bot chatidagi PDF fayllar qoladi — ularni Telegram’da oʻzingiz oʻchirishingiz mumkin.',
    ru: 'PDF в чате с ботом останутся — их можно удалить в Telegram самому.',
  },
  delYes: { uz: 'Ha, oʻchirish', ru: 'Да, удалить' },
  deletedOk: { uz: 'Oʻchirildi', ru: 'Удалено' },
  compare: { uz: 'Ikki tashrifni solishtirish', ru: 'Сравнить два визита' },
  comparePick: { uz: 'Solishtirish uchun ikkita tashrifni belgilang', ru: 'Отметьте два визита для сравнения' },
  compareShow: { uz: 'Solishtirish', ru: 'Сравнить' },
  compareTitle: { uz: 'Solishtirish', ru: 'Сравнение' },
  wasNow: { uz: 'Oldin → keyin', ru: 'Было → стало' },
  profileSettings: { uz: 'Profilni tahrirlash: nom va rasm', ru: 'Редактировать профиль: имя и значок' },
  profileName: { uz: 'Profil nomi', ru: 'Название профиля' },
  save: { uz: 'Saqlash', ru: 'Сохранить' },
  saved: { uz: 'Saqlandi', ru: 'Сохранено' },
  sex: { uz: 'Jinsi', ru: 'Пол' },
  footer: {
    uz: 'Sinov rejimi: maʼlumotlar avtomatik koʻchiriladi va xato boʻlishi mumkin — asl (qogʻoz) blank bilan solishtiring. Bu tibbiy hujjat emas, xulosani shifokor chiqaradi.',
    ru: 'Тестовый режим: данные переносятся автоматически и могут содержать ошибки — сверяйте с оригинальным (бумажным) бланком. Это не медицинский документ, заключение делает врач.',
  },
  // Egasi talabi: bosh ekranda doim koʻrinadigan ogohlantirish ("Batafsil" — toʻliq matn, botdagi /shartlar bilan bir xil)
  betaTitle: { uz: '⚠️ Sinov rejimi', ru: '⚠️ Тестовый режим' },
  betaShort: {
    uz: 'Ilova ishlab chiqilmoqda. Raqamlarda nomuvofiqlik boʻlishi mumkin — ularni asl (qogʻoz) blank bilan solishtiring. Farq boʻlsa, asl blank toʻgʻri hisoblanadi.',
    ru: 'Приложение в разработке. В цифрах возможны несовпадения — сверяйте их с оригинальным (бумажным) бланком. При расхождении верным считается оригинал.',
  },
  betaMore: { uz: 'Batafsil ›', ru: 'Подробнее ›' },
  betaLess: { uz: 'Yopish ‹', ru: 'Свернуть ‹' },
  betaFull: {
    uz: 'Ushbu bot va «Mening tahlillarim» ilovasi sinov (test) rejimida, bepul va «boricha» taqdim etiladi. Maʼlumotlar laboratoriya dasturidan avtomatik koʻchiriladi, shuning uchun ularda xatolik, kamchilik, kechikish yoki nomuvofiqlik boʻlishi mumkin.\n\n• Rasmiy natija — laboratoriya bergan asl blank (qogʻoz shaklida, imzo va muhr bilan). Farq boʻlsa, asl blankdagi maʼlumot toʻgʻri hisoblanadi.\n• Raqamlar, oʻlchov birliklari va meʼyorlarni har doim asl blank bilan solishtiring.\n• Ilova, grafiklar va hisobotlar tibbiy hujjat emas, tashxis qoʻymaydi va shifokor maslahati oʻrnini bosmaydi. Davolash boʻyicha qarorlarni faqat shifokor bilan, asl blank asosida qabul qiling.\n• Nomuvofiqlik sezsangiz, bizga xabar bering: {phone}',
    ru: 'Этот бот и приложение «Мои анализы» работают в тестовом режиме, бесплатно и «как есть». Данные переносятся из лабораторной программы автоматически, поэтому в них возможны ошибки, пропуски, задержки и несовпадения.\n\n• Официальный результат — оригинальный бланк, выданный лабораторией (на бумаге, с подписью и печатью). При расхождении верными считаются данные оригинального бланка.\n• Всегда сверяйте цифры, единицы измерения и нормы с оригинальным бланком.\n• Приложение, графики и отчёты не являются медицинским документом, не ставят диагноз и не заменяют консультацию врача. Решения о лечении принимайте только вместе с врачом, на основании оригинального бланка.\n• Если заметили несовпадение, сообщите нам: {phone}',
  },
};

export const REL = {
  self: { uz: 'Men', ru: 'Я' },
  father: { uz: 'Otam', ru: 'Отец' },
  mother: { uz: 'Onam', ru: 'Мама' },
  child: { uz: 'Farzandim', ru: 'Ребёнок' },
  spouse: { uz: 'Turmush oʻrtogʻim', ru: 'Супруг(а)' },
  other: { uz: 'Boshqa odam', ru: 'Другой человек' },
};

export const tr = (key, lang, vars = {}) =>
  (T[key]?.[lang] ?? T[key]?.uz ?? key).replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));

// Profil nomi: "Onam" yoki bemor yozgan nom. Tugʻilgan yil faqat bir xil nomli ikki profil boʻlsa qoʻshiladi ("Farzandim, 2015 y.t.")
export const profileBase = (p, lang) => p.label || (REL[p.relation] || REL.other)[lang];
export const profileTitle = (p, lang, all = []) => {
  const base = profileBase(p, lang);
  const twin = all.some((o) => o.id !== p.id && profileBase(o, lang) === base);
  return twin && p.birth_year ? `${base}, ${tr('bornShort', lang, { y: p.birth_year })}` : base;
};

// Ruscha koʻplik shakli: 1 / 2–4 / 5+
export const outOfRangeKey = (n, lang) => {
  if (lang !== 'ru') return 'outOfRange';
  const d = n % 10;
  const dd = n % 100;
  if (d === 1 && dd !== 11) return 'outOfRange1';
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return 'outOfRange2';
  return 'outOfRange';
};

export const analyteName = (a, lang) => (lang === 'ru' ? a.name_ru || a.name_uz : a.name_uz) || a.lis_name;

// "2026-11-09" → "09.11.2026"
export const fmtDay = (d) => (d ? d.split('-').reverse().join('.') : '');
