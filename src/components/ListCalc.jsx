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
const getSR = () => (typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null);
// Ovozni yozib serverga (OpenAI, narxlar lug'ati bilan) yuborish — admin panelda kalit bo'lsa
const canRecord = () => typeof window !== 'undefined' && Boolean(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);
const REC_TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'];
const MAX_MS = 120000; // bitta yozuv 2 daqiqagacha
const LANG_KEY = 'hp_dictate_lang';

export default function ListCalc({ onAdd, page = false }) {
  const { t, lang } = useLang();
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [micNote, setMicNote] = useState(''); // 'keyboard' | 'denied' | 'error'
  const [secs, setSecs] = useState(0);
  // Tahlil nomlari odatda ruscha aytiladi — standart rus tili, o'zbekcha tanlansa eslab qolinadi
  const [speech, setSpeech] = useState(() => {
    try {
      return localStorage.getItem(LANG_KEY) || 'ru';
    } catch {
      return 'ru';
    }
  });
  const recRef = useRef(null);
  const areaRef = useRef(null);
  const wantRef = useRef(false); // xodim "to'xtatish"ni bosmaguncha qayta ishga tushiriladi
  const startRef = useRef(0);
  const timerRef = useRef(null);
  const indexRef = useRef(null);
  const quickRef = useRef(0);
  const mediaRef = useRef(null); // MediaRecorder (server orqali aniqlash)
  const cancelRef = useRef(false);
  const [cloud, setCloud] = useState(false); // serverda OpenAI kaliti bor
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!canRecord()) return;
    fetch('/api/stt')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setCloud(Boolean(d?.enabled)))
      .catch(() => {});
  }, []);

  const finish = () => {
    wantRef.current = false;
    clearInterval(timerRef.current);
    setListening(false);
    setInterim('');
  };
  useEffect(
    () => () => {
      wantRef.current = false;
      cancelRef.current = true;
      clearInterval(timerRef.current);
      recRef.current?.abort();
      if (mediaRef.current?.state === 'recording') mediaRef.current.stop();
    },
    [],
  );

  const appendText = (fin) => setText((s) => (s.trim() ? `${s.trim().replace(/,$/, '')}, ${fin}` : fin));

  const startTimer = (stop) => {
    startRef.current = Date.now();
    setSecs(0);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const s = Math.floor((Date.now() - startRef.current) / 1000);
      setSecs(s);
      if (s * 1000 >= MAX_MS) stop();
    }, 500);
  };

  // Ovozni yozamiz, "to'xtatish"da serverga yuboramiz — OpenAI narxlardagi nomlarni bilib aniqlaydi
  const record = async () => {
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      setMicNote(e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'denied' : 'error');
      return;
    }
    const type = REC_TYPES.find((x) => window.MediaRecorder.isTypeSupported?.(x));
    let mr;
    try {
      mr = new window.MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 32000 });
    } catch {
      stream.getTracks().forEach((x) => x.stop());
      setCloud(false);
      setMicNote(getSR() ? 'micCloud' : 'keyboard');
      return;
    }
    const chunks = [];
    cancelRef.current = false;
    mr.ondataavailable = (e) => {
      if (e.data?.size) chunks.push(e.data);
    };
    mr.onstop = async () => {
      stream.getTracks().forEach((x) => x.stop());
      clearInterval(timerRef.current);
      setListening(false);
      mediaRef.current = null;
      if (cancelRef.current) return;
      const blob = new Blob(chunks, { type: mr.mimeType || type || 'audio/webm' });
      if (blob.size < 1500) {
        setMicNote('empty');
        return;
      }
      setSending(true);
      try {
        const r = await fetch(`/api/stt?lang=${speech === 'uz' ? 'uz' : 'ru'}`, {
          method: 'POST',
          headers: { 'content-type': (blob.type || 'audio/webm').split(';')[0] },
          body: blob,
        });
        const d = await r.json().catch(() => null);
        if (!r.ok) throw new Error(d?.error || String(r.status));
        const fin = String(d?.text ?? '').trim();
        if (fin) appendText(fin);
        else setMicNote('empty');
      } catch {
        // Keyingi bosishda telefonning o'z ovoz aniqlashi ishlaydi (bo'lsa)
        if (getSR()) setCloud(false);
        setMicNote(getSR() ? 'micCloud' : 'error');
      } finally {
        setSending(false);
      }
    };
    mediaRef.current = mr;
    mr.start(1000);
    setListening(true);
    startTimer(() => {
      if (mr.state === 'recording') mr.stop();
    });
  };

  const chooseSpeech = (v) => {
    setSpeech(v);
    try {
      localStorage.setItem(LANG_KEY, v);
    } catch {
      /* private rejim */
    }
  };

  // Brauzer bir nechta variant beradi ("тэтэгэ" / "те те ге" / "титигэ") — narxlarda ko'proq
  // tahlil topilgan variant olinadi
  const bestAlt = (result) => {
    let best = result[0].transcript;
    let bestScore = -Infinity;
    for (let k = 0; k < result.length; k += 1) {
      const s = result[k].transcript;
      const rows = parseList(indexRef.current, s);
      const score = rows.reduce((n, r) => n + (r.id ? 2 : r.guess ? -1 : 1), 0);
      if (score > bestScore) {
        bestScore = score;
        best = s;
      }
    }
    return best;
  };

  const listen = () => {
    const Rec = getSR();
    const rec = new Rec();
    rec.lang = speech === 'uz' ? 'uz-UZ' : 'ru-RU';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    let prevFinal = ''; // Android Chrome ba'zan oldingi matnni qayta yuboradi — takrorni kesamiz
    const began = Date.now();
    let heard = false;
    rec.onresult = (e) => {
      heard = true;
      let mid = '';
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        const res = e.results[i];
        if (!res.isFinal) {
          mid += res[0].transcript;
          continue;
        }
        let fin = bestAlt(res).trim();
        const raw = res[0].transcript.trim();
        if (prevFinal && raw.toLowerCase().startsWith(prevFinal.toLowerCase())) {
          fin = raw.slice(prevFinal.length).trim();
        }
        prevFinal = raw;
        if (fin) appendText(fin);
      }
      setInterim(mid);
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setMicNote('denied');
        finish();
      } else if (e.error !== 'no-speech' && e.error !== 'aborted') {
        setMicNote('error');
      }
    };
    // Brauzer jimlikdan keyin o'zi to'xtaydi — xodim bosmaguncha va 2 daqiqa o'tmaguncha davom etamiz
    rec.onend = () => {
      setInterim('');
      // Darhol va so'zsiz tugasa (internet yo'q va h.k.) — 3 martadan keyin cheksiz qayta urinmaymiz
      quickRef.current = !heard && Date.now() - began < 1500 ? quickRef.current + 1 : 0;
      if (quickRef.current >= 3) {
        setMicNote('error');
        finish();
        return;
      }
      if (wantRef.current && Date.now() - startRef.current < MAX_MS) {
        setTimeout(() => {
          if (!wantRef.current) return finish();
          try {
            listen();
          } catch {
            finish();
          }
        }, 250);
        return;
      }
      finish();
    };
    recRef.current = rec;
    rec.start();
  };

  const dictate = () => {
    if (sending) return;
    if (listening) {
      wantRef.current = false;
      if (mediaRef.current?.state === 'recording') mediaRef.current.stop();
      else recRef.current?.stop();
      return;
    }
    setMicNote('');
    if (cloud && canRecord()) {
      record();
      return;
    }
    if (!getSR()) {
      // Ovoz aniqlash yo'q (masalan, Telegram ichida) — klaviaturadagi mikrofonni ishlatish
      setMicNote('keyboard');
      areaRef.current?.focus();
      return;
    }
    wantRef.current = true;
    quickRef.current = 0;
    startTimer(() => {
      wantRef.current = false;
      recRef.current?.stop();
    });
    try {
      listen();
      setListening(true);
    } catch {
      finish();
      setMicNote('keyboard');
    }
  };
  const [off, setOff] = useState(() => new Set()); // olib tashlangan tahlillar
  const [picked, setPicked] = useState({}); // "Qaysi biri?" tanlovi: matn → tahlil id
  const [copied, setCopied] = useState(false);

  const byId = useMemo(() => new Map(tests.map((x) => [x.id, x])), []);
  const index = useMemo(() => buildIndex(tests), []);
  indexRef.current = index;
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
      {(getSR() || (cloud && canRecord())) && (
        <div className="mb-3 flex flex-wrap items-center gap-2 text-body-sm text-on-surface-variant">
          <span>{t(L.speechLang)}</span>
          {[
            ['ru', L.speechRu],
            ['uz', L.speechUz],
          ].map(([v, label]) => (
            <button
              key={v}
              type="button"
              disabled={listening || sending}
              onClick={() => chooseSpeech(v)}
              aria-pressed={speech === v}
              className={`rounded-full px-3 py-1 font-ui text-label-md ${
                speech === v ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              } disabled:opacity-60`}
            >
              {t(label)}
            </button>
          ))}
        </div>
      )}
      <button
        type="button"
        onClick={dictate}
        disabled={sending}
        aria-pressed={listening}
        className={`mb-3 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-ui text-label-lg shadow-sm transition-colors disabled:opacity-70 sm:w-auto ${
          listening ? 'animate-pulse bg-error text-on-error' : 'bg-primary text-on-primary hover:bg-primary-container'
        }`}
      >
        <Icon name={sending ? 'hourglass_top' : listening ? 'stop_circle' : 'mic'} size={22} />{' '}
        {sending
          ? t(L.sending)
          : listening
            ? t(mediaRef.current ? L.recording : L.listening, { s: `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}` })
            : t(L.dictate)}
      </button>
      {listening && <p className="mb-2 text-body-sm text-on-surface-variant">{t(mediaRef.current ? L.recTip : L.tip)}</p>}
      {interim && <p className="mb-2 text-body-sm italic text-on-surface-variant">{interim}…</p>}
      {micNote && (
        <p className="mb-2 flex items-start gap-2 rounded-xl bg-surface-container-low px-3 py-2 text-body-sm text-on-surface" role="status">
          <Icon name="info" size={18} className="mt-px text-primary" />
          {t(
            { denied: L.micDenied, keyboard: L.micKeyboard, empty: L.micEmpty, micCloud: L.micCloud }[micNote] || L.micError,
          )}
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
