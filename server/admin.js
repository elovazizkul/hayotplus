// Admin panel API: /api/admin/...

import { Router } from 'express';
import { query } from './db.js';
import { refreshContent } from './content.js';
import { changePassword, login, logout, requireAdmin } from './auth.js';
import * as repo from './repo.js';
import { resources } from './resources.js';
import { getConfig, updateSettings, viewSettings } from './settings.js';
import { randomToken, rateLimit, sha256 } from './security.js';
import { askClaude } from '../api/chat.js';
import { askN8n } from './interpret.js';
import { siteStats } from './stats.js';
import { checkCopy, copyChat } from './bot/copy.js';
import { createTelegram } from './bot/telegram.js';
import { botReady, botUsername } from './bot/link.js';

const ACTOR = 'admin';
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const admin = Router();

// JSON bo'lmagan so'rovlar rad etiladi — boshqa saytdan yashirin forma yuborib bo'lmaydi
admin.use((req, res, next) => {
  if ((req.method === 'POST' || req.method === 'PUT') && !req.is('application/json')) return res.status(415).json({ error: 'JSON kerak' });
  next();
});

admin.post('/login', rateLimit({ windowMs: 5 * 60000, max: 8 }), wrap(login));
admin.use(requireAdmin);
admin.post('/logout', wrap(logout));
admin.post('/password', wrap(changePassword));

admin.get('/me', (req, res) => res.json({ ok: true }));

admin.get('/meta', (req, res) => {
  const list = Object.entries(resources).map(([name, r]) => ({
    name,
    label: r.label,
    ops: r.ops,
    sort: r.sort,
    dir: r.dir || 'asc',
    fields: r.fields,
  }));
  res.json({ resources: list });
});

admin.get('/stats', wrap(async (req, res) => {
  const cfg = await getConfig();
  const { totals } = await siteStats(1);
  const today = (...metrics) => metrics.reduce((s, m) => s + (totals[m]?.today || 0), 0);
  res.json({
    ...(await repo.stats()),
    visitorsToday: today('human:uniq'),
    aiToday: today('ai:new', 'ai:cached'),
    aiReady: Boolean(cfg['ai.api_key']) && cfg['ai.enabled'] === 'true',
    telegramReady: Boolean(cfg['telegram.bot_token'] && cfg['telegram.chat_id']),
    botReady: botReady(cfg),
    botWaiting: (await query("SELECT count(*)::int AS n FROM bot_orders WHERE status = 'pending' AND next_check_at IS NOT NULL")).rows[0].n,
    recent: (await repo.list('audit', { pageSize: 8 })).items,
  });
}));

admin.get('/site-stats', wrap(async (req, res) => res.json(await siteStats(req.query.days))));

// ---- Yozuvlar ----
admin.get('/r/:resource', wrap(async (req, res) => {
  const { q, sort, dir, page, pageSize, ...filters } = req.query;
  res.json(await repo.list(req.params.resource, { q, sort, dir, page, pageSize, filters }));
}));
admin.get('/r/:resource/:id', wrap(async (req, res) => res.json(await repo.get(req.params.resource, req.params.id))));
admin.post('/r/:resource', wrap(async (req, res) => res.status(201).json(await repo.create(req.params.resource, req.body, ACTOR))));
admin.put('/r/:resource/:id', wrap(async (req, res) => res.json(await repo.update(req.params.resource, req.params.id, req.body, ACTOR))));
admin.delete('/r/:resource/:id', wrap(async (req, res) => res.json(await repo.remove(req.params.resource, req.params.id, ACTOR))));

// ---- Sozlamalar ----
admin.get('/settings', wrap(async (req, res) => res.json({ settings: await viewSettings() })));
admin.put('/settings', wrap(async (req, res) => {
  await updateSettings(req.body, ACTOR);
  await refreshContent();
  res.json({ settings: await viewSettings() });
}));

admin.post('/test/ai', wrap(async (req, res) => {
  const cfg = await getConfig();
  if (!cfg['ai.api_key']) return res.status(400).json({ error: 'API kaliti kiritilmagan' });
  const r = await askClaude({
    apiKey: cfg['ai.api_key'],
    model: cfg['ai.model'],
    maxTokens: 30,
    system: 'Answer in one short sentence.',
    messages: [{ role: 'user', content: 'Salom! Ishlayapsanmi?' }],
    timeoutMs: 20000,
  });
  if (!r.ok) return res.status(400).json({ error: `Claude javob bermadi: ${r.error}` });
  res.json({ ok: true, reply: r.reply, model: cfg['ai.model'] });
}));

admin.post('/test/telegram', wrap(async (req, res) => {
  const cfg = await getConfig();
  if (!cfg['telegram.bot_token'] || !cfg['telegram.chat_id']) return res.status(400).json({ error: 'Token yoki Chat ID kiritilmagan' });
  const r = await fetch(`https://api.telegram.org/bot${cfg['telegram.bot_token']}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: cfg['telegram.chat_id'], text: '✅ Hayot Plus admin paneli: Telegram ulandi.' }),
  });
  if (!r.ok) {
    const data = await r.json().catch(() => null);
    return res.status(400).json({ error: `Telegram rad etdi: ${data?.description || r.status}` });
  }
  res.json({ ok: true });
}));

// Natijalar boti: token haqiqiyligi va bot nomi mosligini tekshiradi
admin.post('/test/bot', wrap(async (req, res) => {
  const cfg = await getConfig();
  if (!cfg['bot.token']) return res.status(400).json({ error: 'Bot tokeni kiritilmagan' });
  const r = await fetch(`https://api.telegram.org/bot${cfg['bot.token']}/getMe`, { signal: AbortSignal.timeout(15000) }).catch(() => null);
  const data = await r?.json().catch(() => null);
  if (!data?.ok) return res.status(400).json({ error: `Telegram tokenni rad etdi: ${data?.description || 'javob yoʻq'}` });
  const name = botUsername(cfg);
  if (name.toLowerCase() !== String(data.result.username).toLowerCase()) {
    return res.status(400).json({ error: `Token @${data.result.username} botiga tegishli, “Bot nomi” maydonida esa “${name || 'boʻsh'}”. Bir xil qiling.` });
  }
  const state = botReady(cfg) ? 'yoqilgan, saytda tugma koʻrinadi' : 'oʻchirilgan — “yoqilgan” belgisini qoʻying';
  res.json({ ok: true, reply: `@${data.result.username} — ${state}`, model: 'Telegram' });
}));

// PDF nusxalari: token alohidami, guruh yopiqmi; guruhga sinov xabari (bemor ma'lumotisiz)
admin.post('/test/copy', wrap(async (req, res) => {
  const cfg = await getConfig();
  const error = await checkCopy(cfg);
  if (error) return res.status(400).json({ error });
  const api = createTelegram(cfg['copy.token']);
  try {
    await api.send(copyChat(cfg), '✅ Hayot Plus: nusxalar shu guruhga keladi. Bu sinov xabari.');
    const me = await api.getMe();
    const state = cfg['copy.enabled'] === 'true' ? 'nusxa yuborish yoqilgan' : 'guruh mos, lekin nusxa yuborish hali yoqilmagan';
    res.json({ ok: true, reply: `@${me.username} — ${state}`, model: 'Telegram' });
  } catch (err) {
    res.status(400).json({ error: `Telegram rad etdi: ${err.message}` });
  }
}));

// Namuna natijalar bilan (bemor ma'lumotisiz) n8n ni tekshiradi
// OpenAI kaliti va model mavjudligi (pul sarflanmaydi)
admin.post('/test/stt', wrap(async (req, res) => {
  const cfg = await getConfig();
  if (!cfg['stt.api_key']) return res.status(400).json({ error: 'OpenAI kaliti kiritilmagan' });
  const model = cfg['stt.model'] || 'gpt-4o-mini-transcribe';
  const r = await fetch(`https://api.openai.com/v1/models/${encodeURIComponent(model)}`, {
    headers: { authorization: `Bearer ${cfg['stt.api_key']}` },
    signal: AbortSignal.timeout(20000),
  }).catch((err) => ({ ok: false, status: err.name === 'TimeoutError' ? 'vaqt tugadi' : err.message }));
  if (!r.ok) {
    const data = r.json ? await r.json().catch(() => null) : null;
    return res.status(400).json({ error: `OpenAI rad etdi: ${data?.error?.message || r.status}` });
  }
  res.json({ ok: true, reply: 'Kalit ishlayapti. Endi /kalkulyator sahifasida “Диктовать” tugmasini sinab koʻring.', model });
}));

admin.post('/test/interpret', wrap(async (req, res) => {
  const cfg = await getConfig();
  if (!cfg['interpret.webhook_url'] || !cfg['interpret.token']) return res.status(400).json({ error: 'n8n manzili yoki parol kiritilmagan' });
  const r = await askN8n({
    url: cfg['interpret.webhook_url'],
    token: cfg['interpret.token'],
    payload: {
      lang: 'uz',
      sex: 'f',
      age: 45,
      results: [
        { name: 'Glyukoza', value: '6.8', unit: 'mmol/l', ref: '3.9–6.1' },
        { name: 'Gemoglobin', value: '128', unit: 'g/l', ref: '120–150' },
      ],
    },
    timeoutMs: 60000,
  }).catch((err) => ({ error: err.name === 'TimeoutError' ? 'n8n javob bermadi (vaqt tugadi)' : err.message }));
  if (r.error) return res.status(400).json({ error: `${r.error}. n8n da workflow Active ekanini va parol bir xilligini tekshiring.` });
  res.json({ ok: true, reply: r.answer.summary, model: 'n8n' });
}));

// ---- MCP tokenlar ----
admin.get('/mcp-tokens', wrap(async (req, res) => {
  const { rows } = await query(
    'SELECT id, name, prefix, can_write, can_read_leads, last_used_at, revoked_at, created_at FROM mcp_tokens ORDER BY created_at DESC',
  );
  res.json({ tokens: rows });
}));

admin.post('/mcp-tokens', wrap(async (req, res) => {
  const name = String(req.body?.name ?? '').trim().slice(0, 60);
  if (!name) return res.status(400).json({ error: 'Nom kiriting' });
  const token = `hp_mcp_${randomToken()}`;
  const { rows } = await query(
    `INSERT INTO mcp_tokens (name, token_hash, prefix, can_write, can_read_leads) VALUES ($1,$2,$3,$4,$5)
     RETURNING id, name, prefix, can_write, can_read_leads, created_at`,
    [name, sha256(token), token.slice(0, 14), req.body?.can_write === true, req.body?.can_read_leads === true],
  );
  res.status(201).json({ ...rows[0], token }); // to'liq token faqat shu yerda ko'rsatiladi
}));

admin.delete('/mcp-tokens/:id', wrap(async (req, res) => {
  if (!/^\d+$/.test(req.params.id)) return res.status(400).json({ error: 'ID raqam boʻlishi kerak' });
  await query('UPDATE mcp_tokens SET revoked_at = now() WHERE id = $1 AND revoked_at IS NULL', [req.params.id]);
  res.json({ ok: true });
}));

export default admin;
