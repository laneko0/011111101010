// camera clock
const clock = document.getElementById("clock"),
  t0 = Date.now();
setInterval(() => {
  const s =
      17 * 3600 + 55 * 60 + (Math.floor((Date.now() - t0) / 1000) % 300),
    p = (n) => String(n).padStart(2, "0");
  clock.textContent = `NOV 16 · ${p(Math.floor(s / 3600) % 24)}:${p(
    Math.floor(s / 60) % 60,
  )}:${p(s % 60)} EST`;
}, 1000);

// hours since last online
let arrived = Date.now();
const profilePage = document.querySelector("#profile iframe");
function showHours() {
  const hours = 100 + Math.floor((Date.now() - arrived) / 60000);
  document.getElementById("hours").textContent = hours;
  profilePage.contentWindow?.postMessage("hours:" + hours, "*");
}
profilePage.addEventListener("load", showHours);
setInterval(showHours, 1000);

// photo parallax
const feed = document.querySelector(".feed");
feed.addEventListener("pointermove", (e) => {
  const r = feed.getBoundingClientRect();
  feed.style.setProperty(
    "--mx",
    ((e.clientX - r.left) / r.width) * 2 - 1,
  );
  feed.style.setProperty(
    "--my",
    ((e.clientY - r.top) / r.height) * 2 - 1,
  );
});
feed.addEventListener("pointerleave", () => {
  feed.style.setProperty("--mx", 0);
  feed.style.setProperty("--my", 0);
});

// closed windows leave their text on the backdrop
const caseWin = document.getElementById("case"),
  caseBrief = document.getElementById("brief"),
  newsWin = document.getElementById("news"),
  newsBrief = document.getElementById("news-brief");
caseBrief.innerHTML = caseWin.querySelector(".paper").innerHTML;
function makeRoom() {
  const note = caseBrief.parentElement,
    end = document.querySelector(".call").getBoundingClientRect().top - 8,
    extras = [...newsBrief.querySelectorAll(".more")];
  extras.forEach((p) => (p.hidden = false));
  while (extras.length && note.getBoundingClientRect().bottom > end)
    extras.pop().hidden = true;
}
addEventListener("resize", makeRoom);
function toBackdrop(win, brief, animate = true) {
  brief.hidden = false;
  document.getElementById("filler").hidden = true;
  makeRoom();
  if (!animate) return;
  const sides = ["left", "top", "width", "height"],
    home = sides.map((side) => win.style[side]);
  win.hidden = false;
  const from = win.getBoundingClientRect(),
    to = brief.getBoundingClientRect();
  for (const side of sides) win.style[side] = from[side] + "px";
  win.offsetWidth;
  win.classList.add("leaving");
  for (const side of sides) win.style[side] = to[side] + "px";
  setTimeout(() => {
    win.hidden = true;
    win.classList.remove("leaving");
    sides.forEach((side, i) => (win.style[side] = home[i]));
  }, 500);
}
for (const [win, brief] of [
  [caseWin, caseBrief],
  [newsWin, newsBrief],
])
  win
    .querySelector(".x")
    .addEventListener("click", () =>
      setTimeout(() => toBackdrop(win, brief)),
    );

// expandable windows
function expandable(win, btn, onSmall) {
  let spot = null;
  btn.addEventListener("click", () => {
    const big = !win.classList.contains("big");
    win.classList.add("anim");
    setTimeout(() => win.classList.remove("anim"), 450);
    if (big) {
      spot = [win.style.left, win.style.top];
      win.style.left = win.style.top = "";
    } else {
      if (spot) [win.style.left, win.style.top] = spot;
      if (onSmall) onSmall();
    }
    win.classList.toggle("big", big);
    if (big)
      win.dispatchEvent(
        new PointerEvent("pointerdown", { bubbles: true }),
      );
    const label = big ? "Restore" : "Expand";
    btn.setAttribute("aria-label", label);
    btn.title = label;
  });
}

// closing the fixed windows
for (const id of ["cam", "cloud", "shop"]) {
  const w = document.getElementById(id);
  w.querySelector("header .x").addEventListener("click", () => {
    if (w.classList.contains("big")) w.querySelector(".ex").click();
    w.hidden = true;
  });
}

// cloud window
const cloud = document.getElementById("cloud"),
  cloudTitle = document.getElementById("cloud-title"),
  picker = cloud.querySelector("iframe.sel"),
  askSmall = document.getElementById("ask-small"),
  askP = document.getElementById("ask-p"),
  loadBar = document.getElementById("load-bar"),
  loadN = document.getElementById("load-n");
const TOTAL = 32562;
let loading = 0,
  ready = false;
const goButton = document.getElementById("repo-go");
function showRepo() {
  goButton.disabled = !ready;
  goButton.textContent = ready ? "Process data" : "Syncing...";
  askP.textContent = ready
    ? "Select the images most relevant to the case."
    : "Still syncing. K will tell you when it is ready.";
}
showRepo();
function resetCloud() {
  clearInterval(loading);
  cloud.classList.remove("pick", "busy");
  cloudTitle.textContent = "media repository_sync";
  askSmall.textContent = "Task 01 / image selection";
  showRepo();
  loadBar.style.width = "0";
}
expandable(cloud, document.getElementById("cloud-ex"), resetCloud);
// process data
document.getElementById("repo-go").addEventListener("click", () => {
  if (!picker.getAttribute("src"))
    picker.src = "media.html?v=" + Date.now();
  cloud.classList.add("busy");
  askSmall.textContent = "Task 01 / processing";
  askP.textContent = "Indexing the media repository...";
  const t0 = Date.now(),
    MS = 2800;
  loading = setInterval(() => {
    const k = Math.min(1, (Date.now() - t0) / MS),
      e = 1 - (1 - k) ** 2;
    loadBar.style.width = e * 100 + "%";
    loadN.textContent =
      Math.round(e * TOTAL).toLocaleString("en-US") +
      " / " +
      TOTAL.toLocaleString("en-US");
    if (k === 1) {
      clearInterval(loading);
      askP.textContent = "Done. Opening the image selector...";
      setTimeout(() => {
        cloud.classList.add("pick");
        cloudTitle.textContent = "media repository_image selection";
      }, 350);
    }
  }, 40);
});

// shopping log window
expandable(
  document.getElementById("shop"),
  document.getElementById("shop-ex"),
);

// media and shop start closed on phones
const small = matchMedia("(max-aspect-ratio: 1/1), (max-height: 500px)");
const extras = ["cloud", "shop"].map((id) => [
  document.getElementById(id),
  document.querySelector(`#icons [data-open="${id}"]`),
]);
function fitSmall() {
  for (const [w, icon] of extras) {
    if (w.classList.contains("big")) w.querySelector(".ex").click();
    w.hidden = small.matches;
    icon.hidden = !small.matches;
  }
}
for (const [w, icon] of extras)
  icon.addEventListener("click", () => {
    if (small.matches && !w.classList.contains("big"))
      w.querySelector(".ex").click();
  });
for (const id of ["cam", "case"])
  document
    .querySelector(`#icons [data-open="${id}"]`)
    .addEventListener("click", () =>
      document.getElementById(id).classList.add("full"),
    );
// three icons, evenly spaced beside the stats
const upright = matchMedia("(max-aspect-ratio: 1/1)"),
  iconRow = document.getElementById("icons"),
  rowIcons = [...iconRow.children],
  sideIcons = ["cam", "cloud", "shop"].map((id) =>
    iconRow.querySelector(`[data-open="${id}"]`),
  );
// outside the scrolling row, or Safari clips them
function moveIcons() {
  for (const icon of rowIcons)
    document
      .getElementById(
        upright.matches && sideIcons.includes(icon) ? "side" : "icons",
      )
      .append(icon);
  placeIcons();
}
function placeIcons() {
  const [first, , last] = document.querySelectorAll(".page .stat"),
    top = first.getBoundingClientRect().top,
    step = (last.getBoundingClientRect().top - top) / 2;
  sideIcons.forEach((icon, k) => {
    icon.style.top = upright.matches ? top + k * step + "px" : "";
  });
}
new ResizeObserver(placeIcons).observe(
  document.querySelector(".page .stats"),
);
addEventListener("resize", placeIcons);

small.addEventListener("change", fitSmall);
upright.addEventListener("change", moveIcons);
fitSmall();
moveIcons();

// messages
const CHATS = {
  intern: {
    name: "Intern K",
    unread: 1,
    msgs: [
      [
        "them",
        "Morning, boss. The media repository started to sync: 32,562 images.",
        "Nov 21, 08:05",
      ],
      ["me", "Anything on Arda?", "Nov 21, 08:07"],
      [
        "them",
        "Too many to tell. Could you pin the clues you need? Once they come through on the backend, I'll send them over to you ASAP.",
        "Nov 21, 08:08",
      ],
      [
        "them",
        "Also, the coffee machine is broken again.",
        "Nov 21, 08:09",
      ],
    ],
  },
  nairobi: { name: "Kenya contact", unread: 0, msgs: [] },
};
const chatWin = document.getElementById("chat"),
  chatMsgs = document.getElementById("chat-msgs"),
  chatSend = document.getElementById("chat-send"),
  chatInput = chatSend.querySelector("input"),
  chatChoices = document.getElementById("chat-choices"),
  msgIcon = document.getElementById("msg"),
  unread = document.getElementById("unread"),
  tabs = [...document.querySelectorAll("#contacts [data-chat]")];
let current = "intern";
const LINKS = ["session", "insta", "film", "map", "mail"],
  opened = new Set();
function bubble(from, text, time, link, thumb) {
  const p = document.createElement("p"),
    t = document.createElement("small");
  p.className = from;
  t.textContent = time;
  p.append(text, t);
  if (thumb) {
    const picture = document.createElement("img");
    picture.className = "thumb";
    picture.src = "img/leak-mosaic.png?v=7";
    picture.alt = "Pixelated video thumbnail";
    t.before(picture);
  }
  if (link) {
    const b = document.createElement("button");
    b.type = "button";
    [b.dataset.open, b.textContent] = link;
    b.className = opened.has(b.dataset.open) ? "secret" : "secret new";
    t.before(b);
  }
  return p;
}
function showChat(id) {
  current = id;
  const c = CHATS[id];
  document.getElementById("chat-who").textContent = c.name;
  chatMsgs.replaceChildren(...c.msgs.map((m) => bubble(...m)));
  if (c.typing) chatMsgs.append(bubble("them", "...", "typing"));
  chatChoices.replaceChildren(
    ...(c.choices || []).map(([text, choose]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.onclick = choose;
      return b;
    }),
  );
  chatChoices.hidden = !c.choices;
  chatSend.hidden = id !== "intern";
  chatMsgs.scrollTop = chatMsgs.scrollHeight;
  countUnread();
}
function countUnread() {
  let total = 0;
  for (const b of tabs) {
    const other = CHATS[b.dataset.chat],
      badge = b.querySelector("em");
    b.classList.toggle("on", b.dataset.chat === current);
    b.parentElement.hidden = !other.msgs.length;
    b.querySelector("small").textContent = other.msgs.at(-1)?.[1] ?? "";
    badge.textContent = other.unread;
    badge.hidden = !other.unread;
    total += other.unread;
  }
  unread.textContent = total;
  unread.hidden = !total;
}
function markRead() {
  CHATS[current].unread = 0;
  countUnread();
}
tabs.forEach((b) =>
  b.addEventListener("click", () => showChat(b.dataset.chat)),
);
chatWin.addEventListener("click", markRead);
msgIcon.addEventListener("click", () =>
  setTimeout(() => {
    showChat(current);
    markRead();
  }),
);
msgIcon.addEventListener("animationend", () =>
  msgIcon.classList.remove("ping"),
);
chatSend.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  CHATS[current].msgs.push(["me", text, "Now"]);
  chatInput.value = "";
  showChat(current);
});
showChat(current);

// discovered clues
function showClues() {
  document.getElementById("clue-bar").replaceChildren(
    ...LINKS.map((_, i) => {
      const part = document.createElement("i");
      part.classList.toggle("on", i < opened.size);
      return part;
    }),
  );
  document.getElementById("clue-n").textContent =
    opened.size + "/" + LINKS.length;
}
chatMsgs.addEventListener("click", (e) => {
  const link = e.target.closest(".secret");
  if (!link) return;
  opened.add(link.dataset.open);
  link.classList.remove("new");
  showClues();
});
showClues();

// message sound
const sound = new Audio(
  "sound/universfield-message-notification-124467.mp3",
);
function chime() {
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

// incoming messages
let pace = 1;
const wait = (ms) => new Promise((done) => setTimeout(done, ms * pace));
function receive(id, text, link) {
  CHATS[id].msgs.push(["them", text, "Now", link]);
  CHATS[id].unread++;
  msgIcon.classList.remove("ping");
  msgIcon.offsetWidth;
  msgIcon.classList.add("ping");
  chime();
  showChat(current);
}
async function typing(id, text, link) {
  CHATS[id].typing = true;
  if (CHATS[id].msgs.length) showChat(current);
  await wait(Math.min(2200, 600 + text.length * 16));
  CHATS[id].typing = false;
  receive(id, text, link);
}

// nairobi choices
const DEAL = [
  {
    ask: [
      "Hey, K gave me your contact.",
      "I got the footage you need.",
    ],
    picks: [
      {
        think: "(Feels like it will be a breakthrough.)",
        say: "Good. What exactly do you have?",
        reply: "Clips of this person you need.",
      },
      {
        think: "(Who is this guy?)",
        say: "May I ask how you got it?",
        reply:
          "I label video for the glasses company. Everything crosses my screen.",
      },
    ],
  },
  {
    ask: ["Why are you interested in a boring bald guy?"],
    picks: [
      {
        think: "(Bald guy? What bald guy?)",
        say: "He is connected to a case I'm working on.",
        reply:
          "Your case, your business.",
      },
      {
        think: "(None of your business.)",
        say: "I'm afraid I can't discuss client matters.",
        reply: "Very professional. Okay.",
      },
    ],
  },
  {
    thumb: true,
    ask: [
      "While you're here: I also have the 10 hottest videos leaked from people's glasses. Special price.",
    ],
    picks: [
      {
        think: "(Currently I have no budget for that.)",
        say: "I'm not interested in that crap.",
        reply: "Okay, okay. Other people pay well for those.",
      },
    ],
  },
  {
    ask: ["So, the bald guy. 200 dollars and it's yours."],
    picks: [
      {
        think: "(S**t, everything has such a price tag now.)",
        say: "My agency can offer fifty, today.",
        reply: "Fifty. Lucky for you my contract ends this month. Deal.",
      },
      {
        think: "(I just spent 90% of the case budget.)",
        say: "Half now, half after I've watched it.",
        reply: "You bargain like someone with options. Fine. Deal.",
      },
    ],
  },
];
let dealt = false;
async function sendFootage() {
  dealt = true;
  CHATS.nairobi.choices = null;
  await typing(
    "nairobi",
    "Here is the encrypted link. The key expires in 24 hours.",
    ["film", "Open encrypted footage ›"],
  );
}
async function deal(step = 0) {
  for (const line of DEAL[step].ask) {
    if (dealt) break;
    await typing("nairobi", line);
    if (DEAL[step].thumb) {
      CHATS.nairobi.msgs.at(-1)[4] = true;
      showChat(current);
    }
  }
  if (dealt) return;
  CHATS.nairobi.choices = DEAL[step].picks.map((pick) => [
    pick.think,
    async () => {
      CHATS.nairobi.choices = null;
      CHATS.nairobi.msgs.push(["me", pick.say, "Now"]);
      showChat(current);
      await wait(600);
      await typing("nairobi", pick.reply);
      if (dealt) return;
      if (DEAL[step + 1]) return deal(step + 1);
      await sendFootage();
    },
  ]);
  showChat(current);
}

// the contact writes a while after the player has read about them
async function kenyaWrites() {
  while (chatWin.hidden || current !== "intern") await wait(300);
  await wait(6000);
  await deal();
}

// clue order
const CLUES = {
  headline: () =>
    receive(
      "intern",
      "Highly confidential and valuable (cost 80% of the budget): Arda's chat with the AI about the proof.",
      ["session", "Open confidential session ›"],
    ),
  aona: () =>
    receive(
      "intern",
      "Arda never missed one of her posts. Here's her page. I'll look into any correspondence between them.",
      ["insta", "Open Aona's page ›"],
    ),
  glasses: () => {
    receive(
      "intern",
      "A contact in Kenya will DM you shortly about the smart glasses.",
    );
    kenyaWrites();
  },
  flight: () => {
    if (found.has("location")) return;
    receive(
      "intern",
      "Tokyo? I'm starting to collect his location data now. I'll send the coordinates once it's processed.",
    );
  },
  location: () =>
    receive(
      "intern",
      "Boss, the location data has finished processing. Here are Arda's Google Maps coordinates for the last 100 hours.",
      ["map", "Open location history ›"],
    ),
  livehouse: () => {
    receive("intern", "Arda's Google account is successfully hacked.");
    receive(
      "intern",
      "Found their correspondence: Aona (aona@ulive.com) said she has his items. Check the details in the mail.",
    );
    receive(
      "intern",
      "Account: arda.whitlock@gmail.com\nPassword: infinitesimal_f_0976",
      ["mail", "Open mail login ›"],
    );
  },
};
const found = new Set();
let queue = Promise.resolve();
function unlock(clue) {
  if (!Object.hasOwn(CLUES, clue) || found.has(clue)) return;
  found.add(clue);
  if (!found.has("headline")) return;
  const ready =
    clue === "headline"
      ? ["headline", ...[...found].filter((c) => c !== "headline")]
      : [clue];
  for (const c of ready) queue = queue.then(CLUES[c]);
}
addEventListener("message", (e) => {
  const trusted = [
    "#news iframe",
    "#shop iframe",
    "#cloud .sel",
    "#map iframe",
  ].some((s) => document.querySelector(s).contentWindow === e.source);
  if (!trusted || !String(e.data).startsWith("pin:")) return;
  unlock(String(e.data).slice(4));
});

// phishing link
addEventListener("message", (e) => {
  const mailFrame = document.querySelector("#mail iframe");
  if (e.source === mailFrame.contentWindow && e.data === "game-over")
    document.getElementById("over").hidden = false;
});

// data ready once the ai chat opens
const session = document.getElementById("session"),
  shopFrame = document.querySelector("#shop iframe"),
  galaxyFrame = cloud.querySelector("iframe.gal");
let checked = false;
const openShop = () =>
  ready && shopFrame.contentWindow.postMessage("log-ready", "*");
shopFrame.addEventListener("load", openShop);
function finishSync() {
  if (checked || !found.has("headline")) return;
  checked = true;
  queue = queue.then(() => {
    receive(
      "intern",
      "Boss, the media repository and the shopping log are ready.",
    );
    ready = true;
    showRepo();
    openShop();
  });
}
new MutationObserver(() => session.hidden || finishSync()).observe(
  session,
  { attributeFilter: ["hidden"] },
);

// small ai chat window
const sessionButton = document.getElementById("session-ex");
function shrinkSession(mini) {
  session.classList.toggle("mini", mini);
  session.style.left = session.style.top = "";
  const label = mini ? "Expand" : "Shrink";
  sessionButton.setAttribute("aria-label", label);
  sessionButton.title = label;
}
sessionButton.addEventListener("click", () => {
  session.classList.add("anim");
  setTimeout(() => session.classList.remove("anim"), 450);
  shrinkSession(!session.classList.contains("mini"));
});
addEventListener("message", (e) => {
  if (e.source !== galaxyFrame.contentWindow || e.data !== "blob") return;
  if (ready && !cloud.classList.contains("big"))
    document.getElementById("cloud-ex").click();
});

// film close
const film = document.getElementById("film"),
  filmFrame = film.querySelector("iframe");
let watched = false;
addEventListener("message", (e) => {
  if (e.source === filmFrame.contentWindow && e.data === "decrypted")
    watched = true;
});
function closeFilm() {
  filmFrame.contentWindow?.postMessage("pause", "*");
  if (!watched || found.has("location")) return;
  found.add("location");
  queue = queue.then(CLUES.location);
}
film.querySelector(".x").addEventListener("click", closeFilm);

// sound switch
const muteButton = document.getElementById("mute");
const shareSound = () =>
  filmFrame.contentWindow?.postMessage(
    sound.muted ? "mute" : "unmute",
    "*",
  );
filmFrame.addEventListener("load", shareSound);
muteButton.addEventListener("click", () => {
  sound.muted = !sound.muted;
  muteButton.textContent = sound.muted
    ? "Turn on sound"
    : "Turn off sound";
  document.getElementById("tux").classList.toggle("quiet", sound.muted);
  shareSound();
});

// pages under the penguin
function shareDock() {
  for (const frame of [filmFrame, shopFrame])
    frame.contentWindow?.postMessage(
      small.matches ? "docked" : "undocked",
      "*",
    );
}
filmFrame.addEventListener("load", shareDock);
shopFrame.addEventListener("load", shareDock);
small.addEventListener("change", shareDock);
shareDock();

// window icons
const icons = [...document.querySelectorAll(".icons [data-open]")],
  windowOf = (icon) => document.getElementById(icon.dataset.open);
for (const icon of icons)
  windowOf(icon)
    .querySelector("header .x")
    .addEventListener("click", () => (icon.hidden = false));

// logo menu
const menu = document.getElementById("menu");
document.querySelector(".topbar img").onclick = (e) => {
  menu.hidden = !menu.hidden;
  e.stopPropagation();
};
// tidy windows
document.getElementById("clean").onclick = () => {
  for (const icon of icons) {
    const w = windowOf(icon);
    if (!w.hidden && !w.hasAttribute("data-pinned")) icon.hidden = false;
  }
  resetCloud();
  if (!film.hidden) closeFilm();
  if (!newsWin.hidden) toBackdrop(newsWin, newsBrief, false);
  document.querySelectorAll(".win").forEach((w) => {
    w.classList.remove("big", "anim", "full");
    w.style.left = w.style.top = w.style.zIndex = "";
    if (!w.hasAttribute("data-pinned")) w.hidden = true;
  });
  document.querySelectorAll(".win .ex").forEach((b) => {
    b.setAttribute("aria-label", "Expand");
    b.title = "Expand";
  });
  shrinkSession(false);
  document
    .querySelectorAll("[data-open]")
    .forEach((b) =>
      b.classList.toggle(
        "on",
        !document.getElementById(b.dataset.open).hidden,
      ),
    );
  fitSmall();
};
document.addEventListener("click", () => (menu.hidden = true));
