// /yordam — bemorlar uchun qoʻllanma: bot va «Mening tahlillarim» ilovasidan qanday foydalanish.
// Matn src/data/guide.js dan (listovka va botdagi rasmlar bilan bir xil manba).
import { useEffect } from 'react';
import Icon from '../components/Icon.jsx';
import { LangSwitch } from '../components/Header.jsx';
import { ui, useLang } from '../i18n.jsx';
import { site, telHref } from '../data/site.js';
import { GUIDE, guidePdf, guidePdfA4 } from '../data/guide.js';

const g = ui.guide;

// "**qalin**" → <strong>
const Md = ({ text }) => text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

const Badge = ({ n }) => (
  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E08A00] font-ui text-label-lg font-bold text-white">{n}</span>
);

const card = 'rounded-2xl bg-surface-container-lowest p-5 shadow-sm md:p-6';

export default function GuidePage() {
  const { t, lang } = useLang();
  const L = (o) => o[lang] ?? o.uz;

  useEffect(() => {
    document.title = `${t(g.title)} — ${site.name}`;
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
        <h1 className="font-display text-headline-sm font-semibold text-on-surface md:text-headline-md">{t(g.title)}</h1>

        <section className={card}>
          <h2 className="mb-4 font-display text-title-lg font-semibold text-primary">{L(GUIDE.frontTitle)}</h2>
          <ol className="space-y-4">
            {GUIDE.steps.map((s, i) => (
              <li key={s.icon} className="flex items-start gap-3">
                <Badge n={i + 1} />
                <Icon name={s.icon} size={26} className="mt-0.5 shrink-0 text-primary" />
                <div className="text-body-lg text-on-surface">
                  <Md text={L(s)} />
                  {s.qr && (
                    <a href="/natija" className="mt-2 flex w-fit items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-ui text-label-lg text-on-primary">
                      <Icon name="qr_code_scanner" size={20} />
                      {t(g.openScanner)}
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex items-start gap-3 rounded-xl border-l-4 border-[#E08A00] bg-surface-container-low p-4">
            <Badge n={GUIDE.steps.length + 1} />
            <Icon name={GUIDE.wait.icon} size={26} className="mt-0.5 shrink-0 text-primary" />
            <p className="text-body-md text-on-surface"><Md text={L(GUIDE.wait)} /></p>
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-2 font-display text-title-lg font-semibold text-primary">{L(GUIDE.backTitle)}</h2>
          <p className="mb-4 text-body-lg text-on-surface"><Md text={L(GUIDE.backIntro)} /></p>
          <ol className="mb-5 space-y-3">
            {GUIDE.setup.map((s, i) => (
              <li key={i} className="flex items-start gap-3">
                <Badge n={i + 1} />
                <p className="text-body-lg text-on-surface">
                  <Md text={L(s)} />
                  {s.warn && <strong className="text-[#B86F00]"> {L(s.warn)}</strong>}
                </p>
              </li>
            ))}
          </ol>
          <div className="grid grid-cols-2 gap-2">
            {GUIDE.tiles.map((tile) => (
              <div key={tile.art} className="rounded-xl border border-outline-variant bg-surface-container-low p-3">
                <div className="font-ui text-label-lg font-bold text-primary">
                  <span aria-hidden="true">{tile.emoji}</span> {L(tile.title)}
                </div>
                <div className="mt-1 text-body-sm text-on-surface">{L(tile.desc)}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#E08A00] bg-[#FFFDF9] p-5">
          <h2 className="mb-2 font-ui text-label-lg font-bold text-[#B86F00]">{L(GUIDE.noticeTitle)}</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-body-md text-on-surface">
            {GUIDE.notices.map((n, i) => (
              <li key={i}><Md text={L(n)} /></li>
            ))}
          </ul>
        </section>

        <a href="/natija" className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 font-ui text-label-lg text-on-primary">
          <Icon name="qr_code_scanner" />
          {t(g.openScanner)}
        </a>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href={guidePdfA4(lang)} download className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-surface-container px-5 py-3.5 text-center font-ui text-label-lg text-primary">
            <Icon name="download" />
            {t(g.downloadA4)}
          </a>
          <a href={guidePdf(lang)} download className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-surface-container px-5 py-3.5 text-center font-ui text-label-lg text-primary">
            <Icon name="download" />
            {t(g.download)}
          </a>
        </div>

        <p className="text-body-sm text-on-surface-variant">
          {t(g.questions)}{' '}
          <a href={telHref(site.phone)} className="whitespace-nowrap font-ui font-bold text-primary">{site.phone}</a>
        </p>
      </main>
    </div>
  );
}
