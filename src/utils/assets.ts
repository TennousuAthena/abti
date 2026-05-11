import type { Personality } from '../types/abti';

export function getCharacterAsset(personality: Personality) {
  return personality.assets?.svg || `/assets/characters/${personality.sourceFile}`;
}
