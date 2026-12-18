/**
 * Motor de Áudio Espacial do Cosmos (100% Web Audio API pura — zero MP3 externos):
 * - Trilha sonora ambiente cósmica procedural (pads quentes + arpejo suave de estrelas)
 * - Efeitos sonoros arcade para pulo, Jetpack, coleta de estrelas, dobra, pouso, decolagem e voz do Astro
 */

class CosmosCartoonSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private musicActive = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  setEnabled(on: boolean) {
    this.enabled = on;
    if (on) {
      this.ensureContext();
      this.startAmbientMusic();
    } else {
      this.stopAmbientMusic();
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  isMusicPlaying(): boolean {
    return this.musicActive;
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

    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.03);
  }

  /**
   * Trilha sonora espacial suave estilo Outer Wilds × Kurzgesagt (acordes espaciais + sininhos).
   */
  startAmbientMusic() {
    if (typeof window === "undefined" || !this.enabled || this.musicActive) {
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.musicActive = true;

    const chords = [
      [146.83, 220.0, 277.18, 329.63], // Dmaj7
      [123.47, 185.0, 220.0, 293.66], // Bm7
      [98.0, 146.83, 196.0, 246.94], // Gmaj7
      [110.0, 164.81, 220.0, 277.18], // A6
    ];
    const twinkles = [587.33, 659.25, 739.99, 880.0, 1108.73, 987.77];

    const playBar = () => {
      if (!this.enabled || !this.musicActive) return;
      const c = this.ensureContext();
      if (!c) return;

      const chord = chords[this.musicStep % chords.length];
      const now = c.currentTime;

      // Pad quente filtrado (lowpass suave)
      const filter = c.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(680, now);
      filter.connect(c.destination);

      chord.forEach((freq, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0005, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.024 : 0.014, now + 0.9);
        g.gain.exponentialRampToValueAtTime(0.0004, now + 3.4);
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        osc.stop(now + 3.5);
      });

      // Estrelinhas musicais delicadas no compasso
      const noteA = twinkles[(this.musicStep * 2) % twinkles.length];
      const noteB = twinkles[(this.musicStep * 2 + 3) % twinkles.length];
      this.tone(noteA, noteA * 1.002, 0.55, "sine", 0.022, 0.6);
      this.tone(noteB, noteB * 1.002, 0.65, "sine", 0.018, 1.85);

      this.musicStep += 1;
    };

    playBar();
    this.musicTimer = window.setInterval(playBar, 3200);
  }

  stopAmbientMusic() {
    this.musicActive = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playAstroVoiceBlip(stepIndex = 0) {
    const base = 360 + (stepIndex % 4) * 55;
    this.tone(base, base * 1.24, 0.09, "triangle", 0.065, 0);
    this.tone(base * 1.18, base * 1.42, 0.1, "sine", 0.055, 0.08);
  }

  playJump() {
    this.tone(240, 560, 0.16, "triangle", 0.08);
  }

  playJetpackPuff() {
    this.tone(160, 290, 0.08, "sawtooth", 0.025);
  }

  playStarCollect() {
    this.tone(523.25, 523.25, 0.09, "triangle", 0.09, 0);
    this.tone(659.25, 659.25, 0.09, "triangle", 0.09, 0.07);
    this.tone(783.99, 783.99, 0.1, "triangle", 0.09, 0.14);
    this.tone(1046.5, 1180, 0.24, "sine", 0.1, 0.21);
  }

  playZeroGToggle(on: boolean) {
    if (on) {
      this.tone(220, 660, 0.28, "sine", 0.08);
    } else {
      this.tone(620, 180, 0.24, "sine", 0.08);
    }
  }

  playRocketLaunch() {
    this.tone(140, 740, 0.45, "sawtooth", 0.065);
    this.tone(420, 960, 0.3, "triangle", 0.065, 0.15);
  }

  playWarpLaunch() {
    this.tone(180, 980, 0.55, "sine", 0.09);
    this.tone(260, 1240, 0.5, "triangle", 0.065, 0.08);
  }

  playSpaceArpeggio() {
    const notes = [392, 493.88, 587.33, 783.99, 659.25, 783.99, 987.77];
    notes.forEach((n, i) => {
      this.tone(n, n * 1.01, 0.14, "triangle", 0.075, i * 0.085);
    });
  }

  playUiClick() {
    this.tone(440, 620, 0.065, "triangle", 0.055);
  }

  playSolarAlert() {
    this.tone(540, 390, 0.18, "square", 0.045, 0);
    this.tone(540, 390, 0.18, "square", 0.045, 0.22);
  }

  playBlackHolePulse() {
    this.tone(180, 58, 0.48, "sine", 0.1, 0);
    this.tone(92, 340, 0.34, "triangle", 0.065, 0.16);
  }

  playScannerBeep() {
    this.tone(720, 960, 0.1, "sine", 0.065, 0);
    this.tone(960, 1280, 0.14, "sine", 0.065, 0.11);
  }

  playGoldenRecordChime() {
    const chord = [440, 554.37, 659.25, 880];
    chord.forEach((f, idx) => {
      this.tone(f, f * 1.005, 0.38, "sine", 0.055, idx * 0.07);
    });
  }

  playSpeedRingBoost() {
    this.tone(320, 880, 0.22, "triangle", 0.085, 0);
    this.tone(520, 1320, 0.24, "sine", 0.075, 0.06);
  }

  playLandingTouchdown() {
    this.tone(360, 110, 0.34, "sawtooth", 0.055, 0);
    this.tone(180, 95, 0.22, "triangle", 0.085, 0.24);
    this.tone(523.25, 783.99, 0.2, "sine", 0.075, 0.38);
  }

  playTakeoffBlast() {
    this.tone(110, 420, 0.48, "sawtooth", 0.07, 0);
    this.tone(240, 880, 0.42, "triangle", 0.075, 0.12);
    this.tone(587.33, 1174.66, 0.28, "sine", 0.075, 0.28);
  }

  playSectorWarp() {
    this.tone(220, 1120, 0.42, "sine", 0.085, 0);
    this.tone(330, 1480, 0.36, "triangle", 0.065, 0.08);
  }
}

export const cosmosSound = new CosmosCartoonSoundEngine();
