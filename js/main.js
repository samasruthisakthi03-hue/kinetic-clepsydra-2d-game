const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 600;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

let lastTime = 0;
let elapsed = 0;

function update(dt) {
  elapsed += dt;
}

function render() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  bg.addColorStop(0, "#0f172a");
  bg.addColorStop(1, "#1e293b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle animated clepsydra (water clock) emblem in the center
  const cx = GAME_WIDTH / 2;
  const cy = GAME_HEIGHT / 2 - 20;
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2);

  ctx.save();
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 48, cy - 64);
  ctx.lineTo(cx + 48, cy - 64);
  ctx.lineTo(cx + 10, cy);
  ctx.lineTo(cx + 48, cy + 64);
  ctx.lineTo(cx - 48, cy + 64);
  ctx.lineTo(cx - 10, cy);
  ctx.closePath();
  ctx.stroke();

  // Animated water level in lower chamber
  ctx.fillStyle = `rgba(45, 212, 191, ${0.25 + 0.2 * pulse})`;
  ctx.beginPath();
  ctx.moveTo(cx - 40, cy + 60);
  ctx.lineTo(cx + 40, cy + 60);
  ctx.lineTo(cx + 24, cy + 28);
  ctx.lineTo(cx - 24, cy + 28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Title & status text
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("KINETIC CLEPSYDRA", cx, cy + 120);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "16px system-ui, -apple-system, sans-serif";
  ctx.fillText("HTML5 Canvas initialized — Ready to build", cx, cy + 152);
}

function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  requestAnimationFrame(gameLoop);
});
