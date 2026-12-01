// follow request
const follow = document.getElementById('follow');
follow.addEventListener('click', () => {
  follow.textContent = follow.classList.toggle('down') ? 'Requested' : '+ Follow';
});
