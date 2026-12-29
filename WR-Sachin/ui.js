export class UI {
    constructor() {
        this.altitudeEl = document.getElementById('hud-altitude');
        this.pressureEl = document.getElementById('hud-pressure');
        this.boilingEl = document.getElementById('hud-boiling');
        this.hudEl = document.getElementById('hud');
        this.mainMenuEl = document.getElementById('main-menu');

        this.panels = {
            home: document.getElementById('menu-home'),
            levels: document.getElementById('menu-levels'),
            howToPlay: document.getElementById('menu-how-to-play'),
            settings: document.getElementById('menu-settings'),
        };
    }

    bindMenuEvents({ onPlay, onSelectLevel, onToggleSnow, onToggleFog, onReturnToMenu }) {
        document.getElementById('btn-play')?.addEventListener('click', () => onPlay());
        document.getElementById('btn-levels')?.addEventListener('click', () => this.showPanel('levels'));
        document.getElementById('btn-how-to-play')?.addEventListener('click', () => this.showPanel('howToPlay'));
        document.getElementById('btn-settings')?.addEventListener('click', () => this.showPanel('settings'));

        document.querySelectorAll('.back-btn').forEach((btn) => {
            btn.addEventListener('click', () => this.showPanel('home'));
        });

        document.querySelectorAll('.level-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const levelIndex = Number(btn.dataset.level || 0);
                onSelectLevel(levelIndex);
            });
        });

        document.getElementById('toggle-snow')?.addEventListener('change', (e) => onToggleSnow(e.target.checked));
        document.getElementById('toggle-fog')?.addEventListener('change', (e) => onToggleFog(e.target.checked));
        document.getElementById('btn-menu-return')?.addEventListener('click', () => onReturnToMenu());
    }

    updateLevelLocks(unlockedCount) {
        document.querySelectorAll('.level-btn').forEach((btn) => {
            const idx = Number(btn.dataset.level || 0);
            const locked = idx >= unlockedCount;
            btn.disabled = locked;
            btn.style.opacity = locked ? '0.45' : '1';
        });
    }

    showPanel(name) {
        Object.entries(this.panels).forEach(([key, el]) => {
            if (el) el.classList.toggle('hidden', key !== name);
        });
    }

    showMenu() {
        this.mainMenuEl?.classList.remove('hidden');
        this.hudEl?.classList.add('hidden');
        this.showPanel('home');
    }

    hideMenu() {
        this.mainMenuEl?.classList.add('hidden');
        this.hudEl?.classList.remove('hidden');
    }

    updateHypsometer({ altitude, pressure, boilingPoint }) {
        if (this.altitudeEl) this.altitudeEl.textContent = altitude;
        if (this.pressureEl) this.pressureEl.textContent = pressure;
        if (this.boilingEl) this.boilingEl.textContent = boilingPoint;
    }
}
