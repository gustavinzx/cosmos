/**
 * Sintetizador de efeitos sonoros estilo desenho animado / jogo espacial
 * usando Web Audio API pura (zero arquivos MP3/WAV externos).
 */

class CosmosCartoonSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;

  setEnabled(on: boolean) {
    this.enabled = on;
    if (on) {
      this.ensureContext();
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return null;
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = "triangle",
    gainPeak = 0.08,
    delaySec = 0
  ) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, freqEnd),
      now + durationSec
    );

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playJump() {
    this.tone(240, 560, 0.16, "triangle", 0.09);
  }

  playJetpackPuff() {
    this.tone(160, 290, 0.08, "sawtooth", 0.03);
  }

  playStarCollect() {
    this.tone(523.25, 523.25, 0.09, "triangle", 0.1, 0);
    this.tone(659.25, 659.25, 0.09, "triangle", 0.1, 0.07);
    this.tone(783.99, 783.99, 0.1, "triangle", 0.1, 0.14);
    this.tone(1046.5, 1180, 0.24, "sine", 0.11, 0.21);
  }

  playZeroGToggle(on: boolean) {
    if (on) {
      this.tone(220, 660, 0.28, "sine", 0.09);
    } else {
      this.tone(620, 180, 0.24, "sine", 0.09);
    }
  }

  playRocketLaunch() {
    this.tone(140, 740, 0.45, "sawtooth", 0.07);
    this.tone(420, 960, 0.3, "triangle", 0.07, 0.15);
  }

  playWarpLaunch() {
    this.tone(180, 980, 0.55, "sine", 0.1);
    this.tone(260, 1240, 0.5, "triangle", 0.07, 0.08);
  }

  playSpaceArpeggio() {
    const notes = [392, 493.88, 587.33, 783.99, 659.25, 783.99, 987.77];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.01, 0.14, "triangle", 0.08, i * 0.085);
    });
  }

  playUiClick() {
    this.tone(440, 620, 0.07, "triangle", 0.06);
  }

  playSolarAlert() {
    this.tone(540, 390, 0.18, "square", 0.05, 0);
    this.tone(540, 390, 0.18, "square", 0.05, 0.22);
  }

  playBlackHolePulse() {
    this.tone(180, 58, 0.48, "sine", 0.11, 0);
    this.tone(92, 340, 0.34, "triangle", 0.07, 0.16);
  }

  playScannerBeep() {
    this.tone(720, 960, 0.1, "sine", 0.07, 0);
    this.tone(960, 1280, 0.14, "sine", 0.07, 0.11);
  }

  playGoldenRecordChime() {
    const chord = [440, 554.37, 659.25, 880];
    chord.forEach((f, idx) => {
      this.tone(f, f * 1.005, 0.38, "sine", 0.06, idx * 0.07);
    });
  }

  playSpeedRingBoost() {
    this.tone(320, 880, 0.22, "triangle", 0.09, 0);
    this.tone(520, 1320, 0.24, "sine", 0.08, 0.06);
  }

  playLandingTouchdown() {
    this.tone(360, 110, 0.34, "sawtooth", 0.06, 0);
    this.tone(180, 95, 0.22, "triangle", 0.09, 0.24);
    this.tone(523.25, 783.99, 0.2, "sine", 0.08, 0.38);
  }

  playTakeoffBlast() {
    this.tone(110, 420, 0.48, "sawtooth", 0.075, 0);
    this.tone(240, 880, 0.42, "triangle", 0.08, 0.12);
    this.tone(587.33, 1174.66, 0.28, "sine", 0.08, 0.28);
  }

  playSectorWarp() {
    this.tone(220, 1120, 0.42, "sine", 0.09, 0);
    this.tone(330, 1480, 0.36, "triangle", 0.07, 0.08);
  }
}

export const cosmosSound = new CosmosCartoonSoundEngine();
