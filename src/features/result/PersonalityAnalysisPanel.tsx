import { For } from 'solid-js';
import { Activity, Compass, GraduationCap, HeartPulse, Lightbulb, ShieldCheck } from 'lucide-solid';
import type { Dimension, Personality } from '../../types/abti';

export function PersonalityAnalysisPanel(props: {
  personality: Personality;
  dimensions: Dimension[];
}) {
  const topDimensions = () =>
    Object.entries(props.personality.dimensionProfile)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, score]) => ({
        id,
        score,
        label: props.dimensions.find((dimension) => dimension.id === id)?.name ?? id,
      }));

  return (
    <section class="analysis-experience">
      <div class="analysis-card hero-analysis">
        <div class="panel-title">
          <Activity size={20} />
          <h3>人格解析</h3>
        </div>
        <p>{props.personality.summary}</p>
      </div>

      <div class="analysis-mini-grid">
        <article class="analysis-tile">
          <ShieldCheck size={22} />
          <h4>优势特质</h4>
          <For each={props.personality.strengths}>{(item) => <span>{item}</span>}</For>
        </article>
        <article class="analysis-tile">
          <Lightbulb size={22} />
          <h4>成长建议</h4>
          <For each={props.personality.growthAdvice}>{(item) => <span>{item}</span>}</For>
        </article>
        <article class="analysis-tile">
          <Compass size={22} />
          <h4>大学生活</h4>
          <For each={props.personality.universityLife}>{(item) => <span>{item}</span>}</For>
        </article>
      </div>

      <div class="analysis-card">
        <div class="panel-title">
          <HeartPulse size={20} />
          <h3>能力高光</h3>
        </div>
        <div class="trait-meter-list">
          <For each={topDimensions()}>
            {(item) => (
              <div class="trait-meter">
                <span>{item.label}</span>
                <strong>{Math.max(3.6, item.score).toFixed(1)}</strong>
                <i style={{ width: `${Math.max(18, Math.max(3.6, item.score) * 10)}%` }} />
              </div>
            )}
          </For>
        </div>
      </div>

      <div class="analysis-card">
        <div class="panel-title">
          <GraduationCap size={20} />
          <h3>专业方向</h3>
        </div>
        <div class="major-pill-grid">
          <For each={props.personality.majorDirections}>{(major) => <span>{major}</span>}</For>
        </div>
      </div>
    </section>
  );
}
