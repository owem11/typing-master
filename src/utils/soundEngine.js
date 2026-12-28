// Zero-asset Web Audio API synthesizer for subtle, muted keystroke feedback.

let audioCtx = null;
let noiseBuffer = null;

const ensureContext = () => {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay resume errors until next user gesture
    });
  }
  if (!noiseBuffer) {
    const sampleCount = Math.floor(audioCtx.sampleRate * 0.04);
    noiseBuffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      channelData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.28));
    }
  }
  return audioCtx;
};

export const unlockAudio = () => {
  ensureContext();
};

export const playKeySound = (kind = 'key') => {
  const ctx = ensureContext();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;

  // Soft body oscillator ("thock" profile)
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = 'lowpass';

  if (kind === 'error') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.045);
    filter.frequency.setValueAtTime(520, now);
    oscGain.gain.setValueAtTime(0.055, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  } else if (kind === 'space' || kind === 'backspace') {
    const baseFreq = kind === 'space' ? 140 : 122;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.055);
    filter.frequency.setValueAtTime(420, now);
    oscGain.gain.setValueAtTime(0.065, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  } else {
    const jitter = 0.94 + Math.random() * 0.12;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210 * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(88 * jitter, now + 0.038);
    filter.frequency.setValueAtTime(720, now);
    oscGain.gain.setValueAtTime(0.045, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
  }

  osc.connect(filter);
  filter.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.065);

  // Ultra-quiet filtered transient click for tactile texture
  if (noiseBuffer) {
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(kind === 'error' ? 750 : 1450, now);
    noiseFilter.Q.setValueAtTime(1.1, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(kind === 'error' ? 0.018 : 0.012, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.04);
  }
};
