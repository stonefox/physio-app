// Hand-rolled SVG charts. Thin marks, recessive grid, legends for ≥2 series, tap/hover tooltips.
// Palettes validated (dark surface #1e1440) with the dataviz skill's validator.

import { esc } from './dom.js';

export const SERIES = {
  A: '#f2643f', B: '#b46bff', C: '#c8920f', // slot levels
  L: '#3d9bff', R: '#e8742f', // left / right
  single: '#b46bff',
};

const W = 340, H = 170, PAD = { l: 30, r: 12, t: 12, b: 26 };
const iw = W - PAD.l - PAD.r, ih = H - PAD.t - PAD.b;

function frame(yTicks, yScale, xLabels, inner) {
  const grid = yTicks.map(t => `<line x1="${PAD.l}" x2="${W - PAD.r}" y1="${yScale(t.v)}" y2="${yScale(t.v)}" stroke="rgba(255,255,255,.08)" stroke-width="1"/>
    <text x="${PAD.l - 6}" y="${yScale(t.v) + 3}" text-anchor="end">${esc(t.label)}</text>`).join('');
  const xl = xLabels.map(x => `<text x="${x.x}" y="${H - 8}" text-anchor="middle">${esc(x.label)}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img">${grid}${xl}${inner}</svg>`;
}

const shortDate = d => { const [, m, day] = d.split('-'); return `${+day}/${+m}`; };

function empty(msg) {
  return `<div class="chart-empty small muted">${esc(msg)}</div>`;
}

/** Bars: sessions per week, with target (3) and pass (2) reference lines. */
export function sessionsBars(weeks) {
  if (!weeks.length) return empty('Your weeks will stack up here.');
  const max = Math.max(4, ...weeks.map(w => w.count));
  const y = v => PAD.t + ih - (v / max) * ih;
  const bw = Math.min(22, iw / weeks.length - 4);
  const step = iw / weeks.length;
  const bars = weeks.map((w, i) => {
    const x = PAD.l + step * i + (step - bw) / 2;
    const h = Math.max(0, y(0) - y(w.count));
    const fill = w.count >= 4 ? 'url(#gBonus)' : w.count >= 3 ? 'url(#gGood)' : w.count >= 2 ? '#8a7fd0' : '#5b4f86';
    const r = Math.min(4, h / 2);
    const path = h > 0 ? `M${x} ${y(0)} V${y(w.count) + r} q0 -${r} ${r} -${r} H${x + bw - r} q${r} 0 ${r} ${r} V${y(0)} Z` : '';
    return `<g data-tip="Week of ${shortDate(w.weekStart)}: ${w.count} session${w.count === 1 ? '' : 's'}${w.current ? ' (so far)' : ''}">
      <rect x="${PAD.l + step * i}" y="${PAD.t}" width="${step}" height="${ih}" fill="transparent"/>
      <path d="${path}" fill="${fill}" ${w.current ? 'opacity=".6"' : ''}/></g>`;
  }).join('');
  const ref = (v, label, color) => `<line x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(v)}" y2="${y(v)}" stroke="${color}" stroke-width="1.5" stroke-dasharray="4 4"/><text x="${W - PAD.r}" y="${y(v) - 4}" text-anchor="end" style="fill:${color}">${label}</text>`;
  const xLabels = weeks.map((w, i) => ({ x: PAD.l + step * i + step / 2, label: i % 2 === weeks.length % 2 ? shortDate(w.weekStart) : '' }));
  const ticks = [0, 2, 4, ...(max > 5 ? [max] : [])].map(v => ({ v, label: String(v) }));
  return frame(ticks, y, xLabels, `<defs>
    <linearGradient id="gGood" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#14b89c"/><stop offset="1" stop-color="#4ef0a5"/></linearGradient>
    <linearGradient id="gBonus" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3d7f"/><stop offset="1" stop-color="#ffd25b"/></linearGradient></defs>
    ${bars}${ref(3, 'target 3', '#4ef0a5')}${ref(2, 'pass 2', 'rgba(255,255,255,.4)')}`);
}

/**
 * Step/line chart over dates. series: [{ key, label, color, points: [{date, v, tip}] }]
 * yTicks: [{v,label}]
 */
export function lineChart(series, { yTicks, yMin, yMax, step = false, refLine } = {}) {
  const all = series.flatMap(s => s.points);
  if (!all.length) return empty('Not enough data yet.');
  const dates = [...new Set(all.map(p => p.date))].sort();
  const t = d => new Date(d + 'T00:00:00Z').getTime();
  const t0 = t(dates[0]), t1 = Math.max(t(dates.at(-1)), t0 + 86400000 * 7);
  const x = d => PAD.l + ((t(d) - t0) / (t1 - t0)) * iw;
  const lo = yMin ?? Math.min(...all.map(p => p.v)), hi = yMax ?? Math.max(...all.map(p => p.v), lo + 1);
  const y = v => PAD.t + ih - ((v - lo) / (hi - lo)) * ih;
  const ticks = yTicks || [lo, (lo + hi) / 2, hi].map(v => ({ v, label: String(Math.round(v)) }));
  const paths = series.map(s => {
    const pts = s.points.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
    if (!pts.length) return '';
    let d = `M${x(pts[0].date)} ${y(pts[0].v)}`;
    for (let i = 1; i < pts.length; i++) d += step ? ` H${x(pts[i].date)} V${y(pts[i].v)}` : ` L${x(pts[i].date)} ${y(pts[i].v)}`;
    if (step) d += ` H${W - PAD.r}`;
    const dots = pts.map(p => `<g data-tip="${esc(p.tip || `${s.label}: ${p.v} (${shortDate(p.date)})`)}"><circle cx="${x(p.date)}" cy="${y(p.v)}" r="12" fill="transparent"/><circle cx="${x(p.date)}" cy="${y(p.v)}" r="4" fill="${s.color}" stroke="#1e1440" stroke-width="2"/></g>`).join('');
    const last = pts.at(-1);
    const label = series.length > 1 && series.length <= 4 ? `<text x="${Math.min(W - PAD.r - 2, x(last.date) + 6)}" y="${y(last.v) - 6}" text-anchor="${x(last.date) > W - 50 ? 'end' : 'start'}" style="fill:var(--ink-2);font-weight:600">${esc(s.short || s.label)}</text>` : '';
    return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${dots}${label}`;
  }).join('');
  const xLabels = [dates[0], dates.at(-1)].filter((v, i, a) => a.indexOf(v) === i).map(d => ({ x: x(d), label: shortDate(d) }));
  const ref = refLine ? `<line x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(refLine.v)}" y2="${y(refLine.v)}" stroke="${refLine.color}" stroke-width="1.5" stroke-dasharray="4 4"/><text x="${W - PAD.r}" y="${y(refLine.v) - 4}" text-anchor="end" style="fill:${refLine.color}">${esc(refLine.label)}</text>` : '';
  return frame(ticks, y, xLabels, ref + paths);
}

export function legend(series) {
  if (series.length < 2) return '';
  return `<div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.label)}</span>`).join('')}</div>`;
}

/** Tap/hover tooltips for any [data-tip] inside root. */
export function wireTips(root) {
  let tip = null;
  const show = (el, ev) => {
    tip ||= Object.assign(document.createElement('div'), { className: 'chart-tip' });
    tip.textContent = el.dataset.tip;
    document.body.appendChild(tip);
    const r = el.getBoundingClientRect();
    tip.style.left = Math.min(window.innerWidth - tip.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
    tip.style.top = Math.max(8, r.top - tip.offsetHeight - 8 + window.scrollY) + 'px';
  };
  const hide = () => tip?.remove();
  root.querySelectorAll('[data-tip]').forEach(el => {
    el.addEventListener('pointerenter', e => show(el, e));
    el.addEventListener('pointerleave', hide);
    el.addEventListener('click', e => { e.stopPropagation(); show(el, e); });
  });
  document.addEventListener('click', hide, { once: true });
}
