// blob colours
const BLOBS = [
  [[0, '#ff0a00', 1], [.28, '#ff3a10', 1], [.5, '#ff8a4a', .95], [.72, '#ffa0c8', .6], [1, '#ffc4e4', 0]],
  [[0, '#00a8ff', 1], [.3, '#2f7bff', 1], [.58, '#6f80ff', .9], [.82, '#b8b4ff', .5], [1, '#d8d4ff', 0]],
  [[0, '#ff4a70', 1], [.35, '#ff7ab0', .9], [.7, '#c8a0ff', .55], [1, '#d8c4ff', 0]],
];
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.append(e); return e; };

// seeded random
let seed = 21;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const defs = document.getElementById('defs');
BLOBS.forEach((stops, i) => {
  const g = el('radialGradient', { id: 'b' + i }, defs);
  stops.forEach(([offset, c, o]) => el('stop', { offset, 'stop-color': c, 'stop-opacity': o }, g));
});

// rings
const gal = document.getElementById('gal');
const rings = [[120, 360], [180, -360], [280, 360]].map(([t, turn]) => { const g = el('g', { class: 'ring' }, gal); g.style.setProperty('--t', t + 's'); g.style.setProperty('--turn', turn + 'deg'); return g; });

// disk hover
const ripple = (ring, shape) => {
  const wave = el('g', { class: 'ripple' }, ring);
  el('ellipse', shape, wave);
  wave.addEventListener('animationend', () => wave.remove());
};
const follow = (ring, orb, x, y) => {
  orb.addEventListener('pointermove', e => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ring.getScreenCTM().inverse());
    orb.style.translate = `${(p.x - x) * .4}px ${(p.y - y) * .4}px`;
  });
  orb.addEventListener('pointerleave', () => (orb.style.translate = ''));
};

// spiral arms
const ARMS = 3;
for (let n = 0; n < 18; n++) {
  const r = 330 * Math.pow(rnd(), .9), arm = n % ARMS, a = arm * 2 * Math.PI / ARMS + r * .014 + (rnd() - .5) * .9;
  const x = 500 + r * Math.cos(a), y = 500 + r * Math.sin(a), size = 80 + Math.pow(rnd(), 1.2) * 140 * (1 - r / 900);
  const k = n % 5 === 4 ? 2 : n % 2;
  const ry = size * (.45 + rnd() * .35), transform = `rotate(${Math.round(-70 + rnd() * 140)} ${x} ${y})`;
  const ring = rings[r < 120 ? 0 : r < 240 ? 1 : 2], orb = el('g', { class: 'orb' }, ring);
  const core = { cx: x, cy: y, rx: size * .5, ry: ry * .5, transform };
  el('ellipse', { cx: x, cy: y, rx: size, ry, fill: `url(#b${k})`, transform }, orb);
  el('ellipse', { ...core, class: 'hit' }, orb);
  orb.addEventListener('pointerenter', () => ripple(ring, core));
  orb.addEventListener('click', () => parent.postMessage('blob', '*'));
  follow(ring, orb, x, y);
}

// pointer movement
addEventListener('pointermove', e => {
  document.documentElement.style.setProperty('--mx', e.clientX / innerWidth - .5);
  document.documentElement.style.setProperty('--my', e.clientY / innerHeight - .5);
});
