// QR-koddagi havoladan natija kalitini ajratib oladi (server/lis.js bilan bir xil qoida). Qabul qilinadi:
//   eski: https://hy.todevelop.ru/q/r/result?id=165134&tmpK=...  → { id, key } (yangi domenda ham)
//   yangi: https://hy.uzmedical.org/result/<kod>                 → { token }
//   saytning o'zi: /natija?id=..&tmpK=..  yoki  /natija?r=<kod>

export const LIS_HOSTS = ['hy.uzmedical.org', 'hy.todevelop.ru'];

export function checkRef(id, key, token) {
  const t = String(token ?? '').trim();
  if (t) return /^[A-Za-z0-9_-]{16,64}$/.test(t) ? { token: t } : null;
  const ref = { id: String(id ?? '').trim(), key: String(key ?? '').trim() };
  return /^\d{1,12}$/.test(ref.id) && /^[A-Za-z0-9_-]{20,300}$/.test(ref.key) ? ref : null;
}

export function parseResultLink(text) {
  // QR ichida "&amp;", bo'shliq yoki "https://"siz manzil bo'lishi mumkin
  let s = String(text).trim().replace(/&amp;/gi, '&').replace(/\s+/g, '');
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  let u;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  const path = u.pathname.replace(/\/$/, '');
  const p = u.searchParams;
  if (LIS_HOSTS.includes(u.hostname)) {
    if (path === '/q/r/result') return checkRef(p.get('id'), p.get('tmpK'));
    const m = path.match(/^\/result\/([^/]+)$/);
    return m ? checkRef('', '', m[1]) : null;
  }
  const own = (u.hostname === window.location.hostname || /(^|\.)hayotplus\.uz$/.test(u.hostname)) && path === '/natija';
  return own ? checkRef(p.get('id'), p.get('tmpK'), p.get('r')) : null;
}

export const refFromLocation = () => {
  const p = new URLSearchParams(window.location.search);
  return checkRef(p.get('id'), p.get('tmpK'), p.get('r'));
};
