export class Hypsometer {
    constructor() {
        this.altitude = 0;
        this.pressure = 101.3;
        this.boilingPoint = 100.0;

        // Phase 07: Two barometric tubes & alignment
        this.tubeLeft = 40;   // 0..100
        this.tubeRight = 60;  // 0..100
        this.targetAlignment = 50;
        this.tubesAligned = false;

        // Phase 08: Boiling & pressure
        this.temperature = 20; // °C
        this.requiredTemp = 96;
        this.isBoiling = false;
        this.boilerActive = false;

        // Phase 09: Elevation measurement & bridge
        this.measureProgress = 0; // 0..100
        this.measuredElevation = 0;
        this.bridgeActivated = false;
        this.upperTarget = 320;
        this.lowerTarget = 460;
    }

    reset() {
        this.tubeLeft = 35;
        this.tubeRight = 65;
        this.tubesAligned = false;
        this.temperature = 20;
        this.isBoiling = false;
        this.boilerActive = false;
        this.measureProgress = 0;
        this.measuredElevation = 0;
        this.bridgeActivated = false;
    }

    adjustTubes(deltaLeft, deltaRight) {
        this.tubeLeft = Math.max(0, Math.min(100, this.tubeLeft + deltaLeft));
        this.tubeRight = Math.max(0, Math.min(100, this.tubeRight + deltaRight));
        this.tubesAligned = Math.abs(this.tubeLeft - this.tubeRight) <= 6;
    }

    startBoiling() {
        if (!this.tubesAligned) return false;
        this.boilerActive = true;
        return true;
    }

    measureElevation(dt = 0.5) {
        if (!this.canMeasure()) return false;
        this.measureProgress = Math.min(100, this.measureProgress + 100 * dt);
        if (this.measureProgress >= 100) {
            this.measuredElevation = Math.abs(this.lowerTarget - this.upperTarget);
            this.bridgeActivated = true;
            return true;
        }
        return false;
    }

    canMeasure() {
        return this.tubesAligned && this.isBoiling && this.temperature >= this.requiredTemp;
    }

    update(playerY, canvasHeight, dt = 0.016) {
        const normalizedHeight = Math.max(0, (canvasHeight - playerY) / canvasHeight);
        this.altitude = Math.round(normalizedHeight * 5000);
        this.pressure = +(101.325 * Math.pow(1 - 2.25577e-5 * this.altitude, 5.25588)).toFixed(1);
        this.boilingPoint = +(100.0 - this.altitude / 285).toFixed(1);
        this.requiredTemp = Math.max(82, Math.floor(this.boilingPoint));

        if (this.boilerActive && !this.isBoiling) {
            this.temperature = Math.min(this.requiredTemp + 2, this.temperature + 28 * dt);
            if (this.temperature >= this.requiredTemp) {
                this.isBoiling = true;
            }
        }
    }

    renderAssembly(ctx, x, y) {
        ctx.save();
        // Base frame
        ctx.fillStyle = '#1b3b5c';
        ctx.fillRect(x, y - 64, 56, 64);
        ctx.strokeStyle = '#90e0ef';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y - 64, 56, 64);

        // Left & Right barometric tubes
        ctx.fillStyle = '#071426';
        ctx.fillRect(x + 10, y - 56, 12, 46);
        ctx.fillRect(x + 34, y - 56, 12, 46);

        const leftH = Math.round((this.tubeLeft / 100) * 42);
        const rightH = Math.round((this.tubeRight / 100) * 42);

        ctx.fillStyle = this.tubesAligned ? '#48cae4' : '#ff6b35';
        ctx.fillRect(x + 12, y - 12 - leftH, 8, leftH);
        ctx.fillRect(x + 36, y - 12 - rightH, 8, rightH);

        // Boiling indicator
        if (this.isBoiling) {
            ctx.fillStyle = '#caf0f8';
            ctx.fillRect(x + 22, y - 60, 12, 6);
        }
        ctx.restore();
    }

    getReadings() {
        return {
            altitude: this.altitude,
            pressure: this.pressure,
            boilingPoint: this.boilingPoint,
            temperature: Math.round(this.temperature),
            tubesAligned: this.tubesAligned,
            isBoiling: this.isBoiling,
            bridgeActivated: this.bridgeActivated,
            measureProgress: Math.round(this.measureProgress),
        };
    }
}
