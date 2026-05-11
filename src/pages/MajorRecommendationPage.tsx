import { A } from '@solidjs/router';
import { For, Show, createMemo } from 'solid-js';
import { ErrorState, LoadingState } from '../components/ui/LoadingState';
import { useAbtiConfig } from '../features/abti-config/ConfigProvider';
import { getCharacterAsset } from '../utils/assets';
import { preloadPersonalitySound } from '../features/sound/audioEngine';

export function MajorRecommendationPage() {
  const { config, loading, error, refetch } = useAbtiConfig();
  const categories = createMemo(() => new Map(config()?.categories.map((category) => [category.id, category])));

  return (
    <Show when={!loading()} fallback={<LoadingState />}>
      <Show when={!error()} fallback={<ErrorState onRetry={refetch} />}>
        <Show when={config()}>
          {(abti) => (
            <div class="page-stack">
              <section class="library-toolbar">
                <div>
                  <span class="eyebrow">Majors</span>
                  <h1>专业方向推荐</h1>
                  <p>基于人格配置展示方向启发，不替代正式志愿填报分析。</p>
                </div>
              </section>

              <div class="major-list">
                <For each={abti().personalities}>
                  {(personality) => (
                    <article
                      class="major-row"
                      style={{ '--card-accent': categories().get(personality.categoryId)?.themeColor ?? '#b6ff3b' }}
                      onMouseEnter={() => preloadPersonalitySound(personality, 'metadata')}
                      onFocus={() => preloadPersonalitySound(personality, 'metadata')}
                    >
                      <A href={`/p/${personality.id}`} class="major-avatar-link" aria-label={`查看${personality.displayName}介绍`}>
                        <img src={getCharacterAsset(personality)} alt={personality.displayName} loading="lazy" />
                      </A>
                      <div>
                        <span class="personality-code">{personality.code}</span>
                        <h2>
                          <A href={`/p/${personality.id}`}>{personality.displayName} · {personality.typeName}</A>
                        </h2>
                        <p>{personality.summary}</p>
                        <div class="tag-row">
                          <For each={personality.majorDirections}>{(major) => <span>{major}</span>}</For>
                        </div>
                        <A href={`/p/${personality.id}`} class="inline-link">
                          查看专属介绍
                        </A>
                      </div>
                    </article>
                  )}
                </For>
              </div>
            </div>
          )}
        </Show>
      </Show>
    </Show>
  );
}
