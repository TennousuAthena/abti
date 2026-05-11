import { useNavigate } from '@solidjs/router';
import { For, Show, createEffect, createMemo, createSignal } from 'solid-js';
import { Button } from '../components/ui/Button';
import { ErrorState, LoadingState } from '../components/ui/LoadingState';
import { useAbtiConfig } from '../features/abti-config/ConfigProvider';
import { calculateAbtiResult } from '../features/scoring/scoringEngine';
import { createNewSession, upsertAnswer, withUpdatedSession } from '../features/test-flow/testSession';
import type { AbtiSessionState, OptionKey } from '../types/abti';
import {
  animateQuestionStep,
  pulseElement,
  runGsapWhen,
  tweenProgress,
} from '../utils/motion';
import { readSession, writeResult, writeSession } from '../utils/storage';

export function TestPage() {
  let root!: HTMLElement;
  let progressBar!: HTMLSpanElement;
  let previousQuestionIndex = 0;
  const { config, loading, error, refetch } = useAbtiConfig();
  const navigate = useNavigate();
  const [session, setSession] = createSignal<AbtiSessionState>();

  createEffect(() => {
    if (!config() || session()) {
      return;
    }
    setSession(readSession() ?? createNewSession());
  });

  const currentIndex = createMemo(() => session()?.currentQuestionIndex ?? 0);
  const currentQuestion = createMemo(() => config()?.questions[currentIndex()]);
  const selectedKey = createMemo(() => {
    const question = currentQuestion();
    return session()?.answers.find((answer) => answer.questionId === question?.id)?.optionKey;
  });
  const progress = createMemo(() => {
    const total = config()?.questions.length ?? 1;
    return Math.round(((currentIndex() + 1) / total) * 100);
  });

  const updateSession = (updater: (current: AbtiSessionState) => AbtiSessionState) => {
    const current = session();
    if (!current) {
      return;
    }
    const next = updater(current);
    setSession(next);
    writeSession(next);
  };

  const selectOption = (optionKey: OptionKey) => {
    const question = currentQuestion();
    if (!question) {
      return;
    }
    updateSession((current) =>
      withUpdatedSession(current, {
        answers: upsertAnswer(current.answers, { questionId: question.id, optionKey }),
      }),
    );
    queueMicrotask(() => pulseElement(root?.querySelector<HTMLElement>('.answer-card.selected') ?? undefined));
  };

  const goPrevious = () => {
    updateSession((current) =>
      withUpdatedSession(current, {
        currentQuestionIndex: Math.max(0, current.currentQuestionIndex - 1),
      }),
    );
  };

  const goNext = () => {
    const abti = config();
    const current = session();
    if (!abti || !current || !selectedKey()) {
      return;
    }

    const isLast = current.currentQuestionIndex >= abti.questions.length - 1;
    if (isLast) {
      const result = calculateAbtiResult(abti, current.answers);
      const next = withUpdatedSession(current, { result });
      setSession(next);
      writeSession(next);
      writeResult(result);
      navigate('/result/latest');
      return;
    }

    updateSession((value) =>
      withUpdatedSession(value, {
        currentQuestionIndex: Math.min(abti.questions.length - 1, value.currentQuestionIndex + 1),
      }),
    );
  };

  const restart = () => {
    const next = createNewSession();
    setSession(next);
    writeSession(next);
  };

  runGsapWhen(
    () => root,
    () => Boolean(config()),
    (gsap, element) => {
      gsap.from('.test-progress, .test-actions', {
        autoAlpha: 0,
        y: 14,
        duration: 0.42,
        ease: 'power3.out',
        stagger: 0.05,
      });
    },
  );

  createEffect(() => {
    tweenProgress(progressBar, progress());
  });

  createEffect(() => {
    const index = currentIndex();
    const direction = index >= previousQuestionIndex ? 1 : -1;
    previousQuestionIndex = index;
    queueMicrotask(() => animateQuestionStep(root, direction));
  });

  return (
    <Show when={!loading()} fallback={<LoadingState />}>
      <Show when={!error()} fallback={<ErrorState onRetry={refetch} />}>
        <Show when={config() && currentQuestion()}>
          {(question) => (
            <section ref={root} class="test-page motion-root">
              <div class="test-progress">
                <div>
                  <span class="eyebrow">{question().scene}</span>
                  <strong>
                    {currentIndex() + 1}/{config()!.questions.length}
                  </strong>
                </div>
                <div class="progress-track">
                  <span ref={progressBar} style={{ width: `${progress()}%` }} />
                </div>
              </div>

              <div class="question-panel">
                <h1>{question().title}</h1>
                <p>{question().subtitle}</p>
              </div>

              <div class="answer-grid">
                <For each={question().options}>
                  {(option) => (
                    <button
                      class="answer-card"
                      classList={{ selected: selectedKey() === option.key }}
                      type="button"
                      onClick={() => selectOption(option.key)}
                    >
                      <span>{option.key}</span>
                      <strong>{option.text}</strong>
                    </button>
                  )}
                </For>
              </div>

              <div class="test-actions">
                <Button variant="ghost" onClick={restart}>
                  重新开始
                </Button>
                <div>
                  <Button variant="secondary" disabled={currentIndex() === 0} onClick={goPrevious}>
                    上一题
                  </Button>
                  <Button disabled={!selectedKey()} onClick={goNext}>
                    {currentIndex() >= (config()?.questions.length ?? 1) - 1 ? '查看结果' : '下一题'}
                  </Button>
                </div>
              </div>
            </section>
          )}
        </Show>
      </Show>
    </Show>
  );
}
