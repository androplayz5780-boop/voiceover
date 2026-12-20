import type { AudioProfile, DemoReel } from '../data/portfolioData';

type TickCallback = (currentSec: number, bars: number[]) => void;
type EndCallback = () => void;

class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private activeNodes: AudioNode[] = [];
  private activeTimers: number[] = [];
  private rafId: number | null = null;

  private isPlaying = false;
  private currentDuration = 30;
  private startPerfTime = 0;
  private baseOffsetSec = 0;
  private volume = 0.75;
  private voiceNarrationEnabled = false;
  private freqBuffer: Uint8Array<ArrayBuffer> | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqBuffer = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.03);
    }
  }

  public setVoiceNarration(enabled: boolean): void {
    this.voiceNarrationEnabled = enabled;
    if (!enabled) {
      this.cancelSpeech();
    }
  }

  private cancelSpeech(): void {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore if speechSynthesis is restricted in sandboxed browser
    }
  }

  private speakCue(text: string, pitch: number, rate: number): void {
    if (!this.voiceNarrationEnabled) return;
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = pitch;
      utterance.rate = rate;
      utterance.volume = Math.min(1, this.volume + 0.15);
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.startsWith('en') && /daniel|ryan|george|alex|david|google uk english male/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (preferred) {
        utterance.voice = preferred;
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech synthesis is progressive enhancement; studio bed always plays
    }
  }

  private stopAudioNodes(): void {
    for (const timer of this.activeTimers) {
      window.clearInterval(timer);
      window.clearTimeout(timer);
    }
    this.activeTimers = [];

    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Node already stopped
      }
    }
    this.activeNodes = [];
  }

  private scheduleStudioBed(profile: AudioProfile): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;

    // Warm studio pad + profile-specific musical bed
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.setValueAtTime(
      profile === 'character' ? 420 : profile === 'narration' ? 520 : 780,
      now
    );
    padFilter.connect(this.masterGain);
    this.activeNodes.push(padFilter);

    const chordMap: Record<AudioProfile, number[]> = {
      commercial: [110, 164.81, 220, 277.18], // A major 7 warm broadcast bed
      character: [73.42, 110, 146.83, 174.61], // D minor cinematic sub tension
      narration: [98, 146.83, 196, 246.94], // G major9 open documentary bed
      social: [130.81, 196, 246.94, 329.63], // C major7 crisp modern groove
    };

    const freqs = chordMap[profile];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.055, now + 0.35);

      osc.connect(gain);
      gain.connect(padFilter);
      osc.start(now);
      this.activeNodes.push(osc, gain);
    });

    // Rhythmic cadence pulse simulating spoken phrase dynamics & broadcast score
    const pulseMs = profile === 'social' ? 380 : profile === 'character' ? 520 : profile === 'commercial' ? 620 : 880;
    const pulseTimer = window.setInterval(() => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const pulseOsc = this.ctx.createOscillator();
      const pulseFilter = this.ctx.createBiquadFilter();
      const pulseGain = this.ctx.createGain();

      const scale = chordMap[profile];
      const note = scale[Math.floor(Math.random() * scale.length)] * (profile === 'social' ? 2 : 1);

      pulseOsc.type = profile === 'character' ? 'sawtooth' : 'triangle';
      pulseOsc.frequency.setValueAtTime(note, t);

      pulseFilter.type = 'bandpass';
      pulseFilter.frequency.setValueAtTime(profile === 'narration' ? 420 : 860, t);
      pulseFilter.Q.setValueAtTime(2.2, t);

      pulseGain.gain.setValueAtTime(0.0001, t);
      pulseGain.gain.linearRampToValueAtTime(profile === 'narration' ? 0.05 : 0.085, t + 0.04);
      pulseGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

      pulseOsc.connect(pulseFilter);
      pulseFilter.connect(pulseGain);
      pulseGain.connect(this.masterGain);

      pulseOsc.start(t);
      pulseOsc.stop(t + 0.3);
    }, pulseMs);

    this.activeTimers.push(pulseTimer);
  }

  public start(
    reel: DemoReel,
    offsetSec: number,
    onTick: TickCallback,
    onEnd: EndCallback
  ): void {
    this.stop();
    this.isPlaying = true;
    this.currentDuration = reel.durationSec;
    this.baseOffsetSec = Math.max(0, Math.min(offsetSec, reel.durationSec));
    this.startPerfTime = performance.now();

    this.scheduleStudioBed(reel.audioProfile);

    // Trigger spoken cues if user enabled browser TTS preview
    if (this.voiceNarrationEnabled) {
      const currentCue =
        reel.script.find((c) => this.baseOffsetSec >= c.startSec && this.baseOffsetSec < c.endSec) ||
        reel.script[0];
      if (currentCue) {
        this.speakCue(currentCue.line, reel.speechPitch, reel.speechRate);
      }
    }

    let lastCueStart = -1;
    const tick = () => {
      if (!this.isPlaying) return;
      const elapsed = (performance.now() - this.startPerfTime) / 1000;
      const currentSec = this.baseOffsetSec + elapsed;

      if (this.voiceNarrationEnabled) {
        const cue = reel.script.find((c) => currentSec >= c.startSec && currentSec < c.endSec);
        if (cue && cue.startSec !== lastCueStart && elapsed > 0.25) {
          lastCueStart = cue.startSec;
          this.speakCue(cue.line, reel.speechPitch, reel.speechRate);
        }
      }

      if (currentSec >= this.currentDuration) {
        this.stop();
        onTick(this.currentDuration, new Array(24).fill(0.08));
        onEnd();
        return;
      }

      onTick(currentSec, this.readFrequencyBars(24));
      this.rafId = window.requestAnimationFrame(tick);
    };

    this.rafId = window.requestAnimationFrame(tick);
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.stopAudioNodes();
    this.cancelSpeech();
  }

  private readFrequencyBars(count: number): number[] {
    if (!this.analyser || !this.freqBuffer) {
      return new Array(count).fill(0.12);
    }
    this.analyser.getByteFrequencyData(this.freqBuffer);
    const out: number[] = [];
    const step = Math.max(1, Math.floor(this.freqBuffer.length / count));
    for (let i = 0; i < count; i++) {
      const raw = this.freqBuffer[Math.min(this.freqBuffer.length - 1, i * step)] / 255;
      out.push(Math.max(0.08, Math.min(1, raw * 1.15)));
    }
    return out;
  }
}

export const studioAudio = new StudioAudioEngine();

export async function downloadWavSample(reel: DemoReel): Promise<void> {
  const sampleRate = 48000;
  const duration = 4; // 4-second studio slate & tone preview WAV
  const OfflineCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;

  if (!OfflineCtx) return;

  const offline = new OfflineCtx(1, sampleRate * duration, sampleRate);
  const gain = offline.createGain();
  gain.connect(offline.destination);

  const rootFreq =
    reel.audioProfile === 'commercial'
      ? 110
      : reel.audioProfile === 'character'
      ? 73.42
      : reel.audioProfile === 'narration'
      ? 98
      : 130.81;

  [1, 1.5, 2].forEach((mult, i) => {
    const osc = offline.createOscillator();
    const oscGain = offline.createGain();
    osc.type = i === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(rootFreq * mult, 0);
    oscGain.gain.setValueAtTime(0.001, 0);
    oscGain.gain.linearRampToValueAtTime(0.15 / (i + 1), 0.25);
    oscGain.gain.linearRampToValueAtTime(0.0001, duration - 0.1);
    osc.connect(oscGain);
    oscGain.connect(gain);
    osc.start(0);
    osc.stop(duration);
  });

  const buffer = await offline.startRendering();
  const wavBlob = encodeMonoWav16Bit(buffer.getChannelData(0), sampleRate);
  const url = URL.createObjectURL(wavBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `zaid_19y_${reel.id}_48khz.wav`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function encodeMonoWav16Bit(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export function formatTimecode(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}
