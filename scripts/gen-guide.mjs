// Bemorlar qoʻllanmasi: src/data/guide.js → bosma listovka (HTML), botdagi rasmlar (PNG) va PDF.
//   node scripts/gen-guide.mjs
// Natija: public/guide/guide-{uz,ru}-{1,2}.png, public/guide/hayot-plus-med-qollanma-{uz,ru}.pdf,
//         docs/leaflet/hayot-plus-med-listovka-a5.html (tahrirlash va chop etish uchun).
// Kompyuterdagi Chrome kerak (CHROME_PATH bilan boshqa joyni koʻrsatish mumkin) va internet (shriftlar).
// Matnni oʻzgartirgach src/data/guide.js dagi `version` ni yangilang — Telegram eski rasmni keshlab qoladi.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { GUIDE } from '../src/data/guide.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}public/guide/`;
mkdirSync(out, { recursive: true });
mkdirSync(`${root}docs/leaflet`, { recursive: true });

const html = readFileSync(`${root}scripts/guide-template.html`, 'utf8').replace('/*GUIDE*/null', JSON.stringify(GUIDE));
const leaflet = `${root}docs/leaflet/hayot-plus-med-listovka-a5.html`;
writeFileSync(leaflet, html);

const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium']
  .filter(Boolean)
  .find((p) => existsSync(p));
if (!chrome) throw new Error('Chrome topilmadi — CHROME_PATH ni koʻrsating');

const browser = await puppeteer.launch({ executablePath: chrome, headless: true });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 1000, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(leaflet).href, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMediaType('print'); // tugmalarsiz, soyasiz — xuddi qogʻozdagidek
  for (const lang of ['uz', 'ru']) {
    await page.evaluate((l) => setLanguage(l), lang);
    await page.evaluate(() => document.fonts.ready);
    const sheets = await page.$$('.a5-sheet');
    if (sheets.length !== 2) throw new Error(`${lang}: 2 ta varaq kutilgan, ${sheets.length} ta`);
    for (const [i, el] of sheets.entries()) {
      const overflow = await el.evaluate((s) => s.scrollHeight > s.clientHeight + 1);
      if (overflow) throw new Error(`${lang}: ${i + 1}-varaqqa matn sigʻmadi — qisqartiring`);
      await el.screenshot({ path: `${out}guide-${lang}-${i + 1}.png` });
    }
    const pdf = await page.pdf({ path: `${out}hayot-plus-med-qollanma-${lang}.pdf`, preferCSSPageSize: true, printBackground: true });
    const pages = Number(Buffer.from(pdf).toString('latin1').match(/\/Count\s+(\d+)/)?.[1]);
    if (pages !== 2) throw new Error(`${lang}: PDF ${pages} betli boʻldi, 2 ta kerak`);
    console.log(`${lang}: 2 ta rasm va PDF tayyor`);
  }

  // A4 (albom): ikkala tomon bitta varaqda yonma-yon, asl oʻlchamda. Bir tomonlama chop etib, oʻrtasidan buklanadi yoki kesiladi.
  const a4 = await browser.newPage();
  await a4.goto(pathToFileURL(leaflet).href, { waitUntil: 'networkidle0', timeout: 60000 });
  await a4.evaluate(() => document.fonts.ready);
  await a4.addStyleTag({
    content: `@page { size: A4 landscape; margin: 0; }
      @media print {
        .sheets-wrapper { display: flex !important; flex-direction: row !important; justify-content: center !important; }
        .a5-scale-wrap { break-after: auto !important; page-break-after: auto !important; }
        .a5-scale-wrap + .a5-scale-wrap .a5-sheet { border-left: 0.3mm dashed #9ccfc8 !important; } /* buklash / kesish chizigʻi */
      }`,
  });
  for (const lang of ['uz', 'ru']) {
    await a4.evaluate((l) => setLanguage(l), lang);
    await a4.evaluate(() => document.fonts.ready);
    const pdf = await a4.pdf({ path: `${out}hayot-plus-med-qollanma-a4-${lang}.pdf`, preferCSSPageSize: true, printBackground: true });
    const pages = Number(Buffer.from(pdf).toString('latin1').match(/\/Count\s+(\d+)/)?.[1]);
    if (pages !== 1) throw new Error(`${lang}: A4 PDF ${pages} betli boʻldi, 1 ta kerak`);
    console.log(`${lang}: A4 PDF tayyor`);
  }
} finally {
  await browser.close();
}
console.log(`Listovka: ${leaflet}`);
