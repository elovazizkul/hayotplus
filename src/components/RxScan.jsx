// "Yo'llanmani suratga olish": bemor shifokor yo'llanmasini suratga oladi, server (AI) tahlillarni o'qiydi
// va narxlar ro'yxatidan topadi (server/rx.js). Surat brauzerda kichraytiriladi, saqlanmaydi.
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { ui, useLang } from '../i18n.jsx';
import { tests, formatPrice } from '../data/prices.js';

const MAX_SIDE = 1600;
const DEVICE_KEY = 'hp_rx_device';

function deviceId() {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id || !/^[A-Za-z0-9-]{16,64}$/.test(id)) {
      id = crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return '';
  }
}

// Suratni JPEG ga aylantirib kichraytiradi, base64 (data: prefikssiz) qaytaradi
function toJpeg(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.naturalWidth * k);
        canvas.height = Math.round(img.naturalHeight * k);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85).split(',')[1]);
      } catch (e) {
        reject(e);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image'));
    };
    img.src = url;
  });
}

const ERRORS = { device_limit: 'errDevice', site_limit: 'errSite', ai_unavailable: 'errAi', bad_image: 'errImage', disabled: 'errSite' };

export default function RxScan({ onAdd }) {
  const { t, lang } = useLang();
  const [cfg, setCfg] = useState(null); // { enabled, perDay }
  const [state, setState] = useState('idle'); // idle | reading | result | error
  const [error, setError] = useState('');
  const [rows, setRows] = useState([]);
  const fileRef = useRef(null);

  useEffect(() => {
    let alive = true;
    fetch('/api/rx')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => alive && setCfg(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  if (!cfg?.enabled) return null;

  const fail = (key) => {
    setError(key);
    setState('error');
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setState('reading');
    let image;
    try {
      image = await toJpeg(file);
    } catch {
      return fail('errImage');
    }
    try {
      const r = await fetch('/api/rx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image, device: deviceId() }),
        signal: AbortSignal.timeout ? AbortSignal.timeout(90000) : undefined,
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) return fail(ERRORS[data.error] || (r.status === 429 ? 'errDevice' : 'errAi'));
      const items = (data.items || []).map((x, i) => {
        const test = x.id ? tests.find((tt) => tt.id === x.id) : null;
        return { key: i, written: x.written, name: x.name, sure: x.sure, test, on: Boolean(test && x.sure) };
      });
      if (!items.length) return fail('errEmpty');
      setRows(items);
      setState('result');
    } catch {
      fail('errNet');
    }
  };

  const pick = () => fileRef.current?.click();
  const reset = () => {
    setRows([]);
    setState('idle');
  };
  const toggle = (key) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, on: !r.on } : r)));
  const chosen = rows.filter((r) => r.on && r.test);
  const total = chosen.reduce((s, r) => s + r.test.price, 0);
  const addAll = () => {
    chosen.forEach((r) => onAdd({ id: r.test.id, name: r.test.name, price: r.test.price }));
    reset();
  };

  return (
    <div className="mb-space-lg rounded-2xl border border-primary/20 bg-primary-fixed/20 p-4 shadow-sm md:p-5">
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

      {(state === 'idle' || state === 'error') && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary">
              <Icon name="document_scanner" />
            </div>
            <div className="flex flex-col">
              <span className="text-title-md font-semibold text-on-surface">{t(ui.prices.rx.title)}</span>
              <span className="text-body-sm text-on-surface-variant">{t(ui.prices.rx.text)}</span>
              <span className="mt-1 font-ui text-label-xs text-on-surface-variant">{t(ui.prices.rx.privacy, { n: cfg.perDay })}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={pick}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-ui text-label-lg text-on-primary shadow-sm hover:bg-primary-container"
          >
            <Icon name="photo_camera" size={20} /> {t(ui.prices.rx.button)}
          </button>
        </div>
      )}

      {state === 'error' && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-error-container/60 px-3 py-2.5 text-body-sm text-on-error-container" role="alert">
          <Icon name="warning" size={18} className="mt-px" />
          <span>{t(ui.prices.rx[error] || ui.prices.rx.errAi)}</span>
        </div>
      )}

      {state === 'reading' && (
        <div className="flex items-center gap-3 py-2 text-body-md text-on-surface" aria-live="polite">
          <Icon name="progress_activity" className="animate-spin text-primary" />
          {t(ui.prices.rx.reading)}
        </div>
      )}

      {state === 'result' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-title-md font-semibold text-on-surface">{t(ui.prices.rx.found)}</span>
            <button type="button" onClick={reset} className="text-outline hover:text-on-surface" aria-label={t(ui.prices.rx.close)}>
              <Icon name="close" />
            </button>
          </div>

          <div className="divide-y divide-surface-container overflow-hidden rounded-xl bg-surface-container-lowest">
            {rows.map((r) =>
              r.test ? (
                <label key={r.key} className="flex cursor-pointer items-start gap-3 px-3 py-3 hover:bg-surface-container-low/40">
                  <input type="checkbox" checked={r.on} onChange={() => toggle(r.key)} className="mt-1 h-5 w-5 shrink-0 accent-primary" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="font-semibold text-on-surface">
                      {t(r.test.name)}
                      {!r.sure && (
                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 font-ui text-label-xs text-amber-900">
                          {t(ui.prices.rx.check)}
                        </span>
                      )}
                    </span>
                    {r.written && (
                      <span className="text-body-sm text-on-surface-variant">
                        {t(ui.prices.rx.written)}: «{r.written}»
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 font-ui font-bold text-primary">{formatPrice(r.test.price, lang)}</span>
                </label>
              ) : (
                <div key={r.key} className="flex items-start gap-3 bg-surface-container-low/60 px-3 py-3">
                  <Icon name="help" size={20} className="mt-0.5 shrink-0 text-outline" />
                  <div className="flex min-w-0 flex-col">
                    <span className="text-on-surface">«{r.written || r.name}»</span>
                    <span className="text-body-sm text-on-surface-variant">{t(ui.prices.rx.notInList)}</span>
                  </div>
                </div>
              ),
            )}
          </div>

          <div className="flex items-start gap-2 font-ui text-label-md text-on-surface-variant">
            <Icon name="info" size={18} className="mt-px text-primary" />
            <span>{t(ui.prices.rx.warn)}</span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-ui text-title-md font-bold text-on-surface">
              {t(ui.prices.rx.total)}: {formatPrice(total, lang)}
            </span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={pick} className="rounded-xl px-3 py-2.5 font-ui text-label-md text-primary hover:bg-surface-container">
                {t(ui.prices.rx.again)}
              </button>
              <button
                type="button"
                onClick={addAll}
                disabled={!chosen.length}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-ui text-label-lg text-on-primary hover:bg-primary-container disabled:opacity-50 sm:flex-none"
              >
                <Icon name="add_shopping_cart" size={18} /> {t(ui.prices.rx.add)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
