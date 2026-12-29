export class LevelManager {
    constructor() {
        this.currentLevel = 0;
        this.levels = [
            {
                name: 'Base Camp Glacier',
                groundY: 460,
                crevasses: [
                    { x: 260, width: 64 },
                    { x: 640, width: 80 },
                ],
                iceFormations: [
                    { x: 170, y: 460, width: 28, height: 52 },
                    { x: 430, y: 460, width: 36, height: 68 },
                    { x: 810, y: 460, width: 32, height: 58 },
                ],
                cliffs: [
                    { x: 0, y: 360, width: 84, height: 100 },
                    { x: 880, y: 320, width: 80, height: 140 },
                ],
            },
        ];
    }

    loadLevel(index) {
        this.currentLevel = index;
    }

    render(ctx, width, height) {
        const level = this.levels[this.currentLevel];
        if (!level) return;

        this.renderMountains(ctx, width, height);
        this.renderCliffs(ctx, level.cliffs || []);
        this.renderIceFormations(ctx, level.iceFormations || []);
        this.renderGlacierFloor(ctx, width, height, level.groundY, level.crevasses || []);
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
