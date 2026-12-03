// Library: every exercise by slot and level.

import { app, byId, levels } from '../state.js';
import { exerciseDetail, figure, wireVideos } from './card.js';
import { SLOT_INFO } from './icons.js';
import { esc, modal } from './dom.js';

export function renderLibrary(root, openId) {
  const lv = levels().levels;
  const groups = ['M', 'A', 'B', 'C', 'extra'].map(slot => {
    const exs = app.lib.filter(e => e.slot === slot);
    const lvls = [...new Set(exs.map(e => e.level))].sort();
    return `<section class="stack fade-in slot-${slot}">
      <div class="row" style="justify-content:space-between"><h2>${SLOT_INFO[slot].name}</h2>${lv[slot] ? `<span class="slot-badge"><i>${slot}</i>You: L${lv[slot]}</span>` : ''}</div>
      ${lvls.map(l => `
        ${l ? `<div class="eyebrow muted">Level ${l}${l === lv[slot] ? ' · current' : ''}</div>` : ''}
        ${exs.filter(e => e.level === l).map(e => `
          <button class="list-item" data-ex="${e.id}">
            <span class="thumb">${figure(e)}</span>
            <span class="grow"><b>${esc(e.name)}</b><br><span class="small muted">${esc(e.dose.text)}</span></span>
            ${e.source === 'physio' ? '<span class="tag physio" style="font-size:10px;padding:3px 7px;border-radius:8px;font-weight:800">PHYSIO</span>' : ''}
          </button>`).join('')}`).join('')}
    </section>`;
  }).join('');
  root.innerHTML = `<div class="stack"><h1>Library</h1><p>${app.lib.length} exercises. Tap any card for cues, diagram and video.</p>${groups}</div>`;
  const open = id => {
    const ex = byId(id);
    if (!ex) return;
    modal(`${exerciseDetail(ex, app.equipmentNames, { areas: app.bodyAreas })}<button class="btn ghost block" data-close>Close</button>`, { onMount: m => wireVideos(m) });
  };
  root.querySelectorAll('[data-ex]').forEach(b => b.addEventListener('click', () => open(b.dataset.ex)));
  if (openId) open(openId);
}
