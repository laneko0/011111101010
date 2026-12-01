// drawing
const heat = document.getElementById('heat'), times = document.getElementById('times'), cards = document.getElementById('cards');
times.innerHTML = SECTIONS.map(section => `<ol>${section.stops.map(i => `<li><button type="button" data-i="${i}" title="${STOPS[i].name}"><i></i>${STOPS[i].date}<br>${STOPS[i].time}</button></li>`).join('')}</ol>`).join('');

// label sides
const SIDES = ['above', 'above', 'below', 'above', 'below', 'above', 'above'];

// helpers
const middle = values => (Math.max(...values) + Math.min(...values)) / 2;
const spread = values => Math.max(...values) - Math.min(...values);
function frame(stops, x, y, width, height) {
  const local = project(between(PLACES[stops[0]], PLACES[stops[stops.length - 1]], .5));
  const points = stops.map(i => local(PLACES[i]));
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const zoom = Math.min(width / spread(xs), height / spread(ys));
  const screen = p => {
    const [u, v] = local(p);
    return [x + (u - middle(xs)) * zoom, y + (v - middle(ys)) * zoom];
  };
  return { zoom, screen, level: zoom < 40 ? 0 : zoom < 400 ? 1 : 2 };
}
const apart = (spot, a, b) => Math.hypot(spot[a][0] - spot[b][0], spot[a][1] - spot[b][1]);
const circle = ([x, y], r, on) => `<circle class="source" cx="${x}" cy="${y}" r="${r}" fill-opacity="${on ? 1 : .72}"/>`;
const target = ([x, y], r, i, current) => `<g class="stop${i === current ? ' on' : ''}" data-i="${i}"><title>${STOPS[i].name}</title><circle class="hit" cx="${x}" cy="${y}" r="${r + 8}"/><circle class="pin" cx="${x}" cy="${y}" r="5"/></g>`;
function scaleBar(zoom, left, floor, length) {
  const goal = length / zoom, power = 10 ** Math.floor(Math.log10(goal));
  const step = [5, 2, 1].find(m => m * power <= goal) * power, bar = step * zoom;
  return `<path class="scale" d="M${left},${floor - 6}v6h${bar}v-6"/>
    <text class="small" x="${left + bar / 2}" y="${floor - 10}">${step < 1 ? `${Math.round(step * 1000)} m` : `${step.toLocaleString('en-US')} km`}</text>`;
}

// close-up of stops that sit too near each other
function closeUp(pair, section, n, current, box, H, w, k) {
  const { left, top, width, height } = box;
  const { zoom, screen, level } = frame(pair, left + width / 2, top + height / 2 + 4, width * .46, height * .34);
  const spot = PLACES.map(screen);
  const radius = i => (6 + 2.5 * Math.sqrt(STOPS[i].hours)) * k;
  const lower = pair.reduce((a, b) => (spot[a][1] > spot[b][1] ? a : b));
  const [a, b] = pair, line = `M${spot[a]} L${spot[b]}`;
  const rect = `x="${left}" y="${top}" width="${width}" height="${height}" rx="12"`;
  return `<clipPath id="inset-${n}"><rect ${rect}/></clipPath>
    <g clip-path="url(#inset-${n})">
      <rect class="land" ${rect}/>
      <g class="ground" filter="url(#soft)">${ground(screen, w, H, section.city, level)}</g>
      <g filter="url(#near)"><path class="trail" d="${line}" stroke-width="${9 * k}" stroke-opacity=".3"/>${pair.map(i => circle(spot[i], radius(i), i === current)).join('')}</g>
      <path class="measure" d="${line}"/>
      <text class="far" x="${(spot[a][0] + spot[b][0]) / 2 + 28}" y="${(spot[a][1] + spot[b][1]) / 2 + 16}">${far(km(pair))}</text>
      ${pair.map(i => target(spot[i], radius(i), i, current)).join('')}
      ${pair.map(i => `<g class="stop${i === current ? ' on' : ''}" data-i="${i}"><text class="small" x="${spot[i][0]}" y="${i === lower ? spot[i][1] + radius(i) + 14 : spot[i][1] - radius(i) - 6}">${STOPS[i].name}</text></g>`).join('')}
      ${scaleBar(zoom, left + width - 62, top + height - 8, 44)}
      <text class="small caption" x="${left + 10}" y="${top + 15}">Close-up</text>
    </g>
    <rect class="rim" ${rect}/>`;
}

function panel(section, n, current, w, H, k, shift) {
  const flight = !section.city, active = section.stops.includes(current);
  const shown = flight ? [2, 3, 4] : section.stops;

  // framing never changes
  const { zoom, screen, level } = frame(flight ? LEGS[3] : section.stops, w / 2, H * .487, w * (flight ? .62 : .54), H * .16);
  const spot = PLACES.map(screen);
  const radius = i => (11 + 3.8 * Math.sqrt(STOPS[i].hours)) * k;
  const path = points => 'M' + points.map(p => screen(p).join(',')).join(' L');
  const route = path(flight ? arc(PLACES[2], PLACES[4]) : section.stops.map(i => PLACES[i]));
  const base = H * .66;

  // close-up
  const legs = flight ? [LEGS[3]] : section.stops.slice(1).map((b, m) => [section.stops[m], b]);
  const near = flight ? null : legs.find(([a, b]) => apart(spot, a, b) <= radius(a) + radius(b) + 30);
  const height = Math.min(132, H * .2);
  const box = { left: 14, top: H - 96 - height, width: w - 28, height };

  // background labels
  const names = (flight ? WORLD_NAMES : section.city.names.filter(name => name[3] === level))
    .map(([lat, lon, text]) => [...screen({ lat, lon }), text])
    .filter(([x, y]) => x > 55 && x < w - 55 && y > 200 && y < box.top - 30 && shown.every(i => Math.abs(spot[i][0] - x) > 110 || y < spot[i][1] - radius(i) - 70 || y > spot[i][1] + radius(i) + (flight ? 90 : 45)));

  // stop labels
  const groups = [];
  shown.forEach(i => {
    const close = !flight && groups.find(group => apart(spot, i, group[0]) < 44);
    if (close) close.push(i);
    else groups.push([i]);
  });
  const labels = groups.map(group => {
    const [i] = group, [x, y] = spot[i], r = Math.max(...group.map(radius));
    const lines = group.length > 1 ? group.map(j => STOPS[j].name) : [STOPS[i].name, STOPS[i].stay];
    const below = flight ? i !== 3 : SIDES[i] === 'below';
    const tx = Math.min(w - 82, Math.max(82, x));
    const ty = below ? y + r + 20 : y - r - 6 - lines.length * 14;
    return `<g class="stop${group.includes(current) ? ' on' : ''}">${lines.map((text, line) => `<text${group.length === 1 && line ? ' class="small"' : ''} x="${tx}" y="${ty + line * 14}">${text}</text>`).join('')}</g>`;
  }).join('');

  // distances
  const distances = legs.filter(leg => leg !== near).map(([a, b]) => {
    let [[x1, y1], [x2, y2]] = [spot[a], spot[b]];
    if (x1 > x2) [x1, y1, x2, y2] = [x2, y2, x1, y1];
    const turn = Math.atan2(y2 - y1, x2 - x1) / rad, steep = Math.abs(turn) > 45;
    const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
    const place = flight ? `translate(${spot[3][0]} ${spot[3][1] + radius(3) + 62})` : steep ? `translate(${mx - 42} ${my})` : `translate(${mx} ${my - 10}) rotate(${turn})`;
    return `<path class="measure" d="${path(flight ? arc(PLACES[a], PLACES[b]) : [PLACES[a], PLACES[b]])}"/><text class="far" transform="${place}">${far(km([a, b]))}</text>`;
  }).join('');

  return `<g transform="translate(${shift})" clip-path="url(#frame)">
    <g class="ground" filter="url(#soft)">${ground(screen, w, H, section.city, level)}</g>
    ${names.map(([x, y, text]) => `<text class="place" x="${x}" y="${y}">${text}</text>`).join('')}
    <g filter="url(#shadow)" opacity=".7"><use href="#sources-${n}" transform="translate(0 ${base}) matrix(1 0 .35 -.34 0 0) translate(0 ${-base})"/></g>
    <g filter="url(#thermal)"><g id="sources-${n}">
      <path class="trail" d="${route}" stroke-width="${16 * k}" stroke-opacity=".3"/>
      ${shown.map(i => circle(spot[i], radius(i), i === current)).join('')}
    </g></g>
    ${distances}
    ${shown.map(i => target(spot[i], radius(i), i, current)).join('')}
    ${labels}
    ${scaleBar(zoom, 18, box.top - 8, 70)}
    ${near ? closeUp(near, section, n, current, box, H, w, k) : ''}
    <text class="title${active ? ' on' : ''}" x="18" y="28">${section.name}</text>
    ${active ? '' : `<text class="summary" x="18" y="50">${section.summary}</text>`}
  </g>`;
}

function draw(current) {
  // phone layout
  const stacked = innerWidth < 760 || innerHeight < 480, W = innerWidth;
  const H = stacked ? Math.max(innerHeight - 44, innerHeight < 480 ? 460 : 660) : innerHeight, w = stacked ? W : W / 3;
  const tall = stacked ? H * 3 : H;
  document.body.classList.toggle('stacked', stacked);

  const k = Math.min(w / 340, H / 680);
  const area = region(0, 0, w, H);
  const gradient = (id, colors) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${H}">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;

  heat.setAttribute('viewBox', `0 0 ${W} ${tall}`);
  heat.style.width = times.style.width = `${W}px`;
  heat.style.height = `${tall}px`;
  times.style.setProperty('--section', `${H}px`);
  heat.innerHTML = `<defs>
      ${thermalFilters(12 * k, area, RAMP)}
      ${thermalFilters(6 * k, area, RAMP).replace('id="thermal"', 'id="near"').replace('id="shadow"', 'id="near-shadow"')}
      <filter id="soft" ${area}><feGaussianBlur stdDeviation="0.4"/></filter>
      <clipPath id="frame"><rect width="${w}" height="${H}"/></clipPath>
      ${gradient('sea', ['#d6ccff', '#c6c8f8', '#e2dcff', '#cfc6fa'])}
      ${gradient('silver', ['#fbfcff', '#dcdfea', '#f6f6fc', '#d5d8e6', '#eeecfc'])}
    </defs>
    ${SECTIONS.map((section, n) => panel(section, n, current, w, H, k, stacked ? `0 ${n * H}` : `${n * w} 0`)).join('')}
    ${[1, 2].map(n => `<path class="divider" d="${stacked ? `M0,${n * H}H${w}` : `M${n * w},0V${H}`}"/>`).join('')}`;

  const active = SECTIONS.findIndex(section => section.stops.includes(current));
  cards.style.left = `${(stacked ? 0 : active * w) + 18}px`;
  cards.style.top = `${(stacked ? active * H : 0) + 38}px`;
  cards.style.width = `${w - 36}px`;
}

// selecting
const refresh = start(
  (s, i) => {
    const [a, b] = LEGS[i];
    const place = `<h2>${s.name}</h2><address>${s.address}</address>`;
    return `<p>${s.date} · ${s.time}</p>${s.clue ? `<div class="spot" data-clue="${s.clue}">${place}</div>` : place}<p>${s.note}</p>
      <p class="distance">${far(km(LEGS[i]))} ${i === 3 ? 'shortest route' : 'straight line'}, ${STOPS[a].name} to ${STOPS[b].name}</p>${i === 3 ? '' : `<p class="coords">${s.coords}</p>`}`;
  },
  draw,
);
addEventListener('resize', refresh);
