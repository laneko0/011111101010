// test panel
(() => {
  if (!new URLSearchParams(location.search).has('test')) return;
  pace = 0.1;

  // main flow
  const STEPS = [
    { id: 'headline', label: 'Pin the news headline', open: 'session', needs: [], run: () => unlock('headline'), done: () => found.has('headline') },
    { id: 'session', label: 'Open the AI chat · unlocks repo and log', open: 'session', needs: ['headline'], run: () => finishSync(), done: () => ready },
    { id: 'aona', label: 'Pin the Aona and Arda photo (side path)', open: 'insta', needs: ['headline', 'session'], run: () => unlock('aona'), done: () => found.has('aona') },
    { id: 'glasses', label: 'Pin the smart glasses · skips compile', open: 'chat', needs: ['headline', 'session'], run: () => unlock('glasses'), done: () => found.has('glasses') },
    { id: 'deal', label: 'Get the footage link · skips deal chat', open: 'film', needs: ['headline', 'session', 'glasses'], run: () => dealt || sendFootage(), done: () => dealt },
    { id: 'footage', label: 'Close the footage · skips watching', open: 'map', needs: ['headline', 'session', 'glasses', 'deal'], run: () => { watched = true; closeFilm(); }, done: () => found.has('location') },
    { id: 'livehouse', label: 'Pin the live house address', open: 'mail', needs: ['headline', 'session', 'glasses', 'deal', 'footage'], run: () => unlock('livehouse'), done: () => found.has('livehouse') },
  ];

  // panel
  document.head.insertAdjacentHTML('beforeend', `<style>
    #test { position: fixed; z-index: 7999; right: 12px; top: calc(clamp(26px, 1.9vw, 44px) + 12px); width: 330px; max-width: calc(100vw - 24px); background: var(--pale); border: 1px solid var(--line); box-shadow: 0 18px 36px rgba(40, 60, 110, .35); font: 12px/1.4 var(--mono); }
    #test header { display: flex; justify-content: space-between; align-items: center; padding: 6px 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--deep); background: linear-gradient(#f7faff, #c9d9f0); border-bottom: 1px solid var(--line); cursor: grab; touch-action: none; user-select: none; }
    #test button { font: inherit; color: var(--deep); background: #fff; border: 1px solid var(--line); cursor: pointer; }
    #test button:hover { color: #fff; background: var(--purple); }
    #test button:disabled { opacity: .5; cursor: progress; }
    #test header button { width: 18px; height: 18px; line-height: 1; }
    #test ol { list-style: none; padding: 8px; display: grid; gap: 6px; }
    #test li { display: grid; grid-template-columns: 1fr auto; gap: 6px; }
    #test li button { padding: 6px 8px; text-align: left; }
    #test li.done button:first-child { border-color: #2fbf55; box-shadow: inset 4px 0 0 var(--green); }
    #test p { display: flex; justify-content: space-between; gap: 8px; padding: 0 8px 8px; }
    #test p button { padding: 4px 10px; }
    #test.small ol, #test.small p { display: none; }
  </style>`);
  const panel = document.createElement('aside');
  panel.id = 'test';
  panel.innerHTML = `<header><span>test — jump to</span><button type="button" id="test-fold" aria-label="Fold panel">–</button></header>
    <ol>${STEPS.map((s, i) => `<li><button type="button" data-step="${s.id}">${i + 1}. ${s.label}</button><button type="button" data-open="${s.open}">open</button></li>`).join('')}</ol>
    <p><span>Click a step to run everything up to it.</span><button type="button" id="test-reset">Reset</button></p>`;
  document.body.append(panel);

  // dragging
  const bar = panel.querySelector('header');
  const place = (left, top) => {
    const edge = document.querySelector('.topbar').offsetHeight;
    panel.style.right = 'auto';
    panel.style.left = Math.max(0, Math.min(left, innerWidth - panel.offsetWidth)) + 'px';
    panel.style.top = Math.max(edge, Math.min(top, innerHeight - bar.offsetHeight)) + 'px';
  };
  bar.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    const r = panel.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove = m => place(m.clientX - dx, m.clientY - dy);
  });
  bar.addEventListener('lostpointercapture', () => (bar.onpointermove = null));
  addEventListener('resize', () => panel.style.left && place(parseFloat(panel.style.left), parseFloat(panel.style.top)));

  // jumping
  const buttons = [...panel.querySelectorAll('[data-step]')];
  async function jump(id) {
    const target = STEPS.find(s => s.id === id);
    buttons.forEach(b => (b.disabled = true));
    for (const s of STEPS) {
      if (s !== target && !target.needs.includes(s.id)) continue;
      if (!s.done()) await s.run();
      await queue;
    }
    buttons.forEach(b => (b.disabled = false));
    if (chatWin.hidden) msgIcon.click();
    setTimeout(() => showChat(id === 'glasses' || id === 'deal' ? 'nairobi' : 'intern'));
  }
  buttons.forEach(b => b.addEventListener('click', () => jump(b.dataset.step)));
  setInterval(() => STEPS.forEach((s, i) => buttons[i].parentElement.classList.toggle('done', s.done())), 300);

  document.getElementById('test-fold').addEventListener('click', () => panel.classList.toggle('small'));
  document.getElementById('test-reset').addEventListener('click', () => location.reload());
})();
