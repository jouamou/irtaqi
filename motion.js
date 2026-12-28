// Motion only: every effect here answers a touch or shows a change of state.
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const OUT = 'cubic-bezier(.23,1,.32,1)', MOVE = 'cubic-bezier(.77,0,.175,1)';

// Rungs behave like strings: a taut one trembles fast, a slack one swings slowly.
export function strings(svg, open) {
  const list = [...svg.querySelectorAll('.rung')].map(g => ({ g, p: g.querySelector('.line'), ...Object.fromEntries(['l', 'r', 'y', 'drop'].map(k => [k, +g.dataset[k]])), o: 0, v: 0 }));
  let last = 0, on = false, from = null, moved = false;
  const draw = s => s.p.setAttribute('d', `M${s.l} ${s.y}Q180 ${(s.y + (s.drop + s.o) * 2).toFixed(2)} ${s.r} ${s.y}`);
  const tick = now => {
    if (!svg.isConnected) return; const dt = Math.min(.032, (now - last) / 1000); last = now; let live = false;
    for (const s of list) {
      if (!s.o && !s.v) continue; const k = 2300 / (1 + s.drop / 5);
      for (let i = 0; i < 4; i++) { s.v += (-k * s.o - 5 * s.v) * dt / 4; s.o += s.v * dt / 4; }
      if (Math.abs(s.o) < .08 && Math.abs(s.v) < 3) s.o = s.v = 0; else live = true;
      draw(s);
    }
    on = live; if (live) requestAnimationFrame(tick);
  };
  const pluck = (s, a) => { if (calm()) return; s.o = Math.max(-13, Math.min(13, a)); s.v = 0; if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); } };
  const pos = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  svg.onpointerdown = e => { from = pos(e); moved = false; if (svg.hasPointerCapture?.(e.pointerId)) svg.releasePointerCapture(e.pointerId); };
  svg.onpointermove = e => {
    const p = pos(e); if (!from) { from = p; return; }
    for (const s of list) if ((from.y - s.y) * (p.y - s.y) < 0 && p.x > s.l && p.x < s.r) { pluck(s, Math.sign(p.y - from.y) * (5 + Math.abs(p.y - from.y))); if (e.buttons) moved = true; }
    from = p;
  };
  svg.onpointerup = svg.onpointerleave = () => { from = null; };
  for (const s of list) {
    s.g.onclick = e => { if (moved) { moved = false; return; } pluck(s, 9); setTimeout(() => svg.isConnected && open(s.g.dataset.ayah), e?.detail && !calm() ? 130 : 0); };
    s.g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(s.g.dataset.ayah); } };
  }
  return key => { const s = list.find(x => x.g.dataset.ayah === key); if (s) pluck(s, 12); };
}
// The chosen word travels from its button to its place in the ayah.
export function fly(el, from) {
  if (calm()) return; const a = from.getBoundingClientRect(), b = el.getBoundingClientRect();
  el.animate([{ transform: `translate(${a.x + a.width / 2 - b.x - b.width / 2}px,${a.y + a.height / 2 - b.y - b.height / 2}px) scale(.8)`, zIndex: 5 }, { transform: 'none', zIndex: 5 }], { duration: 360, easing: MOVE });
}
export function rise(list, gap = 40, max = 600) {
  const g = Math.min(gap, max / list.length), c = calm();
  list.forEach((el, i) => el.animate([{ opacity: 0, transform: c ? 'none' : 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * g, easing: OUT, fill: 'backwards' }));
}
export function bloom(petals) {
  if (calm()) return; const g = Math.min(45, 520 / petals.length);
  petals.forEach((p, i) => p.animate([{ opacity: 0, transform: 'scale(.9) rotate(-10deg)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * g, easing: OUT, fill: 'backwards' }));
}
// One ring leaves the ayah for each word the sheikh says.
export function ring(stage) {
  if (!stage || calm()) return; const r = document.createElement('i'); r.className = 'ring'; stage.append(r);
  r.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: .7 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 2200, easing: OUT }).onfinish = () => r.remove();
}
export const climb = (g, dy) => { if (!calm()) g.animate([{ transform: `translateY(${-dy}px)` }, { transform: 'none' }], { duration: 700, easing: MOVE }); };
// The reciter leaves a pause: the line under the button shows how much of it is left.
export const drain = (btn, ms) => ms > 0 && btn.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: ms, pseudoElement: '::after' });
