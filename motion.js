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

// Petals thrown into the air. A finger moving through them pushes them like wind. One canvas, gone when the last one lands.
let air = null;
// The classic way of learning has no petals.
let quietly = false; export const quiet = v => { quietly = v; };
export function scatter(x, y, n = 14, power = 1) {
  if (quietly) return;
  if (calm()) return;
  if (!air) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), k = Math.min(2, devicePixelRatio || 1), list = []; c.className = 'air'; c.setAttribute('aria-hidden', 'true');
    c.width = innerWidth * k; c.height = innerHeight * k; document.body.append(c);
    let last = performance.now(), px = null;
    const wind = e => { if (px) for (const p of list) { const d = Math.hypot(p.x - e.clientX, p.y - e.clientY); if (d < 90) { const f = (1 - d / 90) * 9; p.vx += (e.clientX - px[0]) * f; p.vy += (e.clientY - px[1]) * f; } } px = [e.clientX, e.clientY]; };
    addEventListener('pointermove', wind, { passive: true });
    const me = air = { list, c };
    const tick = now => {
      const dt = Math.min(.032, (now - last) / 1000); last = now; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight); g.fillStyle = getComputedStyle(document.body).getPropertyValue('--ink').trim();
      for (let i = list.length; i--;) {
        const p = list[i]; p.t += dt; p.vy += 260 * dt; const drag = Math.exp(-2.1 * dt); p.vx *= drag; p.vy *= drag;
        p.x += (p.vx + Math.sin(p.t * p.w + p.a) * 34) * dt; p.y += p.vy * dt; p.a += p.s * dt;
        if (p.y > innerHeight + 30 || p.t > 7) { list.splice(i, 1); continue; }
        g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, .25 + .75 * Math.abs(Math.cos(p.t * p.w))); g.globalAlpha = p.o * Math.min(1, (7 - p.t) / 1.2);
        g.beginPath(); if (document.documentElement.hasAttribute('data-kid')) { g.moveTo(0, -p.r); g.lineTo(p.r * .8, 0); g.lineTo(0, p.r * 1.5); g.lineTo(-p.r * .8, 0); } else { g.moveTo(-p.r, 0); g.quadraticCurveTo(0, -p.r * .8, p.r, 0); g.quadraticCurveTo(0, p.r * .8, -p.r, 0); } g.fill(); g.restore();
      }
      if (list.length) requestAnimationFrame(tick); else { c.remove(); removeEventListener('pointermove', wind); if (air === me) air = null; }
    };
    requestAnimationFrame(tick);
  }
  const R = Math.random;
  for (let i = 0; i < n && air.list.length < 140; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.6, v = (260 + R() * 420) * power; air.list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: R() * 6, s: (R() - .5) * 5, w: 2 + R() * 3, r: 6 + R() * 8, o: R() < .5 ? 1 : .55, t: 0 }); }
}
// The page is clear again before the next ayah is read.
export function settle() { if (!air) return; const a = air; air = null; a.c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).onfinish = () => { a.list.length = 0; }; }
export const scatterFrom = (el, n, power) => { if (!el) return; const b = el.getBoundingClientRect(); scatter(b.x + b.width / 2, b.y + b.height / 2, n, power); };

// A flower folded into a bud. open(0) is shut, open(1) is the full shamsa.
export function folded(petals) {
  const n = petals.length, open = p => petals.forEach((el, i) => { const a = 360 * i / n; el.style.transform = `rotate(${(-(a > 180 ? a - 360 : a) * (1 - p) * .9).toFixed(1)}deg)`; });
  open(0); return open;
}
// Stems bend away from a passing finger and swing back.
export function sway(box, stems) {
  if (calm()) return; const st = new Map(stems.map(g => [g, { o: 0, v: 0 }])); let on = false, last = 0, px = null;
  const tick = now => {
    const dt = Math.min(.032, (now - last) / 1000); last = now; let live = false;
    for (const [g, s] of st) { if (!s.o && !s.v) continue; s.v += (-90 * s.o - 3.2 * s.v) * dt; s.o += s.v * dt; if (Math.abs(s.o) < .1 && Math.abs(s.v) < .6) s.o = s.v = 0; else live = true; g.style.transform = s.o ? `rotate(${s.o.toFixed(2)}deg)` : ''; }
    on = live && box.isConnected; if (on) requestAnimationFrame(tick);
  };
  box.onpointermove = e => {
    const dx = px === null ? 0 : e.clientX - px; px = e.clientX; const s = st.get(e.target.closest?.('.sura')?.querySelector('.stem')); if (!s || !dx) return;
    s.v = Math.max(-110, Math.min(110, s.v + dx * 7)); if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); }
  };
  box.onpointerleave = () => { px = null; };
}
export const grow = stems => { if (!calm()) stems.forEach((g, i) => g.animate([{ transform: 'scale(.9,.55)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: Math.min(i, 11) * 45, easing: OUT, fill: 'backwards' })); };
export const turnIn = g => { g?.animate(calm() ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'rotate(-70deg) scale(.7)' }, { opacity: 1, transform: 'none' }], { duration: calm() ? 300 : 1300, easing: OUT, fill: 'backwards' }); };
// Loudness only. Nothing is recorded, kept or sent. Calls back with 0 to 1 about sixty times a second.
export async function listenTo(cb) {
  const s = await navigator.mediaDevices.getUserMedia({ audio: true }), x = new (window.AudioContext || window.webkitAudioContext)(), an = x.createAnalyser(), d = new Uint8Array(an.fftSize = 1024); let on = true;
  x.createMediaStreamSource(s).connect(an); x.resume?.();
  const tick = () => { if (!on) return; an.getByteTimeDomainData(d); let m = 0; for (const v of d) m += (v - 128) ** 2; cb(Math.min(1, Math.sqrt(m / d.length) / 24)); requestAnimationFrame(tick); }; tick();
  return () => { if (!on) return; on = false; s.getTracks().forEach(t => t.stop()); x.close(); };
}
