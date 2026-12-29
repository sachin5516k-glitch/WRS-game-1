export class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 32;
        this.height = 48;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
    }

    update(dt, physics) {
        physics.applyGravity(this, dt);
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Temporary ground floor for Phase 01 foundation
        const floorY = 460;
        if (this.y + this.height >= floorY) {
            this.y = floorY - this.height;
            this.vy = 0;
            this.onGround = true;
        }
    }

    render(ctx) {
        ctx.fillStyle = '#ff6b35';
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}
