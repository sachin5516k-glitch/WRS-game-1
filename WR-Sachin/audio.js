export class AudioManager {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.volume = 0.35;
    }

    init() {
        if (!this.ctx && typeof window !== 'undefined') {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
    }

    playTone(freq, duration = 0.12, type = 'sine') {
        if (this.muted) return;
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playJump() { this.playTone(360, 0.12, 'square'); }
    playBoil() { this.playTone(520, 0.2, 'triangle'); }
    playBridge() { this.playTone(660, 0.25, 'sine'); }
    playWarning() { this.playTone(220, 0.15, 'sawtooth'); }
    playGameOver() { this.playTone(140, 0.35, 'sawtooth'); }
    playVictory() {
        this.playTone(523, 0.12, 'sine');
        setTimeout(() => this.playTone(659, 0.12, 'sine'), 120);
        setTimeout(() => this.playTone(784, 0.25, 'sine'), 240);
    }

    setMuted(muted) { this.muted = muted; }
    setVolume(vol) { this.volume = Math.max(0, Math.min(1, vol)); }
}
