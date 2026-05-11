import { For } from 'solid-js';
import type { Personality } from '../../types/abti';
import { getCharacterAsset } from '../../utils/assets';
import { pulseElement, prefersReducedMotion } from '../../utils/motion';

const stageLayout = [
  { x: 48, y: 18, size: 24, z: 7, rotate: -1 },
  { x: 66, y: 17, size: 21, z: 6, rotate: 2 },
  { x: 35, y: 29, size: 20, z: 6, rotate: -5 },
  { x: 77, y: 31, size: 18, z: 5, rotate: 4 },
  { x: 55, y: 40, size: 17, z: 7, rotate: -2 },
  { x: 24, y: 48, size: 17, z: 5, rotate: 4 },
  { x: 44, y: 51, size: 18, z: 8, rotate: 1 },
  { x: 63, y: 52, size: 16, z: 7, rotate: -4 },
  { x: 82, y: 52, size: 17, z: 8, rotate: 3 },
  { x: 32, y: 68, size: 14, z: 8, rotate: -2 },
  { x: 50, y: 68, size: 14, z: 9, rotate: 2 },
  { x: 67, y: 69, size: 15, z: 9, rotate: -3 },
  { x: 86, y: 69, size: 14, z: 9, rotate: 3 },
  { x: 17, y: 66, size: 15, z: 8, rotate: -4 },
  { x: 39, y: 83, size: 12, z: 10, rotate: 5 },
  { x: 58, y: 84, size: 13, z: 10, rotate: -4 },
  { x: 75, y: 84, size: 13, z: 10, rotate: 2 },
  { x: 92, y: 84, size: 12, z: 10, rotate: -2 },
] as const;

export function HeroCharacterStage(props: { personalities: Personality[] }) {
  const handleClick = (event: MouseEvent) => {
    const button = event.currentTarget as HTMLButtonElement;
    const character = button.querySelector<HTMLElement>('img') ?? button;
    pulseElement(character);
    if (prefersReducedMotion()) {
      return;
    }
    button.classList.toggle('flipped');
    window.setTimeout(() => button.classList.remove('flipped'), 640);
  };

  return (
    <div class="hero-character-stage" aria-label="ABTI 人格群像">
      <For each={props.personalities}>
        {(personality, index) => {
          const layout = () => stageLayout[index() % stageLayout.length];
          return (
            <button
              class="hero-character"
              type="button"
              title={`${personality.displayName} · ${personality.typeName}`}
              aria-label={`${personality.displayName} ${personality.typeName}`}
              onClick={handleClick}
              style={{
                '--x': `${layout().x}%`,
                '--y': `${layout().y}%`,
                '--size': `${layout().size}%`,
                '--z': layout().z,
                '--rotate': `${layout().rotate}deg`,
              }}
            >
              <img src={getCharacterAsset(personality)} alt="" loading={index() > 6 ? 'lazy' : 'eager'} />
              <span>{personality.displayName}</span>
            </button>
          );
        }}
      </For>
    </div>
  );
}
