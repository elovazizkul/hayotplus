// Tashriflar va AI izoh hisoblagichi — tashqi xizmatlarsiz (Google Analytics va h.k. yo'q), cookie'siz.
// Noyob tashrif buyuruvchi: IP + brauzer + kun → HMAC iz. Iz faqat shu kun uchun kerak, 2 kundan keyin o'chadi.

import { createHmac } from 'node:crypto';
import { query } from './db.js';

const TODAY = `(now() AT TIME ZONE 'Asia/Tashkent')::date`;
const BOT = /(?<!cu)bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegrambot|curl|wget|python|headless|lighthouse|monitor/i;

// Hisoblagichni oshiradi. Xato bo'lsa sayt ishlashi to'xtamasin — faqat logga yoziladi.
export function track(metric, n = 1) {
  query(
    `INSERT INTO daily_stats (day, metric, count) VALUES (${TODAY}, $1, $2)
     ON CONFLICT (day, metric) DO UPDATE SET count = daily_stats.count + EXCLUDED.count`,
    [metric, n],
  ).catch((err) => console.error('Stats:', err.message));
}

// Bu kun shu odam birinchi marta keldimi? (scope: 'site' yoki sahifa nomi)
async function firstToday(scope, mark) {
  const r = await query(`INSERT INTO visit_marks (day, scope, mark) VALUES (${TODAY}, $1, $2) ON CONFLICT DO NOTHING`, [scope, mark]);
  return r.rowCount === 1;
}

// Faqat haqiqiy domendagi ochilishlar sanaladi (IP-manzil orqali kirganlar — asosan skanerlar)
const SITE_HOSTS = new Set(['hayotplus.uz', 'www.hayotplus.uz']);
const PAGES = new Set(['home', 'natija']);

const hostOf = (url) => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
};

// Server sahifa berdi: odam ham, robot ham (texnik so'rovlar bilan birga). Robotlar = open - human.
export const trackOpen = (page) => track(`open:${page}`);

// Sahifa brauzerda haqiqatan ochildi (src/visit.js yuboradi) — odam deb hisoblanadi.
export function trackHuman(req, page) {
  const ua = String(req.headers['user-agent'] || '');
  if (!PAGES.has(page) || !ua || BOT.test(ua)) return false;
  if (!SITE_HOSTS.has(req.hostname) || !SITE_HOSTS.has(hostOf(req.headers.origin))) return false;
  track(`human:${page}`);
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Tashkent' });
  const mark = createHmac('sha256', process.env.APP_SECRET).update(`${day}|${req.ip}|${ua}`).digest('base64url').slice(0, 22);
  firstToday('human', mark)
    .then((first) => first && track('human:uniq'))
    .catch((err) => console.error('Stats:', err.message));
  return true;
}

export function purgeVisitMarks() {
  return query(`DELETE FROM visit_marks WHERE day < ${TODAY} - 1`);
}

export const METRICS = [
  'human:uniq', 'human:home', 'human:natija', 'open:home', 'open:natija',
  'view:home', 'uniq:site', 'uniq:home', 'view:natija', 'uniq:natija', // eski usul (robotlar bilan), endi yozilmaydi
  'results:ok', 'results:notfound', 'results:pending', 'ai:new', 'ai:cached', 'ai:error', 'ai:limit',
  'bot:link', 'bot:start', 'bot:pdf', 'bot:auto', 'bot:updated', 'bot:operator', 'bot:expired', 'bot:pending', 'bot:error',
  'copy:sent', 'copy:error', 'bot:guide', 'fb:asked', 'fb:answer',
  'lab:rows', 'bot:deleted', 'bot:summary', 'bot:remind', 'bot:report',
  'rx:ok', 'rx:empty', 'rx:items', 'rx:unmatched', 'rx:limit', 'rx:error',
];

// Oxirgi `days` kun: har kun bo'yicha qatorlar + bugun / 7 / 30 kun / jami yig'indilar
export async function siteStats(days = 30) {
  const d = Math.min(Math.max(Number(days) || 30, 1), 365);
  const { rows } = await query(
    `SELECT to_char(g.day, 'YYYY-MM-DD') AS day, s.metric, s.count
     FROM generate_series(${TODAY} - ($1::int - 1), ${TODAY}, interval '1 day') AS g(day)
     LEFT JOIN daily_stats s ON s.day = g.day::date
     ORDER BY g.day`,
    [d],
  );
  const byDay = new Map();
  for (const r of rows) {
    if (!byDay.has(r.day)) byDay.set(r.day, { day: r.day });
    if (r.metric) byDay.get(r.day)[r.metric] = r.count;
  }
  const totals = await query(
    `SELECT metric,
            sum(count) FILTER (WHERE day = ${TODAY}) AS today,
            sum(count) FILTER (WHERE day > ${TODAY} - 7) AS week,
            sum(count) FILTER (WHERE day > ${TODAY} - 30) AS month,
            sum(count) AS total
     FROM daily_stats GROUP BY metric`,
  );
  const sums = {};
  for (const r of totals.rows) sums[r.metric] = { today: Number(r.today) || 0, week: Number(r.week) || 0, month: Number(r.month) || 0, total: Number(r.total) || 0 };
  return { days: [...byDay.values()], totals: sums, metrics: METRICS };
}
