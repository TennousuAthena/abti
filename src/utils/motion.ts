import { createEffect, onCleanup, onMount } from 'solid-js';
import { gsap } from 'gsap';

type MotionSetup = (gsapInstance: typeof gsap, root: HTMLElement) => void | (() => void);

export function prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
}

export function runGsapContext(rootAccessor: () => HTMLElement | undefined, setup: MotionSetup) {
  onMount(() => {
    const root = rootAccessor();
    if (!root || prefersReducedMotion()) {
      return;
    }

    let cleanup: void | (() => void);
    const context = gsap.context(() => {
      cleanup = setup(gsap, root);
    }, root);

    onCleanup(() => {
      cleanup?.();
      context.revert();
    });
  });
}

export function runGsapWhen(
  rootAccessor: () => HTMLElement | undefined,
  readyAccessor: () => boolean,
  setup: MotionSetup,
) {
  let dispose: (() => void) | undefined;

  createEffect(() => {
    if (!readyAccessor()) {
      return;
    }

    queueMicrotask(() => {
      const root = rootAccessor();
      if (!root || prefersReducedMotion()) {
        return;
      }

      dispose?.();
      let cleanup: void | (() => void);
      const context = gsap.context(() => {
        cleanup = setup(gsap, root);
      }, root);

      dispose = () => {
        cleanup?.();
        context.revert();
      };
    });
  });

  onCleanup(() => dispose?.());
}

export function revealOnEnter(
  gsapInstance: typeof gsap,
  root: HTMLElement,
  selector: string,
  options: { y?: number; stagger?: number; duration?: number; delay?: number } = {},
) {
  const elements = gsapInstance.utils.toArray<HTMLElement>(selector, root);
  if (!elements.length) {
    return () => undefined;
  }

  gsapInstance.set(elements, { autoAlpha: 0, y: options.y ?? 24, scale: 0.985 });

  const animate = (targets: HTMLElement[]) => {
    gsapInstance.to(targets, {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      duration: options.duration ?? 0.65,
      delay: options.delay ?? 0,
      ease: 'power3.out',
      stagger: options.stagger ?? 0.06,
      overwrite: true,
    });
  };

  if (!('IntersectionObserver' in window)) {
    animate(elements);
    return () => undefined;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target as HTMLElement);

      if (!visible.length) {
        return;
      }

      animate(visible);
      visible.forEach((element) => observer.unobserve(element));
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.16 },
  );

  elements.forEach((element) => observer.observe(element));
  return () => observer.disconnect();
}

export function animateList(root: HTMLElement | undefined, selector: string) {
  if (!root || prefersReducedMotion()) {
    return;
  }

  const elements = gsap.utils.toArray<HTMLElement>(selector, root);
  if (!elements.length) {
    return;
  }

  gsap.fromTo(
    elements,
    { autoAlpha: 0, y: 16, scale: 0.985 },
    {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      duration: 0.42,
      ease: 'power3.out',
      stagger: 0.035,
      overwrite: true,
    },
  );
}

export function animateQuestionStep(root: HTMLElement | undefined, direction = 1) {
  if (!root || prefersReducedMotion()) {
    return;
  }

  const panel = root.querySelector<HTMLElement>('.question-panel');
  const answers = gsap.utils.toArray<HTMLElement>('.answer-card', root);

  if (panel) {
    gsap.fromTo(
      panel,
      { autoAlpha: 0, x: 22 * direction },
      { autoAlpha: 1, x: 0, duration: 0.42, ease: 'power3.out', overwrite: true },
    );
  }

  if (answers.length) {
    gsap.fromTo(
      answers,
      { autoAlpha: 0, x: 12 * direction, y: 14 },
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: 0.48,
        ease: 'power3.out',
        stagger: 0.045,
        overwrite: true,
      },
    );
  }
}

export function tweenProgress(element: HTMLElement | undefined, percent: number) {
  if (!element) {
    return;
  }

  if (prefersReducedMotion()) {
    element.style.width = `${percent}%`;
    return;
  }

  gsap.to(element, {
    width: `${percent}%`,
    duration: 0.5,
    ease: 'power3.out',
    overwrite: true,
  });
}

export function pulseElement(element: HTMLElement | undefined) {
  if (!element || prefersReducedMotion()) {
    return;
  }

  gsap.fromTo(
    element,
    { scale: 1 },
    {
      scale: 1.035,
      duration: 0.14,
      ease: 'power2.out',
      repeat: 1,
      yoyo: true,
      overwrite: true,
    },
  );
}

export function attachHoverMotion(gsapInstance: typeof gsap, root: HTMLElement, selector: string) {
  const elements = gsapInstance.utils.toArray<HTMLElement>(selector, root);
  const cleanups: Array<() => void> = [];

  for (const element of elements) {
    const art = element.querySelector<HTMLElement>('img');
    const onEnter = () => {
      gsapInstance.to(element, {
        y: -5,
        scale: 1.015,
        duration: 0.22,
        ease: 'power2.out',
        overwrite: true,
      });
      if (art) {
        gsapInstance.to(art, {
          y: -8,
          scale: 1.04,
          duration: 0.28,
          ease: 'power2.out',
          overwrite: true,
        });
      }
    };
    const onLeave = () => {
      gsapInstance.to(element, {
        y: 0,
        scale: 1,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: true,
      });
      if (art) {
        gsapInstance.to(art, {
          y: 0,
          scale: 1,
          duration: 0.3,
          ease: 'power2.out',
          overwrite: true,
        });
      }
    };

    element.addEventListener('mouseenter', onEnter);
    element.addEventListener('mouseleave', onLeave);
    cleanups.push(() => {
      element.removeEventListener('mouseenter', onEnter);
      element.removeEventListener('mouseleave', onLeave);
    });
  }

  return () => cleanups.forEach((cleanup) => cleanup());
}
