import { useNavigate } from '@solidjs/router';
import { For } from 'solid-js';
import { gsap } from 'gsap';
import type { Personality } from '../../types/abti';
import { getCharacterAsset } from '../../utils/assets';
import { pulseElement, prefersReducedMotion } from '../../utils/motion';
import { preloadPersonalitySound } from '../sound/audioEngine';

const stageLayout = [
  { x: 47, y: 18, size: 25, z: 8, rotate: -1 },
  { x: 62, y: 19, size: 23, z: 7, rotate: 2 },
  { x: 35, y: 29, size: 22, z: 7, rotate: -5 },
  { x: 73, y: 31, size: 20, z: 6, rotate: 4 },
  { x: 52, y: 40, size: 19, z: 9, rotate: -2 },
  { x: 27, y: 45, size: 19, z: 6, rotate: 4 },
  { x: 42, y: 51, size: 20, z: 10, rotate: 1 },
  { x: 60, y: 52, size: 18, z: 9, rotate: -4 },
  { x: 77, y: 51, size: 19, z: 10, rotate: 3 },
  { x: 31, y: 65, size: 16, z: 10, rotate: -2 },
  { x: 49, y: 66, size: 16, z: 11, rotate: 2 },
  { x: 65, y: 66, size: 17, z: 11, rotate: -3 },
  { x: 82, y: 66, size: 16, z: 11, rotate: 3 },
  { x: 18, y: 63, size: 17, z: 9, rotate: -4 },
  { x: 38, y: 80, size: 14, z: 12, rotate: 5 },
  { x: 56, y: 81, size: 15, z: 12, rotate: -4 },
  { x: 72, y: 81, size: 15, z: 12, rotate: 2 },
  { x: 88, y: 80, size: 14, z: 12, rotate: -2 },
] as const;

const clickEffects = ['hop', 'flip', 'wiggle', 'squash'] as const;

export function HeroCharacterStage(props: { personalities: Personality[] }) {
  const navigate = useNavigate();

  const playClickEffect = (element: HTMLElement, effect: (typeof clickEffects)[number], onComplete: () => void) => {
    if (prefersReducedMotion()) {
      onComplete();
      return;
    }

    const base = { duration: 0.16, ease: 'power2.out' };
    const timeline = gsap.timeline({ onComplete });

    if (effect === 'hop') {
      timeline.to(element, { y: -28, scale: 1.06, duration: 0.18, ease: 'power3.out' }).to(element, {
        y: 0,
        scale: 1,
        duration: 0.28,
        ease: 'bounce.out',
      });
      return;
    }

    if (effect === 'flip') {
      timeline.to(element, { rotateY: 180, y: -12, ...base }).to(element, {
        rotateY: 360,
        y: 0,
        duration: 0.24,
        ease: 'back.out(1.8)',
      });
      return;
    }

    if (effect === 'wiggle') {
      timeline
        .to(element, { rotate: 9, x: 6, ...base })
        .to(element, { rotate: -8, x: -5, duration: 0.14, ease: 'power2.inOut' })
        .to(element, { rotate: 0, x: 0, duration: 0.18, ease: 'back.out(1.8)' });
      return;
    }

    timeline.to(element, { scaleX: 1.14, scaleY: 0.86, y: 8, ...base }).to(element, {
      scaleX: 1,
      scaleY: 1,
      y: 0,
      duration: 0.24,
      ease: 'elastic.out(1, 0.42)',
    });
  };

  const handlePointerEnter = (personality: Personality, event: MouseEvent) => {
    preloadPersonalitySound(personality, 'metadata');
    if (prefersReducedMotion()) {
      return;
    }
    const img = (event.currentTarget as HTMLButtonElement).querySelector<HTMLElement>('img');
    gsap.to(img, { y: -8, scale: 1.08, rotate: 2, duration: 0.22, ease: 'power2.out', overwrite: true });
  };

  const handlePointerLeave = (event: MouseEvent) => {
    if (prefersReducedMotion()) {
      return;
    }
    const img = (event.currentTarget as HTMLButtonElement).querySelector<HTMLElement>('img');
    gsap.to(img, { y: 0, scale: 1, rotate: 0, duration: 0.28, ease: 'power2.out', overwrite: true });
  };

  const handleClick = (personality: Personality, index: number, event: MouseEvent) => {
    const button = event.currentTarget as HTMLButtonElement;
    const character = button.querySelector<HTMLElement>('img') ?? button;
    pulseElement(character);
    button.classList.toggle('flipped');
    const effect = clickEffects[index % clickEffects.length];
    playClickEffect(character, effect, () => navigate(`/p/${personality.id}`));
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
              onPointerEnter={(event) => handlePointerEnter(personality, event)}
              onPointerLeave={handlePointerLeave}
              onClick={(event) => handleClick(personality, index(), event)}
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
