import { For, createEffect, createMemo, createSignal, onCleanup, onMount } from 'solid-js';
import { ChevronLeft, ChevronRight } from 'lucide-solid';
import type { Category, Personality } from '../../types/abti';
import { animateList } from '../../utils/motion';
import { PersonalityCard } from './PersonalityCard';

export function PersonalityCarousel(props: {
  personalities: Personality[];
  categoryById: Map<string, Category>;
}) {
  let shell!: HTMLDivElement;
  let pageNode!: HTMLDivElement;
  const [pageSize, setPageSize] = createSignal(6);
  const [pageIndex, setPageIndex] = createSignal(0);

  const getPageSize = (width: number) => {
    if (width >= 900) {
      return 6;
    }
    if (width >= 580) {
      return 4;
    }
    return 2;
  };
  const pageCount = createMemo(() => Math.max(1, Math.ceil(props.personalities.length / pageSize())));
  const visiblePersonalities = createMemo(() => {
    const start = pageIndex() * pageSize();
    return props.personalities.slice(start, start + pageSize());
  });
  const goToPage = (nextIndex: number) => {
    setPageIndex(Math.min(Math.max(nextIndex, 0), pageCount() - 1));
  };

  onMount(() => {
    const updateSize = () => setPageSize(getPageSize(shell.clientWidth));
    updateSize();
    if (!('ResizeObserver' in window)) {
      return;
    }
    const observer = new ResizeObserver(updateSize);
    observer.observe(shell);
    onCleanup(() => observer.disconnect());
  });

  createEffect(() => {
    if (pageIndex() > pageCount() - 1) {
      setPageIndex(pageCount() - 1);
    }
  });

  createEffect(() => {
    visiblePersonalities().map((personality) => personality.id).join('|');
    queueMicrotask(() => animateList(pageNode, '.personality-card'));
  });

  return (
    <div ref={shell} class="carousel-shell">
      <div class="carousel-controls" aria-label="人格图鉴翻页">
        <button type="button" aria-label="上一页人格" disabled={pageIndex() === 0} onClick={() => goToPage(pageIndex() - 1)}>
          <ChevronLeft size={20} />
        </button>
        <span class="carousel-status">
          {pageIndex() + 1}/{pageCount()}
        </span>
        <button
          type="button"
          aria-label="下一页人格"
          disabled={pageIndex() >= pageCount() - 1}
          onClick={() => goToPage(pageIndex() + 1)}
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <div ref={pageNode} class="personality-carousel" style={{ '--page-size': `${pageSize()}` }}>
        <For each={visiblePersonalities()}>
          {(personality) => (
            <PersonalityCard
              personality={personality}
              category={props.categoryById.get(personality.categoryId)}
              compact
            />
          )}
        </For>
      </div>
      <div class="carousel-dots" aria-label="人格分页">
        <For each={Array.from({ length: pageCount() })}>
          {(_, index) => (
            <button
              type="button"
              classList={{ active: pageIndex() === index() }}
              aria-label={`第 ${index() + 1} 页`}
              onClick={() => goToPage(index())}
            />
          )}
        </For>
      </div>
    </div>
  );
}
