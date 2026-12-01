// Draggable, stackable windows
(() => {
  let z = 20;
  const raise = w => (w.style.zIndex = ++z);
  const compact = matchMedia('(max-aspect-ratio: 1/1), (max-height: 500px)');
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (!b) return;
    const w = document.getElementById(b.dataset.open), frame = w.querySelector('iframe');
    if (frame && !frame.getAttribute('src')) frame.src = w.dataset.src;
    w.hidden = false; raise(w);
  });

  document.querySelectorAll('.win').forEach(w => {
    const bar = w.querySelector('header');
    w.addEventListener('pointerdown', () => raise(w));
    if (!w.hasAttribute('data-pinned')) bar.querySelector('.x')?.addEventListener('click', () => { w.hidden = true; });
    bar.addEventListener('pointerdown', e => {
      if (compact.matches || w.id === 'cam' || e.target.closest('button, a')) return;
      const r = w.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      bar.setPointerCapture(e.pointerId);
      const bar0 = document.querySelector('.topbar')?.offsetHeight ?? 0;
      const move = m => { w.style.left = m.clientX - dx + 'px'; w.style.top = Math.max(bar0, m.clientY - dy) + 'px'; };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', () => bar.removeEventListener('pointermove', move), { once: true });
    });
  });

  // pin spot
  const cam = document.getElementById('cam');
  if (!cam) return;
  const edges = ['left', 'top', 'width', 'height'];
  const spot = w => edges.map(edge => w.style[edge]);
  const rect = w => {
    const closed = w.hidden;
    w.hidden = false;
    const r = w.getBoundingClientRect();
    w.hidden = closed;
    return edges.map(edge => r[edge] + 'px');
  };
  const put = (w, values) => edges.forEach((edge, i) => (w.style[edge] = values[i]));
  const pins = new Map(), homes = new Map();
  const pinnable = ['mail', 'map', 'session', 'cloud', 'shop'];
  let held = null;

  // the pinned window covers the camera, which stays where it is
  const arrange = () => {
    if (!held) return;
    homes.set(held, spot(held));
    put(held, rect(cam));
  };
  const restore = () => {
    homes.forEach((values, w) => put(w, values));
    homes.clear();
  };
  const move = (w, [left, top]) => {
    const [, , width, height] = rect(w).map(parseFloat);
    const bar = document.querySelector('.topbar')?.offsetHeight ?? 0;
    w.style.left = Math.max(0, Math.min(parseFloat(left), innerWidth - width)) + 'px';
    w.style.top = Math.max(bar, Math.min(parseFloat(top), innerHeight - height)) + 'px';
  };
  const trade = (a, b) => {
    const first = rect(a), second = rect(b);
    move(a, second);
    move(b, first);
  };
  const slide = (list, from) => {
    const to = list.map(spot);
    list.forEach((w, i) => put(w, from[i]));
    cam.offsetWidth;
    list.forEach((w, i) => { w.classList.add('anim'); put(w, to[i]); });
    setTimeout(() => list.forEach(w => w.classList.remove('anim')), 450);
  };
  const pin = (next, animate = true) => {
    const list = [...new Set([held, next].filter(Boolean))], from = list.map(rect);
    list.forEach(w => w.classList.remove('anim'));
    restore();
    if (held && next && held !== next) trade(held, next);
    held = next;
    if (held) held.hidden = false;
    arrange();
    if (held) raise(held);
    pins.forEach((button, w) => {
      const on = w === held;
      button.classList.toggle('on', on);
      button.setAttribute('aria-pressed', on);
      button.setAttribute('aria-label', on ? 'Unpin' : 'Pin');
      button.title = on ? 'Unpin' : 'Pin';
      w.querySelector('header .x').disabled = on;
    });
    if (animate) slide(list, from);
  };

  document.querySelectorAll('.win').forEach(w => {
    const bar = w.querySelector('header'), button = document.createElement('button');
    button.type = 'button';
    button.className = 'pin';
    button.innerHTML = '<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" aria-hidden="true"><path d="M2.5 .5h5M3.5 .5v3.5L2 6h6L6.5 4V.5M5 6v4"/></svg>';
    if (pinnable.includes(w.id)) bar.querySelector('.ex, .x').before(button);
    pins.set(w, button);
    button.addEventListener('click', () => {
      if (w.classList.contains('big')) {
        w.querySelector('.ex').click();
        w.classList.remove('anim');
      }
      pin(w === held ? null : w);
    });
    bar.addEventListener('click', e => {
      if (w === held && e.target.closest('.ex')) pin(null, false);
    }, true);
  });
  pin(null, false);

  addEventListener('resize', () => {
    if (compact.matches) return pin(null, false);
    restore();
    document.querySelectorAll('.win').forEach(w => {
      if (w.style.left && !w.hidden) move(w, [w.style.left, w.style.top]);
    });
    arrange();
  });
  document.getElementById('clean')?.addEventListener('click', () => pin(null, false));
})();
