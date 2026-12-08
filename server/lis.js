// Laboratoriya dasturi (ToDevelop) sahifasidan tahlil natijalarini o'qish.
// QR-koddagi havola ikki xil:
//   eski (2026-12 gacha): https://hy.todevelop.ru/q/r/result?id=165134&tmpK=...  → { id, key }
//   yangi:                https://hy.uzmedical.org/result/<kod>                 → { token }
// Faqat shu manzillarga so'rov yuboriladi — boshqa saytlarni ochib bo'lmaydi.

const NEW_HOST = 'hy.uzmedical.org';
const OLD_HOST = 'hy.todevelop.ru';
export const LIS_HOSTS = [NEW_HOST, OLD_HOST];
const TOKEN = /^[A-Za-z0-9_-]{16,64}$/;

export function checkRef(id, key, token) {
  const t = String(token ?? '').trim();
  if (t) return TOKEN.test(t) ? { token: t } : null;
  const ref = { id: String(id ?? '').trim(), key: String(key ?? '').trim() };
  if (!/^\d{1,12}$/.test(ref.id) || !/^[A-Za-z0-9_-]{20,300}$/.test(ref.key)) return null;
  return ref;
}

// Saytdan kelgan so'rov: { id, key } yoki { token }
export const refFromBody = (b) => checkRef(b?.id, b?.key, b?.token);

// Bot bazasida (bot_links/bot_orders.lis_key, shifrlanadi): eski — tmpK, yangi — "t:<kod>"
export const storeKey = (ref) => (ref.token ? `t:${ref.token}` : ref.key);
export const refFromStore = (lisId, stored) =>
  String(stored || '').startsWith('t:') ? checkRef('', '', stored.slice(2)) : checkRef(lisId, stored);

// Eski havola avval eski domendan, u yopilsa — yangisidan o'qiladi (ikkalasida ham ishlaydi, 2026-12 tekshirilgan)
const lisUrls = (ref) =>
  ref.token
    ? [`https://${NEW_HOST}/result/${ref.token}`]
    : [OLD_HOST, NEW_HOST].map((h) => `https://${h}/q/r/result?id=${ref.id}&tmpK=${encodeURIComponent(ref.key)}`);

const decode = (s) =>
  s
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

const rowsOf = (tableHtml) =>
  [...tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) =>
    [...m[1].matchAll(/<t([dh])\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => ({ th: c[1].toLowerCase() === 'h', text: decode(c[2]) })),
  );

// Ustunlar sarlavha bo'yicha topiladi: ba'zi blanklarda (umumiy qon tahlili) "Аббревиатура" ustuni bor —
// tartib bo'yicha olinsa, natija o'rniga "PDW" kabi qisqartma chiqib qoladi.
const COLS = {
  abbr: /аббрев|abbrev|qisqart/i,
  value: /результат|result|natija/i,
  unit: /ед\.?\s*изм|единиц|unit|birlik/i,
  ref: /норм|refer|me.?yor/i,
};
function columnsOf(rows) {
  const head = rows.find((r) => r.some((c) => c.th));
  const idx = { name: 0, value: 1, unit: 2, ref: 3, abbr: -1 };
  if (!head) return idx;
  for (const [key, re] of Object.entries(COLS)) {
    const i = head.findIndex((c, n) => n > 0 && re.test(c.text));
    if (i > 0) idx[key] = i;
  }
  return idx;
}

// Bemor ismi va shifokor ismi olinmaydi: faqat blank raqami, sana, tug'ilgan yil va natijalar
export function parseResultsHtml(html) {
  const info = {};
  const infoTable = html.match(/<table\b[^>]*table-information[^>]*>([\s\S]*?)<\/table>/i);
  if (infoTable) {
    for (const r of rowsOf(infoTable[1])) if (r.length >= 2) info[r[0].text.toLowerCase()] = r[1].text;
  }

  const groups = [];
  let title = '';
  for (const m of html.matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>|<table\b[^>]*table-main[^>]*>([\s\S]*?)<\/table>/gi)) {
    if (m[1] !== undefined) {
      title = decode(m[1]).slice(0, 120);
      continue;
    }
    const all = rowsOf(m[2]);
    const col = columnsOf(all);
    const items = all
      .filter((r) => r.length >= 2 && !r.some((c) => c.th))
      .map((r) => ({
        name: r[col.name].text,
        value: r[col.value]?.text || '',
        unit: r[col.unit]?.text || '',
        ref: r[col.ref]?.text || '',
        ...(col.abbr > 0 && r[col.abbr]?.text ? { abbr: r[col.abbr].text } : {}),
      }))
      .filter((x) => x.name && x.value)
      .map((x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v.slice(0, 200)])));
    if (items.length) groups.push({ title, items: items.slice(0, 200) });
  }

  const date = (info['дата анализов'] || '').match(/\d{2}\.\d{2}\.\d{4}/)?.[0] || '';
  const birthYear = Number((info['год рождения'] || '').match(/\b(19|20)\d{2}\b/)?.[0]) || null;
  const testYear = Number(date.slice(6)) || new Date().getFullYear();
  const number = (html.match(/(?:№|&#8470;)\s*(?:<[^>]+>\s*)*(\d{3,})/)?.[1] || '').replace(/^0+/, '');

  return {
    number,
    date,
    age: birthYear && testYear >= birthYear ? testYear - birthYear : null,
    birthYear, // faqat bot uchun (profilni taxmin qilish); saytga yuborilmaydi
    groups: groups.slice(0, 50),
  };
}

// Natija hali tayyor bo'lmasa, sahifada: "Hurmatli <ISM>, analiz natijalari xali tayyor emas. Iltimos kutib turing."
// Sahifadan hech narsa olinmaydi (unda bemor ismi bor) — faqat "tayyor emas" ekani.
export const isPendingPage = (html) => /tayyor\s+emas|(?:ещё|еще)\s+не\s+готов/i.test(html);

// { status: 'ready', lab, html, base } — natija tayyor (base — sahifa manzili: PDF da rasm va uslublar shu yerdan)
// { status: 'pending' }          — kvitansiya haqiqiy, lekin natija hali tayyor emas
// null                            — havola noto'g'ri yoki eskirgan (laboratoriya dasturi rad etdi)
// Xato (throw)                    — laboratoriya dasturi javob bermadi
export async function fetchLis(ref) {
  const urls = lisUrls(ref);
  let r;
  let url;
  for (const [i, u] of urls.entries()) {
    url = u;
    try {
      r = await fetch(u, { redirect: 'error', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'HayotPlus-site/1.0', accept: 'text/html' } });
    } catch (err) {
      if (i === urls.length - 1) throw err; // aloqa yo'q — keyingi domenni sinaymiz
      continue;
    }
    if (r.status < 500 || i === urls.length - 1) break;
  }
  // "Topilmadi" sababi logga yoziladi (blank raqami va kalitsiz): kalit rad etildimi yoki sahifa tanilmadimi
  if (r.status === 403 || r.status === 404) {
    console.warn(`LIS: ${r.status} — havola rad etildi (kalit notoʻgʻri yoki eskirgan)`);
    return null;
  }
  if (!r.ok) throw new Error(`Laboratoriya dasturi javob bermadi: ${r.status}`);
  const html = (await r.text()).slice(0, 2_000_000);
  const lab = parseResultsHtml(html);
  if (lab.groups.length) return { status: 'ready', lab, html, base: new URL('.', url).href };
  if (isPendingPage(html)) return { status: 'pending' };
  console.warn(`LIS: sahifa tanilmadi (${html.length} belgi, jadval: ${/table-main/i.test(html) ? 'bor' : 'yoʻq'}) — parser tekshirilsin`);
  return null;
}

// Faqat tayyor natijalar (AI izohi uchun): null — topilmadi yoki hali tayyor emas
export async function fetchResults(ref) {
  const page = await fetchLis(ref);
  return page?.status === 'ready' ? page.lab : null;
}
