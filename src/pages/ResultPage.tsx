import { A } from '@solidjs/router';
import { For, Show, createMemo, createSignal } from 'solid-js';
import { Button } from '../components/ui/Button';
import { ErrorState, LoadingState } from '../components/ui/LoadingState';
import { useAbtiConfig } from '../features/abti-config/ConfigProvider';
import { PersonalityCard } from '../features/library/PersonalityCard';
import { PersonalityAnalysisPanel } from '../features/result/PersonalityAnalysisPanel';
import { RadarChart } from '../features/result/RadarChart';
import { SharePoster } from '../features/result/SharePoster';
import { AudioReactiveCharacter } from '../features/sound/AudioReactiveCharacter';
import { PersonalityThemeAudio } from '../features/sound/PersonalityThemeAudio';
import { readLastResult } from '../utils/storage';
import { getCharacterAsset } from '../utils/assets';
import type { Personality } from '../types/abti';
import { attachHoverMotion, runGsapWhen } from '../utils/motion';

export function ResultPage() {
  let root!: HTMLDivElement;
  const { config, loading, error, refetch } = useAbtiConfig();
  const [result] = createSignal(readLastResult());
  const primaryPersonality = createMemo(() =>
    config()?.personalities.find((personality) => personality.id === result()?.primaryPersonalityId),
  );
  const similarPersonalities = createMemo(() => {
    const ids = result()?.similarPersonalityIds ?? [];
    return ids
      .map((id) => config()?.personalities.find((personality) => personality.id === id))
      .filter((personality): personality is Personality => Boolean(personality));
  });
  const categoryById = createMemo(() => new Map(config()?.categories.map((category) => [category.id, category])));

  runGsapWhen(
    () => root,
    () => Boolean(config() && result() && primaryPersonality()),
    (gsap, element) => {
      const heroItems = gsap.utils.toArray<HTMLElement>(
        '.result-copy .eyebrow, .result-copy h1, .result-copy h2, .result-copy .tag-row span, .result-copy blockquote',
        element,
      );
      const resultArt = element.querySelector<HTMLElement>('.result-art .audio-reactive-character');
      const radarShapes = gsap.utils.toArray<SVGElement>('.radar-fill, .radar-line', element);

      gsap.from(heroItems, {
        autoAlpha: 0,
        y: 22,
        duration: 0.62,
        ease: 'power3.out',
        stagger: 0.055,
      });

      if (resultArt) {
        gsap.fromTo(
          resultArt,
          { autoAlpha: 0, x: 42, scale: 0.92 },
          { autoAlpha: 1, x: 0, scale: 1, duration: 0.82, ease: 'back.out(1.5)', delay: 0.08 },
        );
      }

      if (radarShapes.length) {
        gsap.fromTo(
          radarShapes,
          { scale: 0, transformOrigin: '50% 50%' },
          { scale: 1, duration: 0.72, ease: 'back.out(1.6)', delay: 0.28, stagger: 0.08 },
        );
      }

      gsap.from('.analysis-card, .side-panel, .section-block, .share-card', {
        autoAlpha: 0,
        y: 20,
        duration: 0.52,
        ease: 'power3.out',
        stagger: 0.055,
        delay: 0.18,
      });
      gsap.from('.result-actions .btn', {
        autoAlpha: 0,
        y: 14,
        duration: 0.45,
        ease: 'power3.out',
        stagger: 0.06,
        delay: 0.5,
      });
      const cleanupHover = attachHoverMotion(gsap, element, '.personality-card, .result-actions .btn, .share-card .btn');

      return () => {
        cleanupHover();
      };
    },
  );

  return (
    <Show when={!loading()} fallback={<LoadingState />}>
      <Show when={!error()} fallback={<ErrorState onRetry={refetch} />}>
        <Show
          when={config() && result() && primaryPersonality()}
          fallback={
            <section class="state-panel">
              <h1>还没有可展示的报告</h1>
              <p>完成 20 道 ABTI 题目后，这里会生成你的最近一次人格报告。</p>
              <A href="/test" class="btn btn-primary">
                去开始测试
              </A>
            </section>
          }
        >
          {(personality) => {
            return (
              <div ref={root} class="result-page motion-root">
                <PersonalityThemeAudio personality={personality()} />
                <section class="result-hero">
                  <div class="result-copy">
                    <span class="eyebrow">{personality().code}</span>
                    <h1>{personality().displayName}</h1>
                    <h2>{personality().typeName}</h2>
                    <div class="tag-row large">
                      <For each={personality().tags}>{(tag) => <span>{tag}</span>}</For>
                    </div>
                    <blockquote>{personality().slogan}</blockquote>
                  </div>
                  <div class="result-art">
                    <AudioReactiveCharacter src={getCharacterAsset(personality())} alt={personality().displayName} />
                  </div>
                </section>

                <section class="report-layout">
                  <PersonalityAnalysisPanel personality={personality()} dimensions={config()!.dimensions} />
                  <div class="side-panel">
                    <RadarChart scores={personality().dimensionProfile} dimensions={config()!.dimensions} />
                    <div class="major-card">
                      <h3>适合专业方向</h3>
                      <ul>
                        <For each={personality().majorDirections}>{(major) => <li>{major}</li>}</For>
                      </ul>
                    </div>
                  </div>
                </section>

                <section class="section-block">
                  <div class="section-heading">
                    <span class="eyebrow">Similar Types</span>
                    <h2>相似人格</h2>
                  </div>
                  <div class="personality-grid preview">
                    <For each={similarPersonalities()}>
                      {(item) => (
                        <PersonalityCard
                          personality={item!}
                          category={categoryById().get(item!.categoryId)}
                          compact
                        />
                      )}
                    </For>
                  </div>
                </section>

                <SharePoster personality={personality()} result={result()!} dimensions={config()!.dimensions} />

                <div class="result-actions">
                  <A href="/test" class="btn btn-primary">
                    重新测试
                  </A>
                  <Button variant="secondary" onClick={() => window.print()}>
                    生成完整报告
                  </Button>
                </div>
              </div>
            );
          }}
        </Show>
      </Show>
    </Show>
  );
}
