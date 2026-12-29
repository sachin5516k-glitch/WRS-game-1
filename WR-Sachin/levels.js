export class LevelManager {
    constructor() {
        this.currentLevel = 0;
        this.levels = [
            { name: 'Base Camp Glacier', groundY: 460 },
        ];
    }

    loadLevel(index) {
        this.currentLevel = index;
    }

    render(ctx, width, height) {
        const level = this.levels[this.currentLevel];
        if (!level) return;

        ctx.fillStyle = '#e8f4fc';
        ctx.fillRect(0, level.groundY, width, height - level.groundY);
    }
}
