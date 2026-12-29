import { Player } from './player.js';
import { Physics } from './physics.js';
import { Hypsometer } from './hypsometer.js';
import { HazardManager } from './hazards.js';
import { LevelManager } from './levels.js';
import { UI } from './ui.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;

        this.lastTime = 0;
        this.isRunning = false;

        this.physics = new Physics();
        this.hypsometer = new Hypsometer();
        this.hazards = new HazardManager();
        this.levels = new LevelManager();
        this.ui = new UI();
        this.player = new Player(120, this.height - 120);
    }

    init() {
        this.levels.loadLevel(0);
        this.ui.updateHypsometer(this.hypsometer.getReadings());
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
        this.player.update(dt, this.physics);
        this.hazards.update(dt);
        this.hypsometer.update(this.player.y, this.height);
        this.ui.updateHypsometer(this.hypsometer.getReadings());
    }

    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.renderBackground();
        this.levels.render(this.ctx, this.width, this.height);
        this.hazards.render(this.ctx);
        this.player.render(this.ctx);
    }

    renderBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#0f2942');
        gradient.addColorStop(0.6, '#1f4e78');
        gradient.addColorStop(1, '#cde6ff');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }
}
