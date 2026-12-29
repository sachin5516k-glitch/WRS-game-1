export class HazardManager {
    constructor() {
        this.hazards = [];
    }

    update(dt) {
        for (const hazard of this.hazards) {
            if (hazard.update) hazard.update(dt);
        }
    }

    render(ctx) {
        for (const hazard of this.hazards) {
            if (hazard.render) hazard.render(ctx);
        }
    }
}
