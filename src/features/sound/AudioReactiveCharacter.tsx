import { onCleanup, onMount } from 'solid-js';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../../utils/motion';
import { subscribeAudioAnalysis } from './audioEngine';

export function AudioReactiveCharacter(props: { src: string; alt: string }) {
  let root!: HTMLDivElement;
  let bouncer!: HTMLSpanElement;

  onMount(() => {
    if (prefersReducedMotion()) {
      return;
    }

    const unsubscribe = subscribeAudioAnalysis((analysis) => {
      const scale = 1 + Math.min(0.08, analysis.energy * 0.09);
      const hop = -Math.min(22, analysis.bass * 24);
      const tilt = (analysis.mid - analysis.treble) * 6;
      const glow = analysis.isPlaying ? Math.min(1, 0.2 + analysis.energy * 1.45) : 0;

      root.style.setProperty('--audio-scale', scale.toFixed(3));
      root.style.setProperty('--audio-hop', `${hop.toFixed(1)}px`);
      root.style.setProperty('--audio-tilt', `${tilt.toFixed(2)}deg`);
      root.style.setProperty('--audio-glow', glow.toFixed(3));

      if (analysis.beat) {
        gsap.fromTo(
          bouncer,
          { y: -12, scale: 1.07 },
          { y: 0, scale: 1, duration: 0.34, ease: 'elastic.out(1, 0.42)', overwrite: true },
        );
      }
    });

    onCleanup(unsubscribe);
  });

  return (
    <div ref={root} class="audio-reactive-character">
      <span class="audio-reactive-glow" aria-hidden="true" />
      <span class="audio-reactive-inner">
        <span ref={bouncer} class="audio-reactive-bouncer">
          <img src={props.src} alt={props.alt} />
        </span>
      </span>
    </div>
  );
}
