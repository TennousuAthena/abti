import type { AbtiSessionState, ScoreResult } from '../types/abti';

export const storageKeys = {
  session: 'abti:v1:session',
  lastResult: 'abti:v1:last-result',
  resultHistory: 'abti:v1:result-history',
  soundEnabled: 'abti:v1:sound-enabled',
  soundPromptSeen: 'abti:v1:sound-prompt-seen',
} as const;

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function readJson<T>(key: string): T | undefined {
  if (!canUseStorage()) {
    return undefined;
  }

  const raw = window.localStorage.getItem(key);
  if (!raw) {
    return undefined;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    window.localStorage.removeItem(key);
    return undefined;
  }
}

export function writeJson<T>(key: string, value: T) {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function clearStorageKey(key: string) {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.removeItem(key);
}

export function readSession() {
  return readJson<AbtiSessionState>(storageKeys.session);
}

export function writeSession(session: AbtiSessionState) {
  writeJson(storageKeys.session, session);
}

export function readLastResult() {
  return readJson<ScoreResult>(storageKeys.lastResult);
}

export function writeResult(result: ScoreResult) {
  writeJson(storageKeys.lastResult, result);
  const history = readJson<ScoreResult[]>(storageKeys.resultHistory) ?? [];
  writeJson(storageKeys.resultHistory, [result, ...history.filter((item) => item.id !== result.id)].slice(0, 10));
}

export function readSoundEnabled() {
  if (!canUseStorage()) {
    return false;
  }
  return window.localStorage.getItem(storageKeys.soundEnabled) === 'true';
}

export function writeSoundEnabled(enabled: boolean) {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(storageKeys.soundEnabled, enabled ? 'true' : 'false');
}

export function readSoundPromptSeen() {
  if (!canUseStorage()) {
    return false;
  }
  return window.localStorage.getItem(storageKeys.soundPromptSeen) === 'true';
}

export function writeSoundPromptSeen(seen: boolean) {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(storageKeys.soundPromptSeen, seen ? 'true' : 'false');
}
