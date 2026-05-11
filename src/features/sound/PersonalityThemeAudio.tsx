import { createEffect, onCleanup } from 'solid-js';
import type { Personality } from '../../types/abti';
import { playPersonalityTheme, preloadPersonalitySound, stopPersonalityTheme } from './audioEngine';
import { useSound } from './SoundProvider';

export function PersonalityThemeAudio(props: { personality: Personality }) {
  const sound = useSound();

  createEffect(() => {
    const personality = props.personality;
    preloadPersonalitySound(personality, sound.soundEnabled() ? 'auto' : 'metadata');
    if (sound.soundEnabled()) {
      void playPersonalityTheme(personality);
    }
  });

  onCleanup(() => stopPersonalityTheme());

  return null;
}
