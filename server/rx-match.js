// Yo'llanmadagi tahlil nomini narxlar ro'yxatidagi tahlilga bog'lash. AI faqat suratni o'qiydi,
// narx va tahlilni shu kod topadi (bepul). Qisqartmalar admin panelda: Tahlillar → "Qidiruv soʻzlari"
// (vergul bilan: "оак, ан кр, анализ крови").
//
// Hammasi bir xil ko'rinishga keltiriladi: kirill → lotin, kichik harf, belgilar olib tashlanadi.
// Shunda "T4 свободный" (lotin T) va "Т4 свободный" (kirill Т), "Glukoza" va "Глюкоза" bir xil bo'ladi.

const CYR = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'j', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh',
  ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h',
};
const STOP = new Set(['k', 'v', 'na', 'po', 'i', 'ili', 'dlya']);

export function norm(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/[ʻʼ‘’`'´]/g, '')
    .replace(/[а-яёўқғҳ]/g, (ch) => CYR[ch] ?? ch)
    .replace(/c/g, 's') // lotin C = kirill С ("CA 125" = "СА 125")
    .replace(/y/g, 'i')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const STEM = 5;
const tokens = (s) => norm(s).split(' ').filter((w) => w && !STOP.has(w)).map((w) => w.slice(0, STEM));

// Qavs ichidagi va tashqarisidagi qism alohida ham solishtiriladi: "Антимюллеров гормон (АМГ)" = "АМГ"
function parts(name) {
  const s = String(name ?? '');
  const inner = [...s.matchAll(/\(([^)]*)\)/g)].map((m) => m[1]);
  const base = s.replace(/\([^)]*\)/g, ' ');
  return { full: norm(s), pieces: [base, ...inner].map(norm).filter(Boolean) };
}

export function buildIndex(tests) {
  return tests.map((t) => {
    const names = [t.name?.ru, t.name?.uz].filter(Boolean);
    const full = new Set();
    const pieces = new Set();
    for (const n of names) {
      const p = parts(n);
      full.add(p.full);
      p.pieces.forEach((x) => pieces.add(x));
    }
    // Faqat vergul bilan ajratilgan iboralar qisqartma hisoblanadi (eski "uqt oak cbc" — saytdagi qidiruv uchun)
    const aliases = String(t.keywords ?? '').includes(',')
      ? String(t.keywords).split(/[,;]/).map(norm).filter(Boolean)
      : [];
    return { id: t.id, full, pieces, aliases: new Set(aliases), toks: new Set(tokens(names[0])) };
  });
}

// Bitta so'z uchun eng yaxshi moslik. null — topilmadi yoki ikki tahlil teng (masalan IgM/IgG yozilmagan)
function score(entry, q) {
  if (entry.full.has(q.full)) return 110;
  if (entry.aliases.has(q.full)) return 105;
  if (q.pieces.some((p) => entry.full.has(p) || entry.aliases.has(p))) return 100;
  if (q.pieces.some((p) => entry.pieces.has(p))) return 95;
  // So'zlar bo'yicha: biri ikkinchisining ichida bo'lsin va umumiy so'zlar yarmidan ko'p
  const qt = q.toks;
  if (!qt.size || !entry.toks.size) return 0;
  let common = 0;
  for (const w of qt) if (entry.toks.has(w)) common += 1;
  const subset = common === qt.size || common === entry.toks.size;
  const jaccard = common / (qt.size + entry.toks.size - common);
  return subset && jaccard > 0.5 ? Math.round(jaccard * 90) : 0;
}

export function matchTest(index, ...texts) {
  let best = { id: null, score: 0, tie: false };
  for (const text of texts) {
    if (!String(text ?? '').trim()) continue;
    const p = parts(text);
    const q = { full: p.full, pieces: p.pieces, toks: new Set(tokens(text)) };
    for (const e of index) {
      const s = score(e, q);
      if (s > best.score) best = { id: e.id, score: s, tie: false };
      else if (s && s === best.score && e.id !== best.id) best.tie = true;
    }
    if (best.score >= 95 && !best.tie) break; // birinchi matn (AI bergan to'liq nom) yetarli
  }
  return best.score && !best.tie ? best.id : null;
}
