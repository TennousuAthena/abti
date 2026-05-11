import { A } from '@solidjs/router';
import { ArrowLeft, BookOpen, Brain, GraduationCap, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-solid';
import { For } from 'solid-js';
import type { Category, Dimension, Personality } from '../../types/abti';
import { getCharacterAsset } from '../../utils/assets';
import { AudioReactiveCharacter } from '../sound/AudioReactiveCharacter';
import { PersonalityThemeAudio } from '../sound/PersonalityThemeAudio';

export function PersonalityDetailView(props: {
  personality: Personality;
  category?: Category;
  dimensions: Dimension[];
}) {
  const personality = () => props.personality;
  const topDimensions = () =>
    Object.entries(personality().dimensionProfile)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([id, score]) => ({
        id,
        score,
        label: props.dimensions.find((dimension) => dimension.id === id)?.name ?? id,
      }));

  return (
    <article class="personality-detail-page" style={{ '--detail-accent': props.category?.themeColor ?? '#b6ff3b' }}>
      <PersonalityThemeAudio personality={personality()} />
      <A href="/personalities" class="detail-back">
        <ArrowLeft size={18} />
        返回图鉴
      </A>

      <section class="detail-hero">
        <div class="detail-portrait">
          <AudioReactiveCharacter src={getCharacterAsset(personality())} alt={personality().displayName} />
        </div>
        <div class="detail-copy">
          <span class="eyebrow">{personality().code}</span>
          <h1>{personality().displayName}</h1>
          <h2>{personality().typeName}</h2>
          <p>{personality().slogan}</p>
          <div class="tag-row large">
            <For each={personality().tags}>{(tag) => <span>{tag}</span>}</For>
          </div>
        </div>
      </section>

      <section class="detail-grid">
        <div class="detail-panel story">
          <div class="panel-title">
            <Brain size={20} />
            <h3>人格底色</h3>
          </div>
          <p>{personality().summary}</p>
        </div>

        <div class="detail-panel">
          <div class="panel-title">
            <Sparkles size={20} />
            <h3>高光能力</h3>
          </div>
          <div class="trait-meter-list">
            <For each={topDimensions()}>
              {(item) => (
                <div class="trait-meter">
                  <span>{item.label}</span>
                  <strong>{item.score.toFixed(1)}</strong>
                  <i style={{ width: `${Math.max(18, item.score * 10)}%` }} />
                </div>
              )}
            </For>
          </div>
        </div>

        <div class="detail-panel">
          <div class="panel-title">
            <ShieldCheck size={20} />
            <h3>优势特质</h3>
          </div>
          <div class="detail-chip-grid">
            <For each={personality().strengths}>{(item) => <span>{item}</span>}</For>
          </div>
        </div>

        <div class="detail-panel">
          <div class="panel-title">
            <HeartHandshake size={20} />
            <h3>成长提醒</h3>
          </div>
          <div class="detail-chip-grid muted">
            <For each={personality().growthAdvice}>{(item) => <span>{item}</span>}</For>
          </div>
        </div>

        <div class="detail-panel">
          <div class="panel-title">
            <BookOpen size={20} />
            <h3>大学生活剧本</h3>
          </div>
          <ol class="detail-list">
            <For each={personality().universityLife}>{(item) => <li>{item}</li>}</For>
          </ol>
        </div>

        <div class="detail-panel">
          <div class="panel-title">
            <GraduationCap size={20} />
            <h3>专业方向</h3>
          </div>
          <div class="major-pill-grid">
            <For each={personality().majorDirections}>{(major) => <span>{major}</span>}</For>
          </div>
        </div>
      </section>
    </article>
  );
}
