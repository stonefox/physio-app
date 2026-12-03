// Mannequin figure renderer: one consistent figure, posed by segment directions.
//
// Pose directions are in degrees, maths-style: 0 = pointing right (the figure's forward in side view),
// 90 = up, 180 = left, -90 = down. Each pose:
//   { x, y,            pelvis position (viewBox 200 × 140, floor at y = 128)
//     torso,           direction pelvis → shoulders
//     neck,            direction shoulders → head (defaults to torso)
//     armN: [upper, fore],  armF: [...]     near / far arm
//     legN: [thigh, shin, foot?], legF: [...]  near / far leg (foot defaults to shin + 90)
//     lenN / lenF: { thigh, shin, upper, fore }  optional length scale (foreshortening) }
// Spec:
//   { view: 'side'|'front', start, end, muscles: [...], arrows: [{ at: 'legN.foot' | ... }],
//     props: [...], hold: { arm: 'N'|'F'|'both', type: 'db'|'kb' }, band: 'knees'|'ankles'|'thighs', dur }
//
// The solid figure animates (CSS, transform-only) between start and end; a faint ghost shows the end pose.

export const FLOOR = 128;
const L = { torso: 38, neck: 7, head: 8.5, upper: 22, fore: 20, thigh: 33, shin: 31, foot: 10 };
const W = { torso: 18, upper: 8.5, fore: 7.5, thigh: 12, shin: 9.5, foot: 6 };

const rad = d => (d * Math.PI) / 180;
const wrap = d => ((((d + 180) % 360) + 360) % 360) - 180;
const r1 = n => Math.round(n * 10) / 10;

// Convert a direction (maths degrees) to an absolute SVG rotation for each segment type.
const limbAbs = d => -(d + 90); // local base along +y
const torsoAbs = d => 90 - d; // local base along −y
const footAbs = d => -d; // local base along +x

function lens(p, side) {
  return { thigh: 1, shin: 1, upper: 1, fore: 1, ...(p[`len${side}`] || {}) };
}

/** Relative joint rotations + lengths for a pose. */
function joints(p, view) {
  const T = torsoAbs(p.torso);
  const out = { x: p.x, y: p.y, root: T, neck: torsoAbs(p.neck ?? p.torso) - T };
  for (const s of ['N', 'F']) {
    const arm = p[`arm${s}`] || [-90, -90];
    const leg = p[`leg${s}`] || [-90, -90];
    const ua = limbAbs(arm[0]);
    const fa = limbAbs(arm[1] ?? arm[0]);
    const th = limbAbs(leg[0]);
    const sh = limbAbs(leg[1] ?? leg[0]);
    const ft = footAbs(leg[2] ?? (leg[1] ?? leg[0]) + 90);
    out[`arm${s}`] = { s: ua - T, e: fa - ua };
    out[`leg${s}`] = { h: th - T, k: sh - th, a: ft - sh };
    out[`len${s}`] = lens(p, s);
  }
  out.view = view;
  return out;
}

/** World positions of key points (for arrows). */
export function effectors(p, view = 'side') {
  const pt = (o, d, len) => [o[0] + len * Math.cos(rad(d)), o[1] - len * Math.sin(rad(d))];
  const T = torsoAbs(p.torso);
  const off = (o, dx) => [o[0] + dx * Math.cos(rad(T)), o[1] + dx * Math.sin(rad(T))];
  const pelvis = [p.x, p.y];
  const shoulder = pt(pelvis, p.torso, L.torso);
  const hipW = view === 'front' ? 7 : 0;
  const shW = view === 'front' ? 10 : 0;
  const head = pt(shoulder, p.neck ?? p.torso, L.neck + L.head);
  const res = { pelvis, shoulder, head };
  for (const s of ['N', 'F']) {
    const sign = s === 'N' ? 1 : -1;
    const ln = lens(p, s);
    const arm = p[`arm${s}`] || [-90, -90];
    const leg = p[`leg${s}`] || [-90, -90];
    const sh = off(shoulder, sign * shW);
    const elbow = pt(sh, arm[0], L.upper * ln.upper);
    const hand = pt(elbow, arm[1] ?? arm[0], L.fore * ln.fore);
    const hip = off(pelvis, sign * hipW);
    const knee = pt(hip, leg[0], L.thigh * ln.thigh);
    const ankle = pt(knee, leg[1] ?? leg[0], L.shin * ln.shin);
    const foot = pt(ankle, leg[2] ?? (leg[1] ?? leg[0]) + 90, L.foot);
    Object.assign(res, { [`arm${s}.elbow`]: elbow, [`arm${s}.hand`]: hand, [`leg${s}.knee`]: knee, [`leg${s}.ankle`]: ankle, [`leg${s}.foot`]: foot });
  }
  return res;
}

const seg = (len, w, cls) => `<line class="${cls}" x1="0" y1="0" x2="0" y2="${r1(len)}" stroke-width="${w}"/>`;

// A group whose rotation (and optionally translation) animates between two values.
function g(a0, a1, inner, { tx0 = 0, ty0 = 0, tx1 = tx0, ty1 = ty0, cls = 'j' } = {}) {
  const b = a0 + wrap(a1 - a0);
  return `<g class="${cls}" style="--x0:${r1(tx0)}px;--y0:${r1(ty0)}px;--a0:${r1(a0)}deg;--x1:${r1(tx1)}px;--y1:${r1(ty1)}px;--a1:${r1(b)}deg">${inner}</g>`;
}

function muscleShape(m, where, view) {
  // Returns SVG for highlights that live in the given frame ('torso' | 'thighN' | 'thighF' | 'upperN')
  const e = (cx, cy, rx, ry) => `<ellipse class="mus" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
  const front = view === 'front';
  if (where === 'torso') {
    switch (m) {
      case 'core': return front ? e(0, -11, 6, 9) : e(4, -12, 3.5, 10);
      case 'obliques': return front ? e(6, -14, 3, 8) + e(-6, -14, 3, 8) : e(1, -14, 4, 9);
      case 'glute': return front ? '' : e(-6, -1, 5.5, 6.5);
      case 'gluteMed': return front ? e(8, -2, 3.5, 5) : e(-3, -4, 5, 4.5);
      case 'hipflexor': return front ? e(4, 0, 3, 4) : e(5, 1, 3.5, 5);
      case 'lats': return front ? e(8, -26, 3, 8) : e(-3, -25, 4, 9);
      case 'upperback': return front ? e(7, -30, 4, 5) + e(-7, -30, 4, 5) : e(-4, -32, 5, 5);
      default: return '';
    }
  }
  if (where === 'thighN' || where === 'thighF') {
    const t = L.thigh;
    switch (m) {
      case 'adductor': return front ? e(where === 'thighN' ? -3 : 3, t * 0.38, 3.2, 10) : e(0, t * 0.38, 4, 11);
      case 'quad': return e(front ? 0 : 3, t * 0.5, 4, 11);
      case 'hamstring': return front ? '' : e(-3, t * 0.5, 4, 11);
      default: return '';
    }
  }
  return '';
}

function band(where, s, len) {
  if (!where) return '';
  const pos = where === 'knees' ? len.thigh * L.thigh - 2 : where === 'thighs' ? len.thigh * L.thigh * 0.6 : null;
  if (pos == null) return '';
  return `<rect class="band" x="-8" y="${r1(pos - 2.5)}" width="16" height="5" rx="2.5"/>`;
}

function limbLeg(s, j0, j1, spec, cls) {
  const l0 = j0[`len${s}`];
  const l1 = j1[`len${s}`];
  const a0 = j0[`leg${s}`];
  const a1 = j1[`leg${s}`];
  const hipW = spec.view === 'front' ? (s === 'N' ? 7 : -7) : 0;
  const musc = (spec.muscles || []).map(m => muscleShape(m, `thigh${s}`, spec.view)).join('');
  const onlyNear = spec.musclesSide === 'N' && s === 'F';
  const ankleBand = spec.band === 'ankles' ? `<rect class="band" x="-7" y="-4" width="14" height="5" rx="2.5"/>` : '';
  const foot = g(a0.a, a1.a, `<line class="${cls} foot" x1="-2" y1="0" x2="${L.foot}" y2="0" stroke-width="${W.foot}"/>`);
  const shin = g(a0.k, a1.k, seg(L.shin * l0.shin, W.shin, cls) + g(0, 0, foot + ankleBand, { tx0: 0, ty0: L.shin * l0.shin, ty1: L.shin * l1.shin }), {
    tx0: 0, ty0: L.thigh * l0.thigh, ty1: L.thigh * l1.thigh,
  });
  return g(a0.h, a1.h, seg(L.thigh * l0.thigh, W.thigh, cls) + (onlyNear ? '' : musc) + band(spec.band, s, l0) + shin, { tx0: hipW, ty0: 0 });
}

function limbArm(s, j0, j1, spec, cls) {
  const l0 = j0[`len${s}`];
  const l1 = j1[`len${s}`];
  const a0 = j0[`arm${s}`];
  const a1 = j1[`arm${s}`];
  const shW = spec.view === 'front' ? (s === 'N' ? 10 : -10) : 0;
  const holds = spec.hold && (spec.hold.arm === s || spec.hold.arm === 'both');
  const hand = `<circle class="${cls}" cx="0" cy="0" r="4.2"/>` + (holds ? prop(spec.hold.type) : '');
  const fore = g(a0.e, a1.e, seg(L.fore * l0.fore, W.fore, cls) + g(0, 0, hand, { ty0: L.fore * l0.fore, ty1: L.fore * l1.fore }), {
    ty0: L.upper * l0.upper, ty1: L.upper * l1.upper,
  });
  return g(a0.s, a1.s, seg(L.upper * l0.upper, W.upper, cls) + fore, { tx0: shW, ty0: 0 });
}

function prop(type) {
  if (type === 'kb') return `<g class="prop-kb" transform="translate(0,9)"><path d="M-5 -6 a5 5 0 0 1 10 0" fill="none" stroke-width="2.5"/><circle cx="0" cy="2" r="7"/></g>`;
  // dumbbell
  return `<g class="prop-db"><rect x="-7" y="-2" width="14" height="4" rx="1.5"/><rect x="-9" y="-5" width="4" height="10" rx="1.5"/><rect x="5" y="-5" width="4" height="10" rx="1.5"/></g>`;
}

function figure(spec, j0, j1, cls) {
  const front = spec.view === 'front';
  const torsoMus = (spec.muscles || []).map(m => muscleShape(m, 'torso', spec.view)).join('');
  const shoulder = inner => g(0, 0, inner, { ty0: -L.torso });
  const head = g(j0.neck, j1.neck, `<line class="${cls}" x1="0" y1="0" x2="0" y2="${-L.neck}" stroke-width="7"/><circle class="${cls} head" cx="0" cy="${-(L.neck + L.head)}" r="${L.head}"/>`);
  const torso = front
    ? `<path class="${cls} torso" d="M-9 2 Q-11 -18 -12 -${L.torso} L12 -${L.torso} Q11 -18 9 2 Z"/>`
    : `<line class="${cls} torso" x1="0" y1="0" x2="0" y2="${-L.torso}" stroke-width="${W.torso}"/>`;
  const farCls = cls === 'body' ? 'body far' : cls;
  const inner =
    limbLeg('F', j0, j1, spec, farCls) +
    shoulder(limbArm('F', j0, j1, spec, farCls)) +
    torso +
    (cls === 'body' ? torsoMus : '') +
    shoulder(head) +
    limbLeg('N', j0, j1, spec, cls) +
    shoulder(limbArm('N', j0, j1, spec, cls));
  return g(j0.root, j1.root, inner, { tx0: j0.x, ty0: j0.y, tx1: j1.x, ty1: j1.y, cls: 'j root' });
}

function arrow(spec, a, i) {
  const p0 = effectors(spec.start, spec.view)[a.at];
  const p1 = effectors(spec.end, spec.view)[a.at];
  if (!p0 || !p1) return '';
  const [x0, y0] = p0;
  const [x1, y1] = p1;
  const dx = x1 - x0, dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) return '';
  // Offset the arc outward so it doesn't sit on the limb.
  const bend = a.bend ?? 0.35;
  const off = a.offset ?? 8;
  const nx = -dy / dist, ny = dx / dist;
  const sx = x0 + nx * off, sy = y0 + ny * off, ex = x1 + nx * off, ey = y1 + ny * off;
  const cx = (sx + ex) / 2 + nx * dist * bend, cy = (sy + ey) / 2 + ny * dist * bend;
  return `<path class="arrow" d="M${r1(sx)} ${r1(sy)} Q${r1(cx)} ${r1(cy)} ${r1(ex)} ${r1(ey)}" marker-end="url(#ah${i})"/>`;
}

function sceneProp(p) {
  switch (p.type) {
    case 'bench': return `<g class="prop"><rect x="${p.x}" y="${p.y}" width="${p.w}" height="6" rx="3"/><rect x="${p.x + 4}" y="${p.y + 6}" width="4" height="${FLOOR - p.y - 6}"/><rect x="${p.x + p.w - 8}" y="${p.y + 6}" width="4" height="${FLOOR - p.y - 6}"/></g>`;
    case 'step':
    case 'box': return `<rect class="prop" x="${p.x}" y="${FLOOR - p.h}" width="${p.w}" height="${p.h}" rx="3"/>`;
    case 'wall': return `<rect class="prop wall" x="${p.x}" y="6" width="8" height="${FLOOR - 6}" rx="2"/>`;
    case 'mirror': return `<g class="prop mirror"><rect x="${p.x}" y="20" width="10" height="${FLOOR - 26}" rx="3"/><path d="M${p.x + 2} 40 l6 -10 M${p.x + 2} 52 l6 -10" /></g>`;
    case 'roller': return `<g class="prop roller"><circle cx="${p.x}" cy="${p.y ?? FLOOR - 7}" r="${p.r ?? 7}"/><circle cx="${p.x}" cy="${p.y ?? FLOOR - 7}" r="${(p.r ?? 7) * 0.45}" class="core"/></g>`;
    case 'pillow': return `<rect class="prop soft" x="${p.x}" y="${p.y ?? FLOOR - 6}" width="${p.w ?? 18}" height="${p.h ?? 6}" rx="3"/>`;
    case 'anchor': return `<g class="prop"><circle cx="${p.x}" cy="${p.y}" r="3.5"/><line class="band-line" x1="${p.x}" y1="${p.y}" x2="${p.x2}" y2="${p.y2}"/></g>`;
    case 'mat': return `<rect class="prop mat" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="10"/>`;
    case 'kb': return `<g class="prop-kb" transform="translate(${p.x},${FLOOR - 7})"><path d="M-5 -6 a5 5 0 0 1 10 0" fill="none" stroke-width="2.5"/><circle cx="0" cy="2" r="7"/></g>`;
    default: return '';
  }
}

let uid = 0;
/**
 * @param {object} spec   diagram spec
 * @param {object} [o]    { mirror: bool (show right side), size: css width, ghost: bool }
 */
export function renderFigure(spec, o = {}) {
  if (!spec) return '';
  const id = `mq${++uid}`;
  const j0 = joints(spec.start, spec.view);
  const j1 = joints(spec.end, spec.view);
  const jEnd = j1;
  const dur = spec.dur || 3.2;
  const arrows = (spec.arrows || []).map((a, i) => arrow(spec, a, `${id}${i}`)).join('');
  const markers = (spec.arrows || []).map((_, i) => `<marker id="ah${id}${i}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" class="ah"/></marker>`).join('');
  const props = (spec.props || []).map(sceneProp).join('');
  const flip = o.mirror ? ` transform="translate(200,0) scale(-1,1)"` : '';
  return `<svg class="mq" viewBox="0 -22 200 162" role="img" aria-label="${o.label || 'exercise diagram'}" style="--dur:${dur}s">
<defs>${markers}</defs>
<g${flip}>
${spec.noFloor ? '' : `<line class="floor" x1="6" y1="${FLOOR}" x2="194" y2="${FLOOR}"/>`}
${props}
<g class="ghost">${figure(spec, jEnd, jEnd, 'gh')}</g>
${figure(spec, j0, j1, 'body')}
${arrows}
</g></svg>`;
}
