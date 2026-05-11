import { A, useParams } from '@solidjs/router';
import { Show, createMemo } from 'solid-js';
import { ErrorState, LoadingState } from '../components/ui/LoadingState';
import { useAbtiConfig } from '../features/abti-config/ConfigProvider';
import { PersonalityDetailView } from '../features/library/PersonalityDetailView';

export function PersonalityDetailPage() {
  const params = useParams();
  const { config, loading, error, refetch } = useAbtiConfig();
  const categoryById = createMemo(() => new Map(config()?.categories.map((category) => [category.id, category])));
  const personality = createMemo(() =>
    config()?.personalities.find((item) => item.id === params.personalityId),
  );

  return (
    <Show when={!loading()} fallback={<LoadingState />}>
      <Show when={!error()} fallback={<ErrorState onRetry={refetch} />}>
        <Show
          when={config() && personality()}
          fallback={
            <section class="state-panel">
              <h1>没有找到这个抽象人格</h1>
              <p>可能链接已经过期，或者这个角色还没有加入 ABTI 图鉴。</p>
              <A href="/personalities" class="btn btn-primary">
                返回人格图鉴
              </A>
            </section>
          }
        >
          {(abtiPersonality) => (
            <PersonalityDetailView
              personality={abtiPersonality()}
              category={categoryById().get(abtiPersonality().categoryId)}
              dimensions={config()!.dimensions}
            />
          )}
        </Show>
      </Show>
    </Show>
  );
}
