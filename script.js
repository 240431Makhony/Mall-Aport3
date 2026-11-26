const $ = (s) => document.querySelector(s);

// Real-paper sequence: break the wax seal, hinge the flap, slide the invitation out,
// then crossfade directly into the website (no empty black pause).
const music = document.getElementById('bgMusic');
let musicEnabled = false;
const envelopeScreen = document.getElementById('envelopeScreen');
const openEnvelope = document.getElementById('openEnvelope');
let invitationOpened = false;
openEnvelope.addEventListener('click', () => {
  if (invitationOpened) return;
  invitationOpened = true;
  document.body.classList.add('opening');
  envelopeScreen.classList.add('is-opening');
  openEnvelope.classList.add('is-opening');

  if (music && music.dataset.autoplay === 'true') {
    music.play().then(() => {
      musicEnabled = true;
      const label = document.querySelector('#sound span');
      if (label) label.textContent = 'МУЗЫКА ВКЛ.';
    }).catch(() => {});
  }

  // Flap and paper animation begins immediately. The page crossfades in while
  // the letter is still lifting, and the tabletop scene fades out at the same time.
  window.setTimeout(() => {
    document.body.classList.remove('locked', 'opening');
    document.body.classList.add('opened');
  }, 920);
  window.setTimeout(() => envelopeScreen.remove(), 1550);
});

const target = new Date('2026-12-18T17:00:00+05:00').getTime();
function tick() {
  const d = Math.max(0, target - Date.now());
  const vals = {
    days: Math.floor(d / 86400000),
    hours: Math.floor((d % 86400000) / 3600000),
    minutes: Math.floor((d % 3600000) / 60000),
    seconds: Math.floor((d % 60000) / 1000)
  };
  for (const [id, value] of Object.entries(vals)) {
    const node = $('#' + id);
    if (node) node.textContent = String(value).padStart(2, '0');
  }
}
tick();
setInterval(tick, 1000);

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

const inviteButton = $('#openInvite');
if (inviteButton) inviteButton.addEventListener('click', () => {
  $('#invitation').scrollIntoView({ behavior: 'smooth' });
  $('#toast').classList.add('show');
  setTimeout(() => $('#toast').classList.remove('show'), 2200);
});

const canvas = $('#particles');
const ctx = canvas.getContext('2d');
let w, h, particles = [];
function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  w = canvas.width = innerWidth * ratio;
  h = canvas.height = innerHeight * ratio;
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
  particles = Array.from({ length: Math.min(65, Math.floor(innerWidth / 14)) }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: (Math.random() * 1.5 + 0.4) * ratio,
    a: Math.random() * 0.6 + 0.15,
    speed: (Math.random() * 0.22 + 0.05) * ratio
  }));
}
resize();
addEventListener('resize', resize);
function draw() {
  ctx.clearRect(0, 0, w, h);
  for (const p of particles) {
    ctx.beginPath(); ctx.fillStyle = `rgba(231,183,105,${p.a})`;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    p.y -= p.speed;
    if (p.y < 0) { p.y = h; p.x = Math.random() * w; }
  }
  requestAnimationFrame(draw);
}
draw();

const soundButton = $('#sound');
if (soundButton) soundButton.addEventListener('click', async () => {
  const button = soundButton; button.disabled = true;
  try {
    if (musicEnabled) {
      music.pause(); music.currentTime = 0; musicEnabled = false;
      $('#sound span').textContent = 'МУЗЫКА ВЫКЛ.';
      button.setAttribute('aria-label', 'Включить классическую музыку');
    } else {
      await music.play(); musicEnabled = true;
      $('#sound span').textContent = 'МУЗЫКА ВКЛ.';
      button.setAttribute('aria-label', 'Выключить классическую музыку');
    }
  } catch (error) {
    console.error('Не удалось запустить музыку:', error);
    $('#sound span').textContent = 'НЕТ СВЯЗИ';
  } finally { button.disabled = false; }
});
