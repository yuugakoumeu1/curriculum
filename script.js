const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const coinsEl = document.getElementById('coins');
const timeEl = document.getElementById('time');
const keys = new Set();

const TILE = 48;
const GRAVITY = 0.75;
const levelWidth = 3200;
let camera = 0;
let score = 0;
let coins = 0;
let time = 300;
let gameOver = false;
let won = false;
let lastTick = performance.now();

const playerStart = { x: 90, y: 280 };
const player = { ...playerStart, w: 34, h: 42, vx: 0, vy: 0, onGround: false, invincible: 0 };

const platforms = [
  { x: 0, y: 492, w: 1500, h: 48 }, { x: 1600, y: 492, w: 560, h: 48 }, { x: 2260, y: 492, w: 940, h: 48 },
  { x: 520, y: 360, w: 144, h: 36 }, { x: 760, y: 300, w: 96, h: 36 }, { x: 1120, y: 360, w: 192, h: 36 },
  { x: 1780, y: 350, w: 192, h: 36 }, { x: 2380, y: 390, w: 96, h: 36 }, { x: 2560, y: 330, w: 144, h: 36 }
];
const blocks = [
  { x: 420, y: 300, hit: false }, { x: 900, y: 250, hit: false }, { x: 950, y: 250, hit: false },
  { x: 1450, y: 310, hit: false }, { x: 2180, y: 300, hit: false }
];
const coinList = [
  { x: 545, y: 310 }, { x: 785, y: 250 }, { x: 1160, y: 310 }, { x: 1215, y: 310 },
  { x: 1830, y: 300 }, { x: 1900, y: 300 }, { x: 2410, y: 340 }, { x: 2605, y: 280 }
].map(c => ({ ...c, r: 13, taken: false }));
const enemies = [
  { x: 650, y: 452, w: 38, h: 32, vx: -1.1, alive: true }, { x: 1280, y: 452, w: 38, h: 32, vx: -1.2, alive: true },
  { x: 1870, y: 310, w: 38, h: 32, vx: 1, alive: true }, { x: 2460, y: 452, w: 38, h: 32, vx: -1.4, alive: true }
];
const flag = { x: 3000, y: 220, w: 20, h: 272 };

function reset() {
  Object.assign(player, playerStart, { w: 34, h: 42, vx: 0, vy: 0, onGround: false, invincible: 0 });
  camera = score = coins = 0; time = 300; gameOver = won = false; lastTick = performance.now();
  coinList.forEach(c => c.taken = false); blocks.forEach(b => b.hit = false);
  enemies.forEach((e, i) => Object.assign(e, { alive: true, x: [650,1280,1870,2460][i], vx: [-1.1,-1.2,1,-1.4][i] }));
}
function rects(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function solidTiles() { return platforms.concat(blocks.map(b => ({ x: b.x, y: b.y, w: TILE, h: TILE, block: b }))); }
function collide(axis) {
  for (const p of solidTiles()) if (rects(player, p)) {
    if (axis === 'x') player.x = player.vx > 0 ? p.x - player.w : p.x + p.w, player.vx = 0;
    else {
      if (player.vy > 0) player.y = p.y - player.h, player.onGround = true;
      else { player.y = p.y + p.h; if (p.block && !p.block.hit) { p.block.hit = true; addCoin(); } }
      player.vy = 0;
    }
  }
}
function addCoin() { coins++; score += 200; }
function update(dt) {
  if (gameOver || won) return;
  time = Math.max(0, time - dt / 1000);
  if (time <= 0) gameOver = true;
  player.vx = (keys.has('ArrowRight') || keys.has('d') ? 4 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 4 : 0);
  if ((keys.has(' ') || keys.has('ArrowUp') || keys.has('w')) && player.onGround) player.vy = -14;
  player.onGround = false; player.x += player.vx; collide('x'); player.vy += GRAVITY; player.y += player.vy; collide('y');
  player.x = Math.max(0, Math.min(levelWidth - player.w, player.x));
  if (player.y > canvas.height) gameOver = true;
  coinList.forEach(c => { if (!c.taken && rects(player, { x: c.x - c.r, y: c.y - c.r, w: c.r * 2, h: c.r * 2 })) { c.taken = true; addCoin(); } });
  enemies.forEach(e => {
    if (!e.alive) return; e.x += e.vx;
    if (!platforms.some(p => e.x + e.w > p.x && e.x < p.x + p.w && Math.abs(e.y + e.h - p.y) < 6)) e.vx *= -1;
    if (rects(player, e)) { if (player.vy > 0 && player.y + player.h - e.y < 22) { e.alive = false; player.vy = -9; score += 500; } else if (player.invincible <= 0) gameOver = true; }
  });
  if (rects(player, flag)) { won = true; score += Math.round(time) * 10; }
  camera = Math.max(0, Math.min(levelWidth - canvas.width, player.x - 320));
  player.invincible = Math.max(0, player.invincible - dt);
}
function drawBrick(x, y, w, h, color = '#b85b25') { ctx.fillStyle = color; ctx.fillRect(x-camera, y, w, h); ctx.strokeStyle = '#6f2f16'; for (let bx=x; bx<x+w; bx+=24) for (let by=y; by<y+h; by+=16) ctx.strokeRect(bx-camera, by, 24, 16); }
function draw() {
  ctx.clearRect(0,0,canvas.width,canvas.height); ctx.fillStyle = '#62a8ff'; ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = '#fff'; for (const c of [{x:220,y:70},{x:780,y:100},{x:1500,y:75},{x:2400,y:110}]) { ctx.beginPath(); ctx.arc(c.x-camera,c.y,22,0,7); ctx.arc(c.x+25-camera,c.y+8,18,0,7); ctx.arc(c.x-25-camera,c.y+10,18,0,7); ctx.fill(); }
  platforms.forEach(p => drawBrick(p.x,p.y,p.w,p.h)); blocks.forEach(b => drawBrick(b.x,b.y,TILE,TILE,b.hit ? '#9b6a3a' : '#d88a22'));
  coinList.forEach(c => { if (!c.taken) { ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.ellipse(c.x-camera,c.y,c.r,18,0,0,7); ctx.fill(); ctx.strokeStyle = '#9d6d00'; ctx.stroke(); } });
  enemies.forEach(e => { if (e.alive) { ctx.fillStyle = '#7a3b17'; ctx.fillRect(e.x-camera,e.y,e.w,e.h); ctx.fillStyle = '#fff'; ctx.fillRect(e.x+8-camera,e.y+8,6,6); ctx.fillRect(e.x+24-camera,e.y+8,6,6); } });
  ctx.fillStyle = '#2b8f2b'; ctx.fillRect(flag.x-camera, flag.y, flag.w, flag.h); ctx.fillStyle = '#f04830'; ctx.fillRect(flag.x+20-camera, flag.y, 90, 52);
  ctx.fillStyle = '#f04830'; ctx.fillRect(player.x-camera, player.y, player.w, player.h); ctx.fillStyle = '#3156c9'; ctx.fillRect(player.x+5-camera, player.y+20, player.w-10, 22); ctx.fillStyle = '#f6c28b'; ctx.fillRect(player.x+7-camera, player.y+7, 20, 12);
  if (gameOver || won) { ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.fillStyle = '#fff'; ctx.font = '48px Courier New'; ctx.textAlign = 'center'; ctx.fillText(won ? 'COURSE CLEAR!' : 'GAME OVER', canvas.width/2, 250); ctx.font = '24px Courier New'; ctx.fillText('リスタートボタンで再挑戦', canvas.width/2, 300); }
  scoreEl.textContent = String(score).padStart(6,'0'); coinsEl.textContent = String(coins).padStart(2,'0'); timeEl.textContent = String(Math.ceil(time)).padStart(3,'0');
}
function loop(now) { const dt = Math.min(40, now - lastTick); lastTick = now; update(dt); draw(); requestAnimationFrame(loop); }
function setPressed(button, pressed) {
  const key = button.dataset.key;
  if (pressed) {
    keys.add(key);
    button.classList.add('is-pressed');
  } else {
    keys.delete(key);
    button.classList.remove('is-pressed');
  }
}
addEventListener('keydown', e => keys.add(e.key));
addEventListener('keyup', e => keys.delete(e.key));
document.querySelectorAll('.control-button').forEach(button => {
  button.addEventListener('pointerdown', e => {
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    setPressed(button, true);
  });
  button.addEventListener('pointerup', () => setPressed(button, false));
  button.addEventListener('pointercancel', () => setPressed(button, false));
  button.addEventListener('lostpointercapture', () => setPressed(button, false));
});
document.getElementById('restart').addEventListener('click', reset);
reset(); requestAnimationFrame(loop);
