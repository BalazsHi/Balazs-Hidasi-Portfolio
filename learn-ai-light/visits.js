// Visitor counts for the published website only, through GoatCounter (no cookies).
// Not part of the app itself: when the app's files are replaced with a newer version,
// keep this file and its <script> tag in the head of index.html.
(() => {
  const SECTIONS = { everyday: 'Everyday AI', learn: 'Learn', cards: 'Study cards' };
  const counted = new Set();
  const waiting = [];

  // One name for the app's page, however people arrive
  window.goatcounter = { path: location.pathname.replace(/index\.html$/, ''), title: document.title };

  // The app keeps the open page in the address: #uses or #use-chat-2, #cards, and #learn or a topic such as #rag
  const sectionOf = page => {
    if (!page || page === 'home') return null;
    if (/^uses?(-|$)/.test(page)) return 'everyday';
    return page === 'cards' ? 'cards' : 'learn';
  };

  const count = () => {
    const section = sectionOf(location.hash.slice(1));
    if (!section || counted.has(section)) return;
    counted.add(section);
    const hit = { path: 'learn-ai-light/' + section, title: 'Learn AI (light): ' + SECTIONS[section], event: true };
    window.goatcounter.count ? window.goatcounter.count(hit) : waiting.push(hit);
  };

  for (const name of ['pushState', 'replaceState']) {
    const original = history[name];
    history[name] = function (...args) {
      original.apply(this, args);
      count();
    };
  }
  window.addEventListener('popstate', count);
  count();

  const script = document.createElement('script');
  script.dataset.goatcounter = 'https://hidasibalazs.goatcounter.com/count';
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.addEventListener('load', () => waiting.splice(0).forEach(hit => window.goatcounter.count(hit)));
  document.head.append(script);
})();
