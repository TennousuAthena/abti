import { A } from '@solidjs/router';
import { Show, createMemo } from 'solid-js';
import { BadgeCheck, BookOpenCheck, Sparkles } from 'lucide-solid';
import { LoadingState, ErrorState } from '../components/ui/LoadingState';
import { useAbtiConfig } from '../features/abti-config/ConfigProvider';
import { HeroCharacterStage } from '../features/home/HeroCharacterStage';
import { PersonalityCarousel } from '../features/library/PersonalityCarousel';
import { attachHoverMotion, revealOnEnter, runGsapWhen } from '../utils/motion';
import type { Personality } from '../types/abti';

function shufflePersonalities(personalities: Personality[]) {
  const next = [...personalities];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [next[index], next[swapIndex]] = [next[swapIndex], next[index]];
  }
  return next;
}

export function HomePage() {
  let root!: HTMLDivElement;
  const { config, loading, error, refetch } = useAbtiConfig();
  const categoryById = createMemo(() => new Map(config()?.categories.map((category) => [category.id, category])));
  const heroPersonalities = createMemo(() => (config() ? shufflePersonalities(config()!.personalities) : []));

  runGsapWhen(
    () => root,
    () => Boolean(config()),
    (gsap, element) => {
      const heroItems = gsap.utils.toArray<HTMLElement>(
        '.hero-copy .eyebrow, .hero-copy h1, .hero-copy p, .hero-bullets span, .hero-actions .btn',
        element,
      );
      const heroArt = element.querySelector<HTMLElement>('.hero-character-stage');
      const heroSection = element.querySelector<HTMLElement>('.hero-section');

      gsap.from(heroItems, {
        autoAlpha: 0,
        y: 24,
        duration: 0.72,
        ease: 'power3.out',
        stagger: 0.07,
      });

      if (heroArt) {
        const heroCharacters = gsap.utils.toArray<HTMLElement>('.hero-character', heroArt);
        const characterImages = gsap.utils.toArray<HTMLElement>('.hero-character img', heroArt);
        gsap.fromTo(
          characterImages,
          { autoAlpha: 0, y: 26, scale: 0.92, rotate: -4 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            rotate: 0,
            duration: 0.72,
            ease: 'back.out(1.45)',
            delay: 0.14,
            stagger: 0.035,
          },
        );
        gsap.to(characterImages, {
          y: (index) => (index % 2 === 0 ? -8 : 7),
          duration: (index) => 2.8 + (index % 4) * 0.22,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          delay: 1,
          stagger: 0.03,
        });
        gsap.set(heroCharacters, { autoAlpha: 1 });
      }

      const cleanups: Array<() => void> = [
        revealOnEnter(gsap, element, '.section-block .personality-card', { y: 18, stagger: 0.055 }),
        attachHoverMotion(gsap, element, '.personality-card, .carousel-controls button'),
      ];

      if (heroSection && heroArt) {
        const setX = gsap.quickTo(heroArt, 'x', { duration: 0.5, ease: 'power3.out' });
        const setRotate = gsap.quickTo(heroArt, 'rotation', { duration: 0.5, ease: 'power3.out' });
        const onMove = (event: MouseEvent) => {
          const rect = heroSection.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          setX(x * 18);
          setRotate(x * 1.5);
        };
        const onLeave = () => {
          setX(0);
          setRotate(0);
        };

        heroSection.addEventListener('mousemove', onMove);
        heroSection.addEventListener('mouseleave', onLeave);
        cleanups.push(() => {
          heroSection.removeEventListener('mousemove', onMove);
          heroSection.removeEventListener('mouseleave', onLeave);
        });
      }

      return () => cleanups.forEach((cleanup) => cleanup());
    },
  );

  return (
    <Show when={!loading()} fallback={<LoadingState />}>
      <Show when={!error()} fallback={<ErrorState onRetry={refetch} />}>
        <Show when={config()}>
          {(abti) => (
            <div ref={root} class="page-stack motion-root">
              <section class="hero-section">
                <div class="hero-copy">
                  <span class="eyebrow">{abti().product.fullName}</span>
                  <h1>测测你的大学人格</h1>
                  <p>{abti().product.coreCopy}</p>
                  <div class="hero-bullets">
                    <span>
                      <Sparkles size={16} />18 种抽象人格
                    </span>
                    <span>
                      <BadgeCheck size={16} />20 道题闭环测试
                    </span>
                    <span>
                      <BookOpenCheck size={16} />专业方向启发
                    </span>
                  </div>
                  <div class="hero-actions">
                    <A href="/test" class="btn btn-primary">
                      开始测试
                    </A>
                    <A href="/personalities" class="btn btn-secondary">
                      查看图鉴
                    </A>
                  </div>
                </div>
                <div class="hero-art">
                  <HeroCharacterStage personalities={heroPersonalities()} />
                </div>
              </section>

              <section class="section-block">
                <div class="section-heading">
                  <span class="eyebrow">Personality Library</span>
                  <h2>18 种抽象人格图鉴</h2>
                </div>
                <PersonalityCarousel personalities={abti().personalities} categoryById={categoryById()} />
              </section>
            </div>
          )}
        </Show>
      </Show>
    </Show>
  );
}
