export class LevelManager {
    constructor() {
        this.currentLevel = 0;
        this.levels = [
            {
                name: 'Tutorial Chamber',
                groundY: 460,
                spawn: { x: 80, y: 412 },
                exit: { x: 860, y: 404, width: 36, height: 56 },
                hypsometerPos: { x: 340, y: 460 },
                cornices: [
                    { x: 640, y: 120, width: 48, cycleDelay: 8.0 },
                ],
                crevasses: [
                    { x: 420, width: 120 },
                ],
                platforms: [
                    { type: 'normal', x: 0, y: 460, width: 420, height: 80, friction: 0.82 },
                    { type: 'normal', x: 540, y: 460, width: 420, height: 80, friction: 0.82 },
                    { type: 'elevated', x: 180, y: 380, width: 110, height: 16, friction: 0.82 },
                    { type: 'slippery', x: 310, y: 330, width: 100, height: 16, friction: 0.96 },
                    { type: 'moving', x: 580, y: 370, width: 90, height: 16, minX: 560, maxX: 700, speed: 65, dir: 1, friction: 0.85 },
                    { type: 'crumbling', x: 740, y: 320, width: 90, height: 16, friction: 0.8 },
                    { type: 'bridge', x: 420, y: 460, width: 120, height: 16, active: false, friction: 0.9 },
                ],
                iceFormations: [
                    { x: 140, y: 460, width: 28, height: 52 },
                    { x: 820, y: 460, width: 32, height: 58 },
                ],
                cliffs: [
                    { x: 0, y: 360, width: 70, height: 100 },
                    { x: 890, y: 320, width: 70, height: 140 },
                ],
            },
            {
                name: 'Split Icefields',
                groundY: 460,
                spawn: { x: 60, y: 412 },
                exit: { x: 880, y: 264, width: 36, height: 56 },
                hypsometerPos: { x: 220, y: 460 },
                cornices: [
                    { x: 380, y: 100, width: 48, cycleDelay: 3.2 },
                    { x: 680, y: 90, width: 52, cycleDelay: 2.8 },
                ],
                crevasses: [
                    { x: 290, width: 110 },
                    { x: 610, width: 120 },
                ],
                platforms: [
                    { type: 'normal', x: 0, y: 460, width: 290, height: 80, friction: 0.82 },
                    { type: 'normal', x: 400, y: 460, width: 210, height: 80, friction: 0.82 },
                    { type: 'normal', x: 730, y: 460, width: 230, height: 80, friction: 0.82 },
                    { type: 'slippery', x: 140, y: 370, width: 120, height: 16, friction: 0.96 },
                    { type: 'elevated', x: 440, y: 350, width: 130, height: 16, friction: 0.82 },
                    { type: 'moving', x: 520, y: 280, width: 90, height: 16, minX: 480, maxX: 660, speed: 85, dir: 1, friction: 0.85 },
                    { type: 'crumbling', x: 750, y: 340, width: 90, height: 16, friction: 0.8 },
                    { type: 'elevated', x: 840, y: 320, width: 120, height: 16, friction: 0.82 },
                    { type: 'bridge', x: 290, y: 460, width: 110, height: 16, active: false, friction: 0.9 },
                    { type: 'bridge', x: 610, y: 460, width: 120, height: 16, active: false, friction: 0.9 },
                ],
                iceFormations: [
                    { x: 120, y: 460, width: 28, height: 60 },
                    { x: 470, y: 460, width: 32, height: 50 },
                    { x: 780, y: 460, width: 36, height: 64 },
                ],
                cliffs: [
                    { x: 0, y: 340, width: 50, height: 120 },
                    { x: 910, y: 260, width: 50, height: 200 },
                ],
            },
        ];
        this.activePlatforms = [];
    }

    loadLevel(index) {
        this.currentLevel = index;
        const level = this.levels[this.currentLevel];
        if (!level) return;

        this.activePlatforms = (level.platforms || []).map((p) => {
            const plat = { ...p, active: p.active !== false, vx: 0 };
            if (plat.type === 'crumbling') {
                plat.crumbleTimer = 0;
                plat.respawnTimer = 0;
                plat.isCrumbling = false;
                plat.onStep = () => {
                    if (!plat.isCrumbling && plat.active) {
                        plat.isCrumbling = true;
                        plat.crumbleTimer = 0.65;
                    }
                };
            }
            return plat;
        });
    }

    getCurrentLevel() {
        return this.levels[this.currentLevel];
    }

    getPlatforms() {
        return this.activePlatforms;
    }

    activateBridge(index = 0) {
        const bridges = this.activePlatforms.filter((p) => p.type === 'bridge');
        if (bridges[index]) {
            bridges[index].active = true;
        }
    }

    update(dt) {
        for (const plat of this.activePlatforms) {
            if (plat.type === 'moving') {
                plat.vx = plat.speed * plat.dir;
                plat.x += plat.vx * dt;
                if (plat.x <= plat.minX) {
                    plat.x = plat.minX;
                    plat.dir = 1;
                } else if (plat.x + plat.width >= plat.maxX) {
                    plat.x = plat.maxX - plat.width;
                    plat.dir = -1;
                }
            } else if (plat.type === 'crumbling') {
                if (plat.isCrumbling) {
                    plat.crumbleTimer -= dt;
                    if (plat.crumbleTimer <= 0) {
                        plat.isCrumbling = false;
                        plat.active = false;
                        plat.respawnTimer = 2.5;
                    }
                } else if (!plat.active) {
                    plat.respawnTimer -= dt;
                    if (plat.respawnTimer <= 0) {
                        plat.active = true;
                    }
                }
            }
        }
    }

    render(ctx, width, height) {
        const level = this.levels[this.currentLevel];
        if (!level) return;

        this.renderMountains(ctx, width, height);
        this.renderCliffs(ctx, level.cliffs || []);
        this.renderIceFormations(ctx, level.iceFormations || []);
        this.renderGlacierFloor(ctx, width, height, level.groundY, level.crevasses || []);
        this.renderPlatforms(ctx);
        if (level.exit) {
            ctx.fillStyle = '#48cae4';
            ctx.fillRect(level.exit.x, level.exit.y, level.exit.width, level.exit.height);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(level.exit.x + 6, level.exit.y + 6, level.exit.width - 12, 16);
        }
    }

    renderPlatforms(ctx) {
        for (const plat of this.activePlatforms) {
            if (!plat.active || plat.y >= 460 && plat.type === 'normal') continue;

            const shakeX = plat.isCrumbling ? (Math.random() - 0.5) * 4 : 0;
            const x = Math.floor(plat.x + shakeX);
            const y = Math.floor(plat.y);

            if (plat.type === 'slippery') {
                ctx.fillStyle = '#48cae4';
                ctx.fillRect(x, y, plat.width, plat.height);
                ctx.fillStyle = '#caf0f8';
                ctx.fillRect(x, y, plat.width, 4);
            } else if (plat.type === 'moving') {
                ctx.fillStyle = '#2b7bbb';
                ctx.fillRect(x, y, plat.width, plat.height);
                ctx.fillStyle = '#90e0ef';
                ctx.fillRect(x, y, plat.width, 4);
            } else if (plat.type === 'crumbling') {
                ctx.fillStyle = '#b8d8eb';
                ctx.fillRect(x, y, plat.width, plat.height);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(x, y, plat.width, 4);
            } else if (plat.type === 'bridge') {
                ctx.fillStyle = 'rgba(144, 224, 239, 0.85)';
                ctx.fillRect(x, y, plat.width, plat.height);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(x, y, plat.width, 3);
            } else {
                ctx.fillStyle = '#5fa8d3';
                ctx.fillRect(x, y, plat.width, plat.height);
                ctx.fillStyle = '#e8f4fc';
                ctx.fillRect(x, y, plat.width, 4);
            }
        }
    }

    renderMountains(ctx, width, height) {
        const farPeaks = [
            [0, 340, 120, 190, 240, 340],
            [180, 350, 330, 150, 480, 350],
            [410, 340, 560, 170, 710, 340],
            [630, 350, 790, 140, 960, 350],
        ];

        for (const [x1, y1, px, py, x2, y2] of farPeaks) {
            ctx.fillStyle = '#1b3b5c';
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(px, py);
            ctx.lineTo(x2, y2);
            ctx.closePath();
            ctx.fill();

            ctx.fillStyle = '#d9eeff';
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px - 38, py + 48);
            ctx.lineTo(px - 10, py + 40);
            ctx.lineTo(px + 12, py + 52);
            ctx.lineTo(px + 40, py + 46);
            ctx.closePath();
            ctx.fill();
        }

        ctx.fillStyle = '#244d75';
        ctx.fillRect(0, 330, width, height - 330);
    }

    renderCliffs(ctx, cliffs) {
        for (const cliff of cliffs) {
            ctx.fillStyle = '#1c3d5e';
            ctx.fillRect(cliff.x, cliff.y, cliff.width, cliff.height);
            ctx.fillStyle = '#5da9e9';
            ctx.fillRect(cliff.x + 4, cliff.y + 8, cliff.width - 8, 8);
            ctx.fillStyle = '#eaf6ff';
            ctx.fillRect(cliff.x, cliff.y, cliff.width, 10);
        }
    }

    renderIceFormations(ctx, formations) {
        for (const ice of formations) {
            const { x, y, width, height } = ice;
            ctx.fillStyle = '#4ea8de';
            ctx.fillRect(x, y - height, width, height);
            ctx.fillStyle = '#90e0ef';
            ctx.fillRect(x + 4, y - height + 4, Math.floor(width / 2) - 4, height - 8);
            ctx.fillStyle = '#e0f7ff';
            ctx.fillRect(x + 4, y - height, width - 8, 6);
        }
    }

    renderGlacierFloor(ctx, width, height, groundY, crevasses) {
        ctx.fillStyle = '#d8f0ff';
        ctx.fillRect(0, groundY, width, 16);
        ctx.fillStyle = '#7ec4ef';
        ctx.fillRect(0, groundY + 16, width, height - groundY - 16);

        for (const crevasse of crevasses) {
            ctx.fillStyle = '#071426';
            ctx.fillRect(crevasse.x, groundY, crevasse.width, height - groundY);
            ctx.fillStyle = '#48cae4';
            ctx.fillRect(crevasse.x, groundY, 4, height - groundY);
            ctx.fillRect(crevasse.x + crevasse.width - 4, groundY, 4, height - groundY);
        }
    }
}
