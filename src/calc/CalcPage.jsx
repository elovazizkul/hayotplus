// /kalkulyator — xodimlar uchun: tahlillar ro'yxatini aytish/yozish → narxlar, jami, nusxa olish.
// Telefonda "Bosh ekranga qo'shish" bilan ilova kabi ochiladi. Narxlar ochiq, parol kerak emas.
import { useEffect } from 'react';
import Icon from '../components/Icon.jsx';
import { LangSwitch } from '../components/Header.jsx';
import ListCalc from '../components/ListCalc.jsx';
import { ui, useLang } from '../i18n.jsx';
import { site } from '../data/site.js';

const L = ui.prices.list;

export default function CalcPage() {
  const { t } = useLang();

  useEffect(() => {
    document.title = `${t(L.pageTitle)} — ${site.name}`;
  }, [t]);

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-surface-container bg-surface-container-lowest">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <a href="/" className="flex items-center gap-2 font-ui text-label-md text-on-surface-variant hover:text-primary">
            <img src="/logo-192.png" alt="" width="32" height="32" className="h-8 w-8" />
            <span className="font-display text-title-md font-semibold text-primary">{site.name}</span>
          </a>
          <LangSwitch />
        </div>
      </header>

      <main className="container-page max-w-2xl space-y-4 py-6 md:py-10">
        <div className="space-y-1">
          <h1 className="font-display text-headline-sm font-semibold text-on-surface md:text-headline-md">{t(L.pageTitle)}</h1>
          <p className="text-body-md text-on-surface-variant">{t(L.pageText)}</p>
        </div>
        <ListCalc page />
        <a href="/#narxlar" className="inline-flex items-center gap-1.5 font-ui text-label-md text-primary hover:underline">
          <Icon name="list_alt" size={18} /> {t(L.toSite)}
        </a>
      </main>
    </div>
  );
}
