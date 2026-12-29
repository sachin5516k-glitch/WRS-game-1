export class Physics {
    constructor(gravity = 980) {
        this.gravity = gravity;
    }

    applyGravity(entity, dt) {
        entity.vy += this.gravity * dt;
    }

    checkAABB(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }
}
