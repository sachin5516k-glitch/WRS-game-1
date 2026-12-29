export class UI {
    constructor() {
        this.levelEl = document.getElementById('hud-level');
        this.altitudeEl = document.getElementById('hud-altitude');
        this.tempEl = document.getElementById('hud-temp');
        this.pressureEl = document.getElementById('hud-pressure');
        this.bridgeEl = document.getElementById('hud-bridge');
        this.shadowWarnEl = document.getElementById('hud-shadow-warn');
        this.hudEl = document.getElementById('hud');
        this.mainMenuEl = document.getElementById('main-menu');
        this.stateOverlayEl = document.getElementById('state-overlay');
        this.stateTitleEl = document.getElementById('state-title');
        this.stateSubtitleEl = document.getElementById('state-subtitle');
        this.statePrimaryBtn = document.getElementById('btn-state-primary');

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
        document.getElementById('btn-state-menu')?.addEventListener('click', () => {
            this.hideStateOverlay();
            onReturnToMenu();
        });
    }

    showStateOverlay(title, subtitle, primaryLabel, onPrimary) {
        if (this.stateTitleEl) this.stateTitleEl.textContent = title;
        if (this.stateSubtitleEl) this.stateSubtitleEl.textContent = subtitle;
        if (this.statePrimaryBtn) {
            this.statePrimaryBtn.textContent = primaryLabel;
            this.statePrimaryBtn.onclick = () => {
                this.hideStateOverlay();
                onPrimary();
            };
        }
        this.stateOverlayEl?.classList.remove('hidden');
    }

    hideStateOverlay() {
        this.stateOverlayEl?.classList.add('hidden');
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

    updateHypsometer({ altitude, pressure, temperature, bridgeActivated }, levelIndex = 0, shadowNear = false) {
        if (this.levelEl) this.levelEl.textContent = levelIndex + 1;
        if (this.altitudeEl) this.altitudeEl.textContent = altitude;
        if (this.tempEl) this.tempEl.textContent = temperature ?? 20;
        if (this.pressureEl) this.pressureEl.textContent = pressure;
        if (this.bridgeEl) this.bridgeEl.textContent = bridgeActivated ? 'ACTIVE' : 'LOCKED';
        if (this.shadowWarnEl) {
            this.shadowWarnEl.textContent = shadowNear ? 'Shadow: NEAR!' : 'Shadow: SAFE';
            this.shadowWarnEl.style.color = shadowNear ? '#ff6b35' : '#e8f4fc';
        }
    }
}
