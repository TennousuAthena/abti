import { For } from 'solid-js';
import { ChevronLeft, ChevronRight } from 'lucide-solid';
import type { Category, Personality } from '../../types/abti';
import { PersonalityCard } from './PersonalityCard';

export function PersonalityCarousel(props: {
  personalities: Personality[];
  categoryById: Map<string, Category>;
}) {
  let track!: HTMLDivElement;

  const scrollByPage = (direction: -1 | 1) => {
    const amount = track.clientWidth * 0.86 * direction;
    track.scrollBy({ left: amount, behavior: 'smooth' });
  };

  return (
    <div class="carousel-shell">
      <div class="carousel-controls" aria-label="人格图鉴翻页">
        <button type="button" aria-label="上一页人格" onClick={() => scrollByPage(-1)}>
          <ChevronLeft size={20} />
        </button>
        <button type="button" aria-label="下一页人格" onClick={() => scrollByPage(1)}>
          <ChevronRight size={20} />
        </button>
      </div>
      <div ref={track} class="personality-carousel">
        <For each={props.personalities}>
          {(personality) => (
            <PersonalityCard
              personality={personality}
              category={props.categoryById.get(personality.categoryId)}
              compact
            />
          )}
        </For>
      </div>
    </div>
  );
}
