const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const GAME_WIDTH = 960;
const GAME_HEIGHT = 600;

canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

let lastTime = 0;
let elapsed = 0;

const PUZZLE_LAYOUTS = {
  multiVessel: {
    vessels: [
      {
        id: "source-a",
        label: "RESERVOIR A",
        x: 90,
        y: 140,
        width: 110,
        height: 170,
        capacity: 100,
        waterLevel: 90,
        targetLevel: null,
      },
      {
        id: "source-b",
        label: "RESERVOIR B",
        x: 90,
        y: 350,
        width: 110,
        height: 150,
        capacity: 80,
        waterLevel: 60,
        targetLevel: null,
      },
      {
        id: "chamber-1",
        label: "MIXER",
        x: 335,
        y: 220,
        width: 120,
        height: 190,
        capacity: 120,
        waterLevel: 20,
        targetLevel: null,
      },
      {
        id: "chamber-2",
        label: "TARGET A",
        x: 555,
        y: 160,
        width: 110,
        height: 160,
        capacity: 90,
        waterLevel: 10,
        targetLevel: 60,
      },
      {
        id: "target",
        label: "TARGET B",
        x: 745,
        y: 280,
        width: 125,
        height: 210,
        capacity: 120,
        waterLevel: 0,
        targetLevel: 70,
      },
    ],
    connections: [
      {
        id: "pipe-1",
        from: "source-a",
        to: "chamber-1",
        flowRate: 7,
        active: true,
        blocked: false,
        gateOpen: true,
      },
      {
        id: "pipe-2",
        from: "source-b",
        to: "chamber-1",
        flowRate: 6,
        active: true,
        blocked: false,
        gateOpen: true,
      },
      {
        id: "pipe-3",
        from: "chamber-1",
        to: "chamber-2",
        flowRate: 7,
        active: true,
        blocked: false,
        gateOpen: true,
        startRatio: 0.35,
        endRatio: 0.55,
      },
      {
        id: "pipe-4",
        from: "chamber-2",
        to: "target",
        flowRate: 8,
        active: true,
        blocked: false,
        gateOpen: true,
        startRatio: 0.55,
        endRatio: 0.42,
      },
      {
        id: "pipe-5",
        from: "chamber-1",
        to: "target",
        flowRate: 6,
        active: true,
        blocked: false,
        gateOpen: true,
        startRatio: 0.82,
        endRatio: 0.78,
      },
    ],
    obstacles: [
      {
        id: "obs-1",
        label: "BLOCKED",
        x: 493,
        y: 222,
        width: 24,
        height: 44,
      },
    ],
  },
};

const LEVELS = [
  {
    name: "Basic Flow",
    timeLimit: 90,
    vessels: [
      { id: "source", label: "SOURCE", x: 140, y: 170, width: 130, height: 220, capacity: 100, waterLevel: 90, targetLevel: null },
      { id: "chamber", label: "CHAMBER", x: 415, y: 220, width: 130, height: 200, capacity: 100, waterLevel: 10, targetLevel: null },
      { id: "target", label: "TARGET", x: 690, y: 260, width: 130, height: 210, capacity: 100, waterLevel: 0, targetLevel: 70 },
    ],
    connections: [
      { id: "pipe-1", from: "source", to: "chamber", flowRate: 9, active: true, blocked: false, gateOpen: true },
      { id: "pipe-2", from: "chamber", to: "target", flowRate: 8, active: true, blocked: false, gateOpen: true },
    ],
    obstacles: [],
  },
  {
    name: "Gate Control",
    timeLimit: 100,
    vessels: [
      { id: "res-a", label: "RESERVOIR A", x: 100, y: 145, width: 115, height: 170, capacity: 100, waterLevel: 80, targetLevel: null },
      { id: "res-b", label: "RESERVOIR B", x: 100, y: 345, width: 115, height: 155, capacity: 80, waterLevel: 60, targetLevel: null },
      { id: "mixer", label: "MIXER", x: 390, y: 230, width: 125, height: 195, capacity: 120, waterLevel: 10, targetLevel: null },
      { id: "target", label: "TARGET", x: 700, y: 260, width: 130, height: 210, capacity: 120, waterLevel: 0, targetLevel: 90 },
    ],
    connections: [
      { id: "pipe-1", from: "res-a", to: "mixer", flowRate: 8, active: true, blocked: false, gateOpen: true },
      { id: "pipe-2", from: "res-b", to: "mixer", flowRate: 7, active: true, blocked: false, gateOpen: false },
      { id: "pipe-3", from: "mixer", to: "target", flowRate: 9, active: true, blocked: false, gateOpen: true },
    ],
    obstacles: [],
  },
  {
    name: "Split Lanes",
    timeLimit: 110,
    vessels: [
      { id: "source", label: "SOURCE", x: 100, y: 210, width: 120, height: 220, capacity: 120, waterLevel: 110, targetLevel: null },
      { id: "mixer", label: "SPLITTER", x: 360, y: 220, width: 120, height: 200, capacity: 100, waterLevel: 20, targetLevel: null },
      { id: "target-a", label: "TARGET A", x: 690, y: 145, width: 120, height: 165, capacity: 80, waterLevel: 0, targetLevel: 45 },
      { id: "target-b", label: "TARGET B", x: 690, y: 340, width: 120, height: 165, capacity: 80, waterLevel: 0, targetLevel: 45 },
    ],
    connections: [
      { id: "pipe-1", from: "source", to: "mixer", flowRate: 10, active: true, blocked: false, gateOpen: true },
      { id: "pipe-2", from: "mixer", to: "target-a", flowRate: 7, active: true, blocked: false, gateOpen: true, startRatio: 0.35, endRatio: 0.55 },
      { id: "pipe-3", from: "mixer", to: "target-b", flowRate: 7, active: true, blocked: false, gateOpen: true, startRatio: 0.78, endRatio: 0.55 },
    ],
    obstacles: [],
  },
  {
    name: "Gravity & Wind",
    timeLimit: 120,
    vessels: [
      { id: "source", label: "SOURCE", x: 100, y: 200, width: 115, height: 220, capacity: 120, waterLevel: 100, targetLevel: null },
      { id: "lower", label: "LOWER", x: 350, y: 250, width: 120, height: 190, capacity: 100, waterLevel: 10, targetLevel: null },
      { id: "target-a", label: "TARGET A", x: 560, y: 155, width: 110, height: 165, capacity: 90, waterLevel: 0, targetLevel: 50 },
      { id: "target-b", label: "TARGET B", x: 745, y: 280, width: 120, height: 200, capacity: 90, waterLevel: 0, targetLevel: 45 },
    ],
    connections: [
      { id: "pipe-1", from: "source", to: "lower", flowRate: 9, active: true, blocked: false, gateOpen: true },
      { id: "pipe-2", from: "lower", to: "target-a", flowRate: 7, active: true, blocked: false, gateOpen: true, startRatio: 0.35, endRatio: 0.55 },
      { id: "pipe-3", from: "target-a", to: "target-b", flowRate: 8, active: true, blocked: false, gateOpen: true, startRatio: 0.55, endRatio: 0.42 },
      { id: "pipe-4", from: "lower", to: "target-b", flowRate: 8, active: true, blocked: false, gateOpen: true, startRatio: 0.82, endRatio: 0.78 },
    ],
    obstacles: [
      { id: "obs-1", label: "BLOCKED", x: 500, y: 225, width: 24, height: 44 },
    ],
  },
  {
    name: "Kinetic Master",
    timeLimit: 120,
    ...PUZZLE_LAYOUTS.multiVessel,
  },
];

let currentLevelIndex = 0;
let vessels = [];
let connections = [];
let obstacles = [];

function loadPuzzleLayout(layout) {
  vessels = layout.vessels.map((v) => ({ ...v }));
  connections = layout.connections.map((c) => ({ ...c }));
  obstacles = (layout.obstacles || []).map((o) => ({ ...o }));
}

loadPuzzleLayout(LEVELS[currentLevelIndex]);

const levelState = {
  score: 0,
  remainingTime: LEVELS[currentLevelIndex].timeLimit,
  status: "playing", // "playing" | "won" | "lost"
  awardedTargets: new Set(),
  syncScoreAccumulator: 0,
};

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function resetPuzzle() {
  const layout = LEVELS[currentLevelIndex];
  loadPuzzleLayout(layout);
  gravityIndex = 0;
  mechanism.momentum = 0;
  crank.angularVelocity = 0;
  levelState.score = 0;
  levelState.remainingTime = layout.timeLimit;
  levelState.status = "playing";
  levelState.awardedTargets.clear();
  levelState.syncScoreAccumulator = 0;
}

function nextLevel() {
  currentLevelIndex = (currentLevelIndex + 1) % LEVELS.length;
  resetPuzzle();
}

const GRAVITY_DIRECTIONS = ["DOWN", "LEFT", "UP", "RIGHT"];
let gravityIndex = 0;

function getGravityDirection() {
  return GRAVITY_DIRECTIONS[gravityIndex];
}

function rotateGravity(step = 1) {
  gravityIndex = (gravityIndex + step + GRAVITY_DIRECTIONS.length) % GRAVITY_DIRECTIONS.length;
  if (levelState.status === "playing") {
    levelState.score += 10;
  }
}

function getActiveFlowPair(conn) {
  const fromVessel = getVesselById(conn.from);
  const toVessel = getVesselById(conn.to);
  if (!fromVessel || !toVessel) return null;

  const dir = getGravityDirection();
  const reversed = dir === "UP" || dir === "LEFT";
  return {
    source: reversed ? toVessel : fromVessel,
    dest: reversed ? fromVessel : toVessel,
    reversed,
  };
}

function isVesselSatisfied(vessel) {
  return vessel.targetLevel !== null && vessel.waterLevel >= vessel.targetLevel - 0.5;
}

function getPuzzleStatus() {
  const targets = vessels.filter((v) => v.targetLevel !== null);
  const satisfiedCount = targets.filter(isVesselSatisfied).length;
  return {
    totalTargets: targets.length,
    satisfiedCount,
    completed: targets.length > 0 && satisfiedCount === targets.length,
  };
}

function getVesselById(id) {
  return vessels.find((v) => v.id === id) || null;
}

function getConnectionEndpoints(conn) {
  const fromVessel = getVesselById(conn.from);
  const toVessel = getVesselById(conn.to);
  if (!fromVessel || !toVessel) return null;
  const startRatio = conn.startRatio ?? 0.72;
  const endRatio = conn.endRatio ?? 0.55;
  return {
    startX: fromVessel.x + fromVessel.width,
    startY: fromVessel.y + fromVessel.height * startRatio,
    endX: toVessel.x,
    endY: toVessel.y + toVessel.height * endRatio,
  };
}

function getGatePosition(conn) {
  const pts = getConnectionEndpoints(conn);
  if (!pts) return null;
  return {
    x: (pts.startX + pts.endX) / 2,
    y: (pts.startY + pts.endY) / 2,
  };
}

function toggleGate(index) {
  const conn = connections[index];
  if (conn) {
    conn.gateOpen = !conn.gateOpen;
  }
}

function doesSegmentIntersectRect(x1, y1, x2, y2, rect) {
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minY = Math.min(y1, y2);
  const maxY = Math.max(y1, y2);
  return (
    maxX >= rect.x &&
    minX <= rect.x + rect.width &&
    maxY >= rect.y &&
    minY <= rect.y + rect.height
  );
}

function isConnectionBlockedByObstacle(conn) {
  const pts = getConnectionEndpoints(conn);
  if (!pts) return false;
  const { startX, startY, endX, endY } = pts;
  const midX = (startX + endX) / 2;

  return obstacles.some(
    (obs) =>
      doesSegmentIntersectRect(startX, startY, midX, startY, obs) ||
      doesSegmentIntersectRect(midX, startY, midX, endY, obs) ||
      doesSegmentIntersectRect(midX, endY, endX, endY, obs)
  );
}

function isConnectionFlowing(conn) {
  if (!conn || !conn.active || conn.blocked || !conn.gateOpen) return false;
  if (isConnectionBlockedByObstacle(conn)) return false;
  const pair = getActiveFlowPair(conn);
  if (!pair) return false;
  return pair.source.waterLevel > 0.01 && pair.dest.waterLevel < pair.dest.capacity - 0.01;
}

function transferWater(fromVessel, toVessel, amount) {
  if (!fromVessel || !toVessel || amount <= 0) return 0;
  const available = fromVessel.waterLevel;
  const space = toVessel.capacity - toVessel.waterLevel;
  const transferred = Math.min(amount, available, space);
  if (transferred > 0) {
    fromVessel.waterLevel -= transferred;
    toVessel.waterLevel += transferred;
  }
  return transferred;
}

const crank = {
  x: 480,
  y: 135,
  radius: 30,
  angle: 0,
  angularVelocity: 0,
  isDragging: false,
  lastPointerAngle: 0,
};

const keys = {
  left: false,
  right: false,
};

function getCanvasPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * GAME_WIDTH,
    y: ((clientY - rect.top) / rect.height) * GAME_HEIGHT,
  };
}

window.addEventListener("keydown", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = true;
  if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = true;
  if (e.code === "KeyG" || e.code === "Space") {
    e.preventDefault();
    rotateGravity(1);
  }
  if (e.code === "KeyW") {
    cycleWind();
  }
  if (e.code === "KeyR") {
    resetPuzzle();
  }
  if (e.code === "KeyN") {
    nextLevel();
  }
  if (e.code.startsWith("Digit")) {
    const num = parseInt(e.code.replace("Digit", ""), 10);
    if (num >= 1 && num <= connections.length) {
      toggleGate(num - 1);
    }
  }
});

window.addEventListener("keyup", (e) => {
  if (e.code === "ArrowLeft" || e.code === "KeyA") keys.left = false;
  if (e.code === "ArrowRight" || e.code === "KeyD") keys.right = false;
});

canvas.addEventListener("mousedown", (e) => {
  const pt = getCanvasPoint(e.clientX, e.clientY);

  // Check if player clicked the gravity compass
  if (Math.hypot(pt.x - 102, pt.y - 82) <= 28) {
    rotateGravity(1);
    return;
  }

  // Check if player clicked the wind indicator
  if (pt.x >= GAME_WIDTH - 220 && pt.x <= GAME_WIDTH - 56 && pt.y >= 54 && pt.y <= 108) {
    cycleWind();
    return;
  }

  // Check if player clicked a gate
  for (let i = 0; i < connections.length; i++) {
    const gatePos = getGatePosition(connections[i]);
    if (gatePos && Math.hypot(pt.x - gatePos.x, pt.y - gatePos.y) <= 18) {
      toggleGate(i);
      return;
    }
  }

  const dx = pt.x - crank.x;
  const dy = pt.y - crank.y;
  if (Math.hypot(dx, dy) <= crank.radius + 18) {
    crank.isDragging = true;
    crank.lastPointerAngle = Math.atan2(dy, dx);
    canvas.style.cursor = "grabbing";
  }
});

window.addEventListener("mousemove", (e) => {
  const pt = getCanvasPoint(e.clientX, e.clientY);
  const dx = pt.x - crank.x;
  const dy = pt.y - crank.y;

  if (crank.isDragging) {
    const pointerAngle = Math.atan2(dy, dx);
    let delta = pointerAngle - crank.lastPointerAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;

    crank.angle += delta;
    crank.angularVelocity = delta * 18;
    crank.lastPointerAngle = pointerAngle;
  } else {
    const hoveringCrank = Math.hypot(dx, dy) <= crank.radius + 18;
    const hoveringGate = connections.some((conn) => {
      const gatePos = getGatePosition(conn);
      return gatePos && Math.hypot(pt.x - gatePos.x, pt.y - gatePos.y) <= 18;
    });
    canvas.style.cursor = hoveringCrank ? "grab" : hoveringGate ? "pointer" : "default";
  }
});

window.addEventListener("mouseup", () => {
  if (crank.isDragging) {
    crank.isDragging = false;
    canvas.style.cursor = "grab";
  }
});

function updateCrank(dt) {
  const keySpeed = 3.2;
  if (keys.right) {
    crank.angularVelocity = keySpeed;
  } else if (keys.left) {
    crank.angularVelocity = -keySpeed;
  } else if (!crank.isDragging) {
    crank.angularVelocity *= Math.pow(0.05, dt);
    if (Math.abs(crank.angularVelocity) < 0.01) crank.angularVelocity = 0;
  }

  if (!crank.isDragging) {
    crank.angle += crank.angularVelocity * dt;
  }
}

const WIND_PRESETS = [
  { label: "CALM", strength: 0.0 },
  { label: "BREEZE", strength: 0.4 },
  { label: "STRONG", strength: 0.75 },
  { label: "GALE", strength: 1.0 },
];
let windPresetIndex = 1;

const windState = {
  currentStrength: 0.4,
  label: "BREEZE",
};

function getWind() {
  return windState;
}

function updateWind(dt) {
  const base = WIND_PRESETS[windPresetIndex].strength;
  // Smoothly varying gusts and calmer periods over time
  const gustWave = 0.22 * Math.sin(elapsed * 0.45) + 0.12 * Math.sin(elapsed * 0.19 + 1.2);
  const target = Math.max(0, Math.min(1, base + gustWave));
  windState.currentStrength += (target - windState.currentStrength) * Math.min(1, dt * 2.5);

  if (windState.currentStrength < 0.2) windState.label = "CALM";
  else if (windState.currentStrength < 0.5) windState.label = "BREEZE";
  else if (windState.currentStrength < 0.8) windState.label = "STRONG";
  else windState.label = "GUSTING!";
}

function cycleWind() {
  windPresetIndex = (windPresetIndex + 1) % WIND_PRESETS.length;
}

const mechanism = {
  momentum: 0,
  gearAngle: 0,
  accelRate: 1.8,
  decayRate: 0.65,
  maxFlowBoost: 2.5,
};

function updateMomentum(dt) {
  const isCranking = Math.abs(crank.angularVelocity) > 0.1 || crank.isDragging;
  const windTarget = getWind().currentStrength * 0.45;

  if (isCranking) {
    mechanism.momentum = Math.min(1, mechanism.momentum + mechanism.accelRate * dt);
  } else if (mechanism.momentum > windTarget) {
    mechanism.momentum = Math.max(windTarget, mechanism.momentum - mechanism.decayRate * dt);
  } else {
    mechanism.momentum = Math.min(windTarget, mechanism.momentum + mechanism.accelRate * 0.5 * dt);
  }
  mechanism.gearAngle += (0.2 + mechanism.momentum * 2.8) * dt;
}

function getTimingState() {
  const windStrong = windState.currentStrength >= 0.5;
  const momentumReady = mechanism.momentum >= 0.4;
  const inSync = windStrong || momentumReady;
  return {
    inSync,
    multiplier: inSync ? 1.5 : 1.0,
    label: inSync ? "SYNC WINDOW: +50% FLOW" : "CALM: WAIT FOR GUST OR CRANK",
  };
}

function updateClepsydra(dt) {
  const timing = getTimingState();
  const flowBoost = (1 + mechanism.momentum * mechanism.maxFlowBoost) * timing.multiplier;
  for (const conn of connections) {
    if (!isConnectionFlowing(conn)) continue;
    const pair = getActiveFlowPair(conn);
    if (!pair) continue;
    transferWater(pair.source, pair.dest, conn.flowRate * flowBoost * dt);
  }
}

function updateScoreAndTimer(dt) {
  if (levelState.status !== "playing") return;

  levelState.remainingTime = Math.max(0, levelState.remainingTime - dt);

  // Award points for cranking during the Sync Window
  const isCranking = Math.abs(crank.angularVelocity) > 0.2 || crank.isDragging;
  if (isCranking && getTimingState().inSync) {
    levelState.syncScoreAccumulator += 15 * dt;
    if (levelState.syncScoreAccumulator >= 1) {
      const pts = Math.floor(levelState.syncScoreAccumulator);
      levelState.score += pts;
      levelState.syncScoreAccumulator -= pts;
    }
  }

  // Award points for each target vessel satisfied
  for (const vessel of vessels) {
    if (isVesselSatisfied(vessel) && !levelState.awardedTargets.has(vessel.id)) {
      levelState.awardedTargets.add(vessel.id);
      levelState.score += 250;
    }
  }

  // Check Win / Lose conditions
  const status = getPuzzleStatus();
  if (status.completed) {
    levelState.status = "won";
    const timeBonus = Math.round(levelState.remainingTime * 4);
    levelState.score += 500 + timeBonus;
  } else if (levelState.remainingTime <= 0) {
    levelState.status = "lost";
  }
}

function update(dt) {
  elapsed += dt;
  updateWind(dt);
  if (levelState.status === "playing") {
    updateCrank(dt);
    updateMomentum(dt);
    updateClepsydra(dt);
  }
  updateScoreAndTimer(dt);
}

const WALL_WIDTH = 48;
const CEILING_HEIGHT = 36;
const GROUND_HEIGHT = 64;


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

  // Connected background brass gears driven by mechanism momentum
  drawGear(140, 130, 44, 34, 10, mechanism.gearAngle * 0.75, "rgba(217, 119, 6, 0.14)");
  drawGear(202, 168, 28, 21, 8, -mechanism.gearAngle * 1.2, "rgba(45, 212, 191, 0.12)");
  drawGear(GAME_WIDTH - 140, 130, 44, 34, 10, -mechanism.gearAngle * 0.75, "rgba(217, 119, 6, 0.14)");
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

function drawClepsydraMechanism() {
  for (const conn of connections) {
    const pts = getConnectionEndpoints(conn);
    if (!pts) continue;

    const { startX, startY, endX, endY } = pts;
    const midX = (startX + endX) / 2;

    // Outer pipe casing
    ctx.save();
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(midX, startY);
    ctx.lineTo(midX, endY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Inner pipe channel
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 8;
    ctx.stroke();

    // Animated water stream and droplets when flowing
    const isFlowing = isConnectionFlowing(conn);
    const pair = getActiveFlowPair(conn);
    const reversed = pair ? pair.reversed : false;

    if (isFlowing) {
      ctx.strokeStyle = "rgba(45, 212, 191, 0.85)";
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = (reversed ? 1 : -1) * elapsed * 60;
      ctx.stroke();
      ctx.setLineDash([]);

      // Smooth moving water droplets along the pipe path
      const seg1 = Math.abs(midX - startX);
      const seg2 = Math.abs(endY - startY);
      const seg3 = Math.abs(endX - midX);
      const totalLen = seg1 + seg2 + seg3;

      ctx.fillStyle = "#99f6e4";
      for (let i = 0; i < 3; i++) {
        const rawDist = (elapsed * 90 + (i * totalLen) / 3) % totalLen;
        const dist = reversed ? totalLen - rawDist : rawDist;
        let dx, dy;
        if (dist <= seg1) {
          dx = startX + dist;
          dy = startY;
        } else if (dist <= seg1 + seg2) {
          dx = midX;
          dy = startY + (endY >= startY ? 1 : -1) * (dist - seg1);
        } else {
          dx = midX + (dist - seg1 - seg2);
          dy = endY;
        }
        ctx.beginPath();
        ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Interactive gate node at pipe midpoint
    const valveY = (startY + endY) / 2;
    const gateIndex = connections.indexOf(conn) + 1;
    const obstacleBlocked = isConnectionBlockedByObstacle(conn);
    const isClosed = !conn.gateOpen || conn.blocked || !conn.active || obstacleBlocked;

    ctx.fillStyle = isClosed ? "#2b161b" : "#1e293b";
    ctx.strokeStyle = isClosed ? "#ef4444" : isFlowing ? "#2dd4bf" : "#64748b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(midX, valveY, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gate bar: vertical barrier when closed, horizontal open channel when open
    ctx.beginPath();
    if (isClosed) {
      ctx.moveTo(midX, valveY - 7);
      ctx.lineTo(midX, valveY + 7);
    } else {
      ctx.moveTo(midX - 7, valveY);
      ctx.lineTo(midX + 7, valveY);
    }
    ctx.stroke();

    // Gate state & keybind label
    ctx.fillStyle = isClosed ? "#fca5a5" : "#99f6e4";
    ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`[${gateIndex}] ${isClosed ? "CLOSED" : "OPEN"}`, midX, valveY - 22);
    ctx.restore();
  }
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

    // Target fill-line indicator (for target vessels)
    const satisfied = isVesselSatisfied(vessel);
    if (targetLevel !== null) {
      const targetRatio = Math.max(0, Math.min(1, targetLevel / capacity));
      const targetY = y + height - innerPad - innerMaxHeight * targetRatio;
      ctx.save();
      ctx.strokeStyle = satisfied ? "#10b981" : "#f59e0b";
      ctx.lineWidth = 2;
      if (!satisfied) ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(x + innerPad, targetY);
      ctx.lineTo(x + width - innerPad, targetY);
      ctx.stroke();
      ctx.restore();
    }

    // Container outline
    ctx.strokeStyle = satisfied ? "#10b981" : "#94a3b8";
    ctx.lineWidth = satisfied ? 3.5 : 3;
    ctx.strokeRect(x, y, width, height);

    // Rim cap
    ctx.fillStyle = satisfied ? "#059669" : "#475569";
    ctx.fillRect(x - 6, y - 6, width + 12, 8);

    // Label & water level readout
    ctx.fillStyle = satisfied ? "#6ee7b7" : "#f8fafc";
    ctx.font = "bold 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(satisfied ? `${label} ✓` : label, x + width / 2, y - 16);

    ctx.fillStyle = satisfied ? "#6ee7b7" : "#94a3b8";
    ctx.font = "13px system-ui, -apple-system, sans-serif";
    const targetText = targetLevel !== null ? ` / Goal ${targetLevel}` : "";
    ctx.fillText(`${Math.round(waterLevel)} / ${capacity}${targetText}`, x + width / 2, y + height + 22);
  }
}

function drawObjectiveHUD() {
  const status = getPuzzleStatus();
  const levelNum = currentLevelIndex + 1;
  const levelName = LEVELS[currentLevelIndex].name;
  ctx.save();
  ctx.textAlign = "center";
  ctx.font = "bold 14px system-ui, -apple-system, sans-serif";
  if (levelState.status === "won") {
    ctx.fillStyle = "#10b981";
    ctx.fillText(
      `LEVEL ${levelNum}/5 (${levelName}) COMPLETE!  |  [N] Next Level  |  [R] Replay`,
      GAME_WIDTH / 2,
      98
    );
  } else if (levelState.status === "lost") {
    ctx.fillStyle = "#ef4444";
    ctx.fillText(
      `LEVEL ${levelNum}/5 FAILED!  |  [R] Retry  |  [N] Next Level`,
      GAME_WIDTH / 2,
      98
    );
  } else {
    ctx.fillStyle = "#fbbf24";
    ctx.fillText(
      `Level ${levelNum}/5: ${levelName} — Targets (${status.satisfiedCount}/${status.totalTargets})  |  [R] Reset  [N] Next`,
      GAME_WIDTH / 2,
      98
    );
  }
  ctx.restore();
}

function drawScoreAndTimerHUD() {
  const y = GAME_HEIGHT - GROUND_HEIGHT + 40;
  const status = getPuzzleStatus();
  const pct = status.totalTargets > 0 ? Math.round((status.satisfiedCount / status.totalTargets) * 100) : 0;

  ctx.save();
  ctx.font = "bold 15px system-ui, -apple-system, sans-serif";

  ctx.fillStyle = "#e2e8f0";
  ctx.textAlign = "left";
  ctx.fillText(`SCORE: ${levelState.score}`, WALL_WIDTH + 24, y);

  ctx.fillStyle = "#94a3b8";
  ctx.textAlign = "center";
  ctx.fillText(`PROGRESS: ${status.satisfiedCount} / ${status.totalTargets} (${pct}%)`, GAME_WIDTH / 2, y);

  ctx.fillStyle = levelState.remainingTime <= 20 ? "#ef4444" : "#e2e8f0";
  ctx.textAlign = "right";
  ctx.fillText(`TIME LEFT: ${formatTime(levelState.remainingTime)}`, GAME_WIDTH - WALL_WIDTH - 24, y);
  ctx.restore();
}

function drawGameOverOverlay() {
  if (levelState.status === "playing") return;

  const isWin = levelState.status === "won";
  const boxW = 380;
  const boxH = 140;
  const boxX = (GAME_WIDTH - boxW) / 2;
  const boxY = (GAME_HEIGHT - boxH) / 2;

  ctx.save();
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.strokeStyle = isWin ? "#10b981" : "#ef4444";
  ctx.lineWidth = 3;
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.textAlign = "center";
  ctx.fillStyle = isWin ? "#10b981" : "#ef4444";
  ctx.font = "bold 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(isWin ? "LEVEL COMPLETE!" : "TIME'S UP!", GAME_WIDTH / 2, boxY + 44);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "16px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `Final Score: ${levelState.score}   |   Time Left: ${formatTime(levelState.remainingTime)}`,
    GAME_WIDTH / 2,
    boxY + 80
  );

  ctx.fillStyle = "#94a3b8";
  ctx.font = "14px system-ui, -apple-system, sans-serif";
  ctx.fillText(isWin ? "Press [N] for Next Level or [R] to Replay" : "Press [R] to Play Again", GAME_WIDTH / 2, boxY + 114);
  ctx.restore();
}

function drawCrank() {
  const { x, y, radius, angle, angularVelocity } = crank;
  const isActive = Math.abs(angularVelocity) > 0.05 || crank.isDragging;

  // Outer gear ring
  drawGear(x, y, radius + 8, radius, 12, angle, "#475569");

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Crank disc
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = isActive ? "#2dd4bf" : "#94a3b8";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crank arm
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(radius - 6, 0);
  ctx.stroke();

  // Center pivot
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  // Handle knob
  ctx.fillStyle = isActive ? "#2dd4bf" : "#f59e0b";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(radius - 6, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // Control hint
  ctx.fillStyle = "#94a3b8";
  ctx.font = "12px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Drag crank or press A / D (← / →)", x, y + radius + 24);
}

function drawGravityIndicator() {
  const cx = 102;
  const cy = 82;
  const dir = getGravityDirection();
  const angleMap = {
    DOWN: Math.PI / 2,
    LEFT: Math.PI,
    UP: -Math.PI / 2,
    RIGHT: 0,
  };
  const angle = angleMap[dir];

  ctx.save();
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = "#2dd4bf";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Arrow pointing in gravity direction
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = "#f59e0b";
  ctx.fillStyle = "#f59e0b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.lineTo(8, 0);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(3, -5);
  ctx.lineTo(3, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`GRAVITY: ${dir}`, cx + 30, cy - 2);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "11px system-ui, -apple-system, sans-serif";
  ctx.fillText("[G] or Click to Rotate", cx + 30, cy + 14);
  ctx.restore();
}

function drawWindIndicator() {
  const wind = getWind();
  const strength = wind.currentStrength;
  const x = GAME_WIDTH - 210;
  const y = 62;
  const barWidth = 130;

  ctx.save();
  ctx.fillStyle = strength >= 0.8 ? "#fbbf24" : "#e2e8f0";
  ctx.font = "bold 11px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`WIND: ${wind.label} (${Math.round(strength * 100)}%)`, x, y + 10);

  // Wind strength bar background
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1.5;
  ctx.fillRect(x, y + 18, barWidth, 8);
  ctx.strokeRect(x, y + 18, barWidth, 8);

  // Wind strength fill
  if (strength > 0.01) {
    ctx.fillStyle = strength >= 0.8 ? "#f59e0b" : "#38bdf8";
    ctx.fillRect(x + 1, y + 19, (barWidth - 2) * strength, 6);

    // Animated wind streaks
    ctx.strokeStyle = strength >= 0.8 ? "rgba(251, 191, 36, 0.8)" : "rgba(56, 189, 248, 0.7)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) {
      const offset = ((elapsed * (40 + strength * 140) + i * 65) % barWidth);
      const sy = y + 34 + i * 6;
      ctx.beginPath();
      ctx.moveTo(x + offset, sy);
      ctx.lineTo(x + Math.min(barWidth, offset + 18), sy);
      ctx.stroke();
    }
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "11px system-ui, -apple-system, sans-serif";
  ctx.fillText("[W] or Click Wind", x, y + 50);
  ctx.restore();
}

function drawTimingIndicator() {
  const timing = getTimingState();
  const x = crank.x - 75;
  const y = crank.y + crank.radius + 34;
  const width = 150;

  ctx.save();
  // Momentum / Sync bar
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = timing.inSync ? "#10b981" : "#475569";
  ctx.lineWidth = 1.5;
  ctx.fillRect(x, y, width, 6);
  ctx.strokeRect(x, y, width, 6);

  // Sync threshold marker at 40%
  const markerX = x + width * 0.4;
  ctx.fillStyle = "#fbbf24";
  ctx.fillRect(markerX - 1, y - 2, 2, 10);

  // Current momentum fill
  ctx.fillStyle = timing.inSync ? "#10b981" : "#64748b";
  ctx.fillRect(x + 1, y + 1, (width - 2) * mechanism.momentum, 4);

  // Timing status text
  ctx.fillStyle = timing.inSync ? "#6ee7b7" : "#94a3b8";
  ctx.font = "bold 10px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(timing.label, crank.x, y + 18);
  ctx.restore();
}

function drawObstacles() {
  for (const obs of obstacles) {
    const { x, y, width, height, label } = obs;
    ctx.save();

    // Hazard block body
    ctx.fillStyle = "#2b161b";
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2.5;
    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);

    // Diagonal hazard stripes
    ctx.beginPath();
    ctx.rect(x + 2, y + 2, width - 4, height - 4);
    ctx.clip();
    ctx.strokeStyle = "rgba(239, 68, 68, 0.55)";
    ctx.lineWidth = 4;
    for (let sy = y - width; sy < y + height + width; sy += 10) {
      ctx.moveTo(x, sy);
      ctx.lineTo(x + width, sy + width);
    }
    ctx.stroke();
    ctx.restore();

    // Obstacle label
    if (label) {
      ctx.save();
      ctx.fillStyle = "#fca5a5";
      ctx.font = "bold 10px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(label, x + width / 2, y + height + 13);
      ctx.restore();
    }
  }
}

function render() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  drawBackground();
  drawWallsAndGround();
  drawClepsydraMechanism();
  drawObstacles();
  drawVessels();
  drawCrank();
  drawTimingIndicator();
  drawGravityIndicator();
  drawWindIndicator();

  // Compact header title
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 24px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("KINETIC CLEPSYDRA", GAME_WIDTH / 2, 72);

  drawObjectiveHUD();
  drawScoreAndTimerHUD();
  drawGameOverOverlay();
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
