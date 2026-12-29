export class Physics {
    constructor(gravity = 980) {
        this.gravity = gravity;
        this.maxFallSpeed = 680;
    }

    applyGravity(entity, dt) {
        entity.vy = Math.min(this.maxFallSpeed, entity.vy + this.gravity * dt);
    }

    applyHorizontalPhysics(entity, targetDir, dt, friction = 0.85) {
        const accel = entity.onGround ? entity.groundAccel : entity.airAccel;
        if (targetDir !== 0) {
            entity.vx += targetDir * accel * dt;
            if (Math.abs(entity.vx) > entity.maxSpeed) {
                entity.vx = Math.sign(entity.vx) * entity.maxSpeed;
            }
        } else {
            const damping = Math.pow(friction, dt * 60);
            entity.vx *= damping;
            if (Math.abs(entity.vx) < 4) entity.vx = 0;
        }
    }

    checkAABB(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }

    resolvePlatformCollisions(entity, platforms) {
        const wasOnGround = entity.onGround;
        entity.onGround = false;
        entity.groundFriction = 0.82;

        for (const plat of platforms) {
            if (plat.active === false) continue;

            const prevBottom = entity.prevY + entity.height;
            const currBottom = entity.y + entity.height;

            const overlapsX =
                entity.x + entity.width > plat.x &&
                entity.x < plat.x + plat.width;

            if (overlapsX && entity.vy >= 0 && prevBottom <= plat.y + 8 && currBottom >= plat.y) {
                entity.y = plat.y - entity.height;
                entity.vy = 0;
                entity.onGround = true;
                entity.groundFriction = plat.friction ?? 0.82;
                if (plat.vx) {
                    entity.x += plat.vx * (entity.lastDt || 0);
                }
                if (!wasOnGround) {
                    entity.landTimer = 0.14;
                }
                if (plat.onStep) {
                    plat.onStep();
                }
            }
        }
    }
}
