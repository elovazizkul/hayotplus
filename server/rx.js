// "Yo'llanmani suratga olish": bemor shifokor yozgan yo'llanmani suratga oladi, AI (Claude) undagi
// tahlillarni o'qiydi, server ularni narxlar ro'yxatidan topadi (rx-match.js).
// Surat hech qayerda saqlanmaydi va logga yozilmaydi. Cheklovlar admin panelda ("Yoʻllanma surati").

import { createHmac } from 'node:crypto';
import { Router } from 'express';
import { query } from './db.js';
import { getConfig } from './settings.js';
import { rateLimit } from './security.js';
import { currentContent } from './content.js';
import { track } from './stats.js';
import { buildIndex, matchTest } from './rx-match.js';

const TODAY = `(now() AT TIME ZONE 'Asia/Tashkent')::date`;
const MAX_IMAGE = 2_500_000; // base64 belgilar (~1.8 MB surat)
const MAX_ITEMS = 40;
const TRY_FACTOR = 3; // tahlil topilmagan suratlar bilan birga jami urinishlar — chegaradan 3 barobar
const IP_FACTOR = 10; // bitta IP (mobil operator orqali ko'p odam) — qurilma chegarasidan 10 barobar

const SYSTEM = `Ты читаешь фото направления на лабораторные анализы, написанного врачом от руки или напечатанного (русский или узбекский язык, кириллица или латиница).
Выпиши каждый назначенный анализ отдельно.
Правила:
- Если в одной строке несколько анализов ("гепатит В, С", "Т3, Т4", "ФСГ/ЛГ"), выпиши каждый отдельным пунктом: "гепатит В, С" → "HBsAg (гепатит B)" и "Антитела к гепатиту C (anti-HCV)".
- Зачёркнутое пропускай.
- ФИО, годы, даты, номера, диагнозы, подписи и печати не выписывай.
- В поле "test" пиши короткое стандартное русское название анализа, как в прайсе лаборатории, например: "Общий анализ крови", "Общий анализ мочи", "Глюкоза", "Гликированный гемоглобин (HbA1c)", "ТТГ", "Т4 свободный", "Антитела к ТПО", "Витамин D", "Антимюллеров гормон (АМГ)", "Микоплазма IgM".
- Сокращения расшифровывай, только если уверен (ан. кр. = общий анализ крови, ан. моч. = общий анализ мочи, вит Д = витамин D).
- Если слово не удаётся уверенно прочитать — напиши как видишь и поставь "sure": false. Не придумывай анализы, которых нет на фото.
- Если неразборчивое слово можно прочитать как два разных анализа — выбери более вероятный и поставь "sure": false. Особенно часто путают "глюкоза" и "гликогемоглобин": в рукописи они похожи; врачи чаще пишут "глюкоза", а гликированный гемоглобин обычно пишут как "HbA1c" или "гликир. гемоглобин". Если сомневаешься между ними — "sure": false.
- Если на фото нет направления на анализы — верни пустой список.
Ответ — только JSON без пояснений:
{"items":[{"written":"как написано","test":"название анализа","sure":true}]}`;

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const str = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Tashkent' });
const mark = (kind, value) =>
  createHmac('sha256', process.env.APP_SECRET).update(`rx|${today()}|${kind}|${value}`).digest('base64url').slice(0, 22);

export function rxReady(cfg) {
  return cfg['rx.enabled'] === 'true' && Boolean(cfg['ai.api_key']);
}

// Bitta "o'rin" egallaydi: mark#1, mark#2 … mark#limit. Hammasi band bo'lsa — false.
// visit_marks jadvali 2 kundan keyin o'zi tozalanadi (stats.js).
async function takeSlot(scope, m, limit) {
  for (let i = 1; i <= limit; i += 1) {
    const r = await query(
      `INSERT INTO visit_marks (day, scope, mark) VALUES (${TODAY}, $1, $2) ON CONFLICT DO NOTHING`,
      [scope, `${m}#${i}`],
    );
    if (r.rowCount === 1) return `${m}#${i}`;
  }
  return null;
}
const freeSlot = (scope, m) => query(`DELETE FROM visit_marks WHERE day = ${TODAY} AND scope = $1 AND mark = $2`, [scope, m]);

async function countToday(scope) {
  const r = await query(`SELECT count(*)::int AS n FROM visit_marks WHERE day = ${TODAY} AND scope = $1`, [scope]);
  return r.rows[0].n;
}

async function askVision({ apiKey, model, image }) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model,
      max_tokens: 4000,
      output_config: { effort: 'low' },
      system: SYSTEM,
      messages: [{
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } },
          { type: 'text', text: 'Выпиши анализы с этого направления.' },
        ],
      }],
    }),
    signal: AbortSignal.timeout(60000),
  });
  const data = await r.json().catch(() => null);
  if (!r.ok) return { error: `Claude ${r.status}: ${data?.error?.message || ''}`.trim() };
  if (data?.stop_reason === 'refusal') return { error: 'Claude: refusal' };
  const text = (data?.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  let items;
  try {
    items = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)).items;
  } catch {
    return { error: 'Claude: JSON emas' };
  }
  if (!Array.isArray(items)) return { error: 'Claude: items yoʻq' };
  return { items, usage: data.usage };
}

const router = Router();

// Tugma ko'rinsinmi va bugun yana nechta surat mumkin
router.get('/', wrap(async (req, res) => {
  const cfg = await getConfig();
  res.setHeader('Cache-Control', 'no-store');
  res.json({ enabled: rxReady(cfg), perDay: Math.max(Number(cfg['rx.per_device']) || 0, 0) });
}));

router.post('/', rateLimit({ windowMs: 60000, max: 5 }), wrap(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const cfg = await getConfig();
  if (!rxReady(cfg)) return res.status(503).json({ error: 'disabled' });

  const image = String(req.body?.image ?? '');
  if (!image || image.length > MAX_IMAGE || !/^[A-Za-z0-9+/=]+$/.test(image) || !image.startsWith('/9j/')) {
    return res.status(400).json({ error: 'bad_image' }); // faqat JPEG (brauzer o'zi kichraytirib yuboradi)
  }
  const device = /^[A-Za-z0-9-]{16,64}$/.test(req.body?.device ?? '') ? req.body.device : `ip:${req.ip}|${req.headers['user-agent'] || ''}`;

  // 1) Sayt bo'yicha kunlik chegara — AI'ga ketgan barcha so'rovlar (xarajat kafolati)
  const daily = Math.max(Number(cfg['rx.daily_limit']) || 0, 0);
  if ((await countToday('rx-call')) >= daily) {
    track('rx:limit');
    return res.status(429).json({ error: 'site_limit' });
  }
  // 2) Bitta qurilma uchun kunlik chegara: muvaffaqiyatli suratlar (rx-dev) va jami urinishlar (rx-try,
  //    tahlil topilmagan suratlar ham — cheksiz qayta yuborib bo'lmasin). Bitta IP — 10 barobar ko'p.
  const perDevice = Math.max(Number(cfg['rx.per_device']) || 0, 0);
  const devMark = mark('dev', device);
  const slots = [];
  const release = () => Promise.all(slots.map(([s, m]) => freeSlot(s, m)));
  for (const [scope, m, limit] of [
    ['rx-dev', devMark, perDevice],
    ['rx-try', devMark, perDevice * TRY_FACTOR],
    ['rx-ip', mark('ip', req.ip), perDevice * TRY_FACTOR * IP_FACTOR],
  ]) {
    const s = await takeSlot(scope, m, limit);
    if (!s) {
      await release();
      track('rx:limit');
      return res.status(429).json({ error: 'device_limit' });
    }
    slots.push([scope, s]);
  }
  const [[, devSlot]] = slots;
  await query(`INSERT INTO visit_marks (day, scope, mark) VALUES (${TODAY}, 'rx-call', $1) ON CONFLICT DO NOTHING`, [
    `${devSlot}|${slots[1][1]}|${Date.now()}`,
  ]);

  const r = await askVision({ apiKey: cfg['ai.api_key'], model: cfg['rx.model'] || 'claude-sonnet-5-5', image })
    .catch((err) => ({ error: err.name === 'TimeoutError' ? 'Claude: vaqt tugadi' : `Claude: ${err.message}` }));
  if (r.error) {
    // Bemor aybi emas — urinish hisobga olinmaydi (sayt bo'yicha rx-call qoladi)
    await release();
    console.error('Rx:', r.error); // surat va tahlillar logga yozilmaydi
    track('rx:error');
    return res.status(502).json({ error: 'ai_unavailable' });
  }

  const index = buildIndex(currentContent()?.tests ?? []);
  const seen = new Set();
  const items = r.items.slice(0, MAX_ITEMS).map((x) => {
    const written = str(x?.written, 120);
    const name = str(x?.test, 160);
    let id = matchTest(index, name, written);
    if (id && seen.has(id)) id = 'dup';
    else if (id) seen.add(id);
    return { written, name, sure: x?.sure !== false, id };
  }).filter((x) => (x.written || x.name) && x.id !== 'dup');

  // Suratda tahlil topilmadi (xira, boshqa narsa) — surat hisobga olinmaydi, bemor qayta suratga oladi
  // (lekin rx-try / rx-ip urinishlari qoladi)
  if (!items.length) await freeSlot('rx-dev', devSlot);
  track(items.length ? 'rx:ok' : 'rx:empty');
  if (items.length) track('rx:items', items.length);
  const unmatched = items.filter((x) => !x.id).length;
  if (unmatched) track('rx:unmatched', unmatched);
  const used = Number(devSlot.split('#').pop());
  res.json({ items, left: Math.max(perDevice - used, 0) });
}));

export default router;
