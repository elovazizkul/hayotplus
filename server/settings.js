// Sozlamalar: sayt ma'lumotlari, AI, Telegram. Kalitlar bazada shifrlangan
// holda saqlanadi va brauzerga hech qachon qaytarilmaydi.

import { query, tx } from './db.js';
import { audit, ApiError } from './repo.js';
import { decrypt, encrypt } from './security.js';

export const MODELS = [
  { value: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 — arzon va tez (tavsiya)' },
  { value: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 — aqlliroq, qimmatroq' },
  { value: 'claude-opus-5-5', label: 'Claude Opus 5.5 — eng kuchli, eng qimmat' },
];

export const STT_MODELS = [
  { value: 'gpt-4o-mini-transcribe', label: 'gpt-4o-mini-transcribe — arzon (tavsiya)' },
  { value: 'gpt-4o-transcribe', label: 'gpt-4o-transcribe — aniqroq, ~2 barobar qimmat' },
];

export const SETTINGS = [
  { key: 'ai.enabled', group: 'ai', label: 'AI yordamchi yoqilgan', type: 'bool', default: 'true' },
  { key: 'ai.api_key', group: 'ai', label: 'Anthropic API kaliti', type: 'secret', hint: 'console.anthropic.com → API Keys' },
  { key: 'ai.model', group: 'ai', label: 'Model', type: 'select', options: MODELS, default: 'claude-haiku-5-5' },
  { key: 'ai.max_tokens', group: 'ai', label: 'Javob uzunligi chegarasi (token)', type: 'int', default: '600' },
  { key: 'ai.daily_limit', group: 'ai', label: 'Kunlik savollar chegarasi', type: 'int', default: '500', hint: 'Oshib ketsa, chat tayyor javoblarga oʻtadi. Xarajatni nazorat qiladi.' },
  { key: 'ai.instructions', group: 'ai', label: 'Qoʻshimcha koʻrsatmalar', type: 'textarea', hint: 'Yordamchi uslubi, aksiyalar va boshqa qoidalar.' },

  { key: 'telegram.bot_token', group: 'telegram', label: 'Bot tokeni', type: 'secret', hint: '@BotFather → /newbot' },
  { key: 'telegram.chat_id', group: 'telegram', label: 'Chat ID', type: 'text', hint: 'Arizalar shu chat yoki guruhga keladi.' },
  { key: 'lead.webhook_url', group: 'telegram', label: 'n8n Webhook manzili (ixtiyoriy)', type: 'secret' },

  { key: 'interpret.enabled', group: 'interpret', label: 'Tahlil natijalarini AI izohlashi (QR) yoqilgan', type: 'bool', default: 'false' },
  { key: 'interpret.webhook_url', group: 'interpret', label: 'n8n “HPM interpret” Production URL', type: 'secret', hint: 'n8n → HPM interpret (webhook) → Webhook → Production URL' },
  { key: 'interpret.token', group: 'interpret', label: 'X-HPM-Token paroli', type: 'secret', hint: 'n8n dagi Header Auth paroli bilan bir xil boʻlsin.' },
  { key: 'interpret.daily_limit', group: 'interpret', label: 'Kunlik izohlar chegarasi', type: 'int', default: '300', hint: 'Oshib ketsa, ertagacha izoh berilmaydi. OpenAI xarajatini nazorat qiladi.' },

  { key: 'rx.enabled', group: 'rx', label: '“Yoʻllanmani suratga olish” tugmasi yoqilgan (Narxlar boʻlimida)', type: 'bool', default: 'true', hint: 'Anthropic API kaliti “AI, Telegram, n8n” boʻlimidagi bilan bir xil. Kalit boʻlmasa, tugma saytda koʻrinmaydi.' },
  { key: 'rx.model', group: 'rx', label: 'Suratni oʻqiydigan model', type: 'select', options: MODELS, default: 'claude-sonnet-5-5', hint: '22 surat sinovi (2026-12-17): Sonnet ~84% toʻgʻri, ~0,6 sent/surat; Opus ~99%, ~1,5 sent; Haiku arzon, lekin boshqa tahlilni “oʻylab topadi” — tavsiya etilmaydi.' },
  { key: 'rx.per_device', group: 'rx', label: 'Bitta odam (qurilma) kuniga nechta surat yubora oladi', type: 'int', default: '1', hint: 'AI javob bermasa yoki suratda tahlil topilmasa, surat hisobga olinmaydi (lekin jami urinishlar — bu sonning 3 barobaridan oshmaydi).' },
  { key: 'rx.daily_limit', group: 'rx', label: 'Butun sayt boʻyicha kunlik chegara (AI soʻrovlari)', type: 'int', default: '30', hint: 'Har bir yuborilgan surat hisoblanadi (tahlil topilmaganlari ham). Oshib ketsa, ertagacha “bugungi limit tugadi” deydi. Sonnet bilan 30 surat ≈ 12 sent/kun — oyiga 3,6 $ dan oshmaydi.' },
  { key: 'rx.gemini_key', group: 'rx', label: 'Google Gemini API kaliti (sinov uchun)', type: 'secret', hint: 'aistudio.google.com → Get API key. Hozircha faqat Gemini bilan solishtirish sinovi uchun; saytdagi tugma Claude bilan ishlaydi. Bemor suratlari uchun pullik (billing yoqilgan) kalit kerak — bepul kalitda Google maʼlumotdan oʻqitish uchun foydalanishi mumkin.' },

  { key: 'stt.enabled', group: 'stt', label: '“Diktovka” tugmasi ovozni OpenAI orqali tanisin', type: 'bool', default: 'true', hint: 'Kalkulyator (/kalkulyator) va Narxlar boʻlimidagi “Диктовать” tugmasi. Kalit boʻlmasa, oʻchirilsa yoki xato boʻlsa — telefonning bepul ovoz aniqlashi ishlaydi. Ovoz saqlanmaydi. Bemor ism-familiyasini aytmang.' },
  { key: 'stt.api_key', group: 'stt', label: 'OpenAI API kaliti', type: 'secret', hint: 'platform.openai.com → API keys → Create new secret key. n8n dagi kalitdan alohida oching (nomi masalan hayotplus-dictation). Settings → Limits da oylik chegara qoʻying (masalan 5 $).' },
  { key: 'stt.model', group: 'stt', label: 'Model', type: 'select', options: STT_MODELS, default: 'gpt-4o-mini-transcribe' },
  { key: 'stt.daily_limit', group: 'stt', label: 'Butun sayt boʻyicha kunlik chegara (diktovkalar soni)', type: 'int', default: '200', hint: 'Bitta diktovka (~20 soniya) ≈ 0,1–0,2 sent. Oshib ketsa, ertagacha telefonning bepul ovoz aniqlashi ishlaydi.' },

  { key: 'bot.enabled', group: 'bot', label: 'Natijalar boti yoqilgan (saytda “Telegram’ga yuborish” tugmasi)', type: 'bool', default: 'false' },
  { key: 'bot.username', group: 'bot', label: 'Bot nomi (@ belgisisiz)', type: 'text', hint: 'Masalan: hayotplus_natija_bot' },
  { key: 'bot.token', group: 'bot', label: 'Bot tokeni', type: 'secret', hint: '@BotFather → /newbot. Arizalar boti (@hayotpluslab_bot) emas — bemorlar uchun alohida bot.' },
  { key: 'bot.fast_days', group: 'bot', label: 'Avtomatik tekshiruv: birinchi necha kun tez-tez', type: 'int', default: '2', hint: 'Natija hali tayyor boʻlmasa, bot laboratoriya dasturini oʻzi tekshiradi.' },
  { key: 'bot.fast_minutes', group: 'bot', label: '… shu kunlarda har necha daqiqada', type: 'int', default: '30', hint: 'Kamida 10 daqiqa.' },
  { key: 'bot.slow_hours', group: 'bot', label: 'Keyin har necha soatda', type: 'int', default: '4' },
  { key: 'bot.operator_days', group: 'bot', label: 'Necha kundan keyin “qolgan natijalarni operator yuboradi” deb yozish', type: 'int', default: '7', hint: 'Autsors tahlillar uchun. Bot shundan keyin ham jim tekshirishda davom etadi.' },
  { key: 'bot.max_days', group: 'bot', label: 'Eng koʻpi necha kun tekshirish', type: 'int', default: '30', hint: 'Shundan keyin bot bu kvitansiyani jim tekshirmay qoʻyadi.' },
  { key: 'bot.watch_days', group: 'bot', label: 'Yuborilgandan keyin necha kun natija yangilanishini kuzatish', type: 'int', default: '3', hint: 'Har 6 soatda: natija toʻldirilsa yoki tuzatilsa, yangi PDF yuboriladi. 0 — kuzatmaslik.' },
  { key: 'bot.quiet_from', group: 'bot', label: 'Tungi tinchlik: soat nechadan (Toshkent vaqti)', type: 'int', default: '22', hint: 'Shu vaqtda bot oʻzi hech narsa yubormaydi — ertalab yuboradi.' },
  { key: 'bot.quiet_to', group: 'bot', label: 'Tungi tinchlik: soat nechagacha', type: 'int', default: '7' },

  // Sifat nazorati (server/bot/copy.js). MCP bu guruhni koʻrmaydi va oʻzgartira olmaydi: nusxalarda bemor maʼlumoti bor
  { key: 'copy.enabled', group: 'copy', label: 'PDF nusxalari (ism-familiyasiz) xodimlar guruhiga yuborilsin', type: 'bool', default: 'false', hint: 'Bemor shartlarda va PDF izohida xabardor qilinadi. Ism topilmasa nusxa yuborilmaydi. Nusxalar 40 soatdan keyin guruhdan oʻchiriladi.' },
  { key: 'copy.feedback', group: 'copy', label: 'Ertasi kuni bemordan baho soʻralsin (1–5)', type: 'bool', default: 'false', hint: 'Soat 10–20 orasida, bir odamdan 14 kunda koʻpi bilan bir marta. Javoblar: “Bemor baholari” boʻlimi va guruh.' },
  { key: 'copy.token', group: 'copy', label: 'Admin-bot tokeni', type: 'secret', hint: '@BotFather → /newbot. Alohida yangi bot: natijalar boti ham, arizalar boti ham emas.' },
  { key: 'copy.chat_id', group: 'copy', label: 'Guruh ID', type: 'text', hint: 'Yopiq guruh oching, admin-botni qoʻshing va guruhda /id deb yozing. Guruhda faqat natijalarni solishtiradigan xodimlar boʻlsin. Bot oʻz xabarlarini oʻchira olishi uchun uni guruhda admin qiling.' },

  { key: 'site.name', group: 'site', label: 'Sayt nomi', type: 'text' },
  { key: 'site.url', group: 'site', label: 'Sayt manzili', type: 'text' },
  { key: 'site.phone', group: 'site', label: 'Asosiy telefon', type: 'text' },
  { key: 'site.phone2', group: 'site', label: 'Ikkinchi telefon', type: 'text' },
  { key: 'site.telegramBot', group: 'site', label: 'Telegram bot (@ belgisisiz)', type: 'text' },
  { key: 'site.telegramChannel', group: 'site', label: 'Telegram kanal', type: 'text' },
  { key: 'site.instagram', group: 'site', label: 'Instagram', type: 'text' },
  { key: 'site.hours.uz', group: 'site', label: 'Ish vaqti (oʻzbekcha)', type: 'text' },
  { key: 'site.hours.ru', group: 'site', label: 'Ish vaqti (ruscha)', type: 'text' },
  { key: 'site.hoursNote.uz', group: 'site', label: 'Ish vaqti izohi (oʻzbekcha)', type: 'text' },
  { key: 'site.hoursNote.ru', group: 'site', label: 'Ish vaqti izohi (ruscha)', type: 'text' },
  { key: 'site.heroTagline.uz', group: 'site', label: 'Bosh sahifa shiori (oʻzbekcha)', type: 'text' },
  { key: 'site.heroTagline.ru', group: 'site', label: 'Bosh sahifa shiori (ruscha)', type: 'text' },
  { key: 'site.heroImage', group: 'site', label: 'Bosh sahifa rasmi (manzil)', type: 'text' },
  { key: 'site.licenseNumber', group: 'site', label: 'Litsenziya raqami', type: 'text' },
];

const defs = new Map(SETTINGS.map((s) => [s.key, s]));

async function loadRaw() {
  const { rows } = await query('SELECT key, value FROM settings');
  return new Map(rows.map((r) => [r.key, r.value]));
}

export async function getRaw(key) {
  const { rows } = await query('SELECT value FROM settings WHERE key = $1', [key]);
  return rows[0]?.value;
}

export async function setRaw(key, value, client = { query }) {
  await client.query(
    `INSERT INTO settings (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, value],
  );
}

// Server ichida ishlatish uchun — ochilgan qiymatlar
export async function getConfig() {
  const raw = await loadRaw();
  const out = {};
  for (const s of SETTINGS) {
    const v = raw.get(s.key);
    if (s.type === 'secret') {
      try {
        out[s.key] = v ? decrypt(v) : '';
      } catch {
        console.error('Kalitni ochib boʻlmadi (APP_SECRET oʻzgarganmi?):', s.key);
        out[s.key] = '';
      }
    } else {
      out[s.key] = v ?? s.default ?? '';
    }
  }
  return out;
}

// Tashqariga beriladigan ko'rinish: kalitlar o'rnida faqat "bor/yo'q"
export async function viewSettings(groups) {
  const raw = await loadRaw();
  return SETTINGS.filter((s) => !groups || groups.includes(s.group)).map((s) => {
    const { default: _default, ...def } = s;
    return s.type === 'secret' ? { ...def, isSet: Boolean(raw.get(s.key)) } : { ...def, value: raw.get(s.key) ?? s.default ?? '' };
  });
}

function normalize(s, value) {
  const v = String(value ?? '').trim();
  if (s.type === 'bool' && v !== 'true' && v !== 'false') throw new ApiError(400, `${s.label}: true yoki false kerak`);
  if (s.type === 'int' && !/^\d{1,7}$/.test(v)) throw new ApiError(400, `${s.label}: musbat butun raqam kerak`);
  if (s.type === 'select' && !s.options.some((o) => o.value === v)) throw new ApiError(400, `${s.label}: notoʻgʻri qiymat`);
  return v.slice(0, 5000);
}

// values: { 'site.phone': '...', 'ai.api_key': '...' }
// Kalit uchun bo'sh satr — o'chirish, kalit yuborilmasa — o'zgarishsiz.
export async function updateSettings(values, actor, { allowed } = {}) {
  const changed = [];
  await tx(async (c) => {
    for (const [key, value] of Object.entries(values || {})) {
      const s = defs.get(key);
      if (!s) throw new ApiError(400, `Nomaʼlum sozlama: ${key}`);
      if (allowed && !allowed(s)) throw new ApiError(403, `Bu sozlamani oʻzgartirib boʻlmaydi: ${key}`);
      const v = normalize(s, value);
      await setRaw(key, s.type === 'secret' && v ? encrypt(v) : v, c);
      changed.push(key);
    }
    if (changed.length) await audit(c, actor, 'settings', 'settings', '', null, { keys: changed });
  });
  return changed;
}
