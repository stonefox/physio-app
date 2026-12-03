// Fortnightly checkpoint form.

import { app, record, today } from '../state.js';
import { hopFlagActive, HOP_MESSAGE } from '../core/checkpoints.js';
import { ICONS } from './icons.js';
import { esc, toast } from './dom.js';

export function renderCheckpoint(root) {
  const st = { sidePlankL: null, sidePlankR: null, slsL: null, slsR: null, hopPain: null };
  let timer = null, running = null;
  const flagged = hopFlagActive(app.doc);

  const seg = (key, opts) => `<div class="seg" data-seg="${key}">${opts.map(([v, l]) => `<button type="button" data-v="${v}" class="${String(st[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;

  const render = () => {
    root.innerHTML = `
    <div class="stack">
      <div class="row" style="justify-content:space-between"><h1>Checkpoint</h1><a class="icon-btn" href="#/" aria-label="Close">${ICONS.x}</a></div>
      <p>Every 2 weeks. Takes about 3 minutes. Left first.</p>
      ${flagged ? `<div class="card banner danger"><div class="ic">${ICONS.stop}</div><div><h3>Hop test is flagged</h3><p style="color:var(--ink)">${esc(HOP_MESSAGE)}</p>
        <button class="btn sm ghost" data-clear>A doctor has cleared me</button></div></div>` : ''}

      <div class="card stack slot-B"><h3>1 · Side plank max hold</h3>
        ${['L', 'R'].map(s => `<div class="row"><b style="width:50px">${s === 'L' ? 'Left' : 'Right'}</b>
          <input type="number" inputmode="numeric" min="0" placeholder="sec" data-plank="${s}" value="${st['sidePlank' + s] ?? ''}" class="grow">
          <button class="btn sm ${running === s ? '' : 'ghost'}" data-time="${s}">${running === s ? ICONS.pause + ' Stop' : ICONS.play + ' Time it'}</button></div>`).join('')}
      </div>

      <div class="card stack slot-C"><h3>2 · 30 s single-leg stand at the mirror</h3><p class="small">Did your pelvis stay level?</p>
        <div><b class="small">Left</b>${seg('slsL', [['yes', 'Yes'], ['mostly', 'Mostly'], ['no', 'No']])}</div>
        <div><b class="small">Right</b>${seg('slsR', [['yes', 'Yes'], ['mostly', 'Mostly'], ['no', 'No']])}</div>
      </div>

      <div class="card stack"><h3>3 · Safety check</h3><p>Does hopping on one leg cause groin pain?</p>
        ${seg('hopPain', [[false, 'No'], [true, 'Yes']])}
        ${st.hopPain === true ? `<div class="card tight banner danger"><div class="ic">${ICONS.stop}</div><p style="margin:0;color:var(--ink)"><b>${esc(HOP_MESSAGE)}</b></p></div>` : ''}
      </div>
      <button class="btn big block" data-save ${st.hopPain === null ? 'disabled' : ''}>${ICONS.check} Save checkpoint</button>
    </div>`;

    root.querySelectorAll('[data-plank]').forEach(i => i.addEventListener('input', () => { st['sidePlank' + i.dataset.plank] = i.value === '' ? null : +i.value; }));
    root.querySelectorAll('[data-seg] button').forEach(b => b.addEventListener('click', () => {
      const k = b.closest('[data-seg]').dataset.seg;
      st[k] = b.dataset.v === 'true' ? true : b.dataset.v === 'false' ? false : b.dataset.v;
      render();
    }));
    root.querySelectorAll('[data-time]').forEach(b => b.addEventListener('click', () => {
      const s = b.dataset.time;
      if (running === s) { clearInterval(timer); running = null; render(); return; }
      clearInterval(timer);
      running = s;
      st['sidePlank' + s] = 0;
      render();
      timer = setInterval(() => {
        st['sidePlank' + s] += 1;
        const inp = root.querySelector(`[data-plank="${s}"]`);
        if (inp) inp.value = st['sidePlank' + s];
      }, 1000);
    }));
    root.querySelector('[data-clear]')?.addEventListener('click', () => { record('hopCleared', {}); toast('Cleared. Glad to hear it.'); location.hash = '#/'; });
    root.querySelector('[data-save]').addEventListener('click', () => {
      clearInterval(timer);
      record('checkpoint', { date: today(), ...st });
      toast(st.hopPain ? 'Saved. Please book that appointment.' : 'Checkpoint saved ✓');
      location.hash = st.hopPain ? '#/' : '#/progress';
    });
  };
  render();
  return () => clearInterval(timer);
}
