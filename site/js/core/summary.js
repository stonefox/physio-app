// Plain-text physio summary.

import { sessions } from './events.js';
import { weekStart, addDays } from './week.js';
import { computeLevels } from './progression.js';
import { weeklyHistory, sessionsInWeek, TIERS, TARGET } from './scoring.js';
import { checkpoints, hopFlagActive } from './checkpoints.js';

export function painByWeek(doc, weeks) {
  return weeks.map(wk => {
    const end = addDays(wk, 6);
    const p = sessions(doc).filter(s => s.date >= wk && s.date <= end && typeof s.pain === 'number').map(s => s.pain);
    return { weekStart: wk, avg: p.length ? p.reduce((a, b) => a + b, 0) / p.length : null, max: p.length ? Math.max(...p) : null };
  });
}

export function physioSummary(doc, lib, today, { weeks: n = 8, startLevels } = {}) {
  const byId = Object.fromEntries(lib.map(e => [e.id, e]));
  const thisWeek = weekStart(today);
  const weeks = Array.from({ length: n }, (_, i) => addDays(thisWeek, -7 * (n - 1 - i)));
  const { levels, history } = computeLevels(doc, startLevels);
  const h = weeklyHistory(doc, today);
  const pain = painByWeek(doc, weeks);
  const cps = checkpoints(doc);
  const recent = sessions(doc).slice(-6);

  const L = [];
  L.push(`HOME PROGRAM SUMMARY — generated ${today}`);
  L.push('');
  L.push(`Current levels: Core (A) L${levels.A} · Hip strength (B) L${levels.B} · Single leg (C) L${levels.C}`);
  L.push(`Weekly target ${TARGET}; current tier ${TIERS[h.tier]}`);
  if (hopFlagActive(doc)) L.push('⚠ Hop test flagged groin pain — single-leg loading paused pending medical review.');
  L.push('');
  L.push('Week of     Sessions  Avg pain  Max pain');
  weeks.forEach((wk, i) => {
    const p = pain[i];
    L.push(`${wk}  ${String(sessionsInWeek(doc, wk)).padStart(8)}  ${(p.avg == null ? '–' : p.avg.toFixed(1)).padStart(8)}  ${(p.max == null ? '–' : String(p.max)).padStart(8)}`);
  });
  L.push('');
  L.push('Level changes:');
  if (!history.length) L.push('  none yet');
  for (const c of history.slice(-10)) L.push(`  ${c.date}  ${c.slot}: L${c.from} → L${c.to} (${c.reason})`);
  L.push('');
  L.push('Checkpoints (side plank L/R s · single-leg stand pelvis level L/R · hop pain):');
  if (!cps.length) L.push('  none yet');
  for (const c of cps.slice(-6)) L.push(`  ${c.date}  ${c.sidePlankL ?? '–'}/${c.sidePlankR ?? '–'} s · ${c.slsL ?? '–'}/${c.slsR ?? '–'} · ${c.hopPain ? 'YES' : 'no'}`);
  L.push('');
  L.push('Recent sessions:');
  for (const s of recent) {
    const names = (s.items || []).filter(i => i.done !== false).map(i => byId[i.exerciseId]?.name || i.exerciseId).join(', ');
    L.push(`  ${s.date} ${s.kind === 'badday' ? '(short)' : ''} pain ${s.pain ?? '–'}/10 — ${names}${s.note ? ` — "${s.note}"` : ''}`);
  }
  return L.join('\n');
}
