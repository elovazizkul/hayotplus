// Diktovka: xodim tahlillar ro'yxatini aytadi, brauzer ovozni yozib yuboradi, server OpenAI'ga
// (gpt-4o-mini-transcribe) narxlar ro'yxatidagi nomlar bilan birga beradi — nomlarni to'g'ri yozadi.
// Ovoz saqlanmaydi va logga yozilmaydi. Kalit bo'lmasa yoki xato bo'lsa, brauzer telefonning
// bepul ovoz aniqlashiga qaytadi. Sozlamalar: admin panel "Diktovka (ovoz)".

import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { query } from './db.js';
import { getConfig } from './settings.js';
import { rateLimit } from './security.js';
import { currentContent } from './content.js';
import { track } from './stats.js';

const TODAY = `(now() AT TIME ZONE 'Asia/Tashkent')::date`;
const MIN_BYTES = 1500; // undan kichik — bo'sh yozuv
const MAX_PROMPT = 4000;

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function sttReady(cfg) {
  return cfg['stt.enabled'] === 'true' && Boolean(cfg['stt.api_key']);
}

// Fayl turi baytlardan: brauzerlar har xil yozadi (Chrome — webm, Safari — mp4, Firefox — ogg)
function audioExt(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return 'webm';
  if (buf.toString('latin1', 4, 8) === 'ftyp') return 'mp4';
  if (buf.toString('latin1', 0, 4) === 'OggS') return 'ogg';
  if (buf.toString('latin1', 0, 4) === 'RIFF') return 'wav';
  return null;
}

// Narxlar ro'yxatidagi ruscha nomlar va kirillcha qisqartmalar ("ТТГ", "АМГ", "ОАК") — model shu so'zlarni kutadi
const isAbbr = (w) => w.length >= 2 && w.length <= 10 && /^[А-ЯЁ0-9][А-ЯЁа-яё0-9 -]*$/.test(w) && /[А-ЯЁ]{2}/.test(w);

export function vocabulary(tests) {
  const abbr = new Set();
  const names = new Set();
  for (const t of tests) {
    const ru = String(t.name?.ru ?? '').replace(/\s+/g, ' ').trim();
    // "Общий анализ крови (ОАК) 24 параметра + СОЭ" → "Общий анализ крови" + "ОАК"
    const head = ru.split(/\s*[(:+]/)[0].trim();
    if (head.length >= 2) names.add(head);
    for (const m of ru.matchAll(/\(([^)]{2,12})\)/g)) if (isAbbr(m[1].trim())) abbr.add(m[1].trim());
    for (const k of String(t.keywords ?? '').split(/[,;]/)) if (isAbbr(k.trim())) abbr.add(k.trim());
  }
  const words = [...abbr, ...[...names].filter((n) => !abbr.has(n))];
  let out = 'Диктовка списка лабораторных анализов через запятую. Названия анализов: ';
  for (const w of words) {
    if (out.length + w.length + 2 > MAX_PROMPT) break;
    out += `${w}, `;
  }
  return out.replace(/, $/, '.');
}

export async function transcribe({ apiKey, model, audio, ext, lang, prompt, timeoutMs = 45000 }) {
  const fd = new FormData();
  fd.append('file', new Blob([audio], { type: ext === 'mp4' ? 'audio/mp4' : `audio/${ext}` }), `audio.${ext}`);
  fd.append('model', model);
  if (lang) fd.append('language', lang);
  if (prompt) fd.append('prompt', prompt);
  fd.append('response_format', 'json');
  const r = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { authorization: `Bearer ${apiKey}` },
    body: fd,
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = await r.json().catch(() => null);
  if (!r.ok) return { error: `OpenAI ${r.status}: ${data?.error?.message || ''}`.trim() };
  return { text: String(data?.text ?? '') };
}

const router = Router();

router.get('/', wrap(async (req, res) => {
  const cfg = await getConfig();
  res.setHeader('Cache-Control', 'no-store');
  res.json({ enabled: sttReady(cfg) });
}));

router.post('/', rateLimit({ windowMs: 60000, max: 12 }), wrap(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const cfg = await getConfig();
  if (!sttReady(cfg)) return res.status(503).json({ error: 'disabled' });

  const audio = Buffer.isBuffer(req.body) ? req.body : null;
  const ext = audio && audioExt(audio);
  if (!audio || audio.length < MIN_BYTES || !ext) return res.status(400).json({ error: 'bad_audio' });

  // Sayt bo'yicha kunlik chegara — OpenAI'ga ketgan barcha so'rovlar (xarajat kafolati)
  const daily = Math.max(Number(cfg['stt.daily_limit']) || 0, 0);
  const { rows } = await query(`SELECT count(*)::int AS n FROM visit_marks WHERE day = ${TODAY} AND scope = 'stt-call'`);
  if (rows[0].n >= daily) {
    track('stt:limit');
    return res.status(429).json({ error: 'site_limit' });
  }
  await query(`INSERT INTO visit_marks (day, scope, mark) VALUES (${TODAY}, 'stt-call', $1) ON CONFLICT DO NOTHING`, [randomUUID()]);

  const lang = req.query.lang === 'uz' ? 'uz' : 'ru';
  const r = await transcribe({
    apiKey: cfg['stt.api_key'],
    model: cfg['stt.model'] || 'gpt-4o-mini-transcribe',
    audio,
    ext,
    lang,
    prompt: vocabulary(currentContent()?.tests ?? []),
  }).catch((err) => ({ error: err.name === 'TimeoutError' ? 'OpenAI: vaqt tugadi' : `OpenAI: ${err.message}` }));
  if (r.error) {
    console.error('STT:', r.error); // ovoz va matn logga yozilmaydi
    track('stt:error');
    return res.status(502).json({ error: 'stt_unavailable' });
  }
  track('stt:ok');
  res.json({ text: r.text.replace(/\s+/g, ' ').trim().slice(0, 2000) });
}));

export default router;
