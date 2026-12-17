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

// Qavs ichidagi va tashqarisidagi qism alohida ham solishtiriladi: "Антимюллеров гормон (АМГ)" = "АМГ".
// Faqat usul nomi bo'lgan qism ("(ИФА)", "(ИХЛА)", "(экспресс)") solishtirilmaydi: aks holda
// "Антитела к аскаридам (ИФА)" = "Антитела к вирусу гепатита D (ИФА)" bo'lib qoladi.
const METHOD_PIECE = new Set(['ifa', 'ixla', 'ekspress', 'ptsr', 'ifa ixla', 'kolichestvennii', 'kachestvennii']);
function parts(name) {
  const s = String(name ?? '');
  const inner = [...s.matchAll(/\(([^)]*)\)/g)].map((m) => m[1]);
  const base = s.replace(/\([^)]*\)/g, ' ');
  return { full: norm(s), pieces: [base, ...inner].map(norm).filter((p) => p && !METHOD_PIECE.has(p)) };
}

// So'z o'zaklari bir xil bo'lsa (kelishik qo'shimchasi farq qiladi): "аскаридам" = "аскариды"
const stemKey = (s) => [...new Set(tokens(s))].sort().join(' ');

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
    // Vergul bilan ajratilgan har bir ibora — qisqartma/sinonim. Bitta so'z (vergulsiz) ham hisoblanadi;
    // eski "uqt oak cbc" kabi qiymat bitta zararsiz ibora bo'lib qoladi.
    const aliases = String(t.keywords ?? '').split(/[,;]/).map(norm).filter(Boolean);
    // Bo'sh joysiz ko'rinish: diktovka "т 4 свободный", "т т г" deb yozadi
    const compact = new Set([...full, ...aliases].map((x) => x.replace(/ /g, '')));
    const words = new Set([...names, ...aliases].flatMap(tokens));
    const stems = new Set([...aliases, ...names].map(stemKey).filter(Boolean));
    return { id: t.id, full, pieces, aliases: new Set(aliases), compact, words, stems, toks: new Set(tokens(names[0])) };
  });
}

// Bitta so'z uchun eng yaxshi moslik. null — topilmadi yoki ikki tahlil teng (masalan IgM/IgG yozilmagan)
// strict: so'rovdagi har bir so'z tahlil nomida bo'lsin (ro'yxatni bo'laklashda ortiqcha so'z yutilmasin)
function score(entry, q, strict) {
  if (entry.full.has(q.full)) return 110;
  if (entry.aliases.has(q.full)) return 105;
  if (q.compact && entry.compact.has(q.compact)) return 104;
  if (q.pieces.some((p) => entry.full.has(p) || entry.aliases.has(p))) return 100;
  if (q.pieces.some((p) => entry.pieces.has(p))) return 95;
  if (!strict && q.stem && entry.stems.has(q.stem)) return 93; // faqat surat: diktovkada so'zlarni yutib yuboradi
  // So'zlar bo'yicha: biri ikkinchisining ichida bo'lsin va umumiy so'zlar yarmidan ko'p
  const qt = q.toks;
  if (!qt.size || !entry.toks.size) return 0;
  let common = 0;
  for (const w of qt) if (entry.toks.has(w)) common += 1;
  const subset = strict ? common === qt.size : common === qt.size || common === entry.toks.size;
  const jaccard = common / (qt.size + entry.toks.size - common);
  return subset && jaccard > 0.5 ? Math.round(jaccard * 90) : 0;
}

function best(index, text, strict) {
  const p = parts(text);
  const q = { full: p.full, pieces: p.pieces, compact: p.full.replace(/ /g, ''), stem: stemKey(text), toks: new Set(tokens(text)) };
  let b = { id: null, score: 0, tie: false, ids: [], within: [] };
  for (const e of index) {
    // so'rovning hamma so'zlari shu tahlil nomida bor ("микоплазма" → Микоплазма IgM, Микоплазма IgG)
    if (strict && q.toks.size && [...q.toks].every((w) => e.toks.has(w))) b.within.push(e.id);
    const s = score(e, q, strict);
    if (s > b.score) b = { ...b, id: e.id, score: s, tie: false, ids: [e.id] };
    else if (s && s === b.score && e.id !== b.id) {
      b.tie = true;
      b.ids.push(e.id);
    }
  }
  return b;
}

// Topilmagan so'z uchun taklif: shu so'z (boshi) uchraydigan tahlillar
function suggest(index, text, limit = 4) {
  const qt = tokens(text).filter((w) => w.length >= 3);
  if (!qt.length) return [];
  return index
    .map((e) => ({ id: e.id, n: qt.filter((w) => e.words.has(w)).length }))
    .filter((x) => x.n)
    .sort((a, b) => b.n - a.n)
    .slice(0, limit)
    .map((x) => x.id);
}

// Harflarni aytib diktovka qilinganda: "тэтэгэ" → "ттг", "а эм гэ" → "а м г"
const LETTERS = {
  тэ: 'т', гэ: 'г', эм: 'м', эф: 'ф', эс: 'с', эль: 'л', эл: 'л', пэ: 'п', вэ: 'в', дэ: 'д', бэ: 'б', ка: 'к',
  эн: 'н', эр: 'р', ха: 'х', це: 'ц', зэ: 'з', жэ: 'ж', а: 'а', о: 'о', у: 'у', е: 'е',
};
const SYLL = new RegExp(`^(?:${Object.keys(LETTERS).sort((a, b) => b.length - a.length).join('|')})+$`);
const spell = (w) => {
  const s = w.toLowerCase();
  return SYLL.test(s) ? s.replace(new RegExp(Object.keys(LETTERS).sort((a, b) => b.length - a.length).join('|'), 'g'), (m) => LETTERS[m]) : w;
};

// Usul/umumiy so'zlar: "ИФА на аскариды" = "аскариды". Faqat hech narsa topilmaganda olib tashlanadi.
const METHOD = new Set(['ifa', 'analiz', 'issledovanie', 'opredelenie', 'antitela', 'at']);
const stripMethod = (text) => norm(text).split(' ').filter((w) => w && !METHOD.has(w) && !STOP.has(w)).join(' ');

function pick(index, texts) {
  let b = { id: null, score: 0, tie: false };
  for (const text of texts) {
    if (!String(text ?? '').trim()) continue;
    const cur = best(index, text, false);
    if (cur.score > b.score) b = cur;
    else if (cur.score && cur.score === b.score && cur.id !== b.id) b.tie = true;
    if (b.score >= 95 && !b.tie) break; // birinchi matn (AI bergan to'liq nom) yetarli
  }
  return b.score && !b.tie ? b.id : null;
}

export function matchTest(index, ...texts) {
  const id = pick(index, texts);
  if (id) return id;
  const cleaned = texts.map(stripMethod).filter((t, i) => t && t !== norm(texts[i]));
  return cleaned.length ? pick(index, cleaned) : null;
}

// --- Diktovka / yozilgan ro'yxat: "ТТГ т4 свободный пролактин и глюкоза" → tahlillar ---
// Vergul bo'lmasa ham ishlaydi: har joydan eng uzun mos keladigan so'zlar to'plami olinadi.

const NUMS = {
  bir: '1', один: '1', ikki: '2', два: '2', uch: '3', три: '3', tort: '4', четыре: '4', besh: '5', пять: '5',
  olti: '6', шесть: '6', семь: '7', восемь: '8', девять: '9', десять: '10', двенадцать: '12',
};
// Faqat shu so'zlardan iborat topilmagan bo'lak ko'rsatilmaydi ("анализ на", "нужно сдать")
const FILLER = new Set(
  ['анализ', 'анализы', 'анализов', 'на', 'нужно', 'надо', 'сдать', 'сделать', 'и', 'а', 'также', 'ещё', 'еще', 'кровь',
    'tahlil', 'tahlili', 'tahlillar', 'kerak', 'topshirish', 'va', 'ham', 'yana', 'тахлил', 'керак'].map(norm),
);
const JOINERS = /\s+(?:и|ва|va|плюс|ещё|еще|также|hamda|yana)\s+/gi;
const MAX_SPAN = 6;

export function parseList(index, text) {
  const out = [];
  const chunks = String(text ?? '')
    .replace(JOINERS, ',')
    .split(/[,;\n\r•]+|\.\s+|\.$/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const chunk of chunks) {
    const words = chunk
      .split(/\s+/)
      .map((w) => NUMS[w.toLowerCase().replace(/[ʻʼ‘’`'´.]/g, '')] ?? w)
      .filter((w) => norm(w));
    const spelled = words.map(spell);
    let unknown = [];
    const flush = () => {
      if (unknown.some((w) => !FILLER.has(norm(w)))) {
        const t = unknown.join(' ');
        out.push({ text: t, id: null, options: suggest(index, t), guess: true });
      }
      unknown = [];
    };
    for (let i = 0; i < words.length; ) {
      let hit = null;
      let choice = null; // bitta so'z ikki tahlilga teng mos (IgM / IgG) — tanlash taklif qilinadi
      for (let len = Math.min(MAX_SPAN, words.length - i); len >= 1 && !hit; len -= 1) {
        for (const src of spelled.some((w, k) => w !== words[k]) ? [words, spelled] : [words]) {
          const span = src.slice(i, i + len).join(' ');
          const b = best(index, span, true);
          if (b.score && !b.tie) {
            hit = { text: words.slice(i, i + len).join(' '), id: b.id, len };
            break;
          }
          const ids = b.tie ? b.ids : b.within;
          const filler = words.slice(i, i + len).every((w) => FILLER.has(norm(w)));
          if (!choice && !filler && ids.length && ids.length <= 6) choice = { text: words.slice(i, i + len).join(' '), ids, len };
        }
      }
      if (hit) {
        flush();
        out.push({ text: hit.text, id: hit.id });
        i += hit.len;
      } else if (choice) {
        flush();
        out.push({ text: choice.text, id: null, options: choice.ids.slice(0, 6) });
        i += choice.len;
      } else {
        unknown.push(words[i]);
        i += 1;
      }
    }
    flush();
  }
  // Bir xil tahlil ikki marta aytilsa — bittasi qoladi
  const seen = new Set();
  return out.filter((x) => !x.id || (!seen.has(x.id) && seen.add(x.id)));
}
