import { createContext, createEffect, createSignal, onMount, useContext, type JSX } from 'solid-js';
import {
  readSoundEnabled,
  readSoundPromptSeen,
  writeSoundEnabled,
  writeSoundPromptSeen,
} from '../../utils/storage';
import { resumeSoundEngine, stopPersonalityTheme } from './audioEngine';

interface SoundContextValue {
  soundEnabled: () => boolean;
  soundPromptSeen: () => boolean;
  enableSound: () => Promise<void>;
  disableSound: () => void;
  toggleSound: () => Promise<void>;
  dismissSoundPrompt: () => void;
}

const SoundContext = createContext<SoundContextValue>();

export function SoundProvider(props: { children?: JSX.Element }) {
  const [soundEnabled, setSoundEnabled] = createSignal(false);
  const [soundPromptSeen, setSoundPromptSeen] = createSignal(false);

  onMount(() => {
    setSoundEnabled(readSoundEnabled());
    setSoundPromptSeen(readSoundPromptSeen());
  });

  const markPromptSeen = () => {
    setSoundPromptSeen(true);
    writeSoundPromptSeen(true);
  };

  const enableSound = async () => {
    markPromptSeen();
    setSoundEnabled(true);
    writeSoundEnabled(true);
    await resumeSoundEngine();
  };

  const disableSound = () => {
    setSoundEnabled(false);
    writeSoundEnabled(false);
    stopPersonalityTheme();
  };

  const toggleSound = async () => {
    if (soundEnabled()) {
      disableSound();
      return;
    }
    await enableSound();
  };

  const dismissSoundPrompt = () => {
    markPromptSeen();
  };

  createEffect(() => {
    if (!soundEnabled()) {
      stopPersonalityTheme();
    }
  });

  return (
    <SoundContext.Provider
      value={{ soundEnabled, soundPromptSeen, enableSound, disableSound, toggleSound, dismissSoundPrompt }}
    >
      {props.children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used within SoundProvider');
  }
  return context;
}
