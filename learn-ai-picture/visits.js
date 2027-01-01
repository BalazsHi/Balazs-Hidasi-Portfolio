// Visitor counts for the published website only, through GoatCounter (no cookies).
// Not part of the app itself: when the app's files are replaced with a newer version,
// keep this file and its <script> tag in the head of index.html.
(() => {
  const PARTS = {
    prompt: 'Context', model: 'LLM', search: 'Document search', tool: 'Tool', loop: 'Agent', answers: 'Four answers',
  };
  const counted = new Set();
  const waiting = [];

  // One name for the app's page, however people arrive
  window.goatcounter = { path: location.pathname.replace(/index\.html$/, ''), title: document.title };

  // The app keeps the open page in the address, such as #tokens. ROOM (rooms.js) says to which part a page belongs
  const count = () => {
    const page = location.hash.slice(1);
    const part = typeof ROOM !== 'undefined' && Object.hasOwn(ROOM, page) ? ROOM[page].up || page : null;
    if (!PARTS[part] || counted.has(part)) return;
    counted.add(part);
    const hit = { path: 'learn-ai-picture/' + part, title: 'Learn AI in one picture: ' + PARTS[part], event: true };
    window.goatcounter.count ? window.goatcounter.count(hit) : waiting.push(hit);
  };
  window.addEventListener('hashchange', count);
  window.addEventListener('DOMContentLoaded', count);

  const script = document.createElement('script');
  script.dataset.goatcounter = 'https://hidasibalazs.goatcounter.com/count';
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.addEventListener('load', () => waiting.splice(0).forEach(hit => window.goatcounter.count(hit)));
  document.head.append(script);
})();
