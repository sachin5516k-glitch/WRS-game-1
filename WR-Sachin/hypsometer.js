export class Hypsometer {
    constructor() {
        this.altitude = 0; // meters
        this.pressure = 101.325; // kPa at sea level
        this.boilingPoint = 100.0; // °C at sea level
    }

    update(playerY, canvasHeight) {
        // Map vertical position to simulated altitude (0m - 5000m)
        const normalizedHeight = Math.max(0, (canvasHeight - playerY) / canvasHeight);
        this.altitude = Math.round(normalizedHeight * 5000);

        // Barometric formula approximation
        this.pressure = +(101.325 * Math.pow(1 - 2.25577e-5 * this.altitude, 5.25588)).toFixed(1);

        // Boiling point drops ~1°C per 285m of altitude
        this.boilingPoint = +(100.0 - this.altitude / 285).toFixed(1);
    }

    getReadings() {
        return {
            altitude: this.altitude,
            pressure: this.pressure,
            boilingPoint: this.boilingPoint,
        };
    }
}
