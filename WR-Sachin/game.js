import { Player } from './player.js';
import { Physics } from './physics.js';
import { Hypsometer } from './hypsometer.js';
import { HazardManager } from './hazards.js';
import { LevelManager } from './levels.js';
import { UI } from './ui.js';
import { AudioManager } from './audio.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;
        this.width = canvas.width;
        this.height = canvas.height;

        this.lastTime = 0;
        this.isRunning = false;
        this.state = 'menu';
        this.unlockedLevels = 1;
        this.elapsed = 0;
        this.settings = {
            snowEnabled: true,
            fogEnabled: true,
        };

        this.physics = new Physics();
        this.hypsometer = new Hypsometer();
        this.hazards = new HazardManager();
        this.levels = new LevelManager();
        this.ui = new UI();
        this.audio = new AudioManager();
        this.player = new Player(120, this.height - 120);

        this.snowParticles = this.createSnowParticles(90);
        this.input = { left: false, right: false, jump: false };
        this.bindInput();
    }

    bindInput() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.input.left = true;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.input.right = true;
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
                this.input.jump = true;
            }
            if (e.code === 'KeyR' && (this.state === 'playing' || this.state === 'gameover')) {
                this.ui.hideStateOverlay();
                this.restartLevel();
            }
            if (e.code === 'Escape' && (this.state === 'playing' || this.state === 'paused')) {
                this.togglePause();
            }
            if (e.code === 'KeyQ' && this.state === 'playing') {
                this.hypsometer.adjustTubes(5, -5);
            }
            if (e.code === 'KeyE' && this.state === 'playing') {
                this.hypsometer.adjustTubes(-5, 5);
            }
            if (e.code === 'KeyB' && this.state === 'playing') {
                if (this.hypsometer.startBoiling()) this.audio.playBoil();
            }
            if (e.code === 'KeyM' && this.state === 'playing') {
                if (this.hypsometer.measureElevation(1)) {
                    this.levels.activateBridge(0);
                    this.audio.playBridge();
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.input.left = false;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') this.input.right = false;
            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
                this.input.jump = false;
            }
        });
    }

    createSnowParticles(count) {
        const particles = [];
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: Math.random() < 0.7 ? 2 : 3,
                speedY: 25 + Math.random() * 45,
                speedX: -12 - Math.random() * 18,
            });
        }
        return particles;
    }

    init() {
        this.levels.loadLevel(0);
        this.ui.updateHypsometer(this.hypsometer.getReadings());
        this.ui.bindMenuEvents({
            onPlay: () => this.startGame(0),
            onSelectLevel: (levelIndex) => this.startGame(levelIndex),
            onToggleSnow: (enabled) => { this.settings.snowEnabled = enabled; },
            onToggleFog: (enabled) => { this.settings.fogEnabled = enabled; },
            onReturnToMenu: () => this.returnToMenu(),
        });
        this.ui.updateLevelLocks(this.unlockedLevels);
        this.ui.showMenu();
        document.getElementById('btn-pause')?.addEventListener('click', () => this.togglePause());
    }

    togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            this.ui.showStateOverlay('PAUSED', 'Expedition paused.', 'RESUME', () => {
                this.state = 'playing';
            });
        } else if (this.state === 'paused') {
            this.state = 'playing';
            this.ui.hideStateOverlay();
        }
    }

    triggerGameOver(reason = 'You fell into the glacier!') {
        this.state = 'gameover';
        this.audio.playGameOver();
        this.ui.showStateOverlay('GAME OVER', reason, 'RETRY (R)', () => {
            this.restartLevel();
        });
    }

    startGame(levelIndex = 0) {
        this.levels.loadLevel(levelIndex);
        this.resetPlayer();
        this.state = 'playing';
        this.ui.hideMenu();
    }

    completeLevel() {
        if (this.levels.currentLevel + 1 < this.levels.levels.length) {
            this.unlockedLevels = Math.max(this.unlockedLevels, this.levels.currentLevel + 2);
            this.ui.updateLevelLocks(this.unlockedLevels);
            this.startGame(this.levels.currentLevel + 1);
        } else {
            this.returnToMenu();
        }
    }

    restartLevel() {
        this.levels.loadLevel(this.levels.currentLevel);
        this.resetPlayer();
    }

    resetPlayer() {
        const level = this.levels.getCurrentLevel();
        const spawn = level?.spawn || { x: 100, y: 412 };
        this.player = new Player(spawn.x, spawn.y);
        this.hazards.reset();
        this.hazards.loadCornices(level?.cornices || []);
        this.hypsometer.reset();
    }

    returnToMenu() {
        this.state = 'menu';
        this.ui.updateLevelLocks(this.unlockedLevels);
        this.ui.showMenu();
        document.getElementById('btn-pause')?.addEventListener('click', () => this.togglePause());
    }

    togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            this.ui.showStateOverlay('PAUSED', 'Expedition paused.', 'RESUME', () => {
                this.state = 'playing';
            });
        } else if (this.state === 'paused') {
            this.state = 'playing';
            this.ui.hideStateOverlay();
        }
    }

    triggerGameOver(reason = 'You fell into the glacier!') {
        this.state = 'gameover';
        this.audio.playGameOver();
        this.ui.showStateOverlay('GAME OVER', reason, 'RETRY (R)', () => {
            this.restartLevel();
        });
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastTime = performance.now();
        requestAnimationFrame((ts) => this.loop(ts));
    }

    loop(timestamp) {
        if (!this.isRunning) return;

        const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
        this.lastTime = timestamp;

        this.update(dt);
        this.render();

        requestAnimationFrame((ts) => this.loop(ts));
    }

    update(dt) {
        this.elapsed += dt;
        if (this.settings.snowEnabled) {
            this.updateSnow(dt);
        }

        if (this.state !== 'playing') return;

        this.levels.update(dt);
        const platforms = this.levels.getPlatforms();
        this.player.update(dt, this.physics, this.input, platforms);
        this.hazards.update(dt, this.elapsed, this.player);
        const hit = this.hazards.checkCollisions(this.player, this.physics);
        if (hit) {
            this.restartLevel();
            return;
        }
        const level = this.levels.getCurrentLevel();
        if (level?.exit && this.physics.checkAABB(this.player, level.exit)) {
            this.completeLevel();
            return;
        }
        if (this.player.y > this.height + 40) {
            this.restartLevel();
            return;
        }
        this.ui.updateHypsometer(this.hypsometer.getReadings());
    }

    updateSnow(dt) {
        for (const p of this.snowParticles) {
            p.x += p.speedX * dt;
            p.y += p.speedY * dt;
            if (p.y > this.height) {
                p.y = -4;
                p.x = Math.random() * this.width;
            }
            if (p.x < 0) {
                p.x = this.width;
            }
        }
    }

    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.renderBackground();
        this.renderGlacierLighting();
        this.levels.render(this.ctx, this.width, this.height);
        if (this.settings.fogEnabled) {
            this.renderAtmosphericFog();
        }
        if (this.state === 'playing') {
            this.hypsometer.renderAssembly(this.ctx, 350, 460);
            this.hazards.render(this.ctx);
            this.player.render(this.ctx);
        }
        if (this.settings.snowEnabled) {
            this.renderSnow();
        }
    }

    renderBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#091d36');
        gradient.addColorStop(0.55, '#1a4570');
        gradient.addColorStop(1, '#a9d6f5');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    renderGlacierLighting() {
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(180, 235, 255, 0.08)';
        this.ctx.beginPath();
        this.ctx.moveTo(140, 0);
        this.ctx.lineTo(300, 0);
        this.ctx.lineTo(460, this.height);
        this.ctx.lineTo(220, this.height);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.restore();
    }

    renderAtmosphericFog() {
        const drift = Math.sin(this.elapsed * 0.4) * 20;
        this.ctx.fillStyle = 'rgba(210, 238, 255, 0.14)';
        this.ctx.fillRect(0, 390 + drift * 0.1, this.width, 40);
        this.ctx.fillStyle = 'rgba(230, 246, 255, 0.18)';
        this.ctx.fillRect(0, 430, this.width, 30);
    }

    renderSnow() {
        this.ctx.fillStyle = '#f0f8ff';
        for (const p of this.snowParticles) {
            this.ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
        }
    }
}
