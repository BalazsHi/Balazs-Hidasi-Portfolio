// Visitor counts for the published website only, through GoatCounter (no cookies).
// Not part of the app itself: when the app's files are replaced with a newer version,
// keep this file and its <script> tag in the head of index.html.
(() => {
  const SECTIONS = {
    intuition: 'Intuition', explained: 'Explained', simulator: 'Simulator',
    cards: 'Study cards', quiz: 'Quiz', practice: 'AI risk lab', refs: 'References',
  };
  const counted = new Set();
  const waiting = [];

  // One name for the app's page, however people arrive
  window.goatcounter = { path: location.pathname.replace(/index\.html$/, ''), title: document.title };

  const count = section => {
    if (!SECTIONS[section] || counted.has(section)) return;
    counted.add(section);
    const hit = { path: 'learn-ai/' + section, title: 'Learn AI: ' + SECTIONS[section], event: true };
    window.goatcounter.count ? window.goatcounter.count(hit) : waiting.push(hit);
  };

  // The app keeps the open section in the address, such as #quiz or #intuition-map
  const replaceState = history.replaceState;
  history.replaceState = function (...args) {
    replaceState.apply(this, args);
    count(location.hash.slice(1).split('-')[0]);
  };

  const script = document.createElement('script');
  script.dataset.goatcounter = 'https://hidasibalazs.goatcounter.com/count';
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.addEventListener('load', () => waiting.splice(0).forEach(hit => window.goatcounter.count(hit)));
  document.head.append(script);
})();
