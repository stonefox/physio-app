// Progress: charts, levels, checkpoint history.

import { app, today, weeks, levels } from '../state.js';
import { TIERS } from '../core/scoring.js';
import { checkpoints } from '../core/checkpoints.js';
import { painByWeek } from '../core/summary.js';
import { sessions } from '../core/events.js';
import { sessionsBars, lineChart, legend, wireTips, SERIES } from './charts.js';
import { ICONS, SLOT_INFO, medal } from './icons.js';
import { esc } from './dom.js';
import { addDays, weekStart } from '../core/week.js';

export function renderProgress(root) {
  const t = today();
  const h = weeks();
  const lv = levels();
  const recentWeeks = [...h.weeks.slice(-11), { ...h.current, current: true }];
  const cps = checkpoints(app.doc);
  const first = h.weeks[0]?.weekStart || h.current.weekStart;

  // Level history: step series per slot.
  const start = lv.history.length ? null : null;
  const levelSeries = ['A', 'B', 'C'].map(s => {
    const pts = [{ date: first, v: (app.doc.settings.startLevels?.value || { A: 1, B: 1, C: 1 })[s] }];
    for (const c of lv.history.filter(c => c.slot === s)) pts.push({ date: c.date, v: c.to, tip: `${SLOT_INFO[s].name}: L${c.from} → L${c.to} (${c.reason === 'flare' ? 'eased off' : c.reason === 'levelup' ? 'level up' : 'set'})` });
    pts.push({ date: t, v: lv.levels[s], tip: `${SLOT_INFO[s].name}: L${lv.levels[s]} now` });
    return { key: s, label: `${SLOT_INFO[s].name}`, short: s, color: SERIES[s], points: pts };
  });

  const tierSeries = [{ key: 't', label: 'Tier', color: SERIES.single, points: [
    { date: first, v: 2, tip: 'Started at Gold' },
    ...h.weeks.map(w => ({ date: addDays(w.weekStart, 6), v: w.tierAfter, tip: `Week of ${w.weekStart}: ${w.count} sessions → ${TIERS[w.tierAfter]}` })),
  ] }];

  const plank = [
    { key: 'L', label: 'Left', color: SERIES.L, points: cps.filter(c => c.sidePlankL != null).map(c => ({ date: c.date, v: c.sidePlankL, tip: `Left side plank: ${c.sidePlankL}s (${c.date})` })) },
    { key: 'R', label: 'Right', color: SERIES.R, points: cps.filter(c => c.sidePlankR != null).map(c => ({ date: c.date, v: c.sidePlankR, tip: `Right side plank: ${c.sidePlankR}s (${c.date})` })) },
  ];

  const pw = Array.from({ length: 12 }, (_, i) => addDays(weekStart(t), -7 * (11 - i)));
  const pain = [{ key: 'p', label: 'Average pain', color: SERIES.single, points: painByWeek(app.doc, pw).filter(p => p.avg != null).map(p => ({ date: p.weekStart, v: Math.round(p.avg * 10) / 10, tip: `Week of ${p.weekStart}: avg ${p.avg.toFixed(1)}, max ${p.max}` })) }];

  const total = sessions(app.doc).length;
  const rate = { yes: '✓ level', mostly: '≈ mostly', no: '✗ dropped' };

  root.innerHTML = `
  <div class="stack">
    <h1>Progress</h1>
    <div class="card row fade-in" style="gap:16px">${medal(TIERS[h.tier])}
      <div class="grow"><div class="eyebrow">Tier</div><h2>${TIERS[h.tier]}</h2>
      <p class="small" style="margin:0">${total} session${total === 1 ? '' : 's'} logged · ${h.bonusBadges} bonus week${h.bonusBadges === 1 ? '' : 's'}</p></div></div>

    <div class="card fade-in"><div class="eyebrow">Sessions per week</div><div class="chart">${sessionsBars(recentWeeks)}</div></div>

    <div class="card fade-in"><div class="eyebrow">Current levels</div>
      <div class="row" style="margin:10px 0;flex-wrap:wrap;gap:8px">${['A', 'B', 'C'].map(s => `<span class="slot-badge slot-${s}"><i>${s}</i>${SLOT_INFO[s].name} · L${lv.levels[s]}${lv.counters[s] ? ` · ${lv.counters[s]}/2 ✓` : ''}</span>`).join('')}</div>
      <div class="chart">${lineChart(levelSeries, { step: true, yMin: 1, yMax: 4, yTicks: [1, 2, 3, 4].map(v => ({ v, label: `L${v}` })) })}</div>${legend(levelSeries)}</div>

    <div class="card fade-in"><div class="eyebrow">Tier history</div><div class="chart">${lineChart(tierSeries, { step: true, yMin: 0, yMax: 4, yTicks: TIERS.map((n, v) => ({ v, label: n.slice(0, 2) })) })}</div></div>

    <div class="card fade-in"><div class="eyebrow">Pain trend (weekly average)</div>
      <div class="chart">${lineChart(pain, { yMin: 0, yMax: 10, yTicks: [0, 3, 5, 10].map(v => ({ v, label: String(v) })), refLine: { v: 3, label: 'flare line', color: '#ffcc4d' } })}</div></div>

    <div class="card fade-in"><div class="row" style="justify-content:space-between"><div class="eyebrow">Checkpoints · side plank hold (s)</div><a class="btn sm ghost" href="#/checkpoint">${ICONS.flag} New</a></div>
      <div class="chart">${lineChart(plank, { yMin: 0 })}</div>${legend(plank)}
      ${cps.length ? `<details style="margin-top:12px" open><summary>All checkpoint results</summary>
      <table class="tbl"><tr><th>Date</th><th>Plank L/R</th><th>Stand L</th><th>Stand R</th><th>Hop</th></tr>
      ${cps.slice().reverse().map(c => `<tr><td>${c.date}</td><td>${c.sidePlankL ?? '–'} / ${c.sidePlankR ?? '–'} s</td><td>${rate[c.slsL] || '–'}</td><td>${rate[c.slsR] || '–'}</td><td>${c.hopPain ? '<b style="color:var(--bad)">pain</b>' : 'ok'}</td></tr>`).join('')}
      </table></details>` : ''}</div>

    <a class="btn ghost block" href="#/summary">${ICONS.doc} Physio summary</a>
  </div>`;
  wireTips(root);
}
