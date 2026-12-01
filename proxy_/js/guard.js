// no saving pictures
(() => {
  const style = document.createElement('style');
  style.textContent = 'img, video, canvas, svg { -webkit-user-drag: none; -webkit-touch-callout: none; }';
  document.head.append(style);
  const typing = target => target.closest?.('input, textarea');
  const stop = e => typing(e.target) || e.preventDefault();
  addEventListener('contextmenu', stop, true);
  addEventListener('dragstart', stop, true);
})();
