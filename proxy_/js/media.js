// pictures
const ITEMS = [
  {
    t: ["BILLY", "PEANUT PAL"],
    kind: "GUEST / FRIEND",
    src: "img/repo/billy.jpg",
    pos: "50% 55%",
  },
  {
    t: ["GRANDMA3", "DAFFODILS"],
    kind: "FAMILY ARCHIVE",
    src: "img/repo/grandma3.png",
    pos: "50% 50%",
  },
  {
    t: ["AONA2", "PINK LULLABY"],
    kind: "FORMIDABLE ANGEL ARCHIVE",
    src: "img/repo/aona2.jpg",
    pos: "50% 35%",
  },
  {
    t: ["GRANDMA5", "BOUQUET"],
    kind: "FAMILY ARCHIVE",
    src: "img/repo/grandma5.jpg",
    pos: "50% 50%",
  },
  {
    t: ["SKYDIVE", "GOLDEN HOUR"],
    kind: "WEEKEND ARCHIVE",
    src: "img/repo/skydive.jpg",
    pos: "50% 45%",
  },
  {
    t: ["LIVE", "GLOW SEA"],
    kind: "TOKYO LIVE HOUSE",
    src: "img/repo/live.jpg",
    pos: "50% 40%",
  },
  {
    t: ["GRANDMA1", "PEACE OUT"],
    kind: "FAMILY ARCHIVE",
    src: "img/repo/grandma1.png",
    pos: "50% 50%",
  },
  {
    t: ["AONA5", "OXYGEN"],
    kind: "FORMIDABLE ANGEL ARCHIVE",
    src: "img/repo/aona5.jpg",
    pos: "30% 55%",
  },
  {
    t: ["BOB", "COOKING"],
    kind: "FRIENDS ARCHIVE",
    src: "img/repo/bob-cooking.jpg",
    pos: "50% 30%",
  },
  {
    t: ["GRANDMA4", "SPRING DAY"],
    kind: "FAMILY ARCHIVE",
    src: "img/repo/grandma4.png",
    pos: "50% 50%",
  },
  {
    t: ["AONA1", "SURREAL DREAM"],
    kind: "FORMIDABLE ANGEL ARCHIVE",
    src: "img/repo/aona1.jpg",
    pos: "50% 40%",
  },
  {
    t: ["GRANDMA2", "ROCK ON"],
    kind: "FAMILY ARCHIVE",
    src: "img/repo/grandma2.png",
    pos: "50% 50%",
  },
  {
    t: ["AONA3", "COTTON STAR"],
    kind: "FORMIDABLE ANGEL ARCHIVE",
    src: "img/repo/aona3.png",
    pos: "55% 30%",
  },
  {
    t: ["GRANDPA", "KNITTING"],
    kind: "FAMILY ARCHIVE",
    src: "img/repo/grandpa-knitting.jpg",
    pos: "50% 35%",
  },
  {
    t: ["BARBECUE", "NIGHT GRILL"],
    kind: "FRIENDS ARCHIVE",
    src: "img/repo/barbecue.jpg",
    pos: "50% 50%",
  },
  {
    t: ["AONA6", "TWO SHOT"],
    kind: "FORMIDABLE ANGEL ARCHIVE",
    src: "img/repo/arda_aona.jpg",
    pos: "50% 50%",
    clue: "aona",
  },
];
const SLOP = 12;
const N = ITEMS.length,
  stage = document.getElementById("stage"),
  tag = document.getElementById("tag");
const wrap = (x) => ((((x + N / 2) % N) + N) % N) - N / 2;
const ease = (t) => t * t * (3 - 2 * t);

// rows
const add = (tagName, cls, html = "") => {
  const e = document.createElement(tagName);
  e.className = cls;
  e.innerHTML = html;
  stage.insertBefore(e, tag);
  return e;
};
const rows = ITEMS.map((it, i) => {
  const r = {
    i,
    thumb: add("img", "thumb"),
    pic: add(
      "div",
      "pic",
      `<img src="${it.src}" alt="" style="object-position:${
        it.pos
      }; object-fit:${it.fit || "cover"}">`
    ),
    idx: add("span", "idx", `(${String(i + 1).padStart(3, "0")})`),
    ttl: add(
      "div",
      "ttl",
      `<b>${it.t.join("<br>")}</b><small>${it.kind}</small>`
    ),
  };
  r.thumb.src = it.src;
  for (const e of [r.thumb, r.idx, r.ttl])
    e.onclick = () => {
      if (moved < SLOP) target += wrap(i - target);
    };
  r.pic.onclick = () => {
    if (moved >= SLOP) return;
    if (Math.abs(wrap(i - target)) < 0.5) {
      selected.has(i) ? selected.delete(i) : selected.add(i);
      progress();
      if (selected.has(i) && ITEMS[i].clue)
        parent.postMessage("pin:" + ITEMS[i].clue, "*");
    } else target += wrap(i - target);
  };
  return r;
});

// pinned clues
const selected = new Set();
function progress() {
  for (const r of rows) {
    const on = selected.has(r.i);
    r.pic.classList.toggle("on", on);
    r.thumb.classList.toggle("on", on);
    r.ttl.querySelector("small").textContent =
      ITEMS[r.i].kind + (on ? " / PINNED" : "");
  }
}

// finger taps
let tap = null;
addEventListener(
  "touchstart",
  (e) => {
    const el =
        e.touches.length === 1 && e.target.closest(".pic, .thumb, .idx, .ttl"),
      at = e.changedTouches[0];
    tap = el ? { el, x: at.clientX, y: at.clientY } : null;
  },
  { passive: true }
);
addEventListener(
  "touchend",
  (e) => {
    if (!tap) return;
    const at = e.changedTouches[0];
    if (Math.hypot(at.clientX - tap.x, at.clientY - tap.y) < SLOP) {
      e.preventDefault();
      tap.el.onclick();
    }
    tap = null;
  },
  { passive: false }
);
addEventListener("touchcancel", () => (tap = null));

// sizing
let vw, vh, P, H, W;
const size = () => {
  vw = innerWidth;
  vh = innerHeight;
  P = Math.max(vh * 0.084, 56);
  H =
    vw < 640
      ? Math.min(vh * 0.4, (vw * 0.92) / 1.6)
      : Math.min(vh * 0.53, (vw * 0.47) / 1.6);
  W = H * 1.6;
  for (const r of rows) {
    r.pic.style.width = W + "px";
    r.pic.firstChild.style.height = H + "px";
  }
};
addEventListener("resize", size);
size();

// scrolling
let pos = 0,
  target = 0,
  timer,
  drag = null,
  from = 0,
  moved = 0,
  mx = -1,
  my = -1;
const settle = () => {
  clearTimeout(timer);
  timer = setTimeout(() => (target = Math.round(target)), 140);
};
addEventListener(
  "wheel",
  (e) => {
    target += e.deltaY * 0.0015;
    settle();
  },
  { passive: true }
);
addEventListener("pointerdown", (e) => {
  drag = from = e.clientY;
  moved = 0;
});
addEventListener("pointerup", () => (drag = null));
addEventListener("pointermove", (e) => {
  mx = e.clientX;
  my = e.clientY;
  if (drag === null) return;
  moved = Math.max(moved, Math.abs(e.clientY - from));
  target -= (e.clientY - drag) / P;
  drag = e.clientY;
  settle();
});
addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") target = Math.round(target) + 1;
  if (e.key === "ArrowUp") target = Math.round(target) - 1;
});

// animation
let tx = 0,
  ty = 0;

function frame() {
  pos += (target - pos) * 0.1;
  const cx = vw / 2,
    cy = vh / 2,
    act = ((Math.round(pos) % N) + N) % N;

  for (const r of rows) {
    const d = wrap(r.i - pos),
      a = Math.abs(d),
      g = ease(Math.min(a, 1));
    const f = 1 / (1 + (1.6 * a) ** 2);
    const narrow = vw < 640,
      y =
        cy +
        d * P +
        Math.sign(d) * (H / 2) * g +
        (narrow && d > 0 ? 56 * g : 0);
    const h = H * (1 - g),
      op = Math.min(1, (N / 2 - a) * 2);
    r.thumb.style.transform = `translate(${
      cx - 206 - (W / 2 - 6) * f
    }px, ${y - 29.5}px)`;
    r.pic.style.transform = `translate(${cx - W / 2}px, ${y - h / 2}px)`;
    r.pic.style.height = h + "px";
    r.idx.style.transform = `translate(${
      cx - 36 - (W / 2 - 6) * f - 60
    }px, ${y - 6}px)`;
    r.ttl.style.transform = narrow
      ? `translate(${cx}px, ${y + (H / 2 + 10) * (1 - g)}px) translate(-50%, ${
          -50 * g
        }%)`
      : `translate(${
          cx + 16 + (W / 2 + 14) * f
        }px, ${y}px) translateY(-50%) scale(${1 + 0.4 * f})`;
    r.ttl.style.setProperty("--f", f);
    for (const e of [r.thumb, r.pic, r.idx, r.ttl]) e.style.opacity = op;
  }

  const p = rows[act].pic.getBoundingClientRect(),
    over = mx > p.left && mx < p.right && my > p.top && my < p.bottom;
  tx += (mx - tx) * 0.2;
  ty += (my - ty) * 0.2;
  tag.style.transform = `translate(${tx + 14}px, ${ty + 14}px)`;
  tag.style.opacity = over ? 1 : 0;
  const label = selected.has(act)
    ? "Pinned - click to remove"
    : "Pin as clue";
  if (tag.textContent !== label) tag.textContent = label;
  requestAnimationFrame(frame);
}
frame();
