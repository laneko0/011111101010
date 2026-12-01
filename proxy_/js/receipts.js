const rcpt = document.getElementById('rcpt'), rlist = document.getElementById('rlist'), rcount = document.getElementById('rcount');
const R = Math.random;
let imgs = null, cur = 0;
const phone = matchMedia('(max-width: 599px) and (max-aspect-ratio: 5/7)');

// data
const TAX = .08875;
const RCPTS = [
  { name: 'NUTHOUSE!', cls: 't2', sub: ['Roasters & snack bar', 'Tax ID: 12-3456789', '45 Bleecker St, New York', 'Tel: (212) 555-0147'],
    when: '2026-11-13 22:43', reg: '01', cashier: 'Morgan', term: 'T-0192837', slip: 'No. 9876', call: 'Roasted peanuts',
    items: [['Roasted peanuts 500g', 2, 3.5, true]], cash: 20, art: ['peanut', 'dither', .86], code: '2026111322435401' },
  { name: 'PETAL & STEM', cls: 't2', sub: ['Florist', 'Tax ID: 45-6789012', '52 Greenwich Ave, New York', 'Tel: (212) 555-0163'],
    when: '2026-11-16 18:20', reg: '01', cashier: 'June', term: 'T-0413', slip: 'No. 0457', call: 'Flower bouquet',
    items: [['Tulip bouquet', 1, 28, false]], card: '4417', art: ['bouquet', 'dither', .86, 1.05], code: '2026111618200101' },
  { name: 'WIG GALAXY', cls: 't2', sub: ['Wigs & costumes', 'Tax ID: 27-1180452', '61 Christopher St, New York', 'Tel: (212) 555-0115'],
    when: '2026-11-16 18:48', reg: '02', cashier: 'Dana', term: 'T-0302', slip: 'No. 0342', call: 'Blue wig',
    items: [['Blue wig, long', 1, 32, false]], card: '4417', art: ['wig', 'dither', .86, 1.08], ink: ['#2f6bff', '#2f6bff', '#4c7fff', '#6e98ff', '#94b3ff'], code: '2026111618480201' },
  { name: 'PACIFIC CRANE', cls: 't2', sub: ['Pacific Crane Airlines', 'E-ticket: A. Whitlock', 'New York JFK to Tokyo Haneda', 'Return Fri Nov 27'],
    when: '2026-11-16 22:42', reg: 'Web', cashier: 'Online', term: 'T-WEB', slip: 'PC 018', call: 'Flight ticket',
    items: [['JFK to HND round trip', 1, 1640, true]], card: '4417', clue: 'flight', foot: '* No sales tax on international fares', art: ['flight', 'dither', .86, .9], code: '2026111622421801' },
  { name: 'GLOW SEA', cls: 't2', sub: ['Live house'], money: n => '&yen;' + n.toLocaleString('en-US'),
    when: '2026-11-19 18:20', reg: '01', cashier: 'Yui', term: 'T-DOOR', slip: 'No. 0116', call: 'Live ticket',
    items: [['Aona farewell live', 1, 4500, true], ['Drink ticket', 1, 600, true]], cash: 10000, foot: '* Tax included', art: ['live', 'dither', .86], code: '2026111918200101' },
  { name: 'OPTIC LAB', cls: 't2', sub: ['Eyewear & repairs', 'Tax ID: 98-7654321', '128 W 14th St, New York', 'Tel: (212) 555-0198'],
    when: '2026-11-15 19:52', reg: '02', cashier: 'Priya', term: 'T-02', slip: 'No. 1023', call: 'Smart glasses',
    items: [['Smart glasses, black', 1, 449, false], ['Lens cloth', 1, 4, false]], card: '4417', clue: 'glasses', art: ['glasses', 'dither', .86], code: '2026111519520201' },
];

// receipt layout
const usd = n => '$' + n.toFixed(2);
const letters = t => [...t].map((c, i) => c === ' ' ? ' ' : `<span class="k${i % 5}">${c}</span>`).join('');
const row = (a, b) => `<div class="row"><span>${a}</span><span>${b}</span></div>`;

function barcode(code) {
  let x = 4, bars = '';
  [...code].forEach((c, i) => {
    [(c % 3) + 1, (c * 2 + 1) % 3 + 1, (+c + i) % 2 + 1].forEach(w => { bars += `<rect x="${x}" width="${w}" height="40"/>`; x += w + 1 + (w & 1); });
  });
  return `<svg class="bar" viewBox="0 0 ${x + 4} 40" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`;
}

function receipt(r) {
  const sub = r.items.reduce((s, [, q, u]) => s + q * u, 0);
  const clue = i => (r.clue && !i ? ` data-clue="${r.clue}"` : ''), money = r.money || usd;
  const tax = Math.round(r.items.reduce((s, [, q, u, ex]) => s + (ex ? 0 : q * u), 0) * TAX * 100) / 100, total = sub + tax;
  return `<article class="rc" hidden>
    <h3 class="${r.cls}">${letters(r.name)}</h3>
    <p class="sm">${r.sub.join(' &middot; ')}</p>
    <p class="big"${clue(0)}>${letters(r.call)}</p>
    <div class="body">
      <div class="main">
        ${row(r.when, 'Reg: ' + r.reg)}${row('Cashier: ' + r.cashier, 'Term: ' + r.term)}${row('Receipt', r.slip)}<hr>
        ${r.items.map(([n, q, u, ex], i) => `<div class="it"><span${clue(i)}>${n}${ex ? ' *' : ''}</span><span>${q}x</span><span>${money(q * u)}</span></div>`).join('')}<hr>
        ${row('Subtotal', money(sub))}${r.money ? '' : row('Tax (8.875%)', money(tax))}${row('Total', money(total))}
        ${r.cash ? row('Cash', money(r.cash)) + row('Change', money(r.cash - total)) : row('Card ****' + r.card, money(total))}
        ${r.items.some(i => i[3]) ? `<hr><p class="sm">${r.foot || '* Tax-exempt grocery item'}</p>` : ''}
      </div>
      <div class="side">
        <p class="sm">Thank you for your purchase!<br>We hope to see you again soon.<br>&hearts; Have a sweet, lucky day &hearts;</p>
        ${barcode(r.code)}<div class="num">${r.code}</div>
      </div>
    </div>
  </article>`;
}

// photo art
const IMG = { peanut: 'img/peanut-small.jpg', glasses: 'img/smart-glasses.jpg', flight: 'img/ticket-flight.jpg', live: 'img/ticket-live.jpg', bouquet: 'img/tulips.png?v=2', wig: 'img/wig.jpg?v=8' };
const load = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

function grey(img, cols, rows, W, H, white, fit) {
  const c = document.createElement('canvas'); c.width = cols; c.height = rows;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#fff'; g.fillRect(0, 0, cols, rows);
  const k = Math.min(W / img.width, W * 9 / 16 / img.height, H / img.height) * .9 * fit;
  const dw = img.width * k * cols / W, dh = img.height * k * rows / H;
  g.drawImage(img, (cols - dw) / 2, (rows - dh) / 2, dw, dh);
  const d = g.getImageData(0, 0, cols, rows).data, v = Array.from({ length: cols * rows }, (_, i) => (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255);
  const s = Float32Array.from(v).sort(), lo = s[s.length * .02 | 0], hi = s[s.length * .88 | 0];
  return v.map(x => { const y = Math.max(0, Math.min(1, (x - lo) / (hi - lo || 1))); return y > white ? 1 : y ** 1.3; });
}

// picture place
function placeArt(box) {
  box.style.transform = '';
  const big = phone.matches && rlist.children[cur]?.querySelector('.big');
  if (!big) return;
  const above = big.previousElementSibling, middle = (above.offsetTop + above.offsetHeight + big.nextElementSibling.offsetTop) / 2;
  box.style.transform = `translateY(${middle - rcpt.clientHeight / 2}px)`;
}

function paintArt() {
  const box = document.getElementById('rart'), [key, style, white, fit = 1] = RCPTS[cur].art, img = imgs && imgs[key];
  placeArt(box);
  const W = rcpt.clientWidth, H = rcpt.clientHeight;
  box.textContent = ''; box.dataset.style = style;
  if (!img || !W) return;
  try {
    if (style === 'ascii') {
      const fs = Math.max(7, Math.min(12, W / 110)), m = document.createElement('canvas').getContext('2d');
      m.font = `${fs}px "Azeret Mono"`;
      const cols = Math.ceil(W / m.measureText('M').width), rows = Math.ceil(H / fs), v = grey(img, cols, rows, W, H, white, fit), RAMP = '@%#*+=-:. ';
      const pre = document.createElement('pre');
      pre.style.cssText = `font-size:${fs}px;line-height:${fs}px`;
      pre.textContent = Array.from({ length: rows }, (_, y) => Array.from({ length: cols }, (_, x) => RAMP[Math.min(9, v[y * cols + x] * 10 | 0)]).join('')).join('\n');
      box.append(pre);
    } else {
      const cell = style === 'dither' ? (RCPTS[cur].ink ? 2 : 3) : 7, cols = Math.ceil(W / cell), rows = Math.ceil(H / cell), v = grey(img, cols, rows, W, H, white, fit);
      const k = style === 'dither' ? 1 : cell, c = document.createElement('canvas'), g = c.getContext('2d');
      c.width = cols * k; c.height = rows * k;
      const ink = RCPTS[cur].ink, ART = ink || ['#2f6bff', '#7a6bff', '#ff6ad5', '#35d0ff', '#b8f03a'];
      const zoom = 145 * cell / (.9 * Math.min(W, H * 16 / 9));
      const tone = (col, row, b) => {
        const x = (col - cols / 2) * zoom + 81, y = (row - rows / 2) * zoom + 91;
        const n = Math.sin(x * .06 + y * .04) + Math.sin(y * .085 - x * .035) + Math.sin((x + y) * .025);
        const jump = (Math.imul((y / 3 | 0) * 2654435761 ^ (x / 40 | 0) * 40503, 2246822519) >>> 0) % 9 === 0 ? 2 : 0;
        return ((Math.floor((n + 3) / 6 * 5 + b * 2) + jump) % 5 + 5) % 5;
      };
      const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const b = v[y * cols + x], t = ink ? Math.max(0, Math.min(4, (b - .12) * 8 | 0)) : tone(x, y, b);
        if (style === 'dither') {
          if ((ink && b >= 1) || b * (ink ? 11 : 16) >= B4[(y % 4) * 4 + x % 4] + .5) continue;
          g.fillStyle = ART[t]; g.fillRect(x, y, 1, 1);
          if ((x * 7 + y * 13) % 5 === 0) { g.fillStyle = ART[ink ? Math.min(4, t + 1) : (t + 2) % 5]; g.fillRect(x + 1, y, 1, 1); }
        } else { g.fillStyle = ART[t]; g.beginPath(); g.arc(x * k + k / 2, y * k + k / 2, (1 - b) * k * .62, 0, 7); g.fill(); }
      }
      if (style === 'dither') c.style.imageRendering = 'pixelated';
      box.append(c);
    }
  } catch (e) {
    const i = img.cloneNode(); i.style.cssText = 'object-fit:contain;filter:grayscale(1) contrast(3)'; box.append(i);
  }
}

// controls
function show(i) {
  cur = (i + RCPTS.length) % RCPTS.length;
  rlist.querySelectorAll('.rc').forEach((el, k) => { el.hidden = k !== cur; });
  rcount.textContent = `shopping_log.compiled — receipt ${cur + 1} / ${RCPTS.length}`;
  paintArt();
}


document.getElementById('rclose').addEventListener('click', () => parent.postMessage({ type: 'close-receipts' }, '*'));
document.getElementById('rprev').addEventListener('click', () => show(cur - 1));
document.getElementById('rnext').addEventListener('click', () => show(cur + 1));
addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') show(cur - 1);
  else if (e.key === 'ArrowRight') show(cur + 1);
});

// scaling
const BASE = 350;
const scale = () => { rcpt.style.zoom = Math.max(1, Math.min(innerWidth / BASE, innerHeight / 380)); };
scale();
let t; addEventListener('resize', () => { scale(); clearTimeout(t); t = setTimeout(paintArt, 120); });

// start
(async () => {
  if (document.fonts) await document.fonts.ready;
  imgs = Object.fromEntries(await Promise.all(Object.entries(IMG).map(async ([key, src]) => [key, await load(src)])));
  rlist.innerHTML = RCPTS.map(receipt).join('');
  show(0);
})();
