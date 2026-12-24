import type { FloorMaterialKind } from "./astronaut-fsm.ts";
import type { RadioStationId } from "./radio-stations.ts";

/**
 * Motor de Áudio Espacial do Cosmos (100% Web Audio API pura — zero MP3 externos):
 * - 3 canais com volumes independentes (`fx`, `ambient`, `radio`) persistidos em localStorage
 * - Trilha sonora ambiente cósmica procedural (pads quentes + arpejo suave)
 * - Rádio da Nave com 4 estações de síntese educativa inspiradas em sonificações NASA
 * - Efeitos sonoros arcade para pulo, Jetpack, coleta de estrelas, dobra, pouso, decolagem e voz do Astro
 */

export type SoundChannel = "fx" | "ambient" | "radio";

export interface SoundVolumes {
  fx: number;
  ambient: number;
  radio: number;
}

const VOLUMES_STORAGE_KEY = "cosmos_sound_volumes_v1";

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0.7;
  return Math.min(1, Math.max(0, value));
}

class CosmosCartoonSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private musicActive = false;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private radioStation: RadioStationId | null = null;
  private radioTimer: number | null = null;
  private volumes: SoundVolumes = { fx: 0.8, ambient: 0.6, radio: 0.65 };
  private volumesLoaded = false;

  private loadVolumesOnce() {
    if (this.volumesLoaded || typeof window === "undefined") return;
    this.volumesLoaded = true;
    try {
      const raw = window.localStorage.getItem(VOLUMES_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SoundVolumes>;
      this.volumes = {
        fx: clamp01(parsed.fx ?? this.volumes.fx),
        ambient: clamp01(parsed.ambient ?? this.volumes.ambient),
        radio: clamp01(parsed.radio ?? this.volumes.radio),
      };
    } catch {
      // ignora armazenamento inválido
    }
  }

  getVolumes(): SoundVolumes {
    this.loadVolumesOnce();
    return { ...this.volumes };
  }

  setChannelVolume(channel: SoundChannel, value: number) {
    this.loadVolumesOnce();
    this.volumes = {
      ...this.volumes,
      [channel]: clamp01(value),
    };
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          VOLUMES_STORAGE_KEY,
          JSON.stringify(this.volumes)
        );
      } catch {
        // ignora erro de quota
      }
    }
  }

  setEnabled(on: boolean) {
    this.loadVolumesOnce();
    this.enabled = on;
    if (on) {
      this.ensureContext();
      this.startAmbientMusic();
    } else {
      this.stopAmbientMusic();
      this.stopRadioChannel();
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  isMusicPlaying(): boolean {
    return this.musicActive;
  }

  getActiveRadioStation(): RadioStationId | null {
    return this.radioStation;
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
    delaySec = 0,
    channel: SoundChannel = "fx"
  ) {
    if (!this.enabled) return;
    this.loadVolumesOnce();
    const vol = this.volumes[channel];
    if (vol <= 0.001) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(36, freqEnd),
      now + durationSec
    );

    const peak = Math.max(0.001, gainPeak * vol);
    gain.gain.setValueAtTime(0.0005, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + durationSec);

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
      this.loadVolumesOnce();
      const ambVol = this.volumes.ambient;
      if (ambVol <= 0.001) {
        this.musicStep += 1;
        return;
      }
      const c = this.ensureContext();
      if (!c) return;

      const chord = chords[this.musicStep % chords.length];
      const now = c.currentTime;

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
        g.gain.linearRampToValueAtTime(
          (idx === 0 ? 0.024 : 0.014) * ambVol,
          now + 0.9
        );
        g.gain.exponentialRampToValueAtTime(0.0004, now + 3.4);
        osc.connect(g);
        g.connect(filter);
        osc.start(now);
        osc.stop(now + 3.5);
      });

      const noteA = twinkles[(this.musicStep * 2) % twinkles.length];
      const noteB = twinkles[(this.musicStep * 2 + 3) % twinkles.length];
      this.tone(noteA, noteA * 1.002, 0.55, "sine", 0.022, 0.6, "ambient");
      this.tone(noteB, noteB * 1.002, 0.65, "sine", 0.018, 1.85, "ambient");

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

  startRadioChannel(stationId: RadioStationId) {
    if (typeof window === "undefined") return;
    this.stopRadioChannel();
    this.enabled = true;
    this.radioStation = stationId;

    if (stationId === "orbital-ambient") {
      this.startAmbientMusic();
      return;
    }

    const tick = () => {
      if (!this.enabled || this.radioStation !== stationId) return;
      if (stationId === "saturn-plasma") {
        this.tone(180, 420, 1.2, "sine", 0.055, 0, "radio");
        this.tone(360, 140, 1.1, "triangle", 0.035, 0.65, "radio");
      } else if (stationId === "vela-pulsar") {
        // Cadência inspirada nos 11,2 Hz do pulsar de Vela (período ~89 ms)
        this.tone(92, 62, 0.045, "triangle", 0.065, 0, "radio");
      } else if (stationId === "perseus-black-hole") {
        this.tone(53, 55, 1.8, "sine", 0.075, 0, "radio");
        this.tone(106, 104, 1.6, "triangle", 0.025, 0.1, "radio");
      }
    };

    const intervalMs =
      stationId === "vela-pulsar"
        ? 89
        : stationId === "saturn-plasma"
          ? 1850
          : 2000;

    tick();
    this.radioTimer = window.setInterval(tick, intervalMs);
  }

  stopRadioChannel() {
    this.radioStation = null;
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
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

  playFootstep(surface: FloorMaterialKind, sprinting = false) {
    const gain = sprinting ? 0.042 : 0.026;
    if (surface === "planet-regolith") {
      this.tone(110, 62, 0.075, "triangle", gain * 1.1, 0, "fx");
    } else if (surface === "greenhouse-grate") {
      this.tone(310, 165, 0.055, "square", gain * 0.45, 0, "fx");
    } else if (surface === "hangar-steel") {
      this.tone(185, 92, 0.065, "sawtooth", gain * 0.42, 0, "fx");
    } else if (surface === "plaza-ring") {
      this.tone(260, 150, 0.06, "sine", gain * 0.85, 0, "fx");
    } else {
      this.tone(170, 96, 0.052, "triangle", gain * 0.72, 0, "fx");
    }
  }

  playEmoteWave() {
    this.tone(440, 587.33, 0.11, "sine", 0.05, 0, "fx");
    this.tone(587.33, 783.99, 0.14, "sine", 0.045, 0.09, "fx");
  }
}

export const cosmosSound = new CosmosCartoonSoundEngine();
