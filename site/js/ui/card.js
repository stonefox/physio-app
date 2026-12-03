// Exercise card: diagram, cues, dose, video. Used by the session and the library.

import { renderFigure } from '../diagram/mannequin.js';
import { POSES } from '../diagram/poses.js';
import { esc } from './dom.js';
import { ICONS, SLOT_INFO } from './icons.js';

const KIND_LABEL = { physio: 'Physio', own: 'Mine', researched: 'Research', community: 'Community' };

export function figure(ex, opts = {}) {
  return renderFigure(POSES[ex.id], { label: `${ex.name} diagram`, ...opts });
}

export function slotBadge(ex, level = ex.level) {
  const info = SLOT_INFO[ex.slot];
  return `<span class="slot-badge slot-${ex.slot}"><i>${info.glyph}</i>${info.name}${level ? ` · L${level}` : ''}</span>`;
}

export function youtubeId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export function videoLite(video) {
  const id = video && youtubeId(video.url);
  if (!id) return '';
  return `<button class="video-lite" data-yt="${id}" style="background-image:url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)" aria-label="Play video: ${esc(video.title)}">
    <span class="play">${ICONS.play}</span></button>
    <p class="small muted">${esc(video.title)} — ${esc(video.channel)}</p>`;
}

/** Wire tap-to-load for any lite embeds inside root. */
export function wireVideos(root) {
  root.querySelectorAll('.video-lite[data-yt]').forEach(b =>
    b.addEventListener('click', () => {
      if (!navigator.onLine) return;
      b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&playsinline=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Exercise video"></iframe>`;
      b.style.cursor = 'default';
    }, { once: true }),
  );
}

export function cueList(ex) {
  const main = ex.cues.filter(c => c.kind !== 'community');
  const comm = ex.cues.filter(c => c.kind === 'community');
  const li = c => `<li class="${c.emphasis ? 'emph' : ''}"><span class="tag ${c.kind}">${KIND_LABEL[c.kind] || c.kind}</span><span>${esc(c.text)}</span></li>`;
  return `
    ${main.length ? `<ul class="cues">${main.map(li).join('')}</ul>` : '<p class="muted small">Cues coming soon.</p>'}
    ${comm.length ? `<h3 style="margin-top:14px">Cues others swear by</h3><ul class="cues">${comm.map(li).join('')}</ul>` : ''}`;
}

export function equipmentLine(ex, names) {
  const n = r => (Array.isArray(r) ? r.map(x => names[x] || x).join(' or ') : names[r] || r);
  const list = (ex.equipment || []).filter(r => r !== 'mat').map(n);
  return list.length ? list.join(' · ') : 'No equipment';
}

/** Steps, plus where you should and shouldn't feel it. */
export function howTo(ex, areas = {}) {
  const h = ex.howTo;
  if (!h) return '';
  const area = (a, cls) => {
    const d = areas[a.area] || { name: a.area, where: '' };
    return `<li class="${cls}"><span class="dot"></span><div><b>${esc(d.name)}</b>${d.where ? ` <span class="muted">(${esc(d.where)})</span>` : ''}${a.note ? `<div class="small">${esc(a.note)}</div>` : ''}</div></li>`;
  };
  return `
    <ol class="steps">${h.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <h3 class="feel-h good">${ICONS.check} You should feel</h3>
    <ul class="feel">${h.feel.map(a => area(a, 'yes')).join('')}</ul>
    <h3 class="feel-h bad">${ICONS.alert} You shouldn't feel</h3>
    <ul class="feel">${h.avoid.map(a => area(a, 'no')).join('')}</ul>
    <p class="small muted">A stretch or muscle effort is fine. Sharp, pinching or lingering pain isn't — stop, and log it in the pain score. Steps written for this app from the sources and your physio's cues; check anything unclear with your physio.</p>`;
}

/** Full card body (no work area). */
export function exerciseDetail(ex, names, { level, areas } = {}) {
  return `
  <div class="slot-${ex.slot} stack ex-detail">
    <div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px">${slotBadge(ex, level)}
      ${ex.unilateral ? '<span class="chip">Left first</span>' : ''}</div>
    <h2>${esc(ex.name)}</h2>
    <div class="fig-wrap">${figure(ex)}</div>
    <div class="chips"><span class="chip">${ICONS.target}${esc(ex.dose.text)}</span><span class="chip">${esc(equipmentLine(ex, names))}</span></div>
    ${ex.safetyNote ? `<div class="card tight banner warn"><div class="ic">${ICONS.alert}</div><p style="margin:0">${esc(ex.safetyNote)}</p></div>` : ''}
    ${ex.howTo ? `<h3>How to do it</h3>${howTo(ex, areas)}` : ''}
    <h3>Cues</h3>
    ${cueList(ex)}
    ${videoLite(ex.video)}
  </div>`;
}
