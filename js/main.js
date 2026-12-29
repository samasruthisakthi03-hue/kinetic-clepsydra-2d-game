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

const WALL_WIDTH = 48;
const CEILING_HEIGHT = 36;
const GROUND_HEIGHT = 64;

const vessels = [
  {
    id: "source",
    label: "SOURCE",
    x: 140,
    y: 170,
    width: 140,
    height: 240,
    capacity: 100,
    waterLevel: 85,
    targetLevel: null,
  },
  {
    id: "chamber",
    label: "CHAMBER",
    x: 410,
    y: 230,
    width: 140,
    height: 210,
    capacity: 100,
    waterLevel: 25,
    targetLevel: null,
  },
  {
    id: "target",
    label: "TARGET",
    x: 680,
    y: 260,
    width: 140,
    height: 220,
    capacity: 100,
    waterLevel: 0,
    targetLevel: 75,
  },
];

function drawGear(cx, cy, outerRadius, innerRadius, teeth, angle, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();

  const step = (Math.PI * 2) / (teeth * 2);
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const a = i * step;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Center hub
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(0, 0, innerRadius * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBackground() {
  // Chamber backdrop gradient
  const bg = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  bg.addColorStop(0, "#0b132b");
  bg.addColorStop(1, "#162238");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle puzzle-grid lines inside the playfield
  const gridSize = 48;
  ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = WALL_WIDTH; x <= GAME_WIDTH - WALL_WIDTH; x += gridSize) {
    ctx.moveTo(x, CEILING_HEIGHT);
    ctx.lineTo(x, GAME_HEIGHT - GROUND_HEIGHT);
  }
  for (let y = CEILING_HEIGHT; y <= GAME_HEIGHT - GROUND_HEIGHT; y += gridSize) {
    ctx.moveTo(WALL_WIDTH, y);
    ctx.lineTo(GAME_WIDTH - WALL_WIDTH, y);
  }
  ctx.stroke();

  // Slow-turning background brass gears
  drawGear(140, 130, 44, 34, 10, elapsed * 0.15, "rgba(217, 119, 6, 0.12)");
  drawGear(202, 168, 28, 21, 8, -elapsed * 0.24, "rgba(45, 212, 191, 0.10)");
  drawGear(GAME_WIDTH - 140, 130, 44, 34, 10, -elapsed * 0.15, "rgba(217, 119, 6, 0.12)");
}

function drawWallsAndGround() {
  // Left & Right stone walls
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, WALL_WIDTH, GAME_HEIGHT);
  ctx.fillRect(GAME_WIDTH - WALL_WIDTH, 0, WALL_WIDTH, GAME_HEIGHT);

  // Stone block joints on walls
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let y = CEILING_HEIGHT; y < GAME_HEIGHT - GROUND_HEIGHT; y += 48) {
    ctx.moveTo(0, y);
    ctx.lineTo(WALL_WIDTH, y);
    ctx.moveTo(GAME_WIDTH - WALL_WIDTH, y);
    ctx.lineTo(GAME_WIDTH, y);
  }
  ctx.stroke();

  // Water-level gauge ticks along inner walls
  ctx.strokeStyle = "rgba(45, 212, 191, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let y = CEILING_HEIGHT + 24; y < GAME_HEIGHT - GROUND_HEIGHT; y += 24) {
    const tickLen = y % 48 === 0 ? 10 : 5;
    ctx.moveTo(WALL_WIDTH - tickLen, y);
    ctx.lineTo(WALL_WIDTH, y);
    ctx.moveTo(GAME_WIDTH - WALL_WIDTH, y);
    ctx.lineTo(GAME_WIDTH - WALL_WIDTH + tickLen, y);
  }
  ctx.stroke();

  // Inner wall brass/teal trim
  ctx.fillStyle = "#334155";
  ctx.fillRect(WALL_WIDTH - 4, CEILING_HEIGHT, 4, GAME_HEIGHT - CEILING_HEIGHT - GROUND_HEIGHT);
  ctx.fillRect(GAME_WIDTH - WALL_WIDTH, CEILING_HEIGHT, 4, GAME_HEIGHT - CEILING_HEIGHT - GROUND_HEIGHT);

  // Top ceiling beam
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, GAME_WIDTH, CEILING_HEIGHT);
  ctx.fillStyle = "#334155";
  ctx.fillRect(WALL_WIDTH, CEILING_HEIGHT - 4, GAME_WIDTH - WALL_WIDTH * 2, 4);

  // Ground floor
  const groundY = GAME_HEIGHT - GROUND_HEIGHT;
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, groundY, GAME_WIDTH, GROUND_HEIGHT);

  // Ground top ledge
  ctx.fillStyle = "#2dd4bf";
  ctx.fillRect(WALL_WIDTH, groundY, GAME_WIDTH - WALL_WIDTH * 2, 3);
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, groundY + 3, GAME_WIDTH, 8);

  // Ground tile seams
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = WALL_WIDTH; x <= GAME_WIDTH - WALL_WIDTH; x += 64) {
    ctx.moveTo(x, groundY + 11);
    ctx.lineTo(x, GAME_HEIGHT);
  }
  ctx.stroke();
}

function drawVessels() {
  for (const vessel of vessels) {
    const { x, y, width, height, capacity, waterLevel, targetLevel, label } = vessel;
    const fillRatio = Math.max(0, Math.min(1, waterLevel / capacity));
    const innerPad = 4;
    const innerWidth = width - innerPad * 2;
    const innerMaxHeight = height - innerPad * 2;
    const waterHeight = innerMaxHeight * fillRatio;
    const waterY = y + height - innerPad - waterHeight;

    // Glass container interior
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fillRect(x, y, width, height);

    // Water fill
    if (waterHeight > 0) {
      const waterGrad = ctx.createLinearGradient(0, waterY, 0, y + height - innerPad);
      waterGrad.addColorStop(0, "rgba(45, 212, 191, 0.85)");
      waterGrad.addColorStop(1, "rgba(13, 148, 136, 0.92)");
      ctx.fillStyle = waterGrad;
      ctx.fillRect(x + innerPad, waterY, innerWidth, waterHeight);

      // Water surface highlight
      ctx.fillStyle = "rgba(153, 246, 228, 0.85)";
      ctx.fillRect(x + innerPad, waterY, innerWidth, 3);
    }

    // Target fill-line indicator (for target vessel)
    if (targetLevel !== null) {
      const targetRatio = Math.max(0, Math.min(1, targetLevel / capacity));
      const targetY = y + height - innerPad - innerMaxHeight * targetRatio;
      ctx.save();
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(x + innerPad, targetY);
      ctx.lineTo(x + width - innerPad, targetY);
      ctx.stroke();
      ctx.restore();
    }

    // Container outline
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);

    // Rim cap
    ctx.fillStyle = "#475569";
    ctx.fillRect(x - 6, y - 6, width + 12, 8);

    // Label & water level readout
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, x + width / 2, y - 16);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "13px system-ui, -apple-system, sans-serif";
    ctx.fillText(`${waterLevel} / ${capacity}`, x + width / 2, y + height + 22);
  }
}

function render() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  drawBackground();
  drawWallsAndGround();
  drawVessels();

  // Compact header title
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 24px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("KINETIC CLEPSYDRA", GAME_WIDTH / 2, 76);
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
