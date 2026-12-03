// Session flow: deal → work through cards (left first) → optional bonus → log.

import { app, byId, levels, equipment, record, today, weeks } from '../state.js';
import { loadMeta, saveMeta } from '../store.js';
import { dealSession, rerollSlot, drawBonus } from '../core/draw.js';
import { hopFlagActive, HOP_MESSAGE } from '../core/checkpoints.js';
import { TARGET } from '../core/scoring.js';
import { ICONS, SLOT_INFO } from './icons.js';
import { esc, modal, confetti, toast } from './dom.js';
import { figure, slotBadge, cueList, videoLite, wireVideos, equipmentLine, howTo } from './card.js';

let howtoOpen = false; // remembered across re-renders within the session

const saveDraft = d => saveMeta({ draft: d });
const loadDraft = () => loadMeta().draft || null;
const clearDraft = () => saveMeta({ draft: null });

function newDraft(kind) {
  const lv = levels().levels;
  let deal = dealSession(app.lib, app.doc, lv, { kind, equipment: equipment() });
  const hop = hopFlagActive(app.doc);
  if (hop) deal = deal.filter(d => d.slot !== 'C');
  return { kind, deal, rerollUsed: false, phase: 'deal', idx: 0, work: {}, startedAt: new Date().toISOString(), date: today(), hop };
}

const isHold = ex => !!(ex.dose.holdSec && !ex.dose.reps);
const target = ex => (isHold(ex) ? ex.dose.holdSec : ex.dose.reps) || [8, 10];

export function renderSession(root, kind = 'full') {
  let d = loadDraft();
  if (d && (d.date !== today() || (kind !== d.kind && d.phase === 'deal'))) d = null;
  if (!d) {
    d = newDraft(kind);
    saveDraft(d);
    if (d.hop) modal(`<div class="banner danger" style="text-align:left"><div class="ic">${ICONS.stop}</div><div>
      <h3>Before you start</h3><p style="color:var(--ink)">${esc(HOP_MESSAGE)}</p>
      <p class="small">Single-leg (C) cards are left out of today's deal.</p></div></div>
      <button class="btn block" data-close>Understood</button>`, { dismissable: false });
  }
  let timer = null;
  const stopTimer = () => { clearInterval(timer); timer = null; };

  const render = () => {
    stopTimer();
    saveDraft(d);
    if (d.phase === 'deal') return renderDeal();
    if (d.phase === 'work') return renderWork();
    if (d.phase === 'bonus') return renderBonusOffer();
    if (d.phase === 'log') return renderLog();
  };

  // ── Deal ────────────────────────────────────────────────────
  const renderDeal = () => {
    const total = d.deal.reduce((t, c) => t + 1, 0);
    root.innerHTML = `
    <div class="stack">
      <div class="row" style="justify-content:space-between">
        <div><div class="eyebrow muted">${d.kind === 'badday' ? 'Bad-day version · still counts' : 'Your hand today'}</div><h1>${d.kind === 'badday' ? 'Easy does it' : "Here's your deal"}</h1></div>
        <a class="icon-btn" href="#/" aria-label="Close">${ICONS.x}</a>
      </div>
      <div class="deck">
        ${d.deal.map((c, i) => {
          const ex = byId(c.exerciseId);
          return `<div class="deal-card flipped slot-${ex.slot} ${c.rerolled ? 'rerolled' : ''}" style="--i:${i};--dx:${(i - 1.5) * 60};--rot:${(i - 1.5) * 14}" data-card="${i}" tabindex="0">
            <div class="back">${ICONS.logo}</div>
            <div class="face">${slotBadge(ex, c.level)}<div class="fig">${figure(ex)}</div>
              <div class="nm">${esc(ex.name)}</div>
              <div class="lv">${c.lower ? '<span class="chip" style="padding:2px 8px">lighter draw</span>' : ''}${ex.unilateral ? 'L → R' : ''}</div></div>
          </div>`;
        }).join('')}
      </div>
      <p class="small muted" style="text-align:center">${d.rerollUsed ? 'Re-roll used for today.' : 'Missing kit for one? Tap a card to swap it (1 re-roll per session).'}</p>
      <button class="btn big block shine" data-start>${ICONS.play} Start · ${total} cards</button>
    </div>`;
    root.querySelector('[data-start]').addEventListener('click', () => { d.phase = 'work'; d.idx = 0; render(); });
    root.querySelectorAll('[data-card]').forEach(el => el.addEventListener('click', () => {
      const c = d.deal[+el.dataset.card];
      const ex = byId(c.exerciseId);
      modal(`<div class="slot-${ex.slot} stack">${slotBadge(ex, c.level)}<h2>${esc(ex.name)}</h2>
        <div>${figure(ex)}</div><p class="small">${esc(ex.dose.text)} · ${esc(equipmentLine(ex, app.equipmentNames))}</p>
        ${d.rerollUsed ? '<p class="small muted">Re-roll already used today.</p>' : `<button class="btn block" data-reroll>${ICONS.reroll} Swap this card</button>`}
        <button class="btn ghost block" data-close>Keep it</button></div>`, {
        onMount: (m, close) => m.querySelector('[data-reroll]')?.addEventListener('click', () => {
          const next = rerollSlot(app.lib, app.doc, levels().levels, d.deal, c.slot, { equipment: equipment() });
          if (next === d.deal) { toast('No other card available for that slot.'); return; }
          d.deal = next;
          d.rerollUsed = true;
          close();
          render();
        }),
      });
    }));
  };

  // ── Work ────────────────────────────────────────────────────
  const renderWork = () => {
    const c = d.deal[d.idx];
    const ex = byId(c.exerciseId);
    const w = (d.work[d.idx] ||= { round: 1, side: ex.unilateral ? 'L' : 'B', left: [], right: [], both: [], count: 0, secs: 0 });
    const rounds = ex.dose.rounds || 2;
    const [lo, hi] = target(ex);
    const hold = isHold(ex);
    const cap = w.side === 'R' ? w.left[w.round - 1] : null;
    const unit = hold ? 's' : 'reps';
    const val = hold ? w.secs : w.count;
    const prog = Math.min(1, val / (cap ?? hi));
    const R = 84, C = 2 * Math.PI * R;
    const isLast = d.idx === d.deal.length - 1;

    root.innerHTML = `
    <div class="stack slot-${ex.slot}">
      <div class="row" style="justify-content:space-between">
        <button class="icon-btn" data-back aria-label="Back">${ICONS.back}</button>
        <div class="pips">${d.deal.map((_, i) => `<span class="pip ${i < d.idx ? 'on' : i === d.idx ? 'bonus' : ''}"></span>`).join('')}</div>
        <a class="icon-btn" href="#/" aria-label="Pause session">${ICONS.pause}</a>
      </div>
      <div class="card stack">
        <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px">${slotBadge(ex, c.level)}<span class="chip">${ICONS.target}${esc(ex.dose.text)}</span></div>
        <h2>${esc(ex.name)}</h2>
        <div class="fig-wrap">${figure(ex, { mirror: w.side === 'R' })}</div>
        ${ex.safetyNote ? `<div class="card tight banner warn"><div class="ic">${ICONS.alert}</div><p style="margin:0">${esc(ex.safetyNote)}</p></div>` : ''}
      </div>

      <div class="card stack">
        <div class="row" style="justify-content:space-between"><div class="eyebrow">Round ${w.round} of ${rounds}</div>
          <span class="small muted">${hold ? `${lo}–${hi} s hold` : `${lo}–${hi} slow reps`}</span></div>
        ${ex.unilateral ? `<div class="side-tabs"><div class="${w.side === 'L' ? 'on' : w.left.length >= w.round ? 'done' : ''}">Left ${w.left[w.round - 1] != null ? `· ${w.left[w.round - 1]}` : ''}</div><div class="${w.side === 'R' ? 'on' : ''}">Right${cap != null ? ` · match ${cap}` : ''}</div></div>` : ''}
        <div class="ring" data-tap role="button" aria-label="${hold ? 'Start or pause timer' : 'Count a rep'}">
          <svg viewBox="0 0 190 190"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--s1)"/><stop offset="1" stop-color="var(--s2)"/></linearGradient></defs>
            <circle cx="95" cy="95" r="${R}" stroke="rgba(255,255,255,.1)" stroke-width="14" fill="none"/>
            <circle class="ring-fg" cx="95" cy="95" r="${R}" stroke="url(#rg)" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - prog)}" style="transition:stroke-dashoffset .3s"/></svg>
          <div class="val"><div><b data-val>${val}</b><br><span>${hold ? (timer ? 'tap to pause' : 'tap to start') : 'tap per rep'}</span></div></div>
        </div>
        <div class="row" style="justify-content:center">
          <button class="icon-btn" data-dec aria-label="Minus">${ICONS.minus}</button>
          <span class="small muted" style="min-width:110px;text-align:center">${cap != null ? `Right is capped at ${cap} ${unit}` : unit}</span>
          <button class="icon-btn" data-inc aria-label="Plus">${ICONS.plus}</button>
        </div>
        <button class="btn block" data-done>${ICONS.check} ${doneLabel(ex, w, rounds, isLast)}</button>
        <button class="btn ghost sm" data-skip style="align-self:center">Skip this one</button>
      </div>

      ${ex.howTo ? `<details class="card howto" ${howtoOpen ? 'open' : ''}><summary><h3>How to do it</h3><span class="small muted">steps · where to feel it</span></summary><div class="stack" style="margin-top:12px">${howTo(ex, app.bodyAreas)}</div></details>` : ''}
      <div class="card stack"><h3>Cues</h3>${cueList(ex)}${videoLite(ex.video)}</div>
    </div>`;
    wireVideos(root);
    root.querySelector('details.howto')?.addEventListener('toggle', e => { howtoOpen = e.target.open; });

    const valEl = root.querySelector('[data-val]');
    const ring = root.querySelector('.ring-fg');
    const update = () => {
      let v = hold ? w.secs : w.count;
      if (cap != null && v > cap) { v = cap; if (hold) w.secs = cap; else w.count = cap; }
      valEl.textContent = v;
      ring.style.strokeDashoffset = C * (1 - Math.min(1, v / (cap ?? hi)));
      saveDraft(d);
    };
    const bump = n => {
      if (hold) w.secs = Math.max(0, w.secs + n);
      else w.count = Math.max(0, w.count + n);
      update();
    };
    root.querySelector('[data-inc]').addEventListener('click', () => bump(1));
    root.querySelector('[data-dec]').addEventListener('click', () => bump(-1));
    root.querySelector('[data-tap]').addEventListener('click', () => {
      if (!hold) { bump(1); tick(); return; }
      if (timer) { stopTimer(); root.querySelector('.val span').textContent = 'tap to start'; return; }
      root.querySelector('.val span').textContent = 'tap to pause';
      timer = setInterval(() => {
        w.secs += 1;
        update();
        const goal = cap ?? lo;
        if (w.secs === goal) beep();
        if (cap != null && w.secs >= cap) stopTimer();
      }, 1000);
    });
    root.querySelector('[data-back]').addEventListener('click', () => {
      if (d.idx > 0) { d.idx -= 1; } else { d.phase = 'deal'; }
      render();
    });
    root.querySelector('[data-skip]').addEventListener('click', () => { c.done = false; advance(); });
    root.querySelector('[data-done]').addEventListener('click', () => {
      const v = hold ? w.secs : w.count;
      if (w.side === 'L') {
        askLeft(v, hold, n => { w.left[w.round - 1] = n; w.side = 'R'; w.count = hold ? 0 : n; w.secs = 0; render(); });
        return;
      }
      if (w.side === 'R') w.right[w.round - 1] = v;
      else w.both[w.round - 1] = v;
      if (w.round < rounds) {
        w.round += 1;
        w.side = ex.unilateral ? 'L' : 'B';
        w.count = 0; w.secs = 0;
        render();
      } else {
        c.done = true;
        advance();
      }
    });
  };

  const askLeft = (v, hold, cb) => {
    modal(`<h2>${hold ? 'Seconds held on left?' : 'Reps done on left?'}</h2>
      <p class="small">The right side only matches this — never more.</p>
      <input type="number" inputmode="numeric" min="0" value="${v}" data-n style="font-size:28px;text-align:center">
      <button class="btn block" data-ok>${ICONS.next} Now the right</button>`, {
      onMount: (m, close) => {
        const inp = m.querySelector('[data-n]');
        m.querySelector('[data-ok]').addEventListener('click', () => { close(); cb(Math.max(0, parseInt(inp.value, 10) || 0)); });
      },
    });
  };

  const advance = () => {
    if (d.idx < d.deal.length - 1) { d.idx += 1; d.phase = 'work'; }
    else if (!d.deal.some(x => x.bonus) && d.kind === 'full') d.phase = 'bonus';
    else d.phase = 'log';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Bonus offer ─────────────────────────────────────────────
  const renderBonusOffer = () => {
    root.innerHTML = `
    <div class="stack" style="text-align:center;padding-top:30px">
      <div style="font-size:64px">⚡️</div>
      <h1 class="grad-text">Main set done!</h1>
      <p>Got 3 more minutes? One bonus card — easier than your usual level. Totally optional.</p>
      <button class="btn big block shine" data-yes>${ICONS.bolt} Deal a bonus card</button>
      <button class="btn ghost block" data-no>I'm done — log it</button>
    </div>`;
    root.querySelector('[data-yes]').addEventListener('click', () => {
      const b = drawBonus(app.lib, levels().levels, d.deal, { equipment: equipment() });
      if (!b) { toast('No bonus card available.'); d.phase = 'log'; return render(); }
      d.deal.push(b);
      d.idx = d.deal.length - 1;
      d.phase = 'work';
      render();
    });
    root.querySelector('[data-no]').addEventListener('click', () => { d.phase = 'log'; render(); });
  };

  // ── Log ─────────────────────────────────────────────────────
  const renderLog = () => {
    d.pain ??= 0;
    const done = d.deal.map((c, i) => ({ c, i, ex: byId(c.exerciseId) })).filter(x => x.c.done !== false && x.ex.slot !== 'M');
    root.innerHTML = `
    <div class="stack">
      <h1>How did it go?</h1>
      <div class="card stack">
        <div class="row" style="justify-content:space-between"><h3>Pain during / after</h3><b data-painv style="font-size:28px">${d.pain}<span class="small muted">/10</span></b></div>
        <input class="pain" type="range" min="0" max="10" step="1" value="${d.pain}" data-pain aria-label="Pain 0 to 10">
        <p class="small muted" data-painmsg>${painMsg(d.pain)}</p>
      </div>
      <div class="card stack">
        <h3>Hit the top of the range with clean form?</h3>
        ${done.map(({ c, i, ex }) => `
          <label class="list-item slot-${ex.slot}" style="cursor:pointer">
            <span class="slot-badge"><i>${SLOT_INFO[ex.slot].glyph}</i></span>
            <span class="grow">${esc(ex.name)}${c.bonus ? ' <span class="small muted">(bonus)</span>' : ''}</span>
            <input type="checkbox" data-top="${i}" ${c.topClean ? 'checked' : ''} style="width:26px;height:26px;min-height:0;accent-color:#ff3d7f">
          </label>`).join('')}
        ${d.kind === 'badday' ? '<p class="small muted">Bad-day sessions count for the week but not for level-ups.</p>' : ''}
      </div>
      <label class="field">Note (optional)<textarea data-note placeholder="Anything your physio should know?">${esc(d.note || '')}</textarea></label>
      <button class="btn big block shine" data-save>${ICONS.check} Save session</button>
    </div>`;
    const pain = root.querySelector('[data-pain]');
    pain.addEventListener('input', () => {
      d.pain = +pain.value;
      root.querySelector('[data-painv]').innerHTML = `${d.pain}<span class="small muted">/10</span>`;
      root.querySelector('[data-painmsg]').textContent = painMsg(d.pain);
      saveDraft(d);
    });
    root.querySelectorAll('[data-top]').forEach(cb => cb.addEventListener('change', () => { d.deal[+cb.dataset.top].topClean = cb.checked; saveDraft(d); }));
    root.querySelector('[data-note]').addEventListener('input', e => { d.note = e.target.value; saveDraft(d); });
    root.querySelector('[data-save]').addEventListener('click', save);
  };

  const save = () => {
    const before = weeks().current.count;
    const items = d.deal.map((c, i) => {
      const w = d.work[i] || {};
      const ex = byId(c.exerciseId);
      return {
        slot: c.slot, exerciseId: c.exerciseId, level: c.level ?? null, lower: !!c.lower, bonus: !!c.bonus,
        rerolled: !!c.rerolled, done: c.done !== false && !!d.work[i], topClean: !!c.topClean,
        unit: isHold(ex) ? 's' : 'reps',
        left: w.left?.length ? w.left : undefined, right: w.right?.length ? w.right : undefined, both: w.both?.length ? w.both : undefined,
      };
    });
    record('session', { kind: d.kind, date: d.date, startedAt: d.startedAt, items, rerollUsed: d.rerollUsed, pain: d.pain ?? 0, note: (d.note || '').trim() || undefined });
    clearDraft();
    const after = before + 1;
    confetti(after >= TARGET ? 140 : 60);
    const msg = after > TARGET ? `Session ${after} — that's a <b>bonus week</b> badge 🌟`
      : after === TARGET ? 'Target hit — <b>all 300 points kept</b> this week.'
      : after === 2 ? 'Week passed (2/3). <b>100 points</b> still to keep.'
      : `<b>100 more points safe.</b> ${TARGET - after} to go this week.`;
    modal(`<div style="font-size:56px">${after >= TARGET ? '🏆' : '💪'}</div><h1 class="grad-text">Logged!</h1><p style="color:var(--ink)">${msg}</p>
      <p class="small">Tomorrow I'll ask if any pain settled — that's what unlocks level-ups.</p>
      <button class="btn block" data-close>Back to Today</button>`, {
      onMount: m => m.querySelector('[data-close]').addEventListener('click', () => { location.hash = '#/'; }),
      dismissable: false,
    });
  };

  render();
  return () => stopTimer();
}

function doneLabel(ex, w, rounds, isLast) {
  if (w.side === 'L') return 'Left done';
  if (w.round < rounds) return w.side === 'R' ? 'Right done · next round' : 'Round done';
  return isLast ? 'Finish' : 'Next exercise';
}

function painMsg(p) {
  if (p === 0) return 'No pain. 🎉';
  if (p <= 3) return 'Mild — fine to keep progressing if it settles by tomorrow.';
  if (p <= 5) return 'That counts as a flare. The app will ease this slot off a notch.';
  return 'Ouch. Logged as a flare — take it easy, and check in with your physio if it lingers.';
}

let ctx;
function beep() {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.4);
  } catch { /* no audio */ }
  navigator.vibrate?.(120);
}
function tick() { navigator.vibrate?.(15); }
