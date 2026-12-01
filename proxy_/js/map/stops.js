// stops
const STOPS = [
  { kind: 'stay', hours: 0, name: 'Meridian Labs', address: 'Fifth Ave & 42nd St, New York', coords: '40.753 N 73.981 W', date: 'Nov 16', time: '18:00 EST', stay: 'left the lab', note: 'Last seen leaving here.' },
  { kind: 'stay', hours: 8, name: 'Home', address: 'West Village, New York', coords: '40.735 N 74.004 W', date: 'Nov 16', time: '19:10 EST', stay: '12 h 30 min', note: 'Last online here at 23:00. Left at 07:40 the next morning.' },
  { kind: 'move', hours: 2.4, name: 'JFK Airport', address: 'Terminal 4, Queens, New York', coords: '40.644 N 73.782 W', date: 'Nov 17', time: '08:34 EST', stay: '2 h 26 min', note: 'Boarded the 11:00 flight to Tokyo.' },
  { kind: 'move', hours: 14, name: 'New York → Tokyo', address: 'JFK → HND', coords: '69.660 N 153.600 W', date: 'Nov 17', time: '11:00 EST', stay: '14 h 05 min', note: 'In flight, about 10,900 km.' },
  { kind: 'move', hours: 2, name: 'Haneda Airport', address: 'Terminal 3, Ota-ku, Tokyo', coords: '35.545 N 139.768 E', date: 'Nov 18', time: '15:05 JST', stay: '2 h 07 min', note: 'Train to Shibuya.' },
  { kind: 'stay', hours: 24.6, name: 'プラザホテル (Plaza Hotel)', address: 'Dogenzaka, Shibuya-ku, Tokyo', coords: '35.657 N 139.697 E', date: 'Nov 18', time: '17:12 JST', stay: '24 h 38 min', note: 'Left at 17:50 the next day.' },
  { kind: 'now', hours: 46.8, name: 'GLOW SEA live house', address: 'B1F, 99-9 Maruyama-cho, Shibuya-ku, Tokyo', coords: '35.656 N 139.693 E', date: 'Nov 19', time: '18:12 JST', stay: '46 h 48 min', note: 'The phone has not moved since.', clue: 'livehouse' },
];

// address element
const addressTag = s => `<address${s.clue ? ` data-clue="${s.clue}"` : ''}>${s.address}</address>`;

// date ruler
const ruler = () => (document.getElementById('list').innerHTML = STOPS.map((s, i) => `<li><button type="button" data-i="${i}" title="${s.name}"><i></i><span>${s.date}</span><small>${s.time}</small></button></li>`).join(''));

// window card
const windowCard = s => `<header><span>Address</span><span>${s.date} · ${s.time}</span></header><div>${addressTag(s)}<h2>${s.name}</h2><p>${s.note}</p></div>`;

// selecting
function start(card, show) {
  const box = document.getElementById('cards');
  box.innerHTML = STOPS.map((s, i) => `<article>${card(s, i)}</article>`).join('');
  let current = 3;
  const pick = i => {
    current = i;
    [...box.children].forEach((c, n) => (c.hidden = n !== i));
    document.querySelectorAll('[data-i]').forEach(e => e.classList.toggle('on', Number(e.dataset.i) === i));
    show(i);
  };
  addEventListener('click', e => {
    const target = e.target.closest('[data-i]');
    if (target) pick(Number(target.dataset.i));
  });
  pick(current);
  return () => pick(current);
}
