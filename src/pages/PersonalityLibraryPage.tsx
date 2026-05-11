import { useSearchParams } from '@solidjs/router';
import { For, Show, createEffect, createMemo, createSignal } from 'solid-js';
import { ErrorState, LoadingState } from '../components/ui/LoadingState';
import { useAbtiConfig } from '../features/abti-config/ConfigProvider';
import { PersonalityDetailView } from '../features/library/PersonalityDetailView';
import { PersonalityCard } from '../features/library/PersonalityCard';
import { animateList, attachHoverMotion, revealOnEnter, runGsapWhen } from '../utils/motion';

export function PersonalityLibraryPage() {
  let root!: HTMLDivElement;
  const { config, loading, error, refetch } = useAbtiConfig();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = createSignal('');
  const [categoryId, setCategoryId] = createSignal('all');
  const categoryById = createMemo(() => new Map(config()?.categories.map((category) => [category.id, category])));

  const filtered = createMemo(() => {
    const text = query().trim().toLowerCase();
    return (
      config()?.personalities.filter((personality) => {
        const matchesCategory = categoryId() === 'all' || personality.categoryId === categoryId();
        const haystack = [
          personality.displayName,
          personality.typeName,
          personality.code,
          ...personality.tags,
          ...personality.keywords,
          ...personality.majorDirections,
        ]
          .join(' ')
          .toLowerCase();
        return matchesCategory && (!text || haystack.includes(text));
      }) ?? []
    );
  });

  const focusedPersonality = createMemo(() =>
    config()?.personalities.find((personality) => personality.id === searchParams.focus),
  );

  runGsapWhen(
    () => root,
    () => Boolean(config()),
    (gsap, element) => {
      const cleanupReveal = revealOnEnter(gsap, element, '.library-toolbar, .filter-row, .focus-panel', {
        y: 18,
        stagger: 0.05,
      });
      const cleanupCards = revealOnEnter(gsap, element, '.personality-grid .personality-card', {
        y: 22,
        stagger: 0.035,
      });
      const cleanupHover = attachHoverMotion(gsap, element, '.personality-card, .filter-row button');
      return () => {
        cleanupReveal();
        cleanupCards();
        cleanupHover();
      };
    },
  );

  createEffect(() => {
    filtered().map((personality) => personality.id).join('|');
    queueMicrotask(() => animateList(root, '.personality-grid .personality-card'));
  });

  return (
    <Show when={!loading()} fallback={<LoadingState />}>
      <Show when={!error()} fallback={<ErrorState onRetry={refetch} />}>
        <Show when={config()}>
          {(abti) => (
            <div ref={root} class="page-stack motion-root">
              <Show
                when={!focusedPersonality()}
                fallback={
                  <PersonalityDetailView
                    personality={focusedPersonality()!}
                    category={categoryById().get(focusedPersonality()!.categoryId)}
                    dimensions={abti().dimensions}
                  />
                }
              >
                <section class="library-toolbar">
                  <div>
                    <span class="eyebrow">Library</span>
                    <h1>18 种抽象人格图鉴</h1>
                  </div>
                  <input
                    class="search-input"
                    value={query()}
                    onInput={(event) => setQuery(event.currentTarget.value)}
                    placeholder="搜索人格、标签或专业"
                    aria-label="搜索人格"
                  />
                </section>

                <div class="filter-row" role="tablist" aria-label="人格分类">
                  <button
                    classList={{ active: categoryId() === 'all' }}
                    type="button"
                    onClick={() => setCategoryId('all')}
                  >
                    全部
                  </button>
                  <For each={abti().categories}>
                    {(category) => (
                      <button
                        classList={{ active: categoryId() === category.id }}
                        style={{ '--filter-accent': category.themeColor }}
                        type="button"
                        onClick={() => setCategoryId(category.id)}
                      >
                        {category.name}
                      </button>
                    )}
                  </For>
                </div>

                <div class="personality-grid">
                  <For each={filtered()}>
                    {(personality) => (
                      <PersonalityCard
                        personality={personality}
                        category={categoryById().get(personality.categoryId)}
                      />
                    )}
                  </For>
                </div>
              </Show>
            </div>
          )}
        </Show>
      </Show>
    </Show>
  );
}
