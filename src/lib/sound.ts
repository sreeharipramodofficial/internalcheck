// Gentle synthesized Web Audio API sound effects for Internal Check 2D quests.

let audioCtx: AudioContext | null = null;
let muted = false;

export function isSoundMuted(): boolean {
  return muted;
}

export function setSoundMuted(next: boolean): void {
  muted = next;
}

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const soundFx = {
  tap() {
    playTone(520, 0.07, 'triangle', 0.06, 0, 420);
  },
  place() {
    playTone(440, 0.09, 'sine', 0.07, 0, 620);
  },
  success() {
    playTone(523.25, 0.12, 'triangle', 0.08, 0);
    playTone(659.25, 0.12, 'triangle', 0.08, 0.07);
    playTone(783.99, 0.18, 'triangle', 0.09, 0.14);
  },
  stamp() {
    playTone(170, 0.14, 'square', 0.06, 0, 65);
    playTone(340, 0.08, 'triangle', 0.05, 0.04, 180);
  },
  error() {
    playTone(230, 0.14, 'sawtooth', 0.045, 0, 165);
  },
  chime() {
    playTone(660, 0.16, 'sine', 0.07, 0);
    playTone(880, 0.24, 'sine', 0.07, 0.08);
  },
  levelComplete() {
    playTone(523.25, 0.14, 'triangle', 0.08, 0);
    playTone(659.25, 0.14, 'triangle', 0.08, 0.09);
    playTone(783.99, 0.16, 'triangle', 0.08, 0.18);
    playTone(1046.5, 0.34, 'triangle', 0.1, 0.27);
  },
};
