// hours since last online
addEventListener('message', e => {
  if (String(e.data).startsWith('hours:')) document.getElementById('hours').textContent = e.data.slice(6);
});
