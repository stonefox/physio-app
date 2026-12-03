// Physio summary: printable page + share/copy.

import { app, today, startLevels } from '../state.js';
import { physioSummary } from '../core/summary.js';
import { ICONS } from './icons.js';
import { esc, shareText, download } from './dom.js';

export function renderSummary(root) {
  const text = physioSummary(app.doc, app.lib, today(), { startLevels: startLevels() });
  root.innerHTML = `
  <div class="stack">
    <div class="row" style="justify-content:space-between"><h1>Physio summary</h1><a class="icon-btn" href="#/progress" aria-label="Close">${ICONS.x}</a></div>
    <div class="row" style="flex-wrap:wrap">
      <button class="btn sm" data-share>${ICONS.share} Share / copy</button>
      <button class="btn sm ghost" data-print>${ICONS.doc} Print</button>
      <button class="btn sm ghost" data-dl>${ICONS.download} .txt</button>
    </div>
    <pre class="card summary-pre">${esc(text)}</pre>
  </div>`;
  root.querySelector('[data-share]').addEventListener('click', () => shareText(text, 'Home program summary'));
  root.querySelector('[data-print]').addEventListener('click', () => window.print());
  root.querySelector('[data-dl]').addEventListener('click', () => download(`physio-summary-${today()}.txt`, text, 'text/plain'));
}
