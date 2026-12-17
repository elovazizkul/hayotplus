// Tahlillar ro'yxatini aytish (telefon klaviaturasidagi mikrofon) yoki yozish → narxlar va jami summa.
// AI ishlatilmaydi: so'zlar narxlar ro'yxatidan kodda topiladi (server/rx-match.js — surat bilan bir xil lug'at).
// Narxlar bo'limida (savatga qo'shish) va /kalkulyator sahifasida (xodimlar uchun, nusxa olish).
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { ui, useLang } from '../i18n.jsx';
import { tests, formatPrice } from '../data/prices.js';
import { buildIndex, parseList } from '../../server/rx-match.js';

const L = ui.prices.list;
// Brauzerning ovozni aniqlashi (Chrome — Google, Safari — Apple). Bo'lmasa — klaviatura mikrofoni.
const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

export default function ListCalc({ onAdd, page = false }) {
  const { t, lang } = useLang();
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [micNote, setMicNote] = useState(''); // 'keyboard' | 'denied' | 'error'
  const recRef = useRef(null);
  const areaRef = useRef(null);

  useEffect(() => () => recRef.current?.abort(), []);

  const dictate = () => {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    setMicNote('');
    if (!SR) {
      // Ovoz aniqlash yo'q (masalan, Telegram ichida) — klaviaturadagi mikrofonni ishlatish
      setMicNote('keyboard');
      areaRef.current?.focus();
      return;
    }
    const rec = new SR();
    rec.lang = lang === 'uz' ? 'uz-UZ' : 'ru-RU';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      let fin = '';
      let mid = '';
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        if (e.results[i].isFinal) fin += e.results[i][0].transcript;
        else mid += e.results[i][0].transcript;
      }
      setInterim(mid);
      if (fin.trim()) setText((s) => (s.trim() ? `${s.trim().replace(/,$/, '')}, ${fin.trim()}` : fin.trim()));
    };
    rec.onerror = (e) => setMicNote(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'denied' : e.error === 'no-speech' ? '' : 'error');
    rec.onend = () => {
      setListening(false);
      setInterim('');
    };
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setMicNote('keyboard');
    }
  };
  const [off, setOff] = useState(() => new Set()); // olib tashlangan tahlillar
  const [picked, setPicked] = useState({}); // "Qaysi biri?" tanlovi: matn → tahlil id
  const [copied, setCopied] = useState(false);

  const byId = useMemo(() => new Map(tests.map((x) => [x.id, x])), []);
  const index = useMemo(() => buildIndex(tests), []);
  const rows = useMemo(() => parseList(index, text), [index, text]);

  const chosen = [];
  for (const r of rows) {
    const id = r.id || picked[r.text];
    const test = id && byId.get(id);
    if (test && !off.has(id) && !chosen.includes(test)) chosen.push(test);
  }
  const total = chosen.reduce((s, x) => s + x.price, 0);

  const toggle = (id) =>
    setOff((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const clear = () => {
    setText('');
    setOff(new Set());
    setPicked({});
  };
  const addAll = () => {
    chosen.forEach((x) => onAdd({ id: x.id, name: x.name, price: x.price }));
    clear();
  };
  const copy = async () => {
    const lines = chosen.map((x, i) => `${i + 1}. ${t(x.name)} — ${formatPrice(x.price, lang)}`);
    const msg = [`${t(L.copyTitle)}:`, ...lines, `${t(L.total)}: ${formatPrice(total, lang)}`, 'Hayot Plus Med'].join('\n');
    try {
      await navigator.clipboard.writeText(msg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = msg;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const testRow = (test, heard, key) => (
    <label key={key} className="flex cursor-pointer items-start gap-3 px-3 py-3 hover:bg-surface-container-low/40">
      <input type="checkbox" checked={!off.has(test.id)} onChange={() => toggle(test.id)} className="mt-1 h-5 w-5 shrink-0 accent-primary" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold text-on-surface">{t(test.name)}</span>
        {heard && (
          <span className="text-body-sm text-on-surface-variant">
            {t(L.heard)}: «{heard}»
          </span>
        )}
      </div>
      <span className="shrink-0 font-ui font-bold text-primary">{formatPrice(test.price, lang)}</span>
    </label>
  );

  const optionButtons = (ids, heard) => (
    <div className="flex flex-wrap gap-2">
      {ids.map((id) => {
        const o = byId.get(id);
        return (
          o && (
            <button
              key={id}
              type="button"
              onClick={() => setPicked((p) => ({ ...p, [heard]: id }))}
              className="rounded-full bg-surface-container px-3 py-1.5 font-ui text-label-md text-primary hover:bg-primary hover:text-on-primary"
            >
              {t(o.name)} · {formatPrice(o.price, lang)}
            </button>
          )
        );
      })}
    </div>
  );

  return (
    <div className={`${page ? '' : 'mb-space-lg '}rounded-2xl bg-surface-container-lowest p-4 shadow-sm md:p-5`}>
      <label htmlFor="list-calc" className="mb-1 flex items-center gap-2 text-title-md font-semibold text-on-surface">
        <Icon name="mic" className="text-primary" /> {t(L.title)}
      </label>
      <p className="mb-3 text-body-sm text-on-surface-variant">{t(L.hint)}</p>
      <button
        type="button"
        onClick={dictate}
        aria-pressed={listening}
        className={`mb-3 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-ui text-label-lg shadow-sm transition-colors sm:w-auto ${
          listening ? 'animate-pulse bg-error text-on-error' : 'bg-primary text-on-primary hover:bg-primary-container'
        }`}
      >
        <Icon name={listening ? 'stop_circle' : 'mic'} size={22} /> {t(listening ? L.listening : L.dictate)}
      </button>
      {interim && <p className="mb-2 text-body-sm italic text-on-surface-variant">{interim}…</p>}
      {micNote && (
        <p className="mb-2 flex items-start gap-2 rounded-xl bg-surface-container-low px-3 py-2 text-body-sm text-on-surface" role="status">
          <Icon name="info" size={18} className="mt-px text-primary" />
          {t(micNote === 'denied' ? L.micDenied : micNote === 'keyboard' ? L.micKeyboard : L.micError)}
        </p>
      )}
      <div className="relative">
        <textarea
          ref={areaRef}
          id="list-calc"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={page ? 4 : 2}
          placeholder={t(L.placeholder)}
          className="w-full resize-y rounded-xl bg-surface-container-low px-4 py-3 pr-10 text-body-md text-on-surface shadow-inner placeholder:text-on-surface-variant/80 focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {text && (
          <button type="button" onClick={clear} className="absolute right-3 top-3 text-outline hover:text-on-surface" aria-label={t(L.clear)}>
            <Icon name="close" />
          </button>
        )}
      </div>

      {rows.length > 0 && (
        <div className="mt-3 flex flex-col gap-3">
          <div className="divide-y divide-surface-container overflow-hidden rounded-xl border border-surface-container">
            {rows.map((r, i) => {
              if (r.id) return testRow(byId.get(r.id), r.text, `${i}-${r.id}`);
              const pick = picked[r.text] && byId.get(picked[r.text]);
              if (pick) return testRow(pick, r.text, `${i}-p-${pick.id}`);
              const opts = (r.options || []).filter((o) => byId.has(o));
              return (
                <div key={`${i}-u`} className="flex items-start gap-3 bg-surface-container-low/60 px-3 py-3">
                  <Icon name="help" size={20} className="mt-0.5 shrink-0 text-outline" />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <span className="text-on-surface">
                      «{r.text}» — {t(opts.length && !r.guess ? L.choose : L.notFound)}
                    </span>
                    {opts.length > 0 && r.guess && <span className="text-body-sm text-on-surface-variant">{t(L.maybe)}</span>}
                    {opts.length > 0 && optionButtons(opts, r.text)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col">
              <span className="font-ui text-label-md text-on-surface-variant">{t(L.count, { n: chosen.length })}</span>
              <span className="font-ui text-title-md font-bold text-on-surface">
                {t(L.total)}: {formatPrice(total, lang)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {page ? (
                <button
                  type="button"
                  onClick={copy}
                  disabled={!chosen.length}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-ui text-label-lg text-on-primary hover:bg-primary-container disabled:opacity-50 sm:flex-none"
                >
                  <Icon name={copied ? 'check' : 'content_copy'} size={18} /> {t(copied ? L.copied : L.copy)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={addAll}
                  disabled={!chosen.length}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-ui text-label-lg text-on-primary hover:bg-primary-container disabled:opacity-50 sm:flex-none"
                >
                  <Icon name="add_shopping_cart" size={18} /> {t(L.add)}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
