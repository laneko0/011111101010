// count 1 → 100
const n = document.getElementById("n");
const DURATION = 3600,
  t0 = performance.now();
let shown = 0;

function tick(now) {
  const t = Math.min((now - t0) / DURATION, 1);
  const v = Math.max(1, Math.round(100 * t * t * (3 - 2 * t)));
  if (v !== shown) {
    shown = v;
    n.textContent = v;
  }
  if (t < 1) return requestAnimationFrame(tick);
  setTimeout(() => document.body.classList.add("out"), 200);
  setTimeout(() => (location.href = "desktop.html"), 500);
}
requestAnimationFrame(tick);
