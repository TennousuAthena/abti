import type { Personality } from '../../types/abti';

export interface AudioAnalysis {
  energy: number;
  bass: number;
  mid: number;
  treble: number;
  beat: boolean;
  isPlaying: boolean;
}

type AnalysisListener = (analysis: AudioAnalysis) => void;
type PreloadMode = 'metadata' | 'auto';

type BrowserAudioContext = AudioContext & {
  createMediaElementSource(mediaElement: HTMLMediaElement): MediaElementAudioSourceNode;
};

const silentAnalysis: AudioAnalysis = {
  energy: 0,
  bass: 0,
  mid: 0,
  treble: 0,
  beat: false,
  isPlaying: false,
};

const listeners = new Set<AnalysisListener>();
const preloadCache = new Map<string, HTMLAudioElement>();
let themeAudio: HTMLAudioElement | undefined;
let audioContext: BrowserAudioContext | undefined;
let analyser: AnalyserNode | undefined;
let sourceNode: MediaElementAudioSourceNode | undefined;
let frequencyData: Uint8Array<ArrayBuffer> | undefined;
let currentSrc = '';
let analysisFrame = 0;
let fadeFrame = 0;
let bassAverage = 0;
let lastBeatAt = 0;

function emitAnalysis(analysis: AudioAnalysis) {
  listeners.forEach((listener) => listener(analysis));
}

function getSoundSrc(personality: Personality | undefined) {
  return personality?.assets?.sound;
}

function createAudio(src?: string) {
  if (typeof Audio === 'undefined') {
    return undefined;
  }
  const audio = new Audio(src);
  audio.preload = 'metadata';
  return audio;
}

function canCallMediaLoad() {
  return typeof navigator === 'undefined' || !navigator.userAgent.toLowerCase().includes('jsdom');
}

function ensureAudio() {
  themeAudio ??= createAudio();
  return themeAudio;
}

function getAudioContext() {
  if (typeof window === 'undefined') {
    return undefined;
  }
  const AudioContextCtor =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) {
    return undefined;
  }
  audioContext ??= new AudioContextCtor() as BrowserAudioContext;
  return audioContext;
}

function ensureAnalyser(audio: HTMLAudioElement) {
  const context = getAudioContext();
  if (!context) {
    return undefined;
  }
  if (!sourceNode) {
    sourceNode = context.createMediaElementSource(audio);
    analyser = context.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.72;
    sourceNode.connect(analyser);
    analyser.connect(context.destination);
    frequencyData = new Uint8Array(analyser.frequencyBinCount);
  }
  return analyser;
}

function averageRange(data: Uint8Array, start: number, end: number) {
  const safeEnd = Math.min(end, data.length);
  if (safeEnd <= start) {
    return 0;
  }
  let total = 0;
  for (let index = start; index < safeEnd; index += 1) {
    total += data[index];
  }
  return total / (safeEnd - start) / 255;
}

function startAnalysisLoop() {
  if (analysisFrame || !analyser || !frequencyData) {
    return;
  }

  const tick = () => {
    const audio = themeAudio;
    if (!audio || audio.paused || audio.ended || !analyser || !frequencyData) {
      analysisFrame = 0;
      emitAnalysis(silentAnalysis);
      return;
    }

    analyser.getByteFrequencyData(frequencyData);
    const energy = averageRange(frequencyData, 0, frequencyData.length);
    const bass = averageRange(frequencyData, 0, 10);
    const mid = averageRange(frequencyData, 10, 42);
    const treble = averageRange(frequencyData, 42, frequencyData.length);
    const now = performance.now();
    bassAverage = bassAverage * 0.9 + bass * 0.1;
    const beat = bass > Math.max(0.18, bassAverage * 1.34) && now - lastBeatAt > 190;
    if (beat) {
      lastBeatAt = now;
    }

    emitAnalysis({ energy, bass, mid, treble, beat, isPlaying: true });
    analysisFrame = window.requestAnimationFrame(tick);
  };

  analysisFrame = window.requestAnimationFrame(tick);
}

function stopAnalysisLoop() {
  if (analysisFrame) {
    window.cancelAnimationFrame(analysisFrame);
    analysisFrame = 0;
  }
  emitAnalysis(silentAnalysis);
}

function fadeTo(audio: HTMLAudioElement, volume: number, duration = 420, onComplete?: () => void) {
  if (typeof window === 'undefined') {
    audio.volume = volume;
    onComplete?.();
    return;
  }
  if (fadeFrame) {
    window.cancelAnimationFrame(fadeFrame);
  }
  const start = audio.volume;
  const startedAt = performance.now();
  const animate = (now: number) => {
    const progress = Math.min(1, (now - startedAt) / duration);
    audio.volume = start + (volume - start) * progress;
    if (progress < 1) {
      fadeFrame = window.requestAnimationFrame(animate);
      return;
    }
    fadeFrame = 0;
    onComplete?.();
  };
  fadeFrame = window.requestAnimationFrame(animate);
}

export function preloadPersonalitySound(personality: Personality | undefined, mode: PreloadMode = 'metadata') {
  const src = getSoundSrc(personality);
  if (!src || typeof Audio === 'undefined') {
    return;
  }
  const existing = preloadCache.get(src);
  if (existing) {
    if (mode === 'auto' && existing.preload !== 'auto') {
      existing.preload = 'auto';
      if (!canCallMediaLoad()) {
        return;
      }
      try {
        existing.load();
      } catch {
        return;
      }
    }
    return;
  }

  const audio = createAudio(src);
  if (!audio) {
    return;
  }
  audio.preload = mode;
  preloadCache.set(src, audio);
  if (!canCallMediaLoad()) {
    return;
  }
  try {
    audio.load();
  } catch {
    return;
  }
}

export async function resumeSoundEngine() {
  const context = getAudioContext();
  if (context?.state === 'suspended') {
    await context.resume().catch(() => undefined);
  }
}

export async function playPersonalityTheme(personality: Personality | undefined) {
  const src = getSoundSrc(personality);
  const audio = ensureAudio();
  if (!src || !audio) {
    stopPersonalityTheme(false);
    return false;
  }

  preloadPersonalitySound(personality, 'auto');
  ensureAnalyser(audio);
  await resumeSoundEngine();

  if (currentSrc !== src) {
    currentSrc = src;
    audio.pause();
    audio.src = src;
    audio.currentTime = 0;
    audio.volume = 0;
    audio.preload = 'auto';
  }

  audio.loop = true;
  try {
    await audio.play();
    fadeTo(audio, 0.68, 520);
    startAnalysisLoop();
    return true;
  } catch {
    emitAnalysis(silentAnalysis);
    return false;
  }
}

export function stopPersonalityTheme(fade = true) {
  const audio = themeAudio;
  if (!audio) {
    stopAnalysisLoop();
    return;
  }

  const finish = () => {
    audio.pause();
    stopAnalysisLoop();
  };

  if (fade && !audio.paused) {
    fadeTo(audio, 0, 360, finish);
    return;
  }
  audio.volume = 0;
  finish();
}

export function subscribeAudioAnalysis(listener: AnalysisListener) {
  listeners.add(listener);
  listener(silentAnalysis);
  return () => {
    listeners.delete(listener);
  };
}
