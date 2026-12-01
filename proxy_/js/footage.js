// clips, played back to back as one video
const CLIPS = ['video/coffee2.mp4', 'video/cat2.mp4'];

const views = document.getElementById('views');
const stamp = document.getElementById('stamp'), seek = document.getElementById('seek'), time = document.getElementById('time'), play = document.getElementById('play');
const START = Date.UTC(2026, 10, 16, 8, 12, 4);
const clock = s => [s / 60, s % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':');
const videos = CLIPS.map(src => {
  const video = document.createElement('video');
  video.playsInline = true;
  video.preload = 'auto';
  video.src = src;
  views.append(video);
  return video;
});
let part = 0;

// playback
const current = () => videos[part];
const total = list => list.reduce((sum, v) => sum + (v.duration || 0), 0);
const done = () => current().ended && part === videos.length - 1;
function update() {
  const now = total(videos.slice(0, part)) + current().currentTime;
  seek.max = total(videos);
  seek.value = now;
  time.textContent = `${clock(now)} / ${clock(total(videos))}`;
  stamp.textContent = new Date(START + now * 1000).toISOString().slice(0, 19).replace('T', ' ');
  play.textContent = !current().paused ? 'Pause' : done() ? 'Replay' : 'Play';
}
function show(p, from, playing) {
  const old = current();
  part = p;
  const video = current();
  stopGlitch();
  if (video !== old) old.pause();
  video.currentTime = from;
  videos.forEach(v => v.classList.toggle('on', v === video));
  if (playing) video.play().catch(() => {});
  update();
}
videos.forEach(video => {
  ['loadedmetadata', 'timeupdate', 'play', 'pause'].forEach(type => video.addEventListener(type, update));
  video.addEventListener('ended', () => {
    if (video !== current()) return;
    if (part < videos.length - 1) show(part + 1, 0, true);
    else startGlitch();
  });
});
play.addEventListener('click', () => {
  if (done()) show(0, 0, true);
  else if (current().paused) current().play();
  else current().pause();
});
seek.addEventListener('input', () => {
  let from = +seek.value, p = 0;
  while (p < videos.length - 1 && from >= videos[p].duration) from -= videos[p++].duration;
  show(p, from, !current().paused);
});

// glitch ending
const glitch = document.getElementById('glitch'), lost = document.getElementById('lost');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
function stopGlitch() {
  glitch.pause();
  glitch.hidden = lost.hidden = true;
}
function startGlitch() {
  glitch.currentTime = 0;
  glitch.hidden = lost.hidden = false;
  if (!calm) glitch.play().catch(() => {});
}

videos[0].classList.add('on');
// room for the penguin
addEventListener('message', e => {
  if (e.data === 'docked' || e.data === 'undocked') document.body.classList.toggle('docked', e.data === 'docked');
});

addEventListener('message', e => {
  if (e.data === 'pause') [current(), glitch].forEach(v => v.pause());
  if (e.data === 'mute' || e.data === 'unmute') [...videos, glitch].forEach(v => (v.muted = e.data === 'mute'));
});

// decrypt
const lock = document.getElementById('lock'), unlock = document.getElementById('unlock'), meter = document.getElementById('meter'), hex = document.getElementById('hex');
const scramble = () => (hex.textContent = Array.from({ length: 40 }, () => Math.random().toString(16).slice(2, 6)).join(' '));
scramble();
unlock.addEventListener('click', () => {
  unlock.disabled = true;
  unlock.textContent = 'Decrypting...';
  let k = 0;
  const timer = setInterval(() => {
    k += .04;
    meter.style.width = Math.min(1, k) * 100 + '%';
    scramble();
    if (k < 1) return;
    clearInterval(timer);
    lock.hidden = true;
    parent.postMessage('decrypted', '*');
    play.disabled = seek.disabled = false;
    update();
    current().play().catch(() => {});
  }, 90);
});
