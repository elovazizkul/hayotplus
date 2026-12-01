// Statistika: sahifa brauzerda haqiqatan ochilganini serverga bildiradi (server/stats.js, trackHuman).
// Cookie yo'q, faqat sahifa nomi yuboriladi. Fon rejimida yuklangan sahifa ko'ringandagina sanaladi.
export function reportVisit(page) {
  if (navigator.webdriver) return; // avtomatlashtirilgan brauzer
  let timer;
  const send = () => {
    document.removeEventListener('visibilitychange', check);
    fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page }),
      keepalive: true,
      referrerPolicy: 'origin', // /natija manzilidagi kalit Referer'ga tushmasin
    }).catch(() => {});
  };
  function check() {
    clearTimeout(timer);
    if (document.visibilityState === 'visible') timer = setTimeout(send, 1000);
  }
  document.addEventListener('visibilitychange', check);
  check();
}
