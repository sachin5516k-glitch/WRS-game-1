export class UI {
    constructor() {
        this.altitudeEl = document.getElementById('hud-altitude');
        this.pressureEl = document.getElementById('hud-pressure');
        this.boilingEl = document.getElementById('hud-boiling');
        this.overlayEl = document.getElementById('overlay');
    }

    updateHypsometer({ altitude, pressure, boilingPoint }) {
        if (this.altitudeEl) this.altitudeEl.textContent = altitude;
        if (this.pressureEl) this.pressureEl.textContent = pressure;
        if (this.boilingEl) this.boilingEl.textContent = boilingPoint;
    }

    showOverlay() {
        if (this.overlayEl) this.overlayEl.classList.remove('hidden');
    }

    hideOverlay() {
        if (this.overlayEl) this.overlayEl.classList.add('hidden');
    }
}
