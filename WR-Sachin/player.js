export class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 32;
        this.height = 48;
        this.vx = 0;
        this.vy = 0;

        this.speed = 210;
        this.jumpForce = -430;
        this.onGround = false;
        this.facing = 1; // 1 = right, -1 = left

        this.state = 'idle'; // idle | walking | jumping | falling | landing
        this.animTimer = 0;
        this.landTimer = 0;
    }

    update(dt, physics, input = {}) {
        const moveLeft = input.left || false;
        const moveRight = input.right || false;
        const jumpPressed = input.jump || false;

        if (moveLeft && !moveRight) {
            this.vx = -this.speed;
            this.facing = -1;
        } else if (moveRight && !moveLeft) {
            this.vx = this.speed;
            this.facing = 1;
        } else {
            this.vx = 0;
        }

        if (jumpPressed && this.onGround) {
            this.vy = this.jumpForce;
            this.onGround = false;
            this.landTimer = 0;
        }

        const wasOnGround = this.onGround;
        physics.applyGravity(this, dt);

        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.x = Math.max(0, Math.min(960 - this.width, this.x));

        const floorY = 460;
        if (this.y + this.height >= floorY) {
            this.y = floorY - this.height;
            this.vy = 0;
            this.onGround = true;
            if (!wasOnGround) {
                this.landTimer = 0.14;
            }
        } else {
            this.onGround = false;
        }

        this.updateState(dt);
    }

    updateState(dt) {
        this.animTimer += dt;

        if (this.landTimer > 0) {
            this.landTimer = Math.max(0, this.landTimer - dt);
            this.state = 'landing';
            return;
        }

        if (!this.onGround) {
            this.state = this.vy < 0 ? 'jumping' : 'falling';
        } else if (Math.abs(this.vx) > 5) {
            this.state = 'walking';
        } else {
            this.state = 'idle';
        }
    }

    render(ctx) {
        ctx.save();
        const centerX = Math.floor(this.x + this.width / 2);
        const baseY = Math.floor(this.y);
        ctx.translate(centerX, baseY);
        ctx.scale(this.facing, 1);

        let bodyY = 0;
        let legOffset = 0;
        let armY = 20;

        if (this.state === 'idle') {
            bodyY = Math.sin(this.animTimer * 4) > 0 ? 1 : 0;
        } else if (this.state === 'walking') {
            const step = Math.floor(this.animTimer * 10) % 2;
            bodyY = step === 0 ? -1 : 1;
            legOffset = step === 0 ? 4 : -4;
            armY = step === 0 ? 18 : 22;
        } else if (this.state === 'jumping') {
            bodyY = -2;
            armY = 12;
        } else if (this.state === 'falling') {
            bodyY = 0;
            armY = 14;
        } else if (this.state === 'landing') {
            bodyY = 4;
            armY = 24;
        }

        ctx.fillStyle = '#3b4d63';
        ctx.fillRect(-14, 14 + bodyY, 8, 18);

        ctx.fillStyle = '#ff6b35';
        ctx.fillRect(-8, 14 + bodyY, 18, 20);

        ctx.fillStyle = '#90e0ef';
        ctx.fillRect(-8, 12 + bodyY, 18, 4);

        ctx.fillStyle = '#d94e1f';
        ctx.fillRect(-9, 0 + bodyY, 20, 14);
        ctx.fillStyle = '#ffd6b0';
        ctx.fillRect(-2, 4 + bodyY, 11, 8);

        ctx.fillStyle = '#48cae4';
        ctx.fillRect(1, 5 + bodyY, 8, 4);

        ctx.fillStyle = '#ff8c5a';
        ctx.fillRect(-2, armY + bodyY, 8, 10);

        ctx.fillStyle = '#1d3557';
        ctx.fillRect(-7 + legOffset, 34 + (this.state === 'landing' ? 2 : 0), 6, 10);
        ctx.fillRect(2 - legOffset, 34 + (this.state === 'landing' ? 2 : 0), 6, 10);

        ctx.fillStyle = '#0b192c';
        ctx.fillRect(-7 + legOffset, 44, 7, 4);
        ctx.fillRect(2 - legOffset, 44, 7, 4);

        ctx.restore();
    }
}
