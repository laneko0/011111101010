// account
const ACCOUNT = 'arda.whitlock@gmail.com', PASSWORD = 'infinitesimal_f_0976';

// mails
const MAILS = [
  { id: 'aona', face: 'img/repo/aona1.jpg', from: 'Aona ♡', email: 'aona@ulive.com', subject: '卒業ライブ、ありがとう ♡ Your lost items', english: 'Thank you for coming to my farewell live ♡ Your lost items', date: 'Nov 20, 10:24', unread: true, lang: 'Japanese' },
  { id: 'law', from: 'Pemberton & Vale', email: 'hello@pemberton-vale.example', subject: 'Did an AI take your work?', date: 'Nov 18, 14:10', unread: true, ad: true },
  { id: 'hair', from: 'CrownSprout', email: 'offers@crownsprout.example', subject: 'Grow it back.', date: 'Nov 18, 03:12', unread: true, ad: true },
  { id: 'flight', from: 'Pacific Crane Airlines', email: 'tickets@pacific-crane.example', subject: 'Booking confirmed: JFK ⇄ HND · PCX7Q2', date: 'Nov 16, 22:42' },
  { id: 'referral', from: 'Jordan Pike', email: 'jordan@mail.jp-refer.org', subject: 'Proof Verification Expert: a referral for you', date: 'Nov 16, 21:47', unread: true },
  { id: 'neon', from: 'Neo Naturalist Club', email: 'ledger@neo-naturalist.example', subject: 'Log off. Look up.', date: 'Nov 16, 19:30', ad: true, star: true },
  { idle: true, from: 'Preprint Daily', subject: '32 new submissions in analysis', date: 'Nov 16, 12:00', peek: 'Today in partial differential equations and fluid dynamics.' },
  { idle: true, from: 'City Transit', subject: 'Your auto-refill receipt', date: 'Nov 16, 09:12', peek: 'Your transit card was refilled with $40.00.' },
  { idle: true, from: 'Meridian Labs', subject: 'Seminar room booking confirmed', date: 'Nov 16, 09:05', peek: 'Room 4B is yours on Thursday from 2 to 4 p.m.' },
  { idle: true, from: 'Roast & Co', subject: 'Your coffee has shipped', date: 'Nov 15, 08:30', peek: 'Two bags of medium roast are on the way.' },
  { idle: true, from: 'Mercer Library', subject: 'Two items are due Friday', date: 'Nov 14, 15:40', peek: 'Renew online or return them to the front desk.' },
  { idle: true, from: 'NUTHOUSE!', subject: 'Thanks for stopping by', date: 'Nov 13, 22:50', peek: 'Your tenth bag is on us.' },
  { idle: true, from: 'Lean Weekly', subject: '12 new threads this week', date: 'Nov 13, 08:00', peek: 'Tactics, library updates and one very long proof.' },
  { idle: true, from: 'City Power', subject: 'Your November bill is ready', date: 'Nov 12, 11:20', peek: 'Amount due: $54.18.' },
  { idle: true, from: 'West Village Dental', subject: 'Your six-month cleaning is due', date: 'Nov 11, 10:15', peek: 'Pick a time that suits you this month.' },
];

// pixel icons
const BITMAPS = {
  menu: '........... ........... ########### ........... ........... ########### ........... ........... ########### ........... ...........',
  search: '..####..... .#....#.... #......#... #......#... #......#... #......#... .#....#.... ..####.#... ........#.. .........#. ..........#',
  tune: '........... ......##... ########### ......##... ........... ........... ........... ..##....... ########### ..##....... ...........',
  help: '...#####... ..#.....#.. .#..###..#. #..#...#..# #......#..# #.....#...# #....#....# #.........# .#...#...#. ..#.....#.. ...#####...',
  gear: '....###.... .##.#.#.##. .#.##.##.#. ..#.....#.. ###.###.### #...#.#...# ###.###.### ..#.....#.. .#.##.##.#. .##.#.#.##. ....###....',
  apps: '##..##..## ##..##..## .......... .......... ##..##..## ##..##..## .......... .......... ##..##..## ##..##..##',
  pencil: '........##. .......#..# ......#.#.# .....#...#. ....#...#.. ...#...#... ..#...#.... .#...#..... .#..#...... .###....... ...........',
  inbox: '########### #.........# #.........# #.........# #.........# #.........# ####...#### #..#####..# #.........# #.........# ###########',
  star: '.....#..... .....#..... ....#o#.... ....#o#.... ####ooo#### .#ooooooo#. ..#ooooo#.. ..#ooooo#.. .#ooo#ooo#. .#o##.##o#. .##.....##.',
  clock: '...#####... ..#.....#.. .#...#...#. #....#....# #....#....# #....####.# #.........# #.........# .#.......#. ..#.....#.. ...#####...',
  send: '##......... #.##....... .#..##..... .#....##... ..#.....##. ..######### ..#.....##. .#....##... .#..##..... #.##....... ##.........',
  draft: '.######.... .#....##... .#....#.#.. .#....####. .#.......#. .#.#####.#. .#.......#. .#.#####.#. .#.......#. .#.......#. .#########.',
  bag: '....###.... ...#...#... ...#...#... .#########. .#.......#. .#.......#. .#.......#. .#.......#. .#.......#. .#.......#. .#########.',
  down: '####### .#####. ..###.. ...#...',
  plus: '........... .....#..... .....#..... .....#..... .....#..... .#########. .....#..... .....#..... .....#..... .....#..... ...........',
  archive: '########### #.........# ########### .#.......#. .#...#...#. .#...#...#. .#.#####.#. .#..###..#. .#...#...#. .#.......#. .#########.',
  spam: '...#####... ..#.....#.. .#...#...#. #....#....# #....#....# #....#....# #....#....# #.........# .#...#...#. ..#.....#.. ...#####...',
  trash: '....###.... ########### .#.......#. .#.#.#.#.#. .#.#.#.#.#. .#.#.#.#.#. .#.#.#.#.#. .#.#.#.#.#. .#.......#. .#########. ...........',
  unread: '........### ........### #######.### ##...#....# #.#.#.....# #..#......# #.........# #.........# ########### ........... ...........',
  move: '........... ####....... #...####### #.........# #.....#...# #......#..# #..######.# #......#..# #.....#...# #.........# ###########',
  dots: '## ## .. .. ## ## .. .. ## ##',
  left: '........... .......##.. ......##... .....##.... ....##..... ...##...... ....##..... .....##.... ......##... .......##.. ...........',
  right: '........... ..##....... ...##...... ....##..... .....##.... ......##... .....##.... ....##..... ...##...... ..##....... ...........',
  split: '........... ########### ........... ########### ........... ########### ........... ########### ........... ########### ...........',
  tag: '####... #...#.. #.#..#. #.....# .#...#. ..#.#.. ...#...',
  translate: '...#....... #######.... .#...#..... ..#.#...... ...#....#.. ..#.#..#.#. .#...#.#.#. #......###. ......#...# ......#...# ...........',
  print: '..#######.. ..#.....#.. ..#.....#.. ########### #.......#.# #.........# #.#######.# ###.....### ..#.###.#.. ..#.....#.. ..#######..',
  external: '......##### .........## ####....#.# #......#..# #.....#.... #....#..#.. #.......#.. #.......#.. #.......#.. #########.. ...........',
  smile: '...#####... ..#.....#.. .#.......#. #..#...#..# #..#...#..# #.........# #.#.....#.# #..#####..# .#.......#. ..#.....#.. ...#####...',
  reply: '........... ...#....... ..##....... .#######... ..##...##.. ...#....##. .........#. .........#. ........... ........... ...........',
  forward: '........... .......#... .......##.. ...#######. ..##...##.. .##....#... .#......... .#......... ........... ........... ...........',
  close: '........... .##.....##. .###...###. ..###.###.. ...#####... ....###.... ...#####... ..###.###.. .###...###. .##.....##. ...........',
};
const dots = (rows, mark) => rows.map((row, y) => [...row.matchAll(new RegExp(`${mark}+`, 'g'))].map(m => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`).join('')).join('');
const icon = name => {
  const rows = BITMAPS[name].split(' '), width = rows[0].length, height = rows.length;
  return `<svg class="ico" style="width:${width * 2}px;height:${height * 2}px" viewBox="0 0 ${width} ${height}" aria-hidden="true"><path d="${dots(rows, '#')}"/><path class="inner" d="${dots(rows, 'o')}"/></svg>`;
};
document.querySelectorAll('[data-icon]').forEach(i => (i.innerHTML = icon(i.dataset.icon)));

// pixel gmail wordmark
const WORD = ['.####................#.#', '#....#.................#', '#......###.##...###..#.#', '#..###.#..#..#.....#.#.#', '#....#.#..#..#..####.#.#', '#....#.#..#..#.#...#.#.#', '.####..#..#..#..####.#.#'];
document.querySelector('#logo span').innerHTML = `<svg class="ico" style="width:72px;height:21px" viewBox="0 0 24 7" aria-label="Gmail"><path d="${dots(WORD, '#')}"/></svg>`;

// pixel gmail logo
const picture = document.querySelector('#logo img'), tiny = Object.assign(document.createElement('canvas'), { width: 10, height: 8 });
const paint = () => {
  tiny.getContext('2d').drawImage(picture, 0, 0, tiny.width, tiny.height);
  picture.replaceWith(tiny);
};
if (picture.complete) paint();
else picture.onload = paint;

const login = document.getElementById('login'), user = document.getElementById('user'), pass = document.getElementById('pass'), error = document.getElementById('error');
const inbox = document.getElementById('inbox'), rows = document.getElementById('rows'), head = document.getElementById('head'), body = document.getElementById('body'), sheet = document.getElementById('sheet');
const content = id => document.getElementById(id).content.cloneNode(true);
const star = m => `<span class="star${m.star ? ' lit' : ''}">${icon('star')}</span>`;
let current = null;

// mail list
const peek = m => m.peek || content(m.id).firstElementChild.textContent.replace(/\s+/g, ' ').trim();
function row(m) {
  const li = document.createElement('li');
  li.className = `row${m.unread ? ' unread' : ''}${m === current ? ' on' : ''}${m.idle ? ' idle' : ''}`;
  const tag = m.idle ? 'div' : 'button';
  li.innerHTML = `<span class="box"></span>
    <${tag} type="button" class="pick"><span>${m.from}</span><small>${m.date}</small><span class="what">${m.subject}</span>
      ${m.ad ? `<span class="promo">${icon('tag')}Promotions</span>` : `<span class="peek">${peek(m)}</span>`}</${tag}>
    ${star(m)}`;
  if (!m.idle) li.querySelector('.pick').addEventListener('click', () => open(m));
  return li;
}
function show() {
  const top = rows.scrollTop;
  document.getElementById('count').textContent = MAILS.filter(m => m.unread).length || '';
  document.getElementById('range').textContent = `1–${MAILS.length} of ${MAILS.length}`;
  document.getElementById('who').textContent = ACCOUNT;
  rows.replaceChildren(...MAILS.map(row));
  inbox.hidden = false;
  rows.scrollTop = top;
}

// opened mail
const avatar = m => m.face ? `<img class="avatar" src="${m.face}" alt="">` : `<span class="avatar">${m.from[0]}</span>`;
function open(m) {
  m.unread = false;
  current = m;
  head.innerHTML = `<div class="subject">
      <div><h2>${m.subject}</h2><span class="chip">Inbox ×</span>${m.ad ? `<span class="chip promo">${icon('tag')}Promotions</span>` : ''}</div>
      <span class="icons">${icon('translate')}${icon('print')}${icon('external')}</span>
    </div>
    <div class="from">${avatar(m)}
      <div><p><b>${m.from}</b><small>&lt;${m.email}&gt;</small>${m.ad ? '<span class="link">Unsubscribe</span>' : ''}</p><p>to me ▾</p></div>
      <span class="icons"><small>${m.date}</small>${star(m)}${icon('smile')}${icon('reply')}${icon('dots')}</span>
    </div>
    ${m.lang ? `<div class="translate">${icon('translate')}<p>It looks like this message is in ${m.lang}<button type="button" id="translate">Translate to English</button></p><button type="button" id="dismiss" aria-label="Close">${icon('close')}</button></div>` : ''}`;
  body.replaceChildren(content(m.id));
  body.querySelectorAll('.rainbow').forEach(t => (t.innerHTML = [...t.textContent].map((c, i) => c === ' ' ? ' ' : `<span class="k${i % 5}">${c}</span>`).join('')));
  document.getElementById('empty').hidden = true;
  document.getElementById('open').hidden = false;
  inbox.classList.add('reading');
  show();
  sheet.scrollTop = 0;
}
document.getElementById('back').addEventListener('click', () => inbox.classList.remove('reading'));

// translation
inbox.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'dismiss') b.parentElement.remove();
  if (b.id === 'translate') {
    body.querySelectorAll('[lang]').forEach(part => (part.hidden = !part.hidden));
    const translated = b.textContent !== 'Show original';
    head.querySelector('h2').textContent = translated ? current.english : current.subject;
    b.textContent = translated ? 'Show original' : 'Translate to English';
  }
});

// phishing link
inbox.addEventListener('click', e => {
  if (!e.target.closest('.trap, .cta')) return;
  e.preventDefault();
  if (parent !== window) parent.postMessage('game-over', '*');
  else document.getElementById('over').hidden = false;
});

inbox.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.closest('.cta')) e.target.click();
});

// signing in
document.getElementById('paste').addEventListener('click', () => {
  user.value = ACCOUNT;
  pass.value = PASSWORD;
  error.textContent = '';
  error.className = '';
});
login.addEventListener('submit', e => {
  e.preventDefault();
  if (user.value.trim().toLowerCase() !== ACCOUNT || pass.value.trim() !== PASSWORD) {
    error.className = '';
    error.textContent = 'Wrong account or password.';
    return;
  }
  error.className = 'busy';
  error.textContent = 'Signing in...';
  setTimeout(() => {
    login.hidden = true;
    show();
  }, 900);
});
