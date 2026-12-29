export class DelayedShadow {
    constructor(delaySeconds = 3.0) {
        this.delay = delaySeconds;
        this.history = [];
        this.x = -100;
        this.y = -100;
        this.width = 28;
        this.height = 44;
        this.facing = 1;
        this.active = false;
    }

    reset() {
        this.history = [];
        this.x = -100;
        this.y = -100;
        this.active = false;
    }

    update(elapsed, player) {
        this.history.push({
            t: elapsed,
            x: player.x,
            y: player.y,
            facing: player.facing,
        });

        const targetTime = elapsed - this.delay;
        if (targetTime < 0) {
            this.active = false;
            return;
        }

        while (this.history.length > 1 && this.history[1].t <= targetTime) {
            this.history.shift();
        }

        const sample = this.history[0];
        if (sample) {
            this.x = sample.x + 2;
            this.y = sample.y + 2;
            this.facing = sample.facing;
            this.active = true;
        }
    }

    render(ctx) {
        if (!this.active) return;
        ctx.save();
        ctx.fillStyle = 'rgba(7, 15, 30, 0.65)';
        ctx.fillRect(Math.floor(this.x), Math.floor(this.y), this.width, this.height);
        ctx.fillStyle = 'rgba(144, 224, 239, 0.45)';
        ctx.fillRect(Math.floor(this.x + (this.facing > 0 ? 16 : 6)), Math.floor(this.y + 8), 6, 4);
        ctx.restore();
    }
}

export class HazardManager {
    constructor() {
        this.shadow = new DelayedShadow(3.0);
        this.cornices = [];
    }

    reset() {
        this.shadow.reset();
        this.cornices = [];
    }

    update(dt, elapsed = 0, player = null) {
        if (player) {
            this.shadow.update(elapsed, player);
        }
    }

    checkCollisions(player, physics) {
        if (this.shadow.active && physics.checkAABB(player, this.shadow)) {
            return 'shadow';
        }
        return null;
    }

    render(ctx) {
        this.shadow.render(ctx);
    }
}
