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
    bgTop: "#060c12",
    bgMid: "#0d1b22",
    bgBottom: "#122520",
    starlight: "#dce8f5",
    moonGlow: "rgba(150, 195, 235, 0.14)",
    glassFrame: "#243b36",
    glassHighlight: "rgba(165, 215, 205, 0.12)",
    glassPane: "rgba(130, 185, 165, 0.05)",
    brass: "#c9a86a",
    brassDark: "#7d6336",
    brassDim: "rgba(201, 168, 106, 0.35)",
    parchment: "#e8dfc8",
    mutedText: "#9db0a6",
    leafDeep: "#0e1d18",
    leafDark: "#173027",
    leafMid: "#244739",
    leafLight: "#3b6b56",
    blossom: "#d99b82",
    crystal: "#7ee8fa",
    crystalGlow: "rgba(126, 232, 250, 0.22)",
    lanternGlow: "rgba(240, 188, 105, 0.18)",
    glow: "rgba(218, 190, 120, 0.2)"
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
      x: (i * 197) % CONFIG.LOGICAL_WIDTH,
      y: (i * 113) % CONFIG.LOGICAL_HEIGHT,
      radius: 1.1 + (i % 3) * 0.7,
      speedY: 7 + (i % 5) * 2.5,
      driftPhase: i * 0.7
    }));

    this.stars = Array.from({ length: 56 }, (_, i) => ({
      x: (i * 229 + 41) % CONFIG.LOGICAL_WIDTH,
      y: (i * 97 + 19) % 340,
      radius: (i % 4 === 0 ? 1.7 : 1.0),
      twinkleSpeed: 1.2 + (i % 5) * 0.45,
      phase: i * 0.9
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
    const t = state.elapsedTime;

    this.drawCelestialSky(ctx, w, h, level, t);
    this.drawGlasshouseArchitecture(ctx, w, h);
    this.drawLabStructures(ctx, w, h, t);
    this.drawExoticPlants(ctx, w, h, t);
    this.drawMechanicalPlatform(ctx, w, h);
    this.drawCrystalBeamAndIndicators(ctx, w, h, level, t);
    this.drawMotes(ctx);
    this.drawAstrolabe(ctx, state, level);
    this.drawHeader(ctx, w, level);
  }

  drawCelestialSky(ctx, w, h, level, t) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, CONFIG.PALETTE.bgTop);
    grad.addColorStop(0.55, CONFIG.PALETTE.bgMid);
    grad.addColorStop(1, CONFIG.PALETTE.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = level.ambientTint;
    ctx.fillRect(0, 0, w, h);

    // Moonlit halo in upper sky
    const moonX = w * 0.78;
    const moonY = 128;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 210);
    moonGlow.addColorStop(0, "rgba(215, 232, 250, 0.24)");
    moonGlow.addColorStop(0.4, CONFIG.PALETTE.moonGlow);
    moonGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 0, w, h);

    // Crescent moon
    ctx.save();
    ctx.fillStyle = "rgba(232, 240, 252, 0.85)";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CONFIG.PALETTE.bgTop;
    ctx.beginPath();
    ctx.arc(moonX + 8, moonY - 5, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Twinkling stars
    ctx.save();
    for (const star of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * star.twinkleSpeed + star.phase));
      ctx.fillStyle = `rgba(220, 232, 245, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawGlasshouseArchitecture(ctx, w, h) {
    ctx.save();

    // Soft moonlight shafts through dome
    const shaft = ctx.createLinearGradient(w * 0.65, 60, w * 0.45, h * 0.78);
    shaft.addColorStop(0, "rgba(170, 210, 235, 0.08)");
    shaft.addColorStop(1, "rgba(170, 210, 235, 0)");
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(w * 0.55, 70);
    ctx.lineTo(w * 0.82, 70);
    ctx.lineTo(w * 0.62, h - 60);
    ctx.lineTo(w * 0.34, h - 60);
    ctx.closePath();
    ctx.fill();

    // Outer conservatory dome & ribs
    ctx.strokeStyle = CONFIG.PALETTE.glassFrame;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, 210, w * 0.46, Math.PI, 0);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = CONFIG.PALETTE.glassHighlight;
    ctx.beginPath();
    ctx.arc(w / 2, 210, w * 0.445, Math.PI + 0.06, -0.06);
    ctx.stroke();

    // Vertical iron mullions
    const columns = [90, 250, 1030, 1190];
    ctx.strokeStyle = CONFIG.PALETTE.glassFrame;
    ctx.lineWidth = 2.5;
    for (const x of columns) {
      ctx.beginPath();
      ctx.moveTo(x, h - 36);
      ctx.lineTo(x, 120);
      ctx.stroke();
    }

    // Horizontal transom & brass border
    ctx.strokeStyle = CONFIG.PALETTE.brassDim;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.restore();
  }

  drawLabStructures(ctx, w, h, t) {
    ctx.save();

    // Left botanical specimen cabinet & pressed-flower frames
    const leftX = 48;
    const baseY = h - 42;
    ctx.fillStyle = "rgba(18, 32, 28, 0.9)";
    ctx.strokeStyle = CONFIG.PALETTE.brassDim;
    ctx.lineWidth = 1.5;
    ctx.fillRect(leftX, baseY - 190, 145, 190);
    ctx.strokeRect(leftX, baseY - 190, 145, 190);

    // Pressed flower frames on cabinet
    for (let i = 0; i < 2; i += 1) {
      const fx = leftX + 18 + i * 60;
      const fy = baseY - 168;
      ctx.fillStyle = "rgba(232, 223, 200, 0.08)";
      ctx.fillRect(fx, fy, 48, 64);
      ctx.strokeRect(fx, fy, 48, 64);

      // Pressed stem silhouette
      ctx.strokeStyle = CONFIG.PALETTE.leafLight;
      ctx.beginPath();
      ctx.moveTo(fx + 24, fy + 54);
      ctx.quadraticCurveTo(fx + 20, fy + 30, fx + 27, fy + 12);
      ctx.stroke();
      ctx.fillStyle = CONFIG.PALETTE.blossom;
      ctx.beginPath();
      ctx.arc(fx + 27, fy + 14, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = CONFIG.PALETTE.brassDim;
    }

    // Right glass cloche & brass lantern sconce
    const rightX = w - 185;
    ctx.fillStyle = "rgba(18, 32, 28, 0.9)";
    ctx.fillRect(rightX, baseY - 140, 135, 140);
    ctx.strokeRect(rightX, baseY - 140, 135, 140);

    // Glass cloche dome
    ctx.fillStyle = CONFIG.PALETTE.glassPane;
    ctx.strokeStyle = CONFIG.PALETTE.glassHighlight;
    ctx.beginPath();
    ctx.arc(rightX + 68, baseY - 140, 38, Math.PI, 0);
    ctx.lineTo(rightX + 106, baseY - 140);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm lantern glow on both sides
    const pulse = 0.85 + 0.15 * Math.sin(t * 2.1);
    for (const lx of [leftX + 72, rightX + 68]) {
      const ly = baseY - 210;
      const lGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 95 * pulse);
      lGlow.addColorStop(0, CONFIG.PALETTE.lanternGlow);
      lGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = lGlow;
      ctx.fillRect(lx - 100, ly - 100, 200, 200);
    }

    ctx.restore();
  }

  drawExoticPlants(ctx, w, h, t) {
    ctx.save();
    const sway = Math.sin(t * 0.9) * 0.03;
    const fronds = [
      { x: 75, y: h - 24, scale: 1.05, flip: 1 },
      { x: 185, y: h - 24, scale: 0.82, flip: 1 },
      { x: w - 75, y: h - 24, scale: 1.05, flip: -1 },
      { x: w - 185, y: h - 24, scale: 0.82, flip: -1 }
    ];

    for (const frond of fronds) {
      ctx.save();
      ctx.translate(frond.x, frond.y);
      ctx.scale(frond.flip * frond.scale, frond.scale);
      ctx.rotate(sway * frond.flip);

      ctx.fillStyle = CONFIG.PALETTE.leafDeep;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(38, -128, 98, -218);
      ctx.quadraticCurveTo(42, -145, 14, 0);
      ctx.fill();

      ctx.fillStyle = CONFIG.PALETTE.leafMid;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-24, -96, -64, -168);
      ctx.quadraticCurveTo(-18, -102, 6, 0);
      ctx.fill();

      ctx.fillStyle = CONFIG.PALETTE.blossom;
      ctx.beginPath();
      ctx.arc(88, -204, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawMechanicalPlatform(ctx, w, h) {
    const cx = CONFIG.ASTROLABE.centerX;
    const baseY = h - 42;

    ctx.save();
    // Brass pedestal under astrolabe
    ctx.fillStyle = "#16241f";
    ctx.strokeStyle = CONFIG.PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 190, baseY);
    ctx.lineTo(cx - 140, baseY - 34);
    ctx.lineTo(cx + 140, baseY - 34);
    ctx.lineTo(cx + 190, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Support struts
    ctx.strokeStyle = CONFIG.PALETTE.brassDim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 95, baseY - 34);
    ctx.lineTo(cx - 42, CONFIG.ASTROLABE.centerY + 185);
    ctx.moveTo(cx + 95, baseY - 34);
    ctx.lineTo(cx + 42, CONFIG.ASTROLABE.centerY + 185);
    ctx.stroke();
    ctx.restore();
  }

  drawCrystalBeamAndIndicators(ctx, w, h, level, t) {
    const cx = CONFIG.ASTROLABE.centerX;
    const cy = CONFIG.ASTROLABE.centerY;

    ctx.save();
    // Subtle vertical crystal resonance beam
    const beamGrad = ctx.createLinearGradient(cx, 110, cx, cy);
    beamGrad.addColorStop(0, "rgba(126, 232, 250, 0)");
    beamGrad.addColorStop(0.5, CONFIG.PALETTE.crystalGlow);
    beamGrad.addColorStop(1, "rgba(126, 232, 250, 0.04)");
    ctx.fillStyle = beamGrad;
    ctx.fillRect(cx - 10, 110, 20, cy - 110);

    // Celestial indicator nodes around outer ring
    level.specimenSlots.forEach((slot, idx) => {
      const r = CONFIG.ASTROLABE.outerRadius + 28;
      const sx = cx + Math.cos(slot.angle) * r;
      const sy = cy + Math.sin(slot.angle) * r;
      const pulse = 0.6 + 0.4 * Math.sin(t * 2 + idx);

      ctx.fillStyle = `rgba(126, 232, 250, ${(0.35 * pulse).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = CONFIG.PALETTE.brassDim;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sx, sy, 10, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  drawMotes(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(232, 223, 200, 0.42)";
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

    // Central glow
    const radial = ctx.createRadialGradient(0, 0, 12, 0, 0, 230);
    radial.addColorStop(0, CONFIG.PALETTE.glow);
    radial.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(0, 0, 230, 0, Math.PI * 2);
    ctx.fill();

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

    ctx.fillStyle = CONFIG.PALETTE.crystal;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawHeader(ctx, w, level) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = CONFIG.PALETTE.parchment;
    ctx.font = "600 24px Georgia, serif";
    ctx.fillText(CONFIG.TITLE, w / 2, 60);

    ctx.fillStyle = CONFIG.PALETTE.mutedText;
    ctx.font = "14px Georgia, serif";
    ctx.fillText(`${level.name} — ${level.subtitle}`, w / 2, 84);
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
