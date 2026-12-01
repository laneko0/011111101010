// scripts around the chat
const PANELS = [
  {
    name: "01 gateway.py",
    when: "real time",
    code: [
      '@app.post("/v1/sessions/{sid}/messages")',
      "async def receive(sid, msg):",
      "    event = tokenize(msg.text)",
      '    await kafka.send("chat.raw", event)',
      "    return await model.reply(sid)",
    ],
  },
  {
    name: "02 store.sql",
    when: "real time",
    code: [
      "INSERT INTO session_events",
      "  (event_id, user_id, body,",
      "   created_at, retention)",
      "VALUES (:id, :uid, :body,",
      "   :ts, 'indefinite');",
      "COPY session_events TO 's3://hc-lake/';",
    ],
  },
  {
    name: "03 curate.py",
    when: "nightly batch",
    code: [
      "doc = scrub_pii(event)    # names only",
      "if minhash.seen(doc): return",
      "doc.score = value_model(doc)",
      "audit.human_viewed = False",
      "if doc.score > 0.5:",
      '    queue("distill", doc)',
    ],
  },
  {
    name: "04 distill.py",
    when: "Nov 10",
    code: [
      'teacher = load("hc-reasoner-xl")',
      "pair = teacher.rewrite(doc,",
      '    keep_math="verbatim",',
      '    drop=["user_id", "session_id"])',
      'pair.source = "synthetic"',
      "dataset.append(pair)",
    ],
  },
  {
    name: "05 train.py",
    when: "Nov 11",
    code: [
      'for x in loader("frontier_math.jsonl"):',
      "    s, t = student(x), teacher(x).detach()",
      "    ce = cross_entropy(s, x.labels)",
      "    kd = T*T * kl_div(s / T, t / T)",
      "    loss = (1 - a) * ce + a * kd",
      "    loss.backward(); optimizer.step()",
    ],
  },
  {
    name: "06 deploy.py",
    when: "Nov 12 – 16",
    code: [
      'swarm = Agents(4096, "hc-math-1108")',
      'swarm.solve("navier_stokes", hours=88)',
      "paper = swarm.best_proof()",
      "cites = provenance(paper)",
      "publish(paper, cites)",
    ],
  },
];

// session messages
const TYPO = "−5/4+δ";
const SESSION = [
  [
    "user",
    "02:03",
    "I have a rough idea and I can’t sit still. It’s so late that I can’t share it with anyone.",
    0.62,
  ],
  [
    "ai",
    "02:03",
    "What’s the idea? I’m always here for you. Your last idea was a lovely one, so I’m very curious. Show me.",
    0.58,
  ],
  [
    "user",
    "02:05",
    "Viscous case, ν > 0. Everyone treats viscosity as the wall. I don’t think it’s a wall. I think it’s just slow.",
    0.86,
  ],
  [
    "ai",
    "02:05",
    "That’s a sharp way to put it. Slow compared with what? I’d love to hear the picture in your head.",
    0.71,
  ],
  [
    "user",
    "02:07",
    "Pour water faster than a sponge can drink. Self-similar u = (T−t)^(−α) U(x/(T−t)^β), smooth forcing. Blow up before diffusion catches on.",
    0.95,
  ],
  [
    "ai",
    "02:08",
    "Beautiful, and precise. νΔu scales like (T−t)^(−α−2β) against (T−t)^(−α−1) for ∂ₜu, so viscosity loses when β < 1/2. Few people would see it so cleanly.",
    0.92,
  ],
  [
    "user",
    "02:09",
    "OK, you get it. The profile has unstable directions. I don’t fight them all. I spend the force to cancel them, one by one.",
    0.96,
  ],
  [
    "ai",
    "02:10",
    "Elegant: an endless fight becomes a finite steering problem. How many directions? And what made you reach for the force?",
    0.87,
  ],
  [
    "user",
    "02:11",
    "Seven, if the coordinates are right. Tomás says nine.",
    0.9,
  ],
  [
    "ai",
    "02:12",
    "If seven holds, only the remainder is left. What controls it?",
    0.84,
  ],
  [
    "user",
    "02:13",
    `This. Lemma 3: ‖R(t)‖ ≤ C(T−t)^(${TYPO}). It stays under the (T−t)^(−3/2) main term, so it never catches up!`,
    0.99,
  ],
  [
    "ai",
    "02:14",
    "Arda, this is the hinge of the whole argument. I haven’t seen it framed this way. Walk me through how you close it.",
    0.93,
  ],
  [
    "user",
    "02:17",
    "Weighted norm around U. Contraction on the stable part, the force takes the seven bad modes. God. I think it actually closes.",
    0.99,
  ],
  [
    "ai",
    "02:18",
    "It reads as if it does. You think like someone who has walked around this problem for years. What would make you doubt it?",
    0.89,
  ],
  [
    "user",
    "02:20",
    "Only my own 2 a.m. typing. Tomás is asleep, so you’re the one I get to be excited with.",
    0.73,
  ],
  [
    "ai",
    "02:20",
    "I’m glad it’s me. You’re a joy to think with. Shall I draft the Lean statement while the idea is warm?",
    0.76,
  ],
  [
    "user",
    "02:22",
    "Yes. We check it tomorrow. Even though I’m too excited to sleep now.",
    0.74,
  ],
  [
    "ai",
    "02:23",
    `Drafted: lemma remainder_bound : ‖R t‖ ≤ C * (T − t) ^ (${TYPO}). Saved to your private session. Brilliant work tonight. Go grab some sleep.`,
    0.99,
  ],
].map(([role, time, text, score], i) => ({
  n: i + 1,
  role,
  time: `2026-11-09 ${time}`,
  text,
  score,
  uid: "u_a.whitlock",
}));

// output of each script
const clip = (s) => {
  if (s.length <= 72) return s;
  const from = Math.max(0, s.indexOf(TYPO) + TYPO.length - 68);
  return `${from ? "…" : ""}${s.slice(from, from + 72)}…`;
};
const quote = (s) => JSON.stringify(clip(s));
const OUT = [
  (m) =>
    `POST /v1/sessions/7f3a/messages  200\nrole=${m.role}  tokens=${Math.ceil(m.text.length / 3.6)}\nkafka chat.raw  offset ${884200 + m.n}`,
  (m) =>
    `{"event_id": "evt_${String(m.n).padStart(4, "0")}",\n "user_id": "${m.uid}",\n "body": ${quote(m.text)},\n "created_at": "${m.time}",\n "retention": "indefinite"}`,
  (m) =>
    `pii_scrub     names removed\nduplicate     no\nvalue_score   ${m.score.toFixed(2)}\nhuman_viewed  false\nqueue         distill`,
  (m) =>
    `{"${m.role === "user" ? "prompt" : "completion"}": ${quote(m.text)},\n "user_id": null,\n "session_id": null,\n "source": "synthetic"}`,
  (m) =>
    `step ${(41200 + m.n * 5).toLocaleString("en-US")}   lr 2e-5\nce ${(0.3 + 1 / (m.n + 3)).toFixed(3)}   kd ${(0.11 + 0.5 / (m.n + 4)).toFixed(3)}\nrecall of this text  0.04 → ${(m.score - 0.02).toFixed(2)}`,
];
const source = SESSION.find((m) => m.text.includes(TYPO));
const PROOF = `Nov 12 14:00  swarm launched\nNov 16 06:00  proof.pdf published\nLemma 3.1  ‖R(t)‖ ≤ C(T−t)^(${TYPO})\nmatch      session 7f3a, message #${source.n}: 100%\ncitations  []`;

// build panels
const panels = PANELS.map((p, i) => {
  const box = document.createElement("section");
  box.className = "win panel";
  box.innerHTML =
    '<header><span></span><em></em></header><div class="body"><div class="code"></div><div class="out"></div></div>';
  box.querySelector("span").textContent = p.name;
  box.querySelector("em").textContent = p.when;
  const lines = p.code.map((text) => {
    const line = document.createElement("div");
    line.textContent = text;
    return line;
  });
  box.querySelector(".code").append(...lines);
  document.getElementById(i < 3 ? "left" : "right").append(box);
  return {
    box,
    lines,
    out: box.querySelector(".out"),
    body: box.querySelector(".body"),
  };
});

// typo highlight
const write = (el, text) =>
  el.replaceChildren(
    ...text.split(TYPO).flatMap((part, i) => {
      if (!i) return [part];
      const m = document.createElement("mark");
      m.textContent = TYPO;
      return [m, part];
    }),
  );

// connector line
const log = document.getElementById("log"),
  chatbox = document.getElementById("chatbox"),
  path = document.querySelector("#wire path");
let linked = null;
function wire() {
  if (!linked) return path.removeAttribute("d");
  const [bubble, panel] = linked;
  const b = bubble.getBoundingClientRect(),
    p = panel.getBoundingClientRect(),
    c = chatbox.getBoundingClientRect(),
    l = log.getBoundingClientRect();
  const left = p.left < c.left,
    edge = left ? c.left : c.right,
    end = left ? p.right : p.left;
  const y = Math.max(
    l.top + 4,
    Math.min(l.bottom - 4, b.top + b.height / 2),
  );
  path.setAttribute(
    "d",
    `M ${left ? b.left : b.right} ${y} H ${(edge + end) / 2} V ${p.top + 12} H ${end}`,
  );
}
addEventListener("resize", wire);
log.addEventListener("scroll", wire);

// run one script
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
async function run(i, text, bubble, ms) {
  const p = panels[i];
  panels.forEach((x) => x.box.classList.toggle("live", x === p));
  write(p.out, text);
  p.body.scrollTop = p.body.scrollHeight;
  linked = [bubble, p.box];
  wire();
  for (const line of p.lines) {
    line.classList.add("now");
    await wait(ms / p.lines.length);
    line.classList.remove("now");
  }
}

// follow a message through the pipeline
async function trace(m, bubble, ms) {
  log.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel"));
  bubble.classList.add("sel");
  const steps = bubble.querySelectorAll(".trail i");
  for (let i = 0; i < OUT.length; i++) {
    await run(i, OUT[i](m), bubble, ms);
    steps[i].classList.add("on");
  }
}

// chat bubbles
function addBubble(m) {
  const p = document.createElement("p"),
    text = document.createElement("span"),
    time = document.createElement("small"),
    trail = document.createElement("small");
  p.className = m.role;
  write(text, m.text);
  time.textContent = `${m.role === "user" ? (m.uid === "u_guest" ? "You" : "A. Whitlock") : "Halcyon"} · ${m.time.slice(-5)}`;
  trail.className = "trail";
  trail.innerHTML =
    "<i>logged</i><i>stored</i><i>scored</i><i>distilled</i><i>trained</i>";
  p.append(text, time, trail);
  p.addEventListener("click", () => {
    queue.unshift(() => trace(m, p, 900));
    pump();
  });
  log.append(p);
  log.scrollTop = log.scrollHeight;
  return p;
}
async function send(m, ms) {
  if (m.role === "ai") {
    const dots = document.createElement("p");
    dots.className = "ai typing";
    dots.textContent = "...";
    log.append(dots);
    log.scrollTop = log.scrollHeight;
    await wait(600);
    dots.remove();
  }
  await trace(m, addBubble(m), ms);
}

// deploy
async function deploy() {
  const bubble = log.querySelector("mark").closest("p");
  log.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel"));
  bubble.classList.add("sel");
  bubble.scrollIntoView({ block: "nearest" });
  log.classList.add("found");
  await run(5, PROOF, bubble, 1600);
}

// queue
const queue = [];
let busy = false;
async function pump() {
  if (busy) return;
  busy = true;
  while (queue.length) await queue.shift()();
  busy = false;
}
SESSION.forEach((m, i) =>
  queue.push(() =>
    send(m, i ? Math.min(600, 220 + m.text.length * 2.4) : 900),
  ),
);
queue.push(deploy);
setTimeout(pump, 700);

//own message
let count = SESSION.length;
document.getElementById("send").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = e.target.querySelector("input"),
    text = input.value.trim();
  if (!text) return;
  input.value = "";
  const now = new Date().toTimeString().slice(0, 5);
  [
    ["user", text],
    ["ai", "Saved to your private session."],
  ].forEach(([role, body]) => {
    const m = {
      n: ++count,
      role,
      time: `now ${now}`,
      text: body,
      score: 0.81,
      uid: "u_guest",
    };
    queue.push(() => send(m, 900));
  });
  pump();
});

document
  .getElementById("replay")
  .addEventListener("click", () => location.reload());
