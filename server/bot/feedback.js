// Qayta aloqa: PDF yuborilganining ertasiga bir marta "Xizmat qanday ishladi?" — 1–5 baho va ixtiyoriy izoh.
// Javob bazaga (admin panel) va xodimlar guruhiga boradi. Bir odamdan 14 kunda ko'pi bilan bir marta so'raladi.

import { query } from '../db.js';
import { track } from '../stats.js';
import { feedbackActive, notifyFeedback } from './copy.js';
import { tashkentHour } from './schedule.js';
import { say } from './texts.js';

const FROM_HOUR = 10;
const TO_HOUR = 20;
const COMMENT_MAX = 1000;

let asking = false;
export async function askFeedback(tg, hour = tashkentHour()) {
  if (asking || !tg || !feedbackActive() || hour < FROM_HOUR || hour >= TO_HOUR) return;
  asking = true;
  try {
    const { rows } = await query(
      `SELECT DISTINCT ON (o.telegram_id) o.id, o.telegram_id, o.lis_id, u.lang
       FROM bot_orders o JOIN bot_users u USING (telegram_id)
       WHERE o.status = 'delivered' AND u.consent_at IS NOT NULL
         AND (o.delivered_at AT TIME ZONE 'Asia/Tashkent')::date < (now() AT TIME ZONE 'Asia/Tashkent')::date
         AND o.delivered_at > now() - interval '3 days'
         AND NOT EXISTS (SELECT 1 FROM bot_feedback f WHERE f.telegram_id = o.telegram_id AND f.created_at > now() - interval '14 days')
         AND NOT EXISTS (SELECT 1 FROM bot_feedback f WHERE f.order_id = o.id)
       ORDER BY o.telegram_id, o.delivered_at DESC LIMIT 50`,
    );
    for (const o of rows) {
      const { rows: [f] } = await query(
        'INSERT INTO bot_feedback (telegram_id, order_id, lis_id) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING RETURNING id',
        [o.telegram_id, o.id, o.lis_id],
      );
      if (!f) continue;
      try {
        await tg.send(o.telegram_id, say('fbAsk', o.lang, { n: o.lis_id }), [[1, 2, 3, 4, 5].map((r) => ({ text: `${r} ⭐`, callback_data: `fb:${f.id}:${r}` }))]);
        track('fb:asked');
      } catch (err) {
        console.error('Bot feedback:', err.message);
        // 403 — bloklagan: qayta so'ralmaydi. Aniq rad etilgan boshqa xatoda keyinroq qayta urinamiz.
        if (err.code >= 400 && err.code < 500 && err.code !== 403) await query('DELETE FROM bot_feedback WHERE id = $1', [f.id]);
      }
      await new Promise((r) => setTimeout(r, 100));
    }
  } finally {
    asking = false;
  }
}

// fb:<id>:<1-5> — true: bu tugma shu yerga tegishli
export async function onFeedbackButton(tg, cb, lang, phone) {
  const m = String(cb.data || '').match(/^fb:(\d{1,18}):([1-5])$/);
  if (!m) return false;
  await tg.answer(cb.id);
  await tg.removeButtons(cb.message.chat.id, cb.message.message_id);
  const { rows: [f] } = await query(
    `UPDATE bot_feedback SET rating = $3, answered_at = now(), await_until = now() + interval '24 hours'
     WHERE id = $1 AND telegram_id = $2 AND rating IS NULL RETURNING telegram_id, order_id, lis_id, rating`,
    [m[1], cb.from.id, Number(m[2])],
  );
  if (!f) return true;
  track('fb:answer');
  await tg.send(cb.message.chat.id, say('fbComment', lang, { phone }));
  await notifyFeedback(f, `⭐ Bemor bahosi: ${f.rating}/5\nBlank №${f.lis_id}`);
  return true;
}

// Bahodan keyin yozilgan birinchi oddiy xabar — izoh. true: xabar izoh sifatida olindi
export async function onFeedbackText(tg, msg, lang) {
  const text = String(msg.text || '').trim();
  if (!text || text.startsWith('/')) return false;
  const { rows: [f] } = await query(
    `UPDATE bot_feedback SET comment = $2, await_until = NULL
     WHERE id = (SELECT id FROM bot_feedback WHERE telegram_id = $1 AND await_until > now() ORDER BY id DESC LIMIT 1)
     RETURNING telegram_id, order_id, lis_id, rating, comment`,
    [msg.from.id, text.slice(0, COMMENT_MAX)],
  );
  if (!f) return false;
  await tg.send(msg.chat.id, say('fbThanks', lang));
  await notifyFeedback(f, `💬 Bemor izohi (${f.rating}/5)\nBlank №${f.lis_id}\n\n${f.comment}`);
  return true;
}
