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
    centerY: 340,
    outerRadius: 195,
    midRadius: 140,
    innerRadius: 82
  }),
  BEAM: Object.freeze({
    centerX: 640,
    y: 584,
    halfLength: 170,
    safeHalfWidth: 56,
    criticalHalfWidth: 142,
    maxTilt: 0.28,
    safeAngleThreshold: 0.08,
    criticalAngleThreshold: 0.2
  }),
  ENERGY: Object.freeze({
    max: 100,
    rotateCostPerRad: 11,
    snapCost: 3,
    tiltCostPerSec: 5,
    lowThreshold: 25
  }),
  MOTE_COUNT: 28
});

const LEVELS = Object.freeze({
  1: Object.freeze({
    id: 1,
    name: "Vernal Glasshouse",
    subtitle: "Level 1 — Solar & Foliate Alignment",
    dawnDuration: 90,
    ambientTint: "rgba(92, 160, 130, 0.08)",
    contamination: { enabled: false, maxSpores: 0, spawnInterval: 0 },
    rings: [
      {
        id: "outer",
        role: "Celestial Azimuth",
        specimen: "Dryopteris Fern",
        radius: 195,
        initialAngle: 0.9,
        targetAngle: 0.5,
        tolerance: 0.14
      },
      {
        id: "mid",
        role: "Botanical Meridian",
        specimen: "Sphagnum Moss",
        radius: 140,
        initialAngle: 1.8,
        targetAngle: 2.6,
        tolerance: 0.14
      },
      {
        id: "inner",
        role: "Resonance Core",
        specimen: "Orchis Blossom",
        radius: 82,
        initialAngle: 3.9,
        targetAngle: 4.7,
        tolerance: 0.16
      }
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
    dawnDuration: 75,
    coupledRings: true,
    ambientTint: "rgba(84, 120, 168, 0.1)",
    contamination: { enabled: true, maxSpores: 6, spawnInterval: 2.4 },
    rings: [
      {
        id: "outer",
        role: "Celestial Azimuth",
        specimen: "Atropa Belladonna",
        radius: 195,
        initialAngle: 0.8,
        targetAngle: 0.0,
        tolerance: 0.12
      },
      {
        id: "mid",
        role: "Botanical Meridian",
        specimen: "Botrychium Moonwort",
        radius: 140,
        initialAngle: 2.3,
        targetAngle: 1.57,
        tolerance: 0.12
      },
      {
        id: "inner",
        role: "Resonance Core",
        specimen: "Nelumbo Lotus",
        radius: 82,
        initialAngle: 3.8,
        targetAngle: 4.71,
        tolerance: 0.14
      }
    ],
    specimenSlots: [
      { id: "nightshade", label: "Atropa G1039-D", angle: 0.0 },
      { id: "moonwort", label: "Botrychium G1039-E", angle: 1.57 },
      { id: "lichen", label: "Cladonia G1039-F", angle: 3.14 },
      { id: "lotus", label: "Nelumbo G1039-G", angle: 4.71 }
    ]
  })
});

function normalizeAngle(angle) {
  const twoPi = Math.PI * 2;
  return ((angle % twoPi) + twoPi) % twoPi;
}

function shortestAngleDiff(a, b) {
  const diff = normalizeAngle(b - a);
  return diff > Math.PI ? diff - Math.PI * 2 : diff;
}

function createInitialGameState() {
  const levelConfig = LEVELS[1];
  return {
    phase: "menu",
    isPaused: false,
    currentLevelId: 1,
    elapsedTime: 0,
    deltaTime: 0,
    assetsLoaded: false,
    selectedRingIndex: 0,
    hoveredRingIndex: -1,
    hoveredControlId: null,
    ringAngles: levelConfig.rings.map((ring) => ring.initialAngle),
    ringDesiredAngles: levelConfig.rings.map((ring) => ring.initialAngle),
    ringAligned: levelConfig.rings.map(() => false),
    allRingsAligned: false,
    triangulation: {
      convergence: 0,
      valid: false,
      bearingsDeg: levelConfig.rings.map(() => 0),
      targetBearingsDeg: levelConfig.rings.map((r) => Math.round((normalizeAngle(r.targetAngle) * 180) / Math.PI))
    },
    beam: {
      angle: 0,
      angularVel: 0,
      status: "balanced"
    },
    energy: CONFIG.ENERGY.max,
    dawnRemaining: levelConfig.dawnDuration,
    failReason: null,
    winHoldTimer: 0,
    spores: [],
    sporeSpawnTimer: 0,
    contaminationLevel: 0,
    crystal: {
      offsetX: 0,
      vx: 0,
      fallY: 0,
      stability: 100,
      status: "stable",
      fallen: false
    },
    isDraggingRing: false,
    dragLastPointerAngle: 0,
    pointer: {
      x: CONFIG.LOGICAL_WIDTH / 2,
      y: CONFIG.LOGICAL_HEIGHT / 2,
      isDown: false,
      inside: false
    },
    keys: Object.create(null)
  };
}

function resetLevelState(state) {
  const levelConfig = LEVELS[state.currentLevelId];
  state.phase = "running";
  state.isPaused = false;
  state.selectedRingIndex = 0;
  state.isDraggingRing = false;
  state.ringAngles = levelConfig.rings.map((ring) => ring.initialAngle);
  state.ringDesiredAngles = levelConfig.rings.map((ring) => ring.initialAngle);
  state.ringAligned = levelConfig.rings.map(() => false);
  state.allRingsAligned = false;
  state.triangulation.convergence = 0;
  state.triangulation.valid = false;
  state.beam.angle = 0;
  state.beam.angularVel = 0;
  state.beam.status = "balanced";
  state.energy = CONFIG.ENERGY.max;
  state.dawnRemaining = levelConfig.dawnDuration;
  state.failReason = null;
  state.winHoldTimer = 0;
  state.spores = [];
  state.sporeSpawnTimer = 0;
  state.contaminationLevel = 0;
  state.crystal.offsetX = 0;
  state.crystal.vx = 0;
  state.crystal.fallY = 0;
  state.crystal.stability = 100;
  state.crystal.status = "stable";
  state.crystal.fallen = false;
}

function computeTriangulation(state, level) {
  let totalScore = 0;
  let allValid = true;

  level.rings.forEach((ring, idx) => {
    const current = normalizeAngle(state.ringAngles[idx]);
    const target = normalizeAngle(ring.targetAngle);
    const error = Math.abs(shortestAngleDiff(current, target));
    const aligned = error <= ring.tolerance;

    state.ringAligned[idx] = aligned;
    if (!aligned) {
      allValid = false;
    }

    const ringScore = Math.max(0, 1 - error / Math.PI);
    totalScore += ringScore;

    state.triangulation.bearingsDeg[idx] = Math.round((current * 180) / Math.PI);
    state.triangulation.targetBearingsDeg[idx] = Math.round((target * 180) / Math.PI);
  });

  state.allRingsAligned = allValid;
  state.triangulation.convergence = Math.round((totalScore / level.rings.length) * 100);
  state.triangulation.valid = allValid;
}

function switchLevel(state, levelId) {
  if (!LEVELS[levelId]) return;
  state.currentLevelId = levelId;
  resetLevelState(state);
}

const HUD_CONTROLS = Object.freeze([
  { id: "rot-ccw", label: "↺ -15°", x: 380, y: 656, w: 84, h: 32 },
  { id: "rot-cw", label: "↻ +15°", x: 472, y: 656, w: 84, h: 32 },
  { id: "pause", label: "Pause (P)", x: 604, y: 656, w: 96, h: 32 },
  { id: "restart", label: "Restart (R)", x: 708, y: 656, w: 108, h: 32 },
  { id: "mute", label: "Mute (M)", x: 824, y: 656, w: 88, h: 32 }
]);

class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.3;
    this.ambienceStarted = false;
    this.ambienceGain = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(this.muted ? 0 : 0.04, this.ctx.currentTime, 0.08);
    }
  }

  startAmbience() {
    this.init();
    if (!this.ctx || this.ambienceStarted) return;
    this.ambienceStarted = true;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 110;
      gain.gain.value = this.muted ? 0 : 0.04;
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.ambienceGain = gain;
    } catch (_) {
      // Ignore audio restrictions
    }
  }

  playTone(freq, duration = 0.12, type = "triangle", gainVal = 0.12) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal * this.volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (_) {
      // Graceful fallback when audio is disabled
    }
  }

  playRotate() {
    this.playTone(320, 0.05, "triangle", 0.08);
  }

  playLock() {
    this.playTone(587.33, 0.22, "sine", 0.16);
  }

  playVictory() {
    this.playTone(523.25, 0.25, "sine", 0.18);
    setTimeout(() => this.playTone(659.25, 0.35, "sine", 0.18), 110);
  }

  playFailure() {
    this.playTone(196, 0.4, "sawtooth", 0.14);
  }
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
  constructor(canvas, state, sound) {
    this.canvas = canvas;
    this.state = state;
    this.sound = sound;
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

  getHoveredRingIndex(x, y) {
    const dist = Math.hypot(x - CONFIG.ASTROLABE.centerX, y - CONFIG.ASTROLABE.centerY);
    const rings = LEVELS[this.state.currentLevelId].rings;
    let closestIndex = -1;
    let closestDiff = 30;
    rings.forEach((ring, idx) => {
      const diff = Math.abs(dist - ring.radius);
      if (diff < closestDiff) {
        closestDiff = diff;
        closestIndex = idx;
      }
    });
    return closestIndex;
  }

  getHoveredControl(x, y) {
    for (const ctrl of HUD_CONTROLS) {
      if (x >= ctrl.x && x <= ctrl.x + ctrl.w && y >= ctrl.y && y <= ctrl.y + ctrl.h) {
        return ctrl.id;
      }
    }
    return null;
  }

  triggerControl(controlId) {
    const step = (15 * Math.PI) / 180;
    const cost = step * CONFIG.ENERGY.rotateCostPerRad;
    if (controlId === "rot-ccw" && !this.state.isPaused && this.state.energy >= cost) {
      this.state.ringDesiredAngles[this.state.selectedRingIndex] -= step;
      this.state.energy = Math.max(0, this.state.energy - cost);
    } else if (controlId === "rot-cw" && !this.state.isPaused && this.state.energy >= cost) {
      this.state.ringDesiredAngles[this.state.selectedRingIndex] += step;
      this.state.energy = Math.max(0, this.state.energy - cost);
    } else if (controlId === "pause") {
      this.state.isPaused = !this.state.isPaused;
    } else if (controlId === "restart") {
      resetLevelState(this.state);
    } else if (controlId === "mute" && this.sound) {
      this.sound.toggleMute();
    }
  }

  bindEvents() {
    this.canvas.addEventListener("pointermove", (e) => {
      const pos = this.toLogicalCoords(e.clientX, e.clientY);
      this.state.pointer.x = pos.x;
      this.state.pointer.y = pos.y;
      this.state.pointer.inside = true;

      this.state.hoveredControlId = this.getHoveredControl(pos.x, pos.y);
      this.state.hoveredRingIndex = this.state.hoveredControlId
        ? -1
        : this.getHoveredRingIndex(pos.x, pos.y);

      if (this.state.isDraggingRing && !this.state.isPaused && this.state.energy > 0) {
        const cx = CONFIG.ASTROLABE.centerX;
        const cy = CONFIG.ASTROLABE.centerY;
        const currentAngle = Math.atan2(pos.y - cy, pos.x - cx);
        const delta = shortestAngleDiff(this.state.dragLastPointerAngle, currentAngle);
        const cost = Math.abs(delta) * CONFIG.ENERGY.rotateCostPerRad;
        if (this.state.energy >= cost) {
          this.state.ringDesiredAngles[this.state.selectedRingIndex] += delta;
          this.state.energy = Math.max(0, this.state.energy - cost);
        }
        this.state.dragLastPointerAngle = currentAngle;
      }
    });

    this.canvas.addEventListener("pointerdown", (e) => {
      const pos = this.toLogicalCoords(e.clientX, e.clientY);
      this.state.pointer.x = pos.x;
      this.state.pointer.y = pos.y;
      this.state.pointer.isDown = true;

      const controlId = this.getHoveredControl(pos.x, pos.y);
      if (controlId) {
        this.triggerControl(controlId);
        return;
      }

      if (this.state.isPaused) {
        return;
      }

      const ringIndex = this.getHoveredRingIndex(pos.x, pos.y);
      if (ringIndex !== -1) {
        this.state.selectedRingIndex = ringIndex;
        this.state.isDraggingRing = true;
        this.state.dragLastPointerAngle = Math.atan2(
          pos.y - CONFIG.ASTROLABE.centerY,
          pos.x - CONFIG.ASTROLABE.centerX
        );
      }
    });

    window.addEventListener("pointerup", () => {
      this.state.pointer.isDown = false;
      this.state.isDraggingRing = false;
    });

    this.canvas.addEventListener("pointerleave", () => {
      this.state.pointer.inside = false;
      this.state.hoveredRingIndex = -1;
      this.state.hoveredControlId = null;
    });

    window.addEventListener("keydown", (e) => {
      this.state.keys[e.code] = true;
      const ringCount = LEVELS[this.state.currentLevelId].rings.length;

      if (e.code === "KeyP" || e.code === "Escape") {
        this.state.isPaused = !this.state.isPaused;
        return;
      }
      if (e.code === "KeyR") {
        resetLevelState(this.state);
        return;
      }
      if (e.code === "KeyN" && this.state.phase === "won" && this.state.currentLevelId === 1) {
        switchLevel(this.state, 2);
        return;
      }

      if (this.state.isPaused) {
        return;
      }

      if (e.code === "Digit1") this.state.selectedRingIndex = 0;
      if (e.code === "Digit2" && ringCount > 1) this.state.selectedRingIndex = 1;
      if (e.code === "Digit3" && ringCount > 2) this.state.selectedRingIndex = 2;
      if (e.code === "ArrowUp" || e.code === "KeyW") {
        this.state.selectedRingIndex = (this.state.selectedRingIndex - 1 + ringCount) % ringCount;
      }
      if (e.code === "ArrowDown" || e.code === "KeyS") {
        this.state.selectedRingIndex = (this.state.selectedRingIndex + 1) % ringCount;
      }
      if ((e.code === "Space" || e.code === "Enter") && this.state.energy >= CONFIG.ENERGY.snapCost) {
        const ring = LEVELS[this.state.currentLevelId].rings[this.state.selectedRingIndex];
        const diff = shortestAngleDiff(
          this.state.ringDesiredAngles[this.state.selectedRingIndex],
          ring.targetAngle
        );
        if (Math.abs(diff) <= ring.tolerance * 1.8) {
          this.state.ringDesiredAngles[this.state.selectedRingIndex] = ring.targetAngle;
          this.state.energy = Math.max(0, this.state.energy - CONFIG.ENERGY.snapCost);
        }
      }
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
    if (state.isPaused || state.phase !== "running") {
      return;
    }

    const level = LEVELS[state.currentLevelId];

    // Delta-time dawn countdown
    state.dawnRemaining = Math.max(0, state.dawnRemaining - dt);
    if (state.dawnRemaining <= 0) {
      state.phase = "failed";
      state.failReason = "dawn";
      return;
    }
    const isContaminated = state.contaminationLevel > 35;
    const rotSpeed = isContaminated ? 0.95 : 1.65;
    const energyMult = isContaminated ? 1.25 : 1.0;
    const selected = state.selectedRingIndex;

    let rotDir = 0;
    if (state.keys.ArrowLeft || state.keys.KeyA || state.keys.KeyQ) rotDir -= 1;
    if (state.keys.ArrowRight || state.keys.KeyD || state.keys.KeyE) rotDir += 1;

    if (rotDir !== 0 && state.energy > 0) {
      const delta = rotDir * rotSpeed * dt;
      const cost = Math.abs(delta) * CONFIG.ENERGY.rotateCostPerRad * energyMult;
      if (state.energy >= cost) {
        state.ringDesiredAngles[selected] += delta;
        if (level.coupledRings && selected === 0 && state.ringDesiredAngles.length > 1) {
          state.ringDesiredAngles[1] -= delta * 0.25;
        }
        state.energy = Math.max(0, state.energy - cost);
      }
    }

    const smoothing = Math.min(1, dt * 12);

    level.rings.forEach((_, index) => {
      const diff = shortestAngleDiff(state.ringAngles[index], state.ringDesiredAngles[index]);
      state.ringAngles[index] = normalizeAngle(state.ringAngles[index] + diff * smoothing);
    });

    computeTriangulation(state, level);
    this.updateCrystalPhysics(dt, state, level);
    this.updateSpores(dt, state, level);

    if (state.triangulation.valid && state.crystal.status === "stable" && !state.crystal.fallen) {
      state.winHoldTimer += dt;
      if (state.winHoldTimer >= 1.2) {
        state.phase = "won";
      }
    } else {
      state.winHoldTimer = 0;
    }

    for (const mote of this.motes) {
      mote.y -= mote.speedY * dt;
      mote.x += Math.sin(state.elapsedTime * 0.8 + mote.driftPhase) * 8 * dt;
      if (mote.y < -10) {
        mote.y = CONFIG.LOGICAL_HEIGHT + 10;
      }
    }
  }

  updateCrystalPhysics(dt, state, level) {
    if (state.crystal.fallen) {
      state.crystal.fallY += 260 * dt;
      return;
    }

    // Ring misalignment exerts physical torque on the balance beam
    let torque = 0;
    level.rings.forEach((ring, idx) => {
      if (!state.ringAligned[idx]) {
        const err = shortestAngleDiff(state.ringAngles[idx], ring.targetAngle);
        torque += Math.sin(err) * 0.14;
      }
    });

    // Crystal weight response: off-center crystal tips the beam further
    const weightTorque = (state.crystal.offsetX / CONFIG.BEAM.halfLength) * 0.24;
    torque += weightTorque;

    // Player counter-tilt controls (Z / C or , / .)
    let tiltDir = 0;
    if (state.keys.KeyZ || state.keys.Comma) tiltDir -= 1;
    if (state.keys.KeyC || state.keys.Period) tiltDir += 1;
    if (tiltDir !== 0 && state.energy > 0) {
      const cost = CONFIG.ENERGY.tiltCostPerSec * dt;
      if (state.energy >= cost) {
        torque += tiltDir * 0.62;
        state.energy = Math.max(0, state.energy - cost);
      }
    }

    // Celestial stabilization when all rings are aligned
    const springK = state.triangulation.valid ? 3.2 : 2.3;
    const damping = state.triangulation.valid ? 4.0 : 3.2;

    state.beam.angularVel += (torque - state.beam.angle * springK - state.beam.angularVel * damping) * dt;
    state.beam.angle = Math.max(
      -CONFIG.BEAM.maxTilt,
      Math.min(CONFIG.BEAM.maxTilt, state.beam.angle + state.beam.angularVel * dt)
    );

    const absAngle = Math.abs(state.beam.angle);
    if (absAngle <= CONFIG.BEAM.safeAngleThreshold) {
      state.beam.status = "balanced";
    } else if (absAngle <= CONFIG.BEAM.criticalAngleThreshold) {
      state.beam.status = "tilted";
    } else {
      state.beam.status = "critical";
    }

    // Crystal sliding physics along tilted beam
    const accel = Math.sin(state.beam.angle) * 440 - state.crystal.vx * 1.9;
    state.crystal.vx += accel * dt;
    state.crystal.offsetX += state.crystal.vx * dt;

    const absX = Math.abs(state.crystal.offsetX);
    if (absX > CONFIG.BEAM.halfLength) {
      state.crystal.fallen = true;
      state.crystal.status = "fallen";
      state.crystal.stability = 0;
      state.phase = "failed";
      state.failReason = "crystal";
      return;
    }

    if (absX <= CONFIG.BEAM.safeHalfWidth) {
      state.crystal.status = "stable";
      state.crystal.stability = Math.min(100, state.crystal.stability + 18 * dt);
    } else if (absX <= CONFIG.BEAM.criticalHalfWidth) {
      state.crystal.status = "warning";
      state.crystal.stability = Math.max(0, state.crystal.stability - 14 * dt);
    } else {
      state.crystal.status = "critical";
      state.crystal.stability = Math.max(0, state.crystal.stability - 32 * dt);
    }
  }

  updateSpores(dt, state, level) {
    if (!level.contamination.enabled) {
      state.spores.length = 0;
      state.contaminationLevel = 0;
      return;
    }

    state.sporeSpawnTimer += dt;
    if (
      state.sporeSpawnTimer >= level.contamination.spawnInterval &&
      state.spores.length < level.contamination.maxSpores
    ) {
      state.sporeSpawnTimer = 0;
      const fromLeft = state.spores.length % 2 === 0;
      state.spores.push({
        x: fromLeft ? 220 : CONFIG.LOGICAL_WIDTH - 220,
        y: 190 + ((state.spores.length * 67) % 280),
        vx: fromLeft ? 58 : -58,
        vy: 0,
        radius: 10,
        phase: state.elapsedTime + state.spores.length,
        life: 0,
        maxLife: 13
      });
    }

    let activeHits = 0;
    const cx = CONFIG.ASTROLABE.centerX;
    const cy = CONFIG.ASTROLABE.centerY;

    for (let i = state.spores.length - 1; i >= 0; i -= 1) {
      const s = state.spores[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += Math.sin(state.elapsedTime * 2.2 + s.phase) * 38 * dt;

      const dist = Math.hypot(s.x - cx, s.y - cy);
      if (dist <= CONFIG.ASTROLABE.outerRadius + 14) {
        activeHits += 1;
      }

      if (s.life >= s.maxLife || s.x < 160 || s.x > CONFIG.LOGICAL_WIDTH - 160) {
        state.spores.splice(i, 1);
      }
    }

    if (activeHits > 0) {
      state.contaminationLevel = Math.min(100, state.contaminationLevel + activeHits * 18 * dt);
    } else {
      state.contaminationLevel = Math.max(0, state.contaminationLevel - 16 * dt);
    }
  }

  render(ctx, state) {
    const w = CONFIG.LOGICAL_WIDTH;
    const h = CONFIG.LOGICAL_HEIGHT;
    const level = LEVELS[state.currentLevelId];
    const t = state.elapsedTime;

    this.drawCelestialSky(ctx, w, h, level, t, state);
    this.drawGlasshouseArchitecture(ctx, w, h);
    this.drawLabStructures(ctx, w, h, t);
    this.drawExoticPlants(ctx, w, h, t);
    this.drawMechanicalPlatform(ctx, w, h);
    this.drawCrystalBeamAndIndicators(ctx, w, h, level, t);
    this.drawTriangulationOverlay(ctx, state, level);
    this.drawMotes(ctx);
    this.drawSpores(ctx, state);
    this.drawAstrolabe(ctx, state, level);
    this.drawCrystalBeamPayload(ctx, state);
    if (state.contaminationLevel > 35) {
      this.drawContaminationVignette(ctx, w, h, state);
    }
    this.drawHeader(ctx, w, level);
    this.drawTriangulationHUD(ctx, state, level);
    this.drawEnergyHUD(ctx, w, state);
    this.drawDawnHUD(ctx, w, state, level);
    this.drawContaminationHUD(ctx, state, level);
    if (state.currentLevelId === 1 && state.phase === "running") {
      this.drawTutorialBanner(ctx, state);
    }
    this.drawControlsHUD(ctx, state, level);
    if (state.isPaused) {
      this.drawPauseOverlay(ctx, w, h);
    } else if (state.phase === "failed") {
      this.drawFailureOverlay(ctx, w, h, state);
    } else if (state.phase === "won") {
      this.drawWinOverlay(ctx, w, h, state);
    }
  }

  drawCelestialSky(ctx, w, h, level, t, state) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, CONFIG.PALETTE.bgTop);
    grad.addColorStop(0.55, CONFIG.PALETTE.bgMid);
    grad.addColorStop(1, CONFIG.PALETTE.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = level.ambientTint;
    ctx.fillRect(0, 0, w, h);

    // Subtle dawn horizon glow as countdown approaches zero
    const dawnProgress = 1 - Math.max(0, Math.min(1, state.dawnRemaining / level.dawnDuration));
    if (dawnProgress > 0.05) {
      const dawnGrad = ctx.createLinearGradient(0, h * 0.45, 0, h);
      dawnGrad.addColorStop(0, "rgba(240, 155, 95, 0)");
      dawnGrad.addColorStop(1, `rgba(240, 155, 95, ${(dawnProgress * 0.16).toFixed(3)})`);
      ctx.fillStyle = dawnGrad;
      ctx.fillRect(0, 0, w, h);
    }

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
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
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
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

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
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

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

    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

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
      // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    }
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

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
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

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
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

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
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawAstrolabe(ctx, state, level) {
    const cx = CONFIG.ASTROLABE.centerX;
    const cy = CONFIG.ASTROLABE.centerY;

    ctx.save();
    ctx.translate(cx, cy);

    // Central glow
    const radial = ctx.createRadialGradient(0, 0, 12, 0, 0, 230);
    radial.addColorStop(0, state.allRingsAligned ? CONFIG.PALETTE.crystalGlow : CONFIG.PALETTE.glow);
    radial.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = radial;
    ctx.beginPath();
    ctx.arc(0, 0, 230, 0, Math.PI * 2);
    ctx.fill();

    level.rings.forEach((ring, index) => {
      const angle = state.ringAngles[index];
      const isSelected = index === state.selectedRingIndex;
      const isAligned = state.ringAligned[index];

      // Target alignment notch on the outer guide
      ctx.save();
      ctx.rotate(ring.targetAngle);
      ctx.strokeStyle = isAligned ? CONFIG.PALETTE.crystal : CONFIG.PALETTE.brassDim;
      ctx.lineWidth = isAligned ? 2.5 : 1.2;
      ctx.beginPath();
      ctx.moveTo(ring.radius - 8, 0);
      ctx.lineTo(ring.radius + 8, 0);
      ctx.stroke();
      // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

      ctx.save();
      ctx.rotate(angle);

      // Selection halo
      if (isSelected) {
        ctx.strokeStyle = "rgba(232, 223, 200, 0.24)";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(0, 0, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Main brass/crystal ring
      ctx.strokeStyle = isAligned
        ? CONFIG.PALETTE.crystal
        : isSelected
          ? CONFIG.PALETTE.parchment
          : CONFIG.PALETTE.brass;
      ctx.lineWidth = isSelected ? 3.5 : 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, ring.radius, 0, Math.PI * 2);
      ctx.stroke();

      // Engraved degree ticks
      ctx.strokeStyle = isAligned ? "rgba(126, 232, 250, 0.5)" : CONFIG.PALETTE.brassDim;
      ctx.lineWidth = 1;
      for (let t = 0; t < 12; t += 1) {
        const tickAngle = (t * Math.PI) / 6;
        const tx1 = Math.cos(tickAngle) * (ring.radius - 5);
        const ty1 = Math.sin(tickAngle) * (ring.radius - 5);
        const tx2 = Math.cos(tickAngle) * (ring.radius + 5);
        const ty2 = Math.sin(tickAngle) * (ring.radius + 5);
        ctx.beginPath();
        ctx.moveTo(tx1, ty1);
        ctx.lineTo(tx2, ty2);
        ctx.stroke();
      }

      // Pressed-flora specimen capsule & botanical alignment marker
      ctx.fillStyle = isAligned ? CONFIG.PALETTE.crystal : CONFIG.PALETTE.leafLight;
      ctx.strokeStyle = CONFIG.PALETTE.parchment;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(ring.radius, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Botanical petal pointer
      ctx.fillStyle = isAligned ? CONFIG.PALETTE.crystal : CONFIG.PALETTE.blossom;
      ctx.beginPath();
      ctx.moveTo(ring.radius + 14, 0);
      ctx.lineTo(ring.radius + 5, -4);
      ctx.lineTo(ring.radius + 5, 4);
      ctx.closePath();
      ctx.fill();

      // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    });

    // Triangulation core
    ctx.fillStyle = state.allRingsAligned ? CONFIG.PALETTE.crystal : CONFIG.PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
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
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawControlsHUD(ctx, state, level) {
    const selectedRing = level.rings[state.selectedRingIndex];
    ctx.save();

    // Selected ring status pill above controls
    ctx.textAlign = "center";
    ctx.fillStyle = state.ringAligned[state.selectedRingIndex]
      ? CONFIG.PALETTE.crystal
      : CONFIG.PALETTE.parchment;
    ctx.font = "13px Georgia, serif";
    ctx.fillText(
      `Selected: ${selectedRing.role} (${selectedRing.specimen})  |  Keys: 1-3 / W-S select, A-D rotate`,
      CONFIG.LOGICAL_WIDTH / 2,
      642
    );

    // Interactive adjustment buttons
    for (const ctrl of HUD_CONTROLS) {
      const hovered = state.hoveredControlId === ctrl.id;
      ctx.fillStyle = hovered ? "rgba(201, 168, 106, 0.25)" : "rgba(18, 32, 28, 0.85)";
      ctx.strokeStyle = hovered ? CONFIG.PALETTE.parchment : CONFIG.PALETTE.brassDim;
      ctx.lineWidth = 1.5;
      ctx.fillRect(ctrl.x, ctrl.y, ctrl.w, ctrl.h);
      ctx.strokeRect(ctrl.x, ctrl.y, ctrl.w, ctrl.h);

      ctx.fillStyle = CONFIG.PALETTE.parchment;
      ctx.font = "13px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = ctrl.id === "pause" && state.isPaused ? "Resume (P)" : ctrl.label;
      ctx.fillText(label, ctrl.x + ctrl.w / 2, ctrl.y + ctrl.h / 2);
    }

    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawPauseOverlay(ctx, w, h) {
    ctx.save();
    ctx.fillStyle = "rgba(6, 12, 18, 0.62)";
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = "center";
    ctx.fillStyle = CONFIG.PALETTE.parchment;
    ctx.font = "600 30px Georgia, serif";
    ctx.fillText("Conservatory Paused", w / 2, h / 2 - 12);

    ctx.fillStyle = CONFIG.PALETTE.mutedText;
    ctx.font = "15px Georgia, serif";
    ctx.fillText("Press P or Esc to resume • Press R to restart", w / 2, h / 2 + 20);
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawTriangulationOverlay(ctx, state, level) {
    const cx = CONFIG.ASTROLABE.centerX;
    const cy = CONFIG.ASTROLABE.centerY;

    ctx.save();
    level.rings.forEach((ring, idx) => {
      const angle = state.ringAngles[idx];
      const aligned = state.ringAligned[idx];
      const rayLen = ring.radius + 95;
      const rx = cx + Math.cos(angle) * rayLen;
      const ry = cy + Math.sin(angle) * rayLen;

      ctx.strokeStyle = aligned
        ? "rgba(126, 232, 250, 0.55)"
        : "rgba(201, 168, 106, 0.25)";
      ctx.lineWidth = aligned ? 2 : 1.2;
      ctx.setLineDash(aligned ? [] : [5, 5]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(rx, ry);
      ctx.stroke();

      // Reference star node at target bearing
      const tx = cx + Math.cos(ring.targetAngle) * (ring.radius + 95);
      const ty = cy + Math.sin(ring.targetAngle) * (ring.radius + 95);
      ctx.setLineDash([]);
      ctx.fillStyle = aligned ? CONFIG.PALETTE.crystal : CONFIG.PALETTE.parchment;
      ctx.beginPath();
      ctx.arc(tx, ty, aligned ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
    });
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawTriangulationHUD(ctx, state, level) {
    ctx.save();
    const x = 44;
    const y = 122;
    const w = 236;
    const h = 132;

    ctx.fillStyle = "rgba(12, 22, 19, 0.82)";
    ctx.strokeStyle = state.triangulation.valid
      ? CONFIG.PALETTE.crystal
      : CONFIG.PALETTE.brassDim;
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.textAlign = "left";
    ctx.fillStyle = CONFIG.PALETTE.parchment;
    ctx.font = "600 13px Georgia, serif";
    ctx.fillText("Star-Bearing Triangulation", x + 12, y + 22);

    level.rings.forEach((ring, idx) => {
      const cur = state.triangulation.bearingsDeg[idx];
      const tgt = state.triangulation.targetBearingsDeg[idx];
      const aligned = state.ringAligned[idx];
      ctx.fillStyle = aligned ? CONFIG.PALETTE.crystal : CONFIG.PALETTE.mutedText;
      ctx.font = "12px Georgia, serif";
      ctx.fillText(
        `${idx + 1}. ${ring.id.toUpperCase()}: ${cur}° / ${tgt}°`,
        x + 12,
        y + 46 + idx * 20
      );
    });

    ctx.fillStyle = state.triangulation.valid
      ? CONFIG.PALETTE.crystal
      : CONFIG.PALETTE.brass;
    ctx.font = "600 12px Georgia, serif";
    const statusText = state.triangulation.valid
      ? `VALID LOCK (${state.triangulation.convergence}%)`
      : `CONVERGENCE: ${state.triangulation.convergence}%`;
    ctx.fillText(statusText, x + 12, y + 114);
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawEnergyHUD(ctx, w, state) {
    ctx.save();
    const boxW = 220;
    const boxH = 66;
    const x = w - boxW - 44;
    const y = 122;
    const pct = Math.max(0, Math.min(1, state.energy / CONFIG.ENERGY.max));
    const isLow = state.energy <= CONFIG.ENERGY.lowThreshold;

    ctx.fillStyle = "rgba(12, 22, 19, 0.82)";
    ctx.strokeStyle = isLow ? "#e06d53" : CONFIG.PALETTE.brassDim;
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeRect(x, y, boxW, boxH);

    ctx.textAlign = "left";
    ctx.fillStyle = isLow ? "#f29e74" : CONFIG.PALETTE.parchment;
    ctx.font = "600 13px Georgia, serif";
    const label = state.energy <= 0 ? "Energy: DEPLETED" : `Adjustment Energy: ${Math.round(state.energy)}%`;
    ctx.fillText(label, x + 12, y + 22);

    // Energy bar
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.fillRect(x + 12, y + 36, boxW - 24, 12);
    ctx.fillStyle = isLow ? "#e06d53" : CONFIG.PALETTE.brass;
    ctx.fillRect(x + 12, y + 36, (boxW - 24) * pct, 12);
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawDawnHUD(ctx, w, state, level) {
    ctx.save();
    const boxW = 220;
    const boxH = 54;
    const x = w - boxW - 44;
    const y = 200;
    const secs = Math.ceil(state.dawnRemaining);
    const mins = Math.floor(secs / 60);
    const rem = String(secs % 60).padStart(2, "0");
    const isCritical = secs <= 12;
    const isWarning = secs <= 30;

    ctx.fillStyle = "rgba(12, 22, 19, 0.82)";
    ctx.strokeStyle = isCritical ? "#e06d53" : isWarning ? "#e6b86a" : CONFIG.PALETTE.brassDim;
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, boxW, boxH);
    ctx.strokeRect(x, y, boxW, boxH);

    ctx.textAlign = "left";
    ctx.fillStyle = isCritical ? "#f29e74" : isWarning ? "#f0c97a" : CONFIG.PALETTE.parchment;
    ctx.font = "600 13px Georgia, serif";
    ctx.fillText(`Dawn Countdown: ${mins}:${rem}`, x + 12, y + 22);

    ctx.fillStyle = CONFIG.PALETTE.mutedText;
    ctx.font = "11px Georgia, serif";
    ctx.fillText(
      isCritical ? "CRITICAL: Dawn imminent!" : isWarning ? "Warning: Sky brightening" : `Limit: ${level.dawnDuration}s`,
      x + 12,
      y + 40
    );
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawCrystalBeamPayload(ctx, state) {
    const bx = CONFIG.BEAM.centerX;
    const by = CONFIG.BEAM.y;
    const half = CONFIG.BEAM.halfLength;
    const safe = CONFIG.BEAM.safeHalfWidth;
    const crit = CONFIG.BEAM.criticalHalfWidth;

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(state.beam.angle);

    // Safe zone highlight
    ctx.fillStyle = "rgba(126, 232, 250, 0.12)";
    ctx.fillRect(-safe, -6, safe * 2, 12);

    // Tilting brass beam
    ctx.strokeStyle = CONFIG.PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-half, 0);
    ctx.lineTo(half, 0);
    ctx.stroke();

    // Critical boundary markers
    ctx.strokeStyle = "#e06d53";
    ctx.lineWidth = 2;
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sign * crit, -8);
      ctx.lineTo(sign * crit, 8);
      ctx.stroke();
    }

    // Crystal payload
    const cx = state.crystal.offsetX;
    const cy = -14 + state.crystal.fallY;
    const isWarn = state.crystal.status === "warning" || state.crystal.status === "critical";
    const glowColor = isWarn ? "rgba(224, 109, 83, 0.45)" : CONFIG.PALETTE.crystalGlow;

    const cGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
    cGlow.addColorStop(0, glowColor);
    cGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = cGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isWarn ? "#f29e74" : CONFIG.PALETTE.crystal;
    ctx.strokeStyle = CONFIG.PALETTE.parchment;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 13);
    ctx.lineTo(cx + 9, cy);
    ctx.lineTo(cx, cy + 11);
    ctx.lineTo(cx - 9, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Stability & beam inclination indicator
    const tiltDeg = ((state.beam.angle * 180) / Math.PI).toFixed(1);
    ctx.save();
    ctx.fillStyle = state.beam.status === "critical" ? "#f29e74" : CONFIG.PALETTE.mutedText;
    ctx.font = "12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(
      `Crystal Stability: ${Math.round(state.crystal.stability)}% (${state.crystal.status.toUpperCase()})  |  Beam Tilt: ${tiltDeg}° (${state.beam.status})  |  Z / C`,
      bx,
      by + 28
    );
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawSpores(ctx, state) {
    if (state.spores.length === 0) {
      return;
    }
    ctx.save();
    for (const s of state.spores) {
      const grad = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.radius * 2.1);
      grad.addColorStop(0, "rgba(214, 138, 224, 0.78)");
      grad.addColorStop(1, "rgba(214, 138, 224, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e8b4f0";
      ctx.beginPath();
      ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawContaminationHUD(ctx, state, level) {
    ctx.save();
    const x = 44;
    const y = 264;
    const w = 236;
    const h = 48;
    const isWarn = state.contaminationLevel > 35;

    ctx.fillStyle = "rgba(12, 22, 19, 0.82)";
    ctx.strokeStyle = isWarn ? "#d68ae0" : CONFIG.PALETTE.brassDim;
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.textAlign = "left";
    ctx.fillStyle = isWarn ? "#e8b4f0" : CONFIG.PALETTE.parchment;
    ctx.font = "600 12px Georgia, serif";
    const status = !level.contamination.enabled
      ? "Spore Drift: NONE (Level 1)"
      : isWarn
        ? `CONTAMINATED (${Math.round(state.contaminationLevel)}%)`
        : `Spore Drift: ${Math.round(state.contaminationLevel)}%`;
    ctx.fillText(status, x + 12, y + 29);
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawTutorialBanner(ctx, state) {
    const alignedCount = state.ringAligned.filter(Boolean).length;
    let tip = "Step 1: Select a ring (Click or 1-3) and rotate (Drag or A/D) toward its target bearing.";
    if (alignedCount > 0 && !state.triangulation.valid) {
      tip = `Step 2: ${alignedCount}/3 rings locked. Align all 3 before dawn while conserving energy.`;
    } else if (state.triangulation.valid && state.crystal.status !== "stable") {
      tip = "Step 3: Center the crystal in the cyan safe zone using Z / C!";
    } else if (state.triangulation.valid && state.crystal.status === "stable") {
      tip = "Hold steady! Locking celestial resonance...";
    }

    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(12, 22, 19, 0.85)";
    ctx.strokeStyle = CONFIG.PALETTE.brassDim;
    ctx.lineWidth = 1;
    ctx.fillRect(320, 96, 640, 28);
    ctx.strokeRect(320, 96, 640, 28);

    ctx.fillStyle = CONFIG.PALETTE.parchment;
    ctx.font = "12px Georgia, serif";
    ctx.fillText(tip, CONFIG.LOGICAL_WIDTH / 2, 114);
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawWinOverlay(ctx, w, h, state) {
    ctx.save();
    ctx.fillStyle = "rgba(8, 22, 18, 0.78)";
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = "center";
    ctx.fillStyle = CONFIG.PALETTE.crystal;
    ctx.font = "600 30px Georgia, serif";
    const isFinale = state.currentLevelId === 2;
    ctx.fillText(
      isFinale ? "Herbarium Astrolabe G1039 — Mastered!" : "Star Triangulation Complete!",
      w / 2,
      h / 2 - 22
    );

    ctx.fillStyle = CONFIG.PALETTE.parchment;
    ctx.font = "15px Georgia, serif";
    ctx.fillText(
      `Dawn Remaining: ${Math.ceil(state.dawnRemaining)}s  •  Energy Left: ${Math.round(state.energy)}%`,
      w / 2,
      h / 2 + 12
    );

    ctx.fillStyle = CONFIG.PALETTE.mutedText;
    ctx.font = "14px Georgia, serif";
    ctx.fillText(
      isFinale ? "Press R to replay Level 2" : "Press N for Level 2 (Nocturne Observatory)  •  Press R to replay",
      w / 2,
      h / 2 + 44
    );
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawContaminationVignette(ctx, w, h, state) {
    const intensity = Math.min(0.22, ((state.contaminationLevel - 35) / 65) * 0.22);
    const pulse = 0.85 + 0.15 * Math.sin(state.elapsedTime * 3.2);
    ctx.save();
    const grad = ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.65);
    grad.addColorStop(0, "rgba(0, 0, 0, 0)");
    grad.addColorStop(1, `rgba(180, 95, 195, ${(intensity * pulse).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  drawFailureOverlay(ctx, w, h, state) {
    ctx.save();
    ctx.fillStyle = "rgba(18, 8, 8, 0.72)";
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = "center";
    ctx.fillStyle = "#f29e74";
    ctx.font = "600 30px Georgia, serif";
    const title = state.failReason === "dawn" ? "Dawn Has Broken" : "Crystal Payload Lost";
    const subtitle =
      state.failReason === "dawn"
        ? "Star triangulation was not completed before sunrise • Press R to restart"
        : "The crystal slid beyond the critical boundary • Press R to restart";
    ctx.fillText(title, w / 2, h / 2 - 12);

    ctx.fillStyle = CONFIG.PALETTE.parchment;
    ctx.font = "15px Georgia, serif";
    ctx.fillText(subtitle, w / 2, h / 2 + 20);
    // Specular reflection facet on crystal
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx + 4, cy - 1);
    ctx.lineTo(cx, cy + 1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.state = createInitialGameState();
    this.sound = new SoundManager();
    this.assets = new AssetLoader();
    this.input = new InputManager(canvas, this.state, this.sound);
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
    if (this.rafId) return;
    this.resize();
    window.addEventListener("resize", () => this.resize());

    await this.assets.loadAll();
    this.state.assetsLoaded = true;
    this.bindMenuUI();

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

  bindMenuUI() {
    const overlay = document.getElementById("ui-overlay");
    const menuPanel = document.getElementById("menu-panel");
    const levelPanel = document.getElementById("level-panel");
    const tutorialPanel = document.getElementById("tutorial-panel");
    if (!overlay) return;

    const showPanel = (panel) => {
      [menuPanel, levelPanel, tutorialPanel].forEach((p) => p && p.classList.add("hidden"));
      if (panel) panel.classList.remove("hidden");
    };

    const startLevel = (id) => {
      switchLevel(this.state, id);
      this.state.phase = "running";
      overlay.classList.remove("visible");
    };

    document.getElementById("btn-play")?.addEventListener("click", () => startLevel(1));
    document.getElementById("btn-levels")?.addEventListener("click", () => showPanel(levelPanel));
    document.getElementById("btn-tutorial")?.addEventListener("click", () => showPanel(tutorialPanel));
    document.getElementById("btn-lvl-1")?.addEventListener("click", () => startLevel(1));
    document.getElementById("btn-lvl-2")?.addEventListener("click", () => startLevel(2));
    document.getElementById("btn-lvl-back")?.addEventListener("click", () => showPanel(menuPanel));
    document.getElementById("btn-tut-back")?.addEventListener("click", () => showPanel(menuPanel));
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
