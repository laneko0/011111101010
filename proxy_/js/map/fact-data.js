// coordinates
const EARTH = 6371, rad = Math.PI / 180;
const PLACES = STOPS.map(s => {
  const [lat, ns, lon, ew] = s.coords.split(' ');
  return { lat: (ns === 'S' ? -1 : 1) * lat, lon: (ew === 'W' ? -1 : 1) * lon };
});
const vector = p => [Math.cos(p.lat * rad) * Math.cos(p.lon * rad), Math.cos(p.lat * rad) * Math.sin(p.lon * rad), Math.sin(p.lat * rad)];
const angle = (a, b) => Math.acos(Math.min(1, vector(a).reduce((sum, n, i) => sum + n * vector(b)[i], 0)));

// great circle
function between(a, b, f) {
  const u = vector(a), v = vector(b), w = angle(a, b);
  const [x, y, z] = u.map((n, i) => (Math.sin((1 - f) * w) * n + Math.sin(f * w) * v[i]) / Math.sin(w));
  return { lat: Math.asin(z) / rad, lon: Math.atan2(y, x) / rad };
}
const arc = (a, b) => Array.from({ length: 61 }, (_, i) => between(a, b, i / 60));
PLACES[3] = between(PLACES[2], PLACES[4], .5);

// projection in km around a center
const project = c => p => {
  const lat0 = c.lat * rad, lat = p.lat * rad, lon = (p.lon - c.lon) * rad;
  const a = angle(c, p), k = a > 1e-9 ? a / Math.sin(a) : 1;
  return [EARTH * k * Math.cos(lat) * Math.sin(lon), -EARTH * k * (Math.cos(lat0) * Math.sin(lat) - Math.sin(lat0) * Math.cos(lat) * Math.cos(lon))];
};

// distances
const LEGS = [[0, 1], [0, 1], [1, 2], [2, 4], [4, 5], [5, 6], [5, 6]];
const km = ([a, b]) => EARTH * angle(PLACES[a], PLACES[b]);
const far = d => d < 1 ? `${Math.round(d * 100) * 10} m` : d < 100 ? `${d.toFixed(1)} km` : `${Math.round(d).toLocaleString('en-US')} km`;

// sections
const SECTIONS = [
  { name: 'New York', stops: [0, 1, 2], city: NEWYORK, dates: 'Nov 16 to 17', summary: '3 stops · Nov 16 to Nov 17' },
  { name: 'In flight', stops: [3], city: null, dates: 'Nov 17', summary: '14 h 05 min · JFK to HND' },
  { name: 'Tokyo', stops: [4, 5, 6], city: TOKYO, dates: 'Nov 18 to now', summary: '3 stops · Nov 18 to now' },
];

// heat colors from green edge to white center
const HEAT = ['#e8fff4', '#aef4cc', '#58e29c', '#90e6f2', '#80c4ff', '#a8b6ff', '#d6c2ff', '#ffc2e8', '#ff98c4', '#ffd6ee', '#ffffff'];
const RAMP = {
  ...Object.fromEntries(['R', 'G', 'B'].map((c, n) => [c, HEAT.map(hex => parseInt(hex.slice(1 + n * 2, 3 + n * 2), 16) / 255).join(' ')])),
  A: PALETTE.A,
};
