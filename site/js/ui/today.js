// Today screen.

import { app, today, weeks, levels, setting, record, startLevels } from '../state.js';
import { TIERS, TARGET, nudge, debts } from '../core/scoring.js';
import { hopFlagActive, pendingNextDay, checkpointDue, physioStatus, HOP_MESSAGE } from '../core/checkpoints.js';
import { changesFromSession } from '../core/progression.js';
import { daysLeftInWeek } from '../core/week.js';
import { ICONS, medal, SLOT_INFO } from './icons.js';
import { esc, modal, confetti, toast } from './dom.js';

export function hopBanner() {
  return `<div class="card banner danger fade-in"><div class="ic">${ICONS.stop}</div>
    <div><h3>Pause single-leg work</h3><p style="margin:.3em 0 0;color:var(--ink)">${esc(HOP_MESSAGE)}</p>
    <a class="small" href="#/checkpoint" style="color:var(--ink-2)">Cleared by a doctor? Update it here.</a></div></div>`;
}

function coins(count) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    // Coin i is safe once count > i. Unsafe coins are "at risk" (still banked) during the week.
    const kept = count > i;
    out.push(`<div class="coin ${kept ? 'kept' : 'at-risk'}">${kept ? '100 ✓' : '100'}</div>`);
  }
  return out.join('');
}

function pips(count) {
  const n = Math.max(TARGET, count);
  return Array.from({ length: n }, (_, i) => `<span class="pip ${i < count ? (i >= TARGET ? 'bonus' : 'on') : ''}"></span>`).join('');
}

export function renderToday(root) {
  const t = today();
  const h = weeks();
  const cur = h.current;
  const tier = TIERS[h.tier];
  const owed = debts(app.doc, t);
  const lv = levels().levels;
  const pending = pendingNextDay(app.doc, t);
  const phys = physioStatus(app.doc, t);
  const cueIdx = Math.floor(Date.now() / 86400000) % (app.globalCues.length || 1);
  const left = daysLeftInWeek(t);
  const atRisk = Math.max(0, TARGET - cur.count) * 100;
  const nudgeText = nudge(app.doc, t);

  root.innerHTML = `
  <div class="stack">
    ${hopFlagActive(app.doc) ? hopBanner() : ''}

    ${owed.map(d => `
      <div class="card banner warn fade-in"><div class="ic">${ICONS.coin}</div>
        <div class="grow"><h3>You owe $${d.amount}</h3>
          <p>Week of ${d.weekStart} ended with fewer than 2 sessions. Honour system — pay it forward.</p>
          <div class="row" style="flex-wrap:wrap">
            ${d.link ? `<a class="btn sm ghost" href="${esc(d.link)}" target="_blank" rel="noopener">Pay ${ICONS.next}</a>` : ''}
            <button class="btn sm" data-paid="${d.weekStart}" data-amt="${d.amount}">I've paid</button>
          </div></div></div>`).join('')}

    ${pending.length ? `
      <div class="card fade-in">
        <div class="eyebrow">Quick check</div>
        <h2 style="margin:.3em 0">Did ${pending[0].date === prevDay(t) ? "yesterday's" : `${weekdayName(pending[0].date)}'s`} pain settle?</h2>
        <p class="small">Back to baseline by the next day? This decides level-ups (and protects you on a flare).</p>
        <div class="row"><button class="btn grow" data-settle="yes">${ICONS.check} Yes, settled</button>
        <button class="btn ghost grow" data-settle="no">Not really</button></div>
      </div>` : ''}

    <div class="card hero shine fade-in">
      <div class="row" style="justify-content:space-between;align-items:flex-start">
        <div>
          <div class="eyebrow">Points kept this week</div>
          <div class="big-num grad-text">300<small>/ 300</small></div>
        </div>
        <div class="row" style="gap:6px;flex-direction:column;align-items:center">${medal(tier)}<span class="small" style="font-weight:700">${tier}</span></div>
      </div>
      <div class="coins">${coins(cur.count)}</div>
      <p class="small" style="margin-top:12px">${atRisk ? `<b style="color:var(--warn)">${atRisk} points at risk</b> — ${left} day${left > 1 ? 's' : ''} left to keep them.` : '<b style="color:var(--good)">All 300 points safe this week.</b>'}</p>
      <div class="row" style="justify-content:space-between;margin-top:6px">
        <div class="pips">${pips(cur.count)}</div>
        <span class="small muted">${cur.count}/${TARGET} sessions · 2 = pass</span>
      </div>
      ${h.bonusBadges ? `<div class="chips" style="margin-top:12px"><span class="chip hot">${ICONS.sparkle} Bonus weeks × ${h.bonusBadges}</span></div>` : ''}
    </div>

    ${nudgeText ? `<div class="card tight banner info fade-in"><div class="ic">${ICONS.clock}</div><p style="margin:0;color:var(--ink)">${esc(nudgeText)}</p></div>` : ''}

    <div class="fade-in stack">
      <a class="btn big block shine" href="#/session">${ICONS.cards} Deal my session <span class="small" style="opacity:.7">~11 min</span></a>
      <a class="btn ghost block" href="#/session/badday">${ICONS.feather} Bad-day version <span class="small muted">~6 min, still counts</span></a>
    </div>

    <div class="card tight fade-in">
      <div class="eyebrow">Today's cue</div>
      <p class="today-cue">“${esc(app.globalCues[cueIdx] || '')}”</p>
    </div>

    <div class="card tight fade-in">
      <div class="eyebrow">Your levels</div>
      <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap">
        ${['A', 'B', 'C'].map(s => `<span class="slot-badge slot-${s}"><i>${s}</i>${SLOT_INFO[s].name} · L${lv[s]}</span>`).join('')}
      </div>
    </div>

    ${checkpointDue(app.doc, t) ? `
      <a class="card tight banner info fade-in" href="#/checkpoint" style="text-decoration:none;color:inherit">
        <div class="ic">${ICONS.flag}</div><div><h3>Fortnightly checkpoint</h3><p style="margin:.2em 0 0">Side plank, single-leg stand and a quick safety check. ~3 min.</p></div></a>` : ''}

    ${phys.kind === 'countdown' ? `
      <div class="card tight banner info fade-in"><div class="ic">${ICONS.stethoscope}</div>
        <div class="grow"><h3>Physio in ${phys.days} day${phys.days === 1 ? '' : 's'}</h3><p style="margin:.2em 0 0">${phys.date}</p></div>
        <a class="btn sm ghost" href="#/summary">Summary</a></div>`
      : phys.kind === 'nudge' ? `
      <div class="card tight banner warn fade-in"><div class="ic">${ICONS.stethoscope}</div>
        <div class="grow"><h3>Time to book a physio check-in?</h3><p style="margin:.2em 0 0">A quick booster keeps the program on track.</p>
        <div class="row" style="margin-top:8px"><a class="btn sm ghost" href="#/settings">Set date</a><button class="btn sm ghost" data-dismiss-book>Not now</button></div></div></div>` : ''}
  </div>`;

  root.querySelectorAll('[data-paid]').forEach(b => b.addEventListener('click', () => {
    record('stakePaid', { weekStart: b.dataset.paid, amount: Number(b.dataset.amt) });
    toast('Logged as paid. Thank you for keeping your word.');
  }));
  root.querySelector('[data-dismiss-book]')?.addEventListener('click', () => record('bookNudgeDismissed', {}));
  root.querySelectorAll('[data-settle]').forEach(b => b.addEventListener('click', () => {
    const s = pending[0];
    record('nextDay', { sessionId: s.id, settled: b.dataset.settle === 'yes' });
    showLevelChanges(s.id);
  }));
}

export function showLevelChanges(sessionId) {
  const ch = changesFromSession(app.doc, sessionId, startLevels());
  const ups = ch.filter(c => c.reason === 'levelup');
  const downs = ch.filter(c => c.reason === 'flare');
  if (ups.length) {
    confetti(120);
    modal(`<div style="font-size:54px">🚀</div><h1 class="grad-text">Level up!</h1>
      ${ups.map(c => `<p style="color:var(--ink)"><b>${SLOT_INFO[c.slot].name}</b>: L${c.from} → <b>L${c.to}</b></p>`).join('')}
      <p class="small">Two clean, pain-settled sessions in a row. New cards unlocked.</p>
      <button class="btn block" data-close>Let's go</button>`);
  } else if (downs.length) {
    modal(`<div style="font-size:48px">🌱</div><h2>Easing off a notch</h2>
      ${downs.map(c => `<p style="color:var(--ink)">${SLOT_INFO[c.slot].name}: L${c.from} → L${c.to}</p>`).join('')}
      <p>Flares are information, not failure. A lighter level for a bit lets things settle — you'll climb back.</p>
      <button class="btn block" data-close>Sounds good</button>`);
  } else {
    toast('Thanks — logged.');
  }
}

function prevDay(t) {
  const d = new Date(t + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
function weekdayName(date) {
  return new Date(date + 'T00:00:00Z').toLocaleDateString(undefined, { weekday: 'long', timeZone: 'UTC' });
}
