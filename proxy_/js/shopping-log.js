// data
const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rnd = mulberry32(32);
const pick = a => a[rnd() * a.length | 0];
const p2 = n => String(n).padStart(2, '0');
const money = n => n.toFixed(2);

const ITEMS = [
  ["Kuru Toga mechanical pencil 0.5", "stationery", 6, 16], ["Staedtler Mars eraser", "stationery", 2, 5],
  ["graph paper pad, 5mm grid", "paper", 4, 12], ["Moleskine squared notebook", "paper", 14, 24],
  ["whiteboard markers x12", "stationery", 8, 18], ["dustless chalk x24", "stationery", 6, 14],
  ["Lamy Safari fountain pen", "stationery", 28, 40], ["blue fountain-pen ink", "stationery", 9, 20],
  ["Concrete Mathematics (Knuth)", "books", 38, 64], ["Godel, Escher, Bach", "books", 18, 30],
  ["Princeton Companion to Mathematics", "books", 60, 95], ["Visual Complex Analysis", "books", 42, 70],
  ["Hardy & Wright, Theory of Numbers", "books", 45, 80], ["Proofs from THE BOOK", "books", 28, 45],
  ["Rubik's cube 3x3, speed edition", "puzzle", 9, 22], ["tangram set, walnut", "puzzle", 14, 30],
  ["d12 dodecahedron die", "puzzle", 3, 9], ["pocket slide rule", "vintage", 20, 60],
  ["Moebius strip scarf, wool", "clothes", 24, 48], ["grey cardigan", "clothes", 40, 90], ["running shoes", "clothes", 70, 130],
  ["oolong tea 250g", "tea", 12, 26], ["espresso beans 1kg", "coffee", 18, 34],
  ["instant noodles x30", "food", 12, 24], ["sourdough starter kit", "food", 11, 20],
  ["TI-89 Titanium calculator", "gadget", 90, 150], ["noise-cancelling headphones", "gadget", 120, 320],
  ["mechanical keyboard, 60%", "gadget", 80, 180], ["bike light, USB", "gadget", 10, 26],
  ["Mathematica licence (annual)", "software", 180, 420], ["Overleaf premium (annual)", "software", 70, 160],
  ["standing desk mat", "home", 30, 60], ["desk lamp, 4000K", "home", 25, 70], ["ergonomic chair", "home", 160, 420],
  ["prime-number poster, A1", "art", 18, 40], ["aloe polyphylla (the spiral one)", "plants", 16, 34],
  ["train pass, campus <-> home", "travel", 30, 95], ["conference ticket", "travel", 120, 480],
  ["gift for sister", "gift", 20, 80], ["vitamin D, 120 caps", "health", 9, 18], ["melatonin 3mg", "health", 7, 14],
];
const EVENTS = [
  ["2013-01", "enrolled. BSc mathematics. first student discount."],
  ["2013-03", "first all-nighter. the coffee budget doubles."],
  ["2013-05", "exam season. sleep_hours < 4, every day."],
  ["2013-09", "second year. number theory, finally."],
  ["2013-12", "winter break. problem set due. nothing else matters."],
];
const CONDS = ["proof.stuck", "sleep_hours < 4", "deadline_in_hours < 72", "coffee.left == 0", "conjecture.falsified", "mood == 'prime'", "rain and not umbrella", "paper.rejected"];

const orders = Array.from({ length: 280 }, () => {
  const [name, tag, lo, hi] = pick(ITEMS);
  const qty = hi <= 100 && rnd() < .2 ? 2 + (rnd() * 3 | 0) : 1;
  const unit = Math.round((lo + rnd() * (hi - lo)) * 100) / 100;
  const when = new Date(Date.UTC(2013, 0, 1) + rnd() * (Date.UTC(2013, 11, 31) - Date.UTC(2013, 0, 1)));
  when.setUTCHours(rnd() < .45 ? rnd() * 5 | 0 : 8 + (rnd() * 15 | 0), rnd() * 60 | 0);
  return { name, tag, qty, unit, total: Math.round(unit * qty * 100) / 100, when };
}).sort((a, b) => a.when - b.when);

const iso = d => d.toISOString().slice(0, 10), hm = d => d.toISOString().slice(11, 16);
const sum = orders.reduce((s, o) => s + o.total, 0);

// log lines
const lines = [
  '#!/usr/bin/env python3',
  '# shopping_log.py    subject: Arda Whitlock, 32, mathematician (number theory)',
  `# exported 2026-11-20    ${orders.length} orders    year 2013    do not edit by hand`,
  '',
  'import cart, sleep, proof',
  '',
  'owner = "A. Whitlock"', 'born  = 1994', 'log   = {}', '',
];
let ev = 0;
orders.forEach((o, i) => {
  while (ev < EVENTS.length && iso(o.when).slice(0, 7) >= EVENTS[ev][0]) { lines.push('', `# ${EVENTS[ev][0]}  ${EVENTS[ev][1]}`, ''); ev++; }
  const id = i + 1, d = iso(o.when), t = hm(o.when);
  const f = rnd();
  lines.push(
    f < .3 ? `order(${id}, "${d} ${t}", buy("${o.name}", qty=${o.qty}, price=${money(o.unit)}))  # ${o.tag}` :
    f < .5 ? `log[${id}] = {"date": "${d}", "item": "${o.name}", "total": ${money(o.total)}}` :
    f < .75 ? `${d}  ${o.tag.padEnd(10)} ${o.name.padEnd(36, '.')} $${money(o.total).padStart(8)}` :
    `if ${pick(CONDS)}: buy("${o.name}")  # ${t}  $${money(o.total)}`
  );
});
lines.forEach(t => {
  const d = document.createElement('div');
  d.textContent = t || ' ';
  if (t.startsWith('#')) d.className = 'c';
  document.getElementById('log').append(d);
});

// glitch
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BLUE = '#7f86e8', GREY = '#d0d0e0';
const PAL = [BLUE, BLUE, BLUE, GREY, GREY];
const fx = document.getElementById('fx'), doc = document.getElementById('doc'), log = document.getElementById('log');
const CELL = 4, R = Math.random;
let blocks = [];

function paint(cv, kind, color) {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height;
  g.clearRect(0, 0, w, h); g.fillStyle = color;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const on = kind === 'checker' ? ((x + y) & 1) === 0 && R() < .3 + .7 * y / h
             : (y & 1) === 0;
    if (on) g.fillRect(x, y, 1, 1);
  }
  for (let i = 3 + (w * h / 380 | 0); i--;) g.clearRect(R() * w | 0, R() * h | 0, 2 + R() * 4 | 0, 2 + R() * 3 | 0);
  g.fillStyle = color === BLUE ? GREY : BLUE;
  for (let i = 8; i--;) g.fillRect(R() * w | 0, R() * h | 0, 1 + R() * 2 | 0, 1 + R() * 2 | 0);
}

function buildBlocks() {
  fx.textContent = ''; blocks = [];
  const W = doc.clientWidth, H = doc.scrollHeight, maxC = Math.max(8, (W / CELL | 0) - 4);
  const count = Math.round(H / 330);
  for (let n = 0; n < count; n++) {
    const kind = R() < .55 ? 'checker' : 'scan', flat = R() < .5;
    const cv = document.createElement('canvas');
    cv.width = Math.min(maxC, flat ? 40 + R() * 60 | 0 : 14 + R() * 18 | 0);
    cv.height = flat ? 6 + R() * 10 | 0 : cv.width;
    cv.style.width = cv.width * CELL + 'px'; cv.style.height = cv.height * CELL + 'px';
    cv.style.left = (R() * (W - cv.width * CELL) / CELL | 0) * CELL + 'px';
    cv.style.top = (Math.max(0, Math.min(H - cv.height * CELL, (n + R()) * H / count)) / CELL | 0) * CELL + 'px';
    cv.style.setProperty('--t', 2.3 + R() * .8 + 's'); cv.style.setProperty('--d', -R() * 2.5 + 's');
    if (R() < .25) cv.className = 'blip';
    paint(cv, kind, PAL[R() * PAL.length | 0]);
    fx.append(cv);
  }
}

// loading text
const loader = document.getElementById('loader');
const onScroll = () => { if (scrollY > 160) loader.classList.add('show'); };
addEventListener('scroll', onScroll, { passive: true });

// room for the penguin
addEventListener('message', e => {
  if (e.data === 'docked' || e.data === 'undocked') document.body.classList.toggle('docked', e.data === 'docked');
});

// compile button
const btn = document.getElementById('compile');
if (parent !== window) {
  btn.disabled = true;
  btn.textContent = 'Syncing...';
}
addEventListener('message', e => {
  if (e.source !== parent || e.data !== 'log-ready' || btn.textContent !== 'Syncing...') return;
  btn.disabled = false;
  btn.textContent = 'Compile';
});

function openReceipts() {
  let o = document.getElementById('rover');
  if (!o) {
    o = document.createElement('div'); o.id = 'rover';
    o.innerHTML = '<iframe src="receipts.html?v=44" title="Receipts"></iframe>';
    document.body.append(o);
  }
  o.hidden = false;
}
addEventListener('message', e => {
  if (e.data && e.data.type === 'close-receipts') document.getElementById('rover').hidden = true;
  if (typeof e.data === 'string' && e.data.startsWith('pin:')) parent.postMessage(e.data, '*');
});
btn.addEventListener('click', () => {
  btn.disabled = true; btn.textContent = 'Compiling...'; document.body.classList.add('busy');
  setTimeout(() => {
    document.body.classList.remove('busy');
    btn.disabled = false; btn.textContent = 'Compile';
    openReceipts();
  }, 2200);
});

// start
function init() { buildBlocks(); onScroll(); }
(document.fonts ? document.fonts.ready : Promise.resolve()).then(init);
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; buildBlocks(); onScroll(); } });
