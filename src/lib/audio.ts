// Browser-native Web Audio API soundscape, controllable Adhan chime synthesizer,
// and HTML5 Audio player for user-uploaded or verified licensed Adhan recordings.
// Zero external MP3 dependencies required to run; works offline with built-in synth or IndexedDB uploads.

import { getCustomAdhanBlob, type AdhanVoiceEntry } from './adhanCatalog';

export interface AmbientTrack {
  id: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  mode: 'warm-drone' | 'rain' | 'dawn-chord' | 'breeze';
}

export const AMBIENT_TRACKS: AmbientTrack[] = [
  { id: 'dawn-serenity', title: 'Dawn Courtyard', subtitle: 'Warm harmonic resonance', durationLabel: 'Live loop', mode: 'dawn-chord' },
  { id: 'gentle-rain', title: 'Quiet Rain', subtitle: 'Filtered soft rainfall', durationLabel: 'Live loop', mode: 'rain' },
  { id: 'desert-breeze', title: 'Evening Breeze', subtitle: 'Airy low-pass motion', durationLabel: 'Live loop', mode: 'breeze' },
  { id: 'deep-focus', title: 'Deep Focus Tone', subtitle: 'Low warm fifth interval', durationLabel: 'Live loop', mode: 'warm-drone' },
];

class RedoraAudioEngine {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private isPlaying = false;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Autoplay restriction handled by caller
      });
    }
    return this.ctx;
  }

  getContextState(): AudioContextState | 'unsupported' {
    if (typeof window === 'undefined') return 'unsupported';
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return 'unsupported';
    return this.ctx?.state ?? 'suspended';
  }

  async unlock(): Promise<boolean> {
    try {
      const ctx = this.ensureContext();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      return ctx.state === 'running';
    } catch {
      return false;
    }
  }

  stop() {
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // node already stopped
      }
    });
    this.activeNodes = [];
    this.gainNode = null;
    this.isPlaying = false;
  }

  setVolume(volume: number) {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)) * 0.16, this.ctx.currentTime, 0.08);
    }
  }

  playTrack(track: AmbientTrack, volume: number) {
    this.stop();
    const ctx = this.ensureContext();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.16), ctx.currentTime + 0.6);
    master.connect(ctx.destination);
    this.gainNode = master;
    this.activeNodes.push(master);

    if (track.mode === 'rain' || track.mode === 'breeze') {
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= track.mode === 'rain' ? 2.4 : 1.8;
      }
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = track.mode === 'rain' ? 920 : 380;

      source.connect(filter);
      filter.connect(master);
      source.start();
      this.activeNodes.push(source, filter);
    } else {
      const freqs = track.mode === 'dawn-chord' ? [220, 277.18, 329.63, 440] : [146.83, 220, 293.66];
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = track.mode === 'dawn-chord' ? 760 : 420;
      filter.connect(master);
      this.activeNodes.push(filter);

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const subGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        subGain.gain.value = 0.25 / freqs.length;
        osc.connect(subGain);
        subGain.connect(filter);
        osc.start();
        this.activeNodes.push(osc, subGain);
      });
    }

    this.isPlaying = true;
  }

  getPlayingState() {
    return this.isPlaying;
  }

  playFocusChime(volume = 0.5) {
    try {
      const ctx = this.ensureContext();
      if (ctx.state === 'suspended') return;
      const notes = [440, 554.37, 659.25];
      let t = ctx.currentTime + 0.04;
      notes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.015, volume * 0.1), t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.7);
        t += 0.22;
      });
    } catch {
      // Ignore audio errors when blocked
    }
  }

  /** Backward-compatible chime synthesis (delegated to adhanPlayer for stop/state control). */
  playAdhanChime(volume = 0.6) {
    void adhanPlayer.playSynth('chime-serene', volume);
  }
}

export const audioEngine = new RedoraAudioEngine();

export type AdhanPlaybackStatus = 'idle' | 'loading' | 'playing' | 'blocked' | 'error';

export interface AdhanPlaybackState {
  status: AdhanPlaybackStatus;
  voiceId: string | null;
  label: string | null;
  errorCode: string | null;
}

type AdhanListener = (state: AdhanPlaybackState) => void;

/**
 * Dedicated controllable Adhan player supporting:
 * - Built-in synthesized reminder tones (always offline, zero licensing risk)
 * - User-uploaded MP3/WAV/OGG/M4A files stored privately in IndexedDB
 * - Verified licensed HTTPS URLs (when added to adhanCatalog)
 * - Full play, stop, live volume, autoplay-block reporting, and state subscription
 */
class RedoraAdhanPlayer {
  private audioEl: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private synthCtx: AudioContext | null = null;
  private synthGain: GainNode | null = null;
  private synthNodes: AudioNode[] = [];
  private synthTimer: number | null = null;
  private currentVolume = 0.7;
  private playToken = 0;
  private state: AdhanPlaybackState = {
    status: 'idle',
    voiceId: null,
    label: null,
    errorCode: null,
  };
  private listeners = new Set<AdhanListener>();

  private emit(next: AdhanPlaybackState) {
    this.state = next;
    this.listeners.forEach((fn) => fn(next));
  }

  subscribe(fn: AdhanListener): () => void {
    this.listeners.add(fn);
    fn(this.state);
    return () => {
      this.listeners.delete(fn);
    };
  }

  getState(): AdhanPlaybackState {
    return this.state;
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
      this.audioEl.addEventListener('ended', () => {
        if (!this.audioEl?.getAttribute('src')) return;
        this.cleanupObjectUrl();
        this.emit({ status: 'idle', voiceId: null, label: null, errorCode: null });
      });
      this.audioEl.addEventListener('error', () => {
        // Ignore error events raised while clearing src on stop() or during fallback attempt
        if (!this.audioEl?.getAttribute('src') || this.state.status === 'idle' || this.state.status === 'loading') return;
        this.cleanupObjectUrl();
        this.emit({ status: 'error', voiceId: this.state.voiceId, label: this.state.label, errorCode: 'media_error' });
      });
    }
    return this.audioEl;
  }

  private ensureSynthContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.synthCtx) {
      this.synthCtx = new AudioCtx();
    }
    return this.synthCtx;
  }

  private cleanupObjectUrl() {
    if (this.activeObjectUrl && typeof URL !== 'undefined') {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
  }

  private stopSynthNodes() {
    if (this.synthTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.synthTimer);
      this.synthTimer = null;
    }
    this.synthNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // node already stopped
      }
    });
    this.synthNodes = [];
    this.synthGain = null;
  }

  stop() {
    this.playToken += 1;
    this.stopSynthNodes();
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
        this.audioEl.removeAttribute('src');
        this.audioEl.load();
      } catch {
        // ignore reset errors
      }
    }
    this.cleanupObjectUrl();
    if (this.state.status !== 'idle') {
      this.emit({ status: 'idle', voiceId: null, label: null, errorCode: null });
    }
  }

  setVolume(volume: number) {
    const safe = Math.max(0, Math.min(1, volume));
    this.currentVolume = safe;
    if (this.audioEl) {
      this.audioEl.volume = safe;
    }
    if (this.synthGain && this.synthCtx) {
      this.synthGain.gain.setTargetAtTime(Math.max(0.0001, safe * 0.2), this.synthCtx.currentTime, 0.05);
    }
  }

  /** Must be called from a direct user gesture (click/tap) to satisfy browser autoplay rules. */
  async unlock(): Promise<boolean> {
    let ok = false;
    try {
      const ctx = this.ensureSynthContext();
      if (ctx) {
        if (ctx.state === 'suspended') await ctx.resume();
        ok = ctx.state === 'running';
      }
    } catch {
      ok = false;
    }
    await audioEngine.unlock();
    return ok;
  }

  async playSynth(voiceId: 'chime-serene' | 'chime-soft-takbir', volume: number, label?: string): Promise<'playing' | 'blocked' | 'error'> {
    this.stop();
    const safeVol = Math.max(0, Math.min(1, volume));
    this.currentVolume = safeVol;
    const ctx = this.ensureSynthContext();
    if (!ctx) {
      this.emit({ status: 'error', voiceId, label: label ?? null, errorCode: 'unsupported' });
      return 'error';
    }
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
    } catch {
      this.emit({ status: 'blocked', voiceId, label: label ?? null, errorCode: 'autoplay_blocked' });
      return 'blocked';
    }
    if (ctx.state !== 'running') {
      this.emit({ status: 'blocked', voiceId, label: label ?? null, errorCode: 'autoplay_blocked' });
      return 'blocked';
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(Math.max(0.0001, safeVol * 0.2), ctx.currentTime);
    master.connect(ctx.destination);
    this.synthGain = master;
    this.synthNodes.push(master);

    const notes =
      voiceId === 'chime-soft-takbir'
        ? [
            { freq: 261.63, hold: 0.9, gap: 0.65 },
            { freq: 293.66, hold: 0.9, gap: 0.65 },
            { freq: 329.63, hold: 1.3, gap: 1.3 },
          ]
        : [
            { freq: 293.66, hold: 0.95, gap: 0.42 },
            { freq: 329.63, hold: 0.95, gap: 0.42 },
            { freq: 392.0, hold: 1.05, gap: 0.58 },
            { freq: 329.63, hold: 0.95, gap: 0.42 },
            { freq: 293.66, hold: 1.15, gap: 1.15 },
          ];

    let t = ctx.currentTime + 0.05;
    let totalDurationSec = 0.05;
    notes.forEach(({ freq, hold, gap }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.85, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + hold);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + hold + 0.05);
      this.synthNodes.push(osc, gain);
      t += gap;
      totalDurationSec += gap;
    });

    this.emit({ status: 'playing', voiceId, label: label ?? null, errorCode: null });
    this.synthTimer = window.setTimeout(() => {
      this.stopSynthNodes();
      this.emit({ status: 'idle', voiceId: null, label: null, errorCode: null });
    }, Math.ceil((totalDurationSec + 0.4) * 1000));
    return 'playing';
  }

  async playVoice(
    voice: AdhanVoiceEntry | undefined,
    volume: number,
    label?: string
  ): Promise<'playing' | 'blocked' | 'silent' | 'error'> {
    if (!voice || voice.sourceType === 'silent') {
      this.stop();
      return 'silent';
    }
    if (voice.sourceType === 'builtin-synth') {
      const id = voice.id === 'chime-soft-takbir' ? 'chime-soft-takbir' : 'chime-serene';
      return this.playSynth(id, volume, label ?? voice.nameEn);
    }

    this.stop();
    const myToken = this.playToken;
    const el = this.ensureAudioElement();
    if (!el) {
      this.emit({ status: 'error', voiceId: voice.id, label: label ?? voice.nameEn, errorCode: 'unsupported' });
      return 'error';
    }

    const displayLabel = label ?? voice.nameEn;
    this.emit({ status: 'loading', voiceId: voice.id, label: displayLabel, errorCode: null });

    try {
      const candidates: string[] = [];
      if (voice.sourceType === 'user-upload') {
        const blob = await getCustomAdhanBlob(voice.id);
        if (myToken !== this.playToken) return 'silent';
        if (!blob) {
          this.emit({ status: 'error', voiceId: voice.id, label: displayLabel, errorCode: 'missing_file' });
          return 'error';
        }
        const objUrl = URL.createObjectURL(blob);
        this.activeObjectUrl = objUrl;
        candidates.push(objUrl);
      } else if (voice.sourceType === 'verified-url') {
        if (voice.localUrl && (voice.localUrl.startsWith('./') || voice.localUrl.startsWith('/'))) {
          candidates.push(voice.localUrl);
        }
        if (voice.url && voice.url.startsWith('https://')) {
          candidates.push(voice.url);
        }
      }

      if (candidates.length === 0) {
        this.emit({ status: 'error', voiceId: voice.id, label: displayLabel, errorCode: 'no_source' });
        return 'error';
      }

      const safeVol = Math.max(0, Math.min(1, volume));
      el.volume = safeVol;

      let lastErr: unknown = null;
      for (const srcUrl of candidates) {
        if (myToken !== this.playToken) return 'silent';
        try {
          el.src = srcUrl;
          el.currentTime = 0;
          el.load();
          await el.play();
          if (myToken !== this.playToken) {
            el.pause();
            return 'silent';
          }
          this.emit({ status: 'playing', voiceId: voice.id, label: displayLabel, errorCode: null });
          return 'playing';
        } catch (attemptErr) {
          const errName = attemptErr instanceof Error ? attemptErr.name : '';
          if (myToken !== this.playToken || errName === 'AbortError') {
            return 'silent';
          }
          if (errName === 'NotAllowedError') {
            this.cleanupObjectUrl();
            this.emit({ status: 'blocked', voiceId: voice.id, label: displayLabel, errorCode: 'autoplay_blocked' });
            return 'blocked';
          }
          lastErr = attemptErr;
          // Continue to next candidate (e.g., HTTPS Public Domain fallback if local asset unavailable)
        }
      }

      this.cleanupObjectUrl();
      if (myToken !== this.playToken) return 'silent';
      const finalName = lastErr instanceof Error ? lastErr.name : '';
      this.emit({
        status: 'error',
        voiceId: voice.id,
        label: displayLabel,
        errorCode: finalName === 'NotSupportedError' ? 'unsupported' : 'source_unavailable',
      });
      return 'error';
    } catch (err) {
      if (myToken !== this.playToken) return 'silent';
      this.cleanupObjectUrl();
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError') {
        this.emit({ status: 'blocked', voiceId: voice.id, label: displayLabel, errorCode: 'autoplay_blocked' });
        return 'blocked';
      }
      this.emit({ status: 'error', voiceId: voice.id, label: displayLabel, errorCode: 'playback_failed' });
      return 'error';
    }
  }
}

export const adhanPlayer = new RedoraAdhanPlayer();
