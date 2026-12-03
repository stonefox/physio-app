// Settings: sync, schedule, stake & referee, physio date, equipment, levels, data.

import { app, setting, putSetting, record, syncNow, today, equipment, replaceDoc, levels, DEFAULT_EQUIPMENT } from '../state.js';
import { getToken, setToken, forgetToken, loadMeta, saveMeta, resetAll } from '../store.js';
import { stakeAt, refereeReport } from '../core/scoring.js';
import { merge, sanitize } from '../core/merge.js';
import { buildIcs } from '../core/ics.js';
import { addDays, weekday } from '../core/week.js';
import { ICONS, SLOT_INFO } from './icons.js';
import { esc, toast, shareText, download, relTime, modal } from './dom.js';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SYNC_LABEL = {
  idle: ['Not synced yet', 'muted'], off: ['Sync off', 'muted'], syncing: ['Syncing…', ''], ok: ['Synced', 'good'],
  offline: ['Offline', 'warn'], auth: ['Token problem', 'bad'], missing: ['Gist not found', 'bad'], rate: ['Rate limited', 'warn'],
  'bad-data': ['Gist data problem', 'bad'], http: ['GitHub error', 'bad'], error: ['Sync error', 'bad'],
};

export function renderSettings(root) {
  const meta = loadMeta();
  const hasToken = !!getToken();
  const sched = setting('schedule', { days: [0, 2, 3], time: '07:00' });
  const stake = stakeAt(app.doc, new Date().toISOString()) || { amount: 0, link: '' };
  const eq = new Set(equipment());
  const lv = levels().levels;
  const [label, tone] = SYNC_LABEL[app.sync.status] || SYNC_LABEL.idle;
  const tokenExp = setting('tokenExpires', '');
  const expSoon = tokenExp && tokenExp <= addDays(today(), 21);

  root.innerHTML = `
  <div class="stack">
    <h1>Settings</h1>

    <section class="card stack">
      <div class="row" style="justify-content:space-between"><h2>${ICONS.cloud.replace('<svg', '<svg style="width:20px;height:20px;vertical-align:-3px"')} Sync</h2>
        <span class="chip"><span class="dot ${tone}"></span>${label}</span></div>
      <p class="small">${esc(app.sync.message || (hasToken ? '' : 'Sync keeps your phone and laptop in step via a secret GitHub gist.'))}
        ${app.sync.lastSync ? `Last synced ${relTime(app.sync.lastSync)}.` : ''}</p>
      ${expSoon ? `<div class="card tight banner warn"><div class="ic">${ICONS.key}</div><p style="margin:0">Your token expires ${tokenExp}. Make a new one soon (steps below).</p></div>` : ''}

      <label class="field">GitHub token ${hasToken ? '<span class="small" style="color:var(--good)">· saved on this device</span>' : ''}
        <input type="password" autocomplete="off" spellcheck="false" placeholder="${hasToken ? '•••••••• (paste a new one to replace)' : 'github_pat_…'}" data-token></label>
      <label class="field">Token expiry date (so I can remind you)<input type="date" data-tokexp value="${esc(tokenExp)}"></label>
      <label class="field">Gist ID ${meta.gistId ? '' : '<span class="small muted">· leave blank on your first device</span>'}
        <input type="text" autocomplete="off" spellcheck="false" placeholder="created automatically on first sync" value="${esc(meta.gistId || '')}" data-gist></label>
      <div class="row" style="flex-wrap:wrap">
        <button class="btn sm" data-savesync>${ICONS.cloud} Save & sync</button>
        ${hasToken ? `<button class="btn sm ghost" data-syncnow>Sync now</button><button class="btn sm ghost" data-forget>${ICONS.trash} Forget token</button>` : ''}
      </div>
      <div class="card tight banner warn"><div class="ic">${ICONS.info}</div><p style="margin:0" class="small"><b>Heads-up:</b> secret gists are <b>unlisted, not private</b>. Anyone who has the gist's URL can read it. Your log holds exercise data, pain scores and notes — keep the gist ID to yourself.</p></div>
      <details><summary>How to make a token (2 minutes)</summary>
        <ol class="small" style="line-height:1.7;color:var(--ink-2);padding-left:20px">
          <li>On GitHub, open <b>Settings → Developer settings → Personal access tokens → Fine-grained tokens</b> (<a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">direct link</a>).</li>
          <li><b>Token name:</b> "Core & Hips". <b>Expiration:</b> pick a custom date about a year out, and enter the same date above.</li>
          <li><b>Repository access:</b> leave it on <b>Public repositories</b> (read-only). The app doesn't touch repositories.</li>
          <li>Under <b>Permissions → Account permissions</b>, find <b>Gists</b> and set it to <b>Read and write</b>. Leave everything else as <b>No access</b>.</li>
          <li>Click <b>Generate token</b> and copy it (it starts with <code>github_pat_</code>). GitHub only shows it once.</li>
          <li>Paste it above and tap <b>Save & sync</b>. On your first device this creates the secret gist and fills in the Gist ID.</li>
          <li><b>Second device:</b> paste the same token (or make a second one), <i>and</i> copy the Gist ID from the first device, then Save & sync.</li>
        </ol>
        <p class="small muted">The token is stored only in this browser's local storage. It's never put in the gist, the export file or the console. "Forget token" removes it.</p>
      </details>
    </section>

    <section class="card stack">
      <h2>Schedule</h2>
      <p class="small">A fixed cue makes the habit stick. This makes a repeating calendar event — no push notifications needed.</p>
      <div class="seg" data-days>${DAYS.map((d, i) => `<button type="button" data-d="${i}" class="${sched.days.includes(i) ? 'on' : ''}">${d}</button>`).join('')}</div>
      <label class="field">Time<input type="time" value="${esc(sched.time)}" data-time></label>
      <button class="btn sm" data-ics>${ICONS.calendar} Download calendar event (.ics)</button>
    </section>

    <section class="card stack">
      <h2>Stake & referee</h2>
      <p class="small">Optional, honour system. If a week ends with fewer than 2 sessions, you'll see "You owe $X" until you mark it paid. The app never touches money. Changes apply from next Monday.</p>
      <div class="row"><label class="field" style="width:120px">Weekly stake ($)<input type="number" min="0" step="1" inputmode="numeric" value="${stake.amount || ''}" placeholder="0" data-stake></label>
      <label class="field grow">Where it goes (link)<input type="url" placeholder="https://… donation page" value="${esc(stake.link)}" data-stakelink></label></div>
      <div class="row" style="flex-wrap:wrap"><button class="btn sm ghost" data-savestake>Save stake</button>
      <button class="btn sm" data-referee>${ICONS.share} Send weekly report</button></div>
    </section>

    <section class="card stack">
      <h2>Physio check-in</h2>
      <label class="field">Next appointment<input type="date" value="${esc(setting('physioDate', ''))}" data-physio></label>
      <a class="btn sm ghost" href="#/summary">${ICONS.doc} Physio summary</a>
    </section>

    <section class="card stack">
      <h2>Equipment I have</h2>
      <p class="small">Draws only use what's ticked. Mat and wall are assumed.</p>
      <div class="chips">${DEFAULT_EQUIPMENT.map(k => `<label class="chip" style="cursor:pointer"><input type="checkbox" data-eq="${k}" ${eq.has(k) ? 'checked' : ''} style="width:16px;height:16px;min-height:0;accent-color:#ff3d7f">${esc(app.equipmentNames[k] || k)}</label>`).join('')}</div>
    </section>

    <section class="card stack">
      <h2>Levels</h2>
      <p class="small">Levels move on their own. Use this only if your physio wants you to start somewhere else.</p>
      ${['A', 'B', 'C'].map(s => `<div class="row"><span class="grow">${SLOT_INFO[s].name}</span><div class="seg" data-lvl="${s}">${[1, 2, 3, 4].map(l => `<button type="button" data-l="${l}" class="${lv[s] === l ? 'on' : ''}">L${l}</button>`).join('')}</div></div>`).join('')}
    </section>

    <section class="card stack">
      <h2>Your data</h2>
      <div class="row" style="flex-wrap:wrap">
        <button class="btn sm ghost" data-export>${ICONS.download} Export JSON</button>
        <label class="btn sm ghost">${ICONS.upload} Import JSON<input type="file" accept="application/json,.json" data-import hidden></label>
      </div>
      <p class="small muted">Import merges with what's here — nothing is overwritten or lost.</p>
      <button class="btn sm danger" data-reset>${ICONS.trash} Reset this device</button>
    </section>
    <p class="small muted" style="text-align:center">Core & Hips · data lives on this device${hasToken ? ' and in your secret gist' : ''}.</p>
  </div>`;

  const q = s => root.querySelector(s);
  q('[data-savesync]').addEventListener('click', async () => {
    const tok = q('[data-token]').value.trim();
    const gid = q('[data-gist]').value.trim();
    if (tok) setToken(tok);
    if (!getToken()) return toast('Paste a token first.');
    saveMeta({ gistId: gid || null });
    await syncNow();
  });
  q('[data-tokexp]').addEventListener('change', e => putSetting('tokenExpires', e.target.value));
  q('[data-syncnow]')?.addEventListener('click', () => syncNow());
  q('[data-forget]')?.addEventListener('click', () => {
    forgetToken();
    app.sync = { ...app.sync, status: 'off', message: 'Token forgotten on this device.' };
    renderSettings(root);
  });

  const saveSched = () => {
    const days = [...root.querySelectorAll('[data-days] button.on')].map(b => +b.dataset.d);
    putSetting('schedule', { days, time: q('[data-time]').value || '07:00' });
  };
  root.querySelectorAll('[data-days] button').forEach(b => b.addEventListener('click', () => { b.classList.toggle('on'); saveSched(); }));
  q('[data-time]').addEventListener('change', saveSched);
  q('[data-ics]').addEventListener('click', () => {
    const s = setting('schedule', sched);
    if (!s.days.length) return toast('Pick at least one day.');
    const t = today();
    // Start on the next chosen day (today included).
    let start = t;
    for (let i = 0; i < 7; i++) if (s.days.includes(weekday(addDays(t, i)))) { start = addDays(t, i); break; }
    const url = location.href.split('#')[0];
    download('core-and-hips.ics', buildIcs({ days: s.days, time: s.time, startDate: start, url }), 'text/calendar');
  });

  q('[data-savestake]').addEventListener('click', () => {
    const amount = Math.max(0, Math.round(+q('[data-stakelink]').closest('.row').querySelector('[data-stake]').value || 0));
    const link = q('[data-stakelink]').value.trim();
    if (link && !/^https:\/\//i.test(link)) return toast('Use an https:// link.');
    record('stakeSet', { amount, link });
    toast(amount ? `Stake set: $${amount}/week from next Monday.` : 'Stake turned off.');
  });
  q('[data-referee]').addEventListener('click', () => shareText(refereeReport(app.doc, today()), 'Core & Hips weekly report'));
  q('[data-physio]').addEventListener('change', e => putSetting('physioDate', e.target.value || null));

  root.querySelectorAll('[data-eq]').forEach(cb => cb.addEventListener('change', () => {
    putSetting('equipment', [...root.querySelectorAll('[data-eq]:checked')].map(c => c.dataset.eq));
  }));
  root.querySelectorAll('[data-lvl] button').forEach(b => b.addEventListener('click', () => {
    const slot = b.closest('[data-lvl]').dataset.lvl;
    record('setLevel', { slot, level: +b.dataset.l });
    toast(`${SLOT_INFO[slot].name} set to L${b.dataset.l}`);
  }));

  q('[data-export]').addEventListener('click', () => download(`core-hips-backup-${today()}.json`, JSON.stringify(sanitize(app.doc), null, 1)));
  q('[data-import]').addEventListener('change', async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const incoming = JSON.parse(await f.text());
      if (!incoming || typeof incoming.events !== 'object') throw new Error();
      const before = Object.keys(app.doc.events).length;
      replaceDoc(merge(app.doc, incoming));
      toast(`Imported — ${Object.keys(app.doc.events).length - before} new records.`);
    } catch {
      toast("That file doesn't look like a Core & Hips backup.");
    }
  });
  q('[data-reset]').addEventListener('click', () => modal(`<h2>Reset this device?</h2>
    <p>This deletes the log, settings and token from <b>this device only</b>. Your gist (if any) is untouched — export a backup first if you're unsure.</p>
    <button class="btn danger block" data-yes>Delete everything here</button><button class="btn ghost block" data-close>Cancel</button>`, {
    onMount: (m) => m.querySelector('[data-yes]').addEventListener('click', () => { resetAll(); location.hash = '#/'; location.reload(); }),
  }));
}
