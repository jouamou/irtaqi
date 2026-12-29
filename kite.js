// The children's world: each surah is a kite. It climbs with every ayah learnt, and every ayah is a bow on its tail.
import { calm } from './motion.js';
const f = n => n.toFixed(1), STAR = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r = i % 2 ? 7.5 : 11; return `${f(r * Math.sin(a))} ${f(-r * Math.cos(a))}`; }).join('L');
// Width, colouring and badge change with the surah, so no two kites of the juz are alike.
export function sail(c, off = false) {
  const w = 38 + c % 5 * 5, m = c % 4, on = [[0, 1, 0, 1], [0, 0, 1, 1], [0, 1, 1, 0], [1, 0, 0, 0]][m], q = [[0, -50, w, 0], [w, 0, 0, 78], [0, 78, -w, 0], [-w, 0, 0, -50]];
  const badge = [`<circle class="badge" r="9"/>`, `<path class="badge" d="M${STAR}Z"/>`, `<path class="badge" d="M0 -12L9 0L0 12L-9 0Z"/>`][c % 3];
  return `<g class="sail">${q.map(([a, b, x, y], i) => `<path class="petal ${off ? 'off' : 'k' + on[i]}" d="M0 0L${a} ${b}L${x} ${y}Z"/>`).join('')}${off ? '' : `<path class="spar" d="M0 -50V78M${-w} 0H${w}"/>${badge}`}</g>`;
}
export const sailSvg = (c, cls = '') => `<svg class="${cls}" viewBox="-70 -64 140 156" aria-hidden="true">${sail(c)}</svg>`;
export const bow = '<path class="bow" d="M0 0L-15 -9Q-11 0 -15 9ZM0 0L15 -9Q11 0 15 9Z"/><circle class="bow" r="3.6"/>';
const cloud = (x, y, s) => `<path class="cloud" transform="translate(${x} ${y}) scale(${s})" d="M-40 12a14 14 0 012-27 22 22 0 0141-7 17 17 0 0127 14 11 11 0 012 20z"/>`;
// Height from progress. The last six bows are shown, then the one waiting to be tied.
const high = (k, n) => 292 - 212 * Math.min(1, Math.max(k / n, .13 * Math.min(k, 6)));
export function scene(list, { c, name, was }) {
  const n = list.length, k = list.filter(x => x.got).length, tail = [...list.filter(x => x.got).slice(-6), ...list.filter(x => !x.got).slice(0, 1)];
  return `<svg class="scene kites" viewBox="0 0 360 462" data-y="${f(high(k, n))}" data-from="${f(high(was, n))}" role="group" aria-label="طائرة سورة ${name}">${cloud(74, 92, 1)}${cloud(300, 210, .8)}${cloud(96, 300, .62)}<path class="thread"/><path class="tail"/><g class="kite">${sail(c, !k)}</g>${tail.map(x => `<g class="knot ${x.got ? x.due ? 'loose' : 'tied' : 'next'}${x.fresh ? ' fresh' : ''}" role="button" tabindex="0" data-ayah="${x.key}" aria-label="${x.label}"><rect class="hit" x="-30" y="-21" width="84" height="42"/><g class="tie">${bow}</g><text class="num" x="36" y="${x.got ? 5 : 9}">${x.num}</text></g>`).join('')}</svg>`;
}
// The wind moves the kite, a finger pulls it, and the tail follows bow after bow. It comes to rest by itself.
export function fly(svg, open) {
  const $ = s => svg.querySelector(s), kite = $('.kite'), thread = $('.thread'), tail = $('.tail'), Y = +svg.dataset.y, still = calm(), knots = [...svg.querySelectorAll('.knot')], seg = Math.min(46, (436 - Y - 66) / Math.max(1, knots.length));
  const K = { x: 196, y: still ? Y : +svg.dataset.from, vx: 0, vy: 0 }, pts = knots.map((g, j) => ({ g, x: 196, y: K.y + 66 + seg * (j + 1) }));
  let on = false, last = 0, t = 0, rest = 0, pull = null, down = null, moved = false;
  const draw = () => {
    const a = Math.max(-28, Math.min(28, K.vx * .09 + Math.sin(t * .9) * 4)), r = a * Math.PI / 180, bx = K.x - Math.sin(r) * 66, by = K.y + Math.cos(r) * 66;
    kite.setAttribute('transform', `translate(${f(K.x)} ${f(K.y)}) rotate(${f(a)}) scale(.85)`); thread.setAttribute('d', `M${f(K.x)} ${f(K.y)}Q${f(K.x * .45)} ${f(K.y * .4 + 290)} 26 462`);
    let d = `M${f(bx)} ${f(by)}`, px = bx, py = by; for (const p of pts) { d += `Q${f(px)} ${f((py + p.y) / 2)} ${f(p.x)} ${f(p.y)}`; px = p.x; py = p.y; p.g.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)})`); } tail.setAttribute('d', d); return [bx, by];
  };
  const tick = now => {
    if (!svg.isConnected) return; const dt = Math.min(.032, (now - last) / 1000); last = now; t += dt; rest += dt;
    const w = Math.max(0, Math.min(1, (16 - rest) / 4)), tx = pull ? pull.x : 196 + Math.sin(t * .8) * 12 * w, ty = pull ? pull.y : Y + Math.sin(t * 1.3) * 6 * w, s = pull ? 60 : 13, z = pull ? 12 : 4.6;
    K.vx += ((tx - K.x) * s - K.vx * z) * dt; K.vy += ((ty - K.y) * s - K.vy * z) * dt; K.x += K.vx * dt; K.y += K.vy * dt;
    let [x, y] = draw(); const e = 1 - Math.exp(-11 * dt);
    pts.forEach((p, j) => { p.x += (x + Math.sin(t * 1.7 - j * .8) * 9 * w - p.x) * e; p.y += (Math.min(446, y + seg) - p.y) * e; x = p.x; y = p.y; });
    if (rest > 17) { on = false; return; } requestAnimationFrame(tick);
  };
  const wake = () => { rest = 0; if (!on && !still) { on = true; last = performance.now(); requestAnimationFrame(tick); } };
  const pos = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  svg.onpointerdown = e => { down = pos(e); moved = false; };
  svg.onpointermove = e => { if (!down || still) return; const p = pos(e); if (!moved && Math.hypot(p.x - down.x, p.y - down.y) < 9) return; moved = true; pull = { x: Math.max(30, Math.min(330, p.x)), y: Math.max(40, Math.min(360, p.y)) }; wake(); };
  svg.onpointerup = svg.onpointerleave = svg.onpointercancel = () => { down = pull = null; };
  knots.forEach(g => { g.onclick = () => { if (moved) { moved = false; return; } open(g.dataset.ayah); }; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(g.dataset.ayah); } }; });
  draw(); wake(); return () => { K.vx += 260; K.vy -= 200; wake(); };
}
// The sky of all surahs: a kite lies folded on the ground until its first ayah.
export function small(c, k, n, due) {
  if (!k) return `<svg viewBox="0 0 120 176" aria-hidden="true"><path class="earth" d="M0 166H120"/><g transform="translate(60 148) rotate(76) scale(.36)">${sail(c, true)}</g></svg>`;
  const y = 112 - 72 * k / n + 16 * due, x = 60 + (c % 2 ? 14 : -14), b = Math.min(4, k), s = .42 + .16 * k / n, a = (c % 2 ? 12 : -12) + 24 * due;
  return `<svg viewBox="0 0 120 176" aria-hidden="true"><path class="earth" d="M0 166H120"/><g class="stem"><path class="thread" d="M${x} ${f(y)}Q58 ${f(y + 50)} 60 166"/><g transform="translate(${x} ${f(y)}) rotate(${f(a)}) scale(${s.toFixed(2)})"><path class="tail" d="M0 78Q14 96 0 ${78 + b * 24}"/>${Array.from({ length: b }, (_, j) => `<g transform="translate(${j % 2 ? 4 : 7} ${98 + j * 22})">${bow}</g>`).join('')}${sail(c)}</g></g></svg>`;
}
// Many little kites, one for each ayah.
export const flock = n => { const c = 94 / Math.sqrt(n), d = Math.min(.16, c * .0075); return `<svg class="hero" viewBox="-107 -107 214 214" aria-hidden="true"><g class="turn">${Array.from({ length: n }, (_, k) => { const q = c * Math.sqrt(k + .5), a = k * 2.399963; return `<path class="mini" transform="translate(${f(q * Math.cos(a))} ${f(q * Math.sin(a))}) rotate(${k * 47 % 60 - 30}) scale(${d.toFixed(3)})" d="M0 -50L44 0L0 78L-44 0Z"/>`; }).join('')}</g></svg>`; };
// Let go: a copy leaves through the top while the wird already begins.
export function launch(svg) {
  if (calm() || !svg) return; const b = svg.getBoundingClientRect(), k = svg.cloneNode(true); k.setAttribute('class', 'gone-up');
  Object.assign(k.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.width}px`, height: `${b.height}px` }); document.body.append(k);
  k.animate([{ transform: 'translateY(40px) scale(.94)' }, { transform: `translate(40px,${-b.bottom - 80}px) rotate(14deg)` }], { duration: 900, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' }).onfinish = () => k.remove(); setTimeout(() => k.remove(), 1500);
}
