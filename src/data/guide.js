// Bemorlar uchun qoʻllanma: bot va «Mening tahlillarim» ilovasidan qanday foydalanish.
// YAGONA MANBA: saytdagi /yordam sahifasi, bosma listovka (A5) va botdagi /yordam rasmlari shu fayldan quriladi.
// Oʻzgartirgandan keyin: `node scripts/gen-guide.mjs` (rasm va PDF qayta yasaladi) va `version` ni yangilang —
// Telegram URL boʻyicha rasmni keshlab qoladi.
// Tugma nomlari bot, sayt va ilovadagi bilan harfma-harf bir xil boʻlsin (server/bot/texts.js, src/i18n.jsx, src/miniapp/texts.js).
// **qalin** — qalin yoziladi. icon — saytdagi Material ikonka, art — listovkadagi rasm.

export const GUIDE = {
  version: '2026-12-15',
  site: 'hayotplus.uz/natija',
  bot: '@hayot_results_bot',

  frontTitle: { uz: 'Natijalaringiz Telegram’da', ru: 'Ваши результаты в Telegram' },
  steps: [
    { icon: 'receipt_long', art: 'step1', uz: '**Kvitansiyani** oling — unda QR-kod bor.', ru: 'Возьмите **квитанцию** — на ней QR-код.' },
    { icon: 'language', art: 'step2', qr: true, uz: '**hayotplus.uz/natija** saytini oching.', ru: 'Откройте сайт **hayotplus.uz/natija**.' },
    {
      icon: 'qr_code_scanner',
      art: 'step3',
      uz: 'Saytdagi kamera bilan kvitansiyadagi QR-kodni skanerlang (yoki **«QR-kodni suratga olish»** tugmasi).',
      ru: 'Отсканируйте QR-код с квитанции камерой на сайте (или кнопкой **«Сфотографировать QR-код»**).',
    },
    {
      icon: 'send',
      art: 'step4',
      uz: '**«Telegram’ga yuborish»** tugmasini bosing → **@hayot_results_bot** ochiladi → **«Start»**.',
      ru: 'Нажмите **«Отправить в Telegram»** → откроется бот **@hayot_results_bot** → **«Запустить»** (Start).',
    },
    {
      icon: 'picture_as_pdf',
      art: 'step5',
      uz: 'Shartlarni oʻqing va **«✅ Roziman»** tugmasini bosing → natija **PDF** koʻrinishida keladi.',
      ru: 'Прочитайте условия и нажмите **«✅ Согласен(на)»** → придёт **PDF** с результатами.',
    },
  ],
  wait: {
    icon: 'schedule',
    art: 'step6',
    uz: '**Natija hali tayyor emasmi?** Hech narsa qilmang: tayyor boʻlishi bilan bot oʻzi yuboradi (22:00 dan 07:00 gacha tunda yozmaydi).',
    ru: '**Результат ещё не готов?** Ничего делать не нужно: бот сам пришлёт его, как только будет готов (ночью с 22:00 до 07:00 не пишет).',
  },
  qrLabel: { uz: 'Skanerlang', ru: 'Отсканируйте' },

  backTitle: { uz: '📊 Mening tahlillarim', ru: '📊 Мои анализы' },
  backIntro: {
    uz: 'Bot bilan chat pastidagi **«📊 Tahlillarim»** tugmasi ilovani ochadi.',
    ru: 'Кнопка **«📊 Tahlillarim»** внизу чата с ботом открывает приложение.',
  },
  setup: [
    {
      uz: 'PDF kelgach bot soʻraydi: «Natijalaringiz raqamlarini bazamizda saqlaylikmi?» → **«✅ Ha, saqlansin»**.',
      ru: 'После PDF бот спросит: «Сохранить цифры ваших результатов в нашей базе?» → **«✅ Да, сохранить»**.',
      warn: { uz: 'Busiz ilova boʻsh boʻladi.', ru: 'Без этого приложение будет пустым.' },
    },
    {
      uz: '«Bu kimning tahlili?» → kimniki ekanini tanlang: **Men, Onam, Otam, Farzandim…**',
      ru: '«Чей это анализ?» → выберите: **Я, Мама, Отец, Ребёнок…**',
    },
  ],
  // Mini App bosh ekranidagi tugmalar bilan bir xil (src/miniapp/texts.js: tFavs, tCharts, tVisits, tDoctor, tRem, tProfile)
  tiles: [
    { art: 'tileEye', emoji: '📊', title: { uz: 'Koʻrsatkichlarim', ru: 'Мои показатели' }, desc: { uz: 'Vaqt oʻtishi bilan qanday oʻzgaradi', ru: 'Как меняются со временем' } },
    { art: 'tileChart', emoji: '📈', title: { uz: 'Grafiklar', ru: 'Графики' }, desc: { uz: 'Har bir koʻrsatkich alohida', ru: 'Каждый показатель отдельно' } },
    { art: 'tileReceipt', emoji: '🧾', title: { uz: 'Barcha tahlillar', ru: 'Все анализы' }, desc: { uz: 'Sanalar boʻyicha, PDF bilan', ru: 'По датам, с PDF' } },
    { art: 'tileDoctor', emoji: '🩺', title: { uz: 'Shifokorga koʻrsatish', ru: 'Показать врачу' }, desc: { uz: 'Shifokor uchun PDF-hisobot', ru: 'PDF-отчёт для врача' } },
    { art: 'tileBell', emoji: '🔔', title: { uz: 'Eslatmalar', ru: 'Напоминания' }, desc: { uz: 'Qachon qayta topshirish kerak', ru: 'Когда пересдать анализ' } },
    { art: 'tileProfile', emoji: '👥', title: { uz: 'Yaqinlarim', ru: 'Мои близкие' }, desc: { uz: 'Ona, ota, bola tahlillari', ru: 'Анализы мамы, папы, ребёнка' } },
  ],

  noticeTitle: { uz: '⚠️ Bilib qoʻying:', ru: '⚠️ Важно знать:' },
  notices: [
    {
      uz: 'Xizmat sinov rejimida ishlaydi. Rasmiy natija — laboratoriya qogʻoz blanki; farq boʻlsa, blank toʻgʻri hisoblanadi.',
      ru: 'Сервис работает в тестовом режиме. Официальный результат — бумажный бланк лаборатории; при расхождении верен бланк.',
    },
    { uz: 'Bu tashxis emas va shifokor koʻrigining oʻrnini bosmaydi.', ru: 'Это не диагноз и не замена консультации врача.' },
    {
      uz: 'F.I.Sh. koʻrsatilmagan nusxa sifat nazorati uchun laboratoriya xodimlariga yuboriladi va 40 soatdan keyin oʻchiriladi.',
      ru: 'Копия бланка без ФИО направляется сотрудникам лаборатории для контроля качества и удаляется через 40 часов.',
    },
    { uz: 'Barcha maʼlumotlarni oʻchirish: botda **/ochirish** buyrugʻi.', ru: 'Удалить все свои данные: команда **/ochirish** в боте.' },
  ],
};

// Bot va sayt uchun: listovka rasmlari va PDF manzillari (public/guide/, scripts/gen-guide.mjs yasaydi)
export const guideImages = (lang) => [1, 2].map((n) => `/guide/guide-${lang === 'ru' ? 'ru' : 'uz'}-${n}.png?v=${GUIDE.version}`);
export const guidePdf = (lang) => `/guide/hayot-plus-med-qollanma-${lang === 'ru' ? 'ru' : 'uz'}.pdf?v=${GUIDE.version}`;
// A4 (albom): ikkala tomon bitta varaqda — oddiy printerda chop etish uchun
export const guidePdfA4 = (lang) => `/guide/hayot-plus-med-qollanma-a4-${lang === 'ru' ? 'ru' : 'uz'}.pdf?v=${GUIDE.version}`;
