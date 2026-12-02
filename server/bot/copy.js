// Sifat nazorati: bemorga ketgan blankning ISM-FAMILIYASIZ nusxasi xodimlarning yopiq guruhiga (alohida admin-bot).
// Guruhda tugma yo'q — faqat fayl (egasi qarori).
// Qoidalar:
//  - bemor xabardor qilinadi, "nusxa yuborilmasin" desa (bot_users.copy_optout) yuborilmaydi; guruh yopiq bo'lishi shart;
//  - ism topilmasa yoki yashirilganiga ishonch bo'lmasa, nusxa YUBORILMAYDI;
//  - bemorning o'z PDF'iga hech qachon xalaqit bermaydi: har qanday xato shu yerda qoladi;
//  - KEEP_HOURS dan keyin guruhdan o'chiriladi (Telegram 48 soatdan keyin o'chirishga ruxsat bermasligi mumkin).

import { query } from '../db.js';
import { track } from '../stats.js';
import { createTelegram } from './telegram.js';

export const KEEP_HOURS = 40;
const RECHECK_MS = 10 * 60000;
const RETRY_MS = 60000; // guruh tekshiruvi xato bo'lsa (aloqa uzilishi ham) — tezroq qayta

const safe = (err) => String(err?.message || err).slice(0, 200);
const chatIdOf = (cfg) => {
  const v = String(cfg['copy.chat_id'] || '').trim();
  return /^-\d{5,20}$/.test(v) ? Number(v) : null; // guruh ID manfiy; shaxsiy chat va @kanal qabul qilinmaydi
};

// Token boshqa botlarniki bilan bir xil bo'lsa, ikkalasi ham ishlamay qoladi
export function copyTokenError(cfg) {
  if (!cfg['copy.token']) return 'Admin-bot tokeni kiritilmagan';
  if (cfg['copy.token'] === cfg['bot.token']) return 'Admin-bot uchun alohida bot kerak: bu token natijalar botiniki';
  if (cfg['copy.token'] === cfg['telegram.bot_token']) return 'Admin-bot uchun alohida bot kerak: bu token arizalar botiniki';
  return '';
}

// Guruh mosmi? '' — mos, aks holda sababi
export async function groupError(api, chatId) {
  if (!chatId) return 'Guruh ID kiritilmagan yoki notoʻgʻri (manfiy raqam boʻladi). Guruhda /id deb yozing.';
  let chat;
  try {
    chat = await api.call('getChat', { chat_id: chatId });
  } catch (err) {
    return `Guruh topilmadi — bot guruhga qoʻshilganmi? (${safe(err)})`;
  }
  if (chat.type !== 'group' && chat.type !== 'supergroup') return 'Bu guruh emas. Yopiq guruh kerak.';
  if (chat.username || chat.active_usernames?.length) return 'Guruh ochiq (@nomi bor) — bemor maʼlumoti bunday guruhga yuborilmaydi. Guruhni yopiq qiling.';
  return '';
}

export const checkCopy = async (cfg) => copyTokenError(cfg) || groupError(createTelegram(cfg['copy.token']), chatIdOf(cfg));
export const copyChat = chatIdOf;

// ---- Holat (bot jarayonida) ----
let api = null;
let token = '';
let state = { key: '', ok: false, at: 0 };
let cfg = {};

// Sozlama o'zgarsa va har 10 daqiqada guruh qayta tekshiriladi (keyin ochiq qilib qo'yilgan bo'lishi mumkin)
export async function refreshCopy(next) {
  cfg = next;
  if (cfg['copy.token'] !== token) {
    token = cfg['copy.token'];
    api = token && !copyTokenError(cfg) ? createTelegram(token) : null;
  }
  const key = `${token}|${cfg['copy.chat_id']}|${cfg['bot.token']}|${cfg['telegram.bot_token']}`;
  if (state.key === key && Date.now() - state.at < (state.ok ? RECHECK_MS : RETRY_MS)) return;
  const error = copyTokenError(cfg) || (api ? await groupError(api, chatIdOf(cfg)) : 'token');
  if (error && state.error !== error && cfg['copy.enabled'] === 'true') console.error('Nusxa boti:', error);
  state = { key, ok: !error, error, at: Date.now() };
}

const groupReady = () => Boolean(api) && state.ok;
// Nusxa yuboriladimi (rozilik matni ham shunga qarab ko'rsatiladi)
export const copyActive = () => groupReady() && cfg['copy.enabled'] === 'true';
export const feedbackActive = () => cfg['copy.feedback'] === 'true';

// ToDevelop blanki: ism faqat "Пациент" qatorida (table-information, 2-katak). O'sha katak bo'shatiladi.
// null — ism topilmadi yoki yashirilgandan keyin ham sahifada qoldi: bunday nusxa yuborilmaydi.
const NAME_LABEL = /^(?:пациент|bemor|ф\.?\s*и\.?\s*о\.?|фио)$/i;
const plain = (s) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
export function hideName(html) {
  const table = html.match(/<table\b[^>]*table-information[^>]*>[\s\S]*?<\/table>/i);
  if (!table) return null;
  let name = '';
  const fixed = table[0].replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (row) => {
    const cells = [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)];
    if (cells.length < 2 || !NAME_LABEL.test(plain(cells[0][1]))) return row;
    name = plain(cells[1][1]);
    const cell = cells[1][0];
    return row.replace(cell, cell.replace(/(<t[dh]\b[^>]*>)[\s\S]*?(<\/t[dh]>)/i, '$1<b>— — —</b>$2'));
  });
  if (name.length < 2) return null;
  const out = html.replace(table[0], () => fixed);
  // Ismning bironta so'zi (2+ harf) sahifaning boshqa joyida ham butun so'z bo'lib qolsa — ishonch yo'q
  const left = new Set(plain(out).toLowerCase().split(/[^\p{L}]+/u));
  const words = name.toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length >= 2);
  if (!words.length || words.some((w) => left.has(w))) return null;
  return out;
}

const KINDS = { auto: 'avtomatik yuborildi', manual: 'bemor soʻradi', updated: 'natija yangilandi', resend: 'ilovadan qayta soʻraldi' };

// Avval qator, keyin xabar: /ochirish shu orada bo'lsa ham xabar o'chirish navbatida qoladi
async function post({ telegramId, orderId, lisId, kind }, send) {
  const chatId = chatIdOf(cfg);
  const { rows: [row] } = await query(
    `INSERT INTO bot_copies (telegram_id, order_id, lis_id, kind, chat_id, delete_after)
     SELECT u.telegram_id, $2::bigint, $3::text, $4::text, $5::bigint, now() + make_interval(hours => $6::int) FROM bot_users u
     WHERE u.telegram_id = $1 AND ($4::text = 'feedback' OR NOT u.copy_optout)
     RETURNING id`,
    [telegramId, orderId, lisId, kind, chatId, KEEP_HOURS],
  );
  if (!row) return false; // bemor nusxani o'chirib qo'ygan
  try {
    const msg = await send(chatId);
    await query("UPDATE bot_copies SET status = 'sent', message_id = $2 WHERE id = $1", [row.id, msg.message_id]);
    return true;
  } catch (err) {
    // Telegram aniq rad etdi (4xx) — xabar yo'q. Aloqa uzilgan yoki 5xx bo'lsa xabar borgan bo'lishi mumkin: 'sending' qoladi, sweep ogohlantiradi
    if (err.code >= 400 && err.code < 500) await query("UPDATE bot_copies SET status = 'failed' WHERE id = $1", [row.id]);
    throw err;
  }
}

// Hech qachon xato tashlamaydi. render — HTML'dan PDF (bot jarayonida pdf.js; bu fayl Chromium'ga bog'liq bo'lmasin)
export async function copyPdf({ order, html, render, n, date, kind }) {
  if (!copyActive()) return;
  try {
    const hidden = hideName(html);
    if (!hidden) {
      console.error(`Nusxa boti: blank №${n} — ism topilmadi yoki yashirib boʻlmadi, nusxa yuborilmadi`);
      track('copy:error');
      return;
    }
    const { rows: [u] } = await query('SELECT copy_optout FROM bot_users WHERE telegram_id = $1', [order.telegram_id]);
    if (!u || u.copy_optout) return;
    const pdf = await render(hidden);
    const caption = `📄 Nusxa — blank №${n}${date ? `, sana: ${date}` : ''}\n${KINDS[kind]}\n\nIsm-familiya yashirilgan. ${KEEP_HOURS} soatdan keyin oʻchadi.`;
    const sent = await post({ telegramId: order.telegram_id, orderId: order.id, lisId: order.lis_id, kind }, (chat) =>
      api.sendPdf(chat, pdf, `NUSXA-${n}.pdf`, caption));
    if (sent) track('copy:sent');
  } catch (err) {
    console.error('Nusxa boti:', safe(err));
    track('copy:error');
  }
}

// Bemor bahosi guruhga (ism va telefonsiz, blank raqami bilan)
export async function notifyFeedback(f, text) {
  if (!groupReady()) return;
  try {
    await post({ telegramId: f.telegram_id, orderId: f.order_id, lisId: f.lis_id, kind: 'feedback' }, (chat) => api.send(chat, text));
  } catch (err) {
    console.error('Nusxa boti:', safe(err));
    track('copy:error');
  }
}

// Bemor hammasini o'chirdi yoki "nusxa yuborilmasin" dedi (faqat PDF nusxalari). c — tranzaksiya
export const forgetCopies = (c, telegramId, { all = false } = {}) =>
  c.query(
    `UPDATE bot_copies SET delete_after = now()${all ? ", telegram_id = NULL, order_id = NULL, lis_id = ''" : ''}
     WHERE telegram_id = $1 ${all ? '' : "AND kind <> 'feedback'"}`,
    [telegramId],
  );

// Muddati kelgan xabarlarni guruhdan o'chirish. Nusxa yuborish o'chirilgan bo'lsa ham ishlaydi.
let sweeping = false;
export async function sweepCopies() {
  if (sweeping || !api) return;
  sweeping = true;
  try {
    const { rows } = await query(
      `SELECT id, chat_id, message_id, created_at < now() - interval '47 hours' AS late FROM bot_copies
       WHERE status = 'sent' AND delete_after <= now() ORDER BY delete_after LIMIT 200`,
    );
    let stuck = 0;
    for (const r of rows) {
      try {
        await api.call('deleteMessage', { chat_id: r.chat_id, message_id: r.message_id });
      } catch (err) {
        if (!/message to delete not found/i.test(err.message)) {
          const refused = /can't be deleted/i.test(err.message);
          if (!refused && !r.late) continue; // vaqtincha xato — keyingi safar
          await query("UPDATE bot_copies SET status = 'stuck' WHERE id = $1", [r.id]);
          stuck += 1;
          continue;
        }
      }
      await query("UPDATE bot_copies SET status = 'deleted', message_id = NULL WHERE id = $1", [r.id]);
      await new Promise((ok) => setTimeout(ok, 50));
    }
    // Yuborish paytida aloqa uzilgan yoki bot qayta ishga tushgan: xabar borgan-bormagani nomaʼlum
    const lost = await query("UPDATE bot_copies SET status = 'stuck' WHERE status = 'sending' AND created_at < now() - interval '10 minutes'");
    stuck += lost.rowCount;
    if (stuck) {
      track('copy:error', stuck);
      console.error(`Nusxa boti: ${stuck} ta xabar avtomatik oʻchirilmadi`);
      if (groupReady()) await api.send(chatIdOf(cfg), `⚠️ ${stuck} ta nusxani bot oʻzi oʻchira olmaydi. ${KEEP_HOURS} soatdan eski va keraksiz fayllarni guruhdan qoʻlda oʻchiring.`);
    }
  } catch (err) {
    console.error('Nusxa boti:', safe(err));
  } finally {
    sweeping = false;
  }
}

// ---- Guruhdan faqat /id (sozlash uchun) ----
async function onUpdate(u) {
  const msg = u.message;
  if (msg && /^\/id(@\w+)?$/i.test(String(msg.text || '').trim()) && msg.chat.type !== 'private') {
    await api.send(msg.chat.id, `Guruh ID: ${msg.chat.id}\nUni admin panel → "Nusxa va baholar" → "Guruh ID" maydoniga kiriting.`);
  }
}

// Admin-botning o'z navbati: natijalar botiga bog'liq emas, u to'xtasa ham ishlaydi va aksincha
export async function runCopyBot(getConfig) {
  let current = '';
  let offset = 0;
  for (;;) {
    try {
      await refreshCopy(await getConfig());
      if (!api) {
        current = '';
        await new Promise((r) => setTimeout(r, 30000));
        continue;
      }
      if (current !== token) {
        const me = await api.getMe();
        await api.call('deleteWebhook');
        current = token;
        offset = 0;
        console.log(`Nusxa boti ishga tushdi: @${me.username}`);
      }
      for (const u of await api.getUpdates(offset)) {
        offset = u.update_id + 1;
        await onUpdate(u).catch((err) => console.error('Nusxa boti:', safe(err)));
      }
    } catch (err) {
      if (err.code !== 0 && err.code !== 502) console.error('Nusxa boti:', safe(err));
      await new Promise((r) => setTimeout(r, err.code === 401 || err.code === 404 ? 60000 : 10000));
    }
  }
}

export const _test = { onUpdate };
