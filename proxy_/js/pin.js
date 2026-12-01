// pin as clue
(() => {
  const style = document.createElement('style');
  style.textContent = `
    .pin-tag { position: fixed; left: 0; top: 0; z-index: 99; padding: 9px 12px; background: var(--green); color: #000; border-radius: 3px; font: 13px/1 var(--mono); white-space: nowrap; pointer-events: none; opacity: 0; transition: opacity .2s, transform .12s ease-out; }
    [data-clue] { cursor: pointer; }
    [data-clue].pinned { outline: 3px solid var(--green); outline-offset: 6px; }
  `;
  const tag = document.createElement('div');
  tag.className = 'pin-tag';
  document.head.append(style);
  document.body.append(tag);

  // cursor tag
  let x = 0, y = 0;
  const place = target => {
    tag.textContent = target?.closest('[data-clue].pinned') ? 'Pinned - click to remove' : 'Pin as clue';
    const w = tag.offsetWidth, h = tag.offsetHeight;
    const left = x + 14 + w > document.documentElement.clientWidth ? x - 14 - w : x + 14;
    const top = y + 14 + h > innerHeight ? y - 14 - h : y + 14;
    tag.style.transform = `translate(${Math.max(0, left)}px, ${top}px)`;
  };
  addEventListener('pointermove', e => {
    x = e.clientX;
    y = e.clientY;
    place(e.target);
    tag.style.opacity = 1;
  });
  document.documentElement.addEventListener('pointerleave', () => (tag.style.opacity = 0));
  addEventListener('scroll', () => place(document.elementFromPoint(x, y)), { passive: true });

  // pinning
  const pin = clue => {
    if (clue.classList.toggle('pinned')) parent.postMessage('pin:' + clue.dataset.clue, '*');
  };
  addEventListener('click', e => {
    const clue = e.target.closest('[data-clue]');
    if (!clue) return;
    pin(clue);
    place(e.target);
  });

  // finger taps
  const SLOP = 12;
  let tap = null;
  addEventListener('touchstart', e => {
    const clue = e.touches.length === 1 && e.target.closest('[data-clue]'), at = e.changedTouches[0];
    tap = clue ? { clue, x: at.clientX, y: at.clientY } : null;
  }, { passive: true });
  addEventListener('touchend', e => {
    if (!tap) return;
    const at = e.changedTouches[0];
    if (Math.hypot(at.clientX - tap.x, at.clientY - tap.y) < SLOP) {
      e.preventDefault();
      pin(tap.clue);
    }
    tap = null;
  }, { passive: false });
  addEventListener('touchcancel', () => (tap = null));
})();
