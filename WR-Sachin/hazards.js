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

export class SnowCornice {
    constructor(x, y, width = 48, cycleDelay = 4.0) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = 18;
        this.cycleDelay = cycleDelay;
        this.timer = 0;
        this.phase = 'idle'; // idle | warning | falling | cooldown
        this.fallY = y;
        this.fallSpeed = 280;
    }

    update(dt) {
        this.timer += dt;
        if (this.phase === 'idle' && this.timer >= this.cycleDelay) {
            this.phase = 'warning';
            this.timer = 0;
        } else if (this.phase === 'warning' && this.timer >= 1.2) {
            this.phase = 'falling';
            this.fallY = this.y;
            this.timer = 0;
        } else if (this.phase === 'falling') {
            this.fallY += this.fallSpeed * dt;
            if (this.fallY > 460) {
                this.phase = 'cooldown';
                this.timer = 0;
            }
        } else if (this.phase === 'cooldown' && this.timer >= 1.5) {
            this.phase = 'idle';
            this.timer = 0;
        }
    }

    getHitbox() {
        return { x: this.x + 4, y: this.fallY, width: this.width - 8, height: this.height };
    }

    render(ctx) {
        const shake = this.phase === 'warning' ? (Math.random() - 0.5) * 4 : 0;
        ctx.fillStyle = '#e8f4fc';
        ctx.fillRect(Math.floor(this.x + shake), this.y, this.width, 12);

        if (this.phase === 'warning') {
            ctx.fillStyle = 'rgba(255, 107, 53, 0.75)';
            ctx.fillRect(this.x, this.y + 12, this.width, 4);
        } else if (this.phase === 'falling') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(this.x + 4, Math.floor(this.fallY), this.width - 8, this.height);
        }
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

    loadCornices(list = []) {
        this.cornices = list.map((c) => new SnowCornice(c.x, c.y, c.width, c.cycleDelay));
    }

    update(dt, elapsed = 0, player = null) {
        if (player) {
            this.shadow.update(elapsed, player);
        }
        for (const cornice of this.cornices) {
            cornice.update(dt);
        }
    }

    checkCollisions(player, physics) {
        if (this.shadow.active && physics.checkAABB(player, this.shadow)) {
            return 'shadow';
        }
        for (const cornice of this.cornices) {
            if (cornice.phase === 'falling' && physics.checkAABB(player, cornice.getHitbox())) {
                return 'cornice';
            }
        }
        return null;
    }

    render(ctx) {
        this.shadow.render(ctx);
        for (const cornice of this.cornices) {
            cornice.render(ctx);
        }
    }
}
