"use strict";

/**
 * Herbarium Astrolabe G1039 — Phase 01 Canvas Foundation
 */

const CONFIG = Object.freeze({
  TITLE: "Herbarium Astrolabe G1039",
  LOGICAL_WIDTH: 1280,
  LOGICAL_HEIGHT: 720,
  MAX_DT: 0.05,
  PALETTE: Object.freeze({
    bgTop: "#0e1a16",
    bgBottom: "#172922",
    glassFrame: "#294238",
    glassPane: "rgba(130, 185, 165, 0.06)",
    brass: "#c9a86a",
    brassDim: "rgba(201, 168, 106, 0.35)",
    parchment: "#e8dfc8",
    mutedText: "#9db0a6",
    leafDark: "#1c332a",
    leafMid: "#2c4d3e",
    leafLight: "#4b7a62",
    glow: "rgba(218, 190, 120, 0.22)"
  }),
  ASTROLABE: Object.freeze({
    centerX: 640,
    centerY: 360,
    outerRadius: 195,
    midRadius: 140,
    innerRadius: 82
  }),
  MOTE_COUNT: 28
});

const LEVELS = Object.freeze({
  1: Object.freeze({
    id: 1,
    name: "Vernal Glasshouse",
    subtitle: "Level 1 — Solar & Foliate Alignment",
    ambientTint: "rgba(92, 160, 130, 0.08)",
    rings: [
      { id: "outer", radius: 195, speed: 0.12, initialAngle: 0.2 },
      { id: "mid", radius: 140, speed: -0.18, initialAngle: 1.4 },
      { id: "inner", radius: 82, speed: 0.25, initialAngle: 2.6 }
    ],
    specimenSlots: [
      { id: "fern", label: "Dryopteris G1039-A", angle: 0.5 },
      { id: "moss", label: "Sphagnum G1039-B", angle: 2.6 },
      { id: "orchid", label: "Orchis G1039-C", angle: 4.7 }
    ]
  }),
  2: Object.freeze({
    id: 2,
    name: "Nocturne Observatory",
    subtitle: "Level 2 — Lunar & Bryophyte Resonance",
    ambientTint: "rgba(84, 120, 168, 0.1)",
    rings: [
      { id: "outer", radius: 195, speed: -0.16, initialAngle: 0.9 },
      { id: "mid", radius: 140, speed: 0.24, initialAngle: 2.1 },
      { id: "inner", radius: 82, speed: -0.32, initialAngle: 3.8 }
    ],
    specimenSlots: [
      { id: "nightshade", label: "Atropa G1039-D", angle: 0.0 },
      { id: "moonwort", label: "Botrychium G1039-E", angle: 1.57 },
      { id: "lichen", label: "Cladonia G1039-F", angle: 3.14 },
      { id: "lotus", label: "Nelumbo G1039-G", angle: 4.71 }
    ]
  })
});

function createInitialGameState() {
  const levelConfig = LEVELS[1];
  return {
    phase: "ready",
    currentLevelId: 1,
    elapsedTime: 0,
    deltaTime: 0,
    assetsLoaded: false,
    ringAngles: levelConfig.rings.map((ring) => ring.initialAngle),
    pointer: {
      x: CONFIG.LOGICAL_WIDTH / 2,
      y: CONFIG.LOGICAL_HEIGHT / 2,
      isDown: false,
      inside: false
    },
    keys: Object.create(null)
  };
}

class AssetLoader {
  constructor() {
    this.manifest = [];
    this.assets = new Map();
    this.loadedCount = 0;
  }

  registerImage(key, src) {
    this.manifest.push({ type: "image", key, src });
  }

  async loadAll() {
    if (this.manifest.length === 0) {
      return this.assets;
    }

    const tasks = this.manifest.map((item) => {
      if (item.type === "image") {
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            this.assets.set(item.key, img);
            this.loadedCount += 1;
            resolve();
          };
          img.onerror = () => {
            this.loadedCount += 1;
            resolve();
          };
          img.src = item.src;
        });
      }
      return Promise.resolve();
    });

    await Promise.all(tasks);
    return this.assets;
  }
}

class InputManager {
  constructor(canvas, state) {
    this.canvas = canvas;
    this.state = state;
    this.bindEvents();
  }

  toLogicalCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = CONFIG.LOGICAL_WIDTH / rect.width;
    const scaleY = CONFIG.LOGICAL_HEIGHT / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  bindEvents() {
    this.canvas.addEventListener("pointermove", (e) => {
      const pos = this.toLogicalCoords(e.clientX, e.clientY);
      this.state.pointer.x = pos.x;
      this.state.pointer.y = pos.y;
      this.state.pointer.inside = true;
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      const pos = this.toLogicalCoords(e.clientX, e.clientY);
      this.state.pointer.x = pos.x;
      this.state.pointer.y = pos.y;
      this.state.pointer.isDown = true;
    });

    window.addEventListener("pointerup", () => {
      this.state.pointer.isDown = false;
    });

    this.canvas.addEventListener("pointerleave", () => {
      this.state.pointer.inside = false;
    });

    window.addEventListener("keydown", (e) => {
      this.state.keys[e.code] = true;
    });

    window.addEventListener("keyup", (e) => {
      this.state.keys[e.code] = false;
    });
  }
}

class ConservatoryScene {
  constructor() {
    this.motes = Array.from({ length: CONFIG.MOTE_COUNT }, (_, i) => ({
      x: ((i * 197) % CONFIG.LOGICAL_WIDTH),
      y: ((i * 113) % CONFIG.LOGICAL_HEIGHT),
      radius: 1.2 + (i % 3) * 0.7,
      speedY: 8 + (i % 5) * 3,
      driftPhase: i * 0.7
    }));
  }

  update(dt, state) {
    const level = LEVELS[state.currentLevelId];
    level.rings.forEach((ring, index) => {
      state.ringAngles[index] += ring.speed * dt;
    });

    for (const mote of this.motes) {
      mote.y -= mote.speedY * dt;
      mote.x += Math.sin(state.elapsedTime * 0.8 + mote.driftPhase) * 8 * dt;
      if (mote.y < -10) {
        mote.y = CONFIG.LOGICAL_HEIGHT + 10;
      }
    }
  }

  render(ctx, state) {
    const w = CONFIG.LOGICAL_WIDTH;
    const h = CONFIG.LOGICAL_HEIGHT;
    const level = LEVELS[state.currentLevelId];

    this.drawBackdrop(ctx, w, h, level);
    this.drawGlasshouseArches(ctx, w, h);
    this.drawBotanicalSilhouettes(ctx, w, h);
    this.drawMotes(ctx);
    this.drawAstrolabe(ctx, state, level);
    this.drawHeader(ctx, w, level);
  }

  drawBackdrop(ctx, w, h, level) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, CONFIG.PALETTE.bgTop);
    grad.addColorStop(1, CONFIG.PALETTE.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = level.ambientTint;
    ctx.fillRect(0, 0, w, h);

    const radial = ctx.createRadialGradient(
      CONFIG.ASTROLABE.centerX,
      CONFIG.ASTROLABE.centerY,
      20,
      CONFIG.ASTROLABE.centerX,
      CONFIG.ASTROLABE.centerY,
      360
    );
    radial.addColorStop(0, CONFIG.PALETTE.glow);
    radial.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, w, h);
  }

  drawGlasshouseArches(ctx, w, h) {
    ctx.save();
    ctx.strokeStyle = CONFIG.PALETTE.glassFrame;
    ctx.lineWidth = 2;

    const archCount = 4;
    const spacing = w / archCount;
    for (let i = 0; i <= archCount; i += 1) {
      const x = i * spacing;
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x, 120);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(w / 2, 160, w * 0.44, Math.PI, 0);
    ctx.stroke();

    ctx.strokeStyle = CONFIG.PALETTE.brassDim;
    ctx.lineWidth = 1;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.restore();
  }

  drawBotanicalSilhouettes(ctx, w, h) {
    ctx.save();
    const fronds = [
      { x: 110, y: h - 24, scale: 1.0, flip: 1 },
      { x: 210, y: h - 24, scale: 0.78, flip: 1 },
      { x: w - 110, y: h - 24, scale: 1.0, flip: -1 },
      { x: w - 210, y: h - 24, scale: 0.78, flip: -1 }
    ];

    for (const frond of fronds) {
      ctx.save();
      ctx.translate(frond.x, frond.y);
      ctx.scale(frond.flip * frond.scale, frond.scale);

      ctx.fillStyle = CONFIG.PALETTE.leafDark;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(35, -120, 95, -210);
      ctx.quadraticCurveTo(40, -140, 12, 0);
      ctx.fill();

      ctx.fillStyle = CONFIG.PALETTE.leafMid;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-25, -95, -65, -165);
      ctx.quadraticCurveTo(-18, -100, 6, 0);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawMotes(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(232, 223, 200, 0.35)";
    for (const mote of this.motes) {
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawAstrolabe(ctx, state, level) {
    const cx = CONFIG.ASTROLABE.centerX;
    const cy = CONFIG.ASTROLABE.centerY;

    ctx.save();
    ctx.translate(cx, cy);

    level.rings.forEach((ring, index) => {
      const angle = state.ringAngles[index];
      ctx.save();
      ctx.rotate(angle);

      ctx.strokeStyle = CONFIG.PALETTE.brass;
      ctx.lineWidth = index === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, ring.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = CONFIG.PALETTE.parchment;
      ctx.beginPath();
      ctx.arc(ring.radius, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    ctx.fillStyle = CONFIG.PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawHeader(ctx, w, level) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = CONFIG.PALETTE.parchment;
    ctx.font = "600 24px Georgia, serif";
    ctx.fillText(CONFIG.TITLE, w / 2, 62);

    ctx.fillStyle = CONFIG.PALETTE.mutedText;
    ctx.font = "14px Georgia, serif";
    ctx.fillText(`${level.name} — ${level.subtitle}`, w / 2, 86);
    ctx.restore();
  }
}

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.state = createInitialGameState();
    this.assets = new AssetLoader();
    this.input = new InputManager(canvas, this.state);
    this.scene = new ConservatoryScene();
    this.lastTimestamp = 0;
    this.rafId = 0;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const targetAspect = CONFIG.LOGICAL_WIDTH / CONFIG.LOGICAL_HEIGHT;
    const viewAspect = vw / vh;

    let displayWidth = vw;
    let displayHeight = vh;
    if (viewAspect > targetAspect) {
      displayWidth = vh * targetAspect;
    } else {
      displayHeight = vw / targetAspect;
    }

    this.canvas.style.width = `${Math.floor(displayWidth)}px`;
    this.canvas.style.height = `${Math.floor(displayHeight)}px`;
    this.canvas.width = Math.floor(CONFIG.LOGICAL_WIDTH * dpr);
    this.canvas.height = Math.floor(CONFIG.LOGICAL_HEIGHT * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  async start() {
    this.resize();
    window.addEventListener("resize", () => this.resize());

    await this.assets.loadAll();
    this.state.assetsLoaded = true;
    this.state.phase = "running";

    this.lastTimestamp = performance.now();
    const tick = (now) => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0), CONFIG.MAX_DT);

      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  update(dt) {
    this.state.deltaTime = dt;
    this.state.elapsedTime += dt;
    this.scene.update(dt, this.state);
  }

  render() {
    this.scene.render(this.ctx, this.state);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    return;
  }
  const game = new Game(canvas);
  game.start();
});
