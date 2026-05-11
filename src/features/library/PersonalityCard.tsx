import { A } from '@solidjs/router';
import type { Category, Personality } from '../../types/abti';
import { getCharacterAsset } from '../../utils/assets';
import { preloadPersonalitySound } from '../sound/audioEngine';

export function PersonalityCard(props: {
  personality: Personality;
  category?: Category;
  compact?: boolean;
}) {
  const personality = () => props.personality;
  const category = () => props.category;

  return (
    <A
      href={`/p/${personality().id}`}
      class="personality-card interactive-card"
      classList={{ compact: props.compact }}
      style={{ '--card-accent': category()?.themeColor ?? '#b6ff3b' }}
      onMouseEnter={() => preloadPersonalitySound(personality(), 'metadata')}
      onFocus={() => preloadPersonalitySound(personality(), 'metadata')}
    >
      <div class="personality-art-wrap">
        <img src={getCharacterAsset(personality())} alt={personality().displayName} loading="lazy" />
      </div>
      <div class="personality-card-copy">
        <span class="personality-code">{personality().code}</span>
        <h3>{personality().displayName}</h3>
        <p>{personality().typeName}</p>
        <div class="tag-row">
          {personality()
            .tags.slice(0, props.compact ? 2 : 3)
            .map((tag) => (
              <span>{tag}</span>
            ))}
        </div>
      </div>
    </A>
  );
}
