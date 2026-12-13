/**
 * GSAP + ScrollTrigger + Lenis are loaded on demand (kept out of the first JS chunk).
 * Lenis drives ScrollTrigger through gsap.ticker so there is a single animation loop.
 * With prefers-reduced-motion, Lenis is not started (native scroll).
 */
import type Lenis from 'lenis';
import type { gsap as Gsap } from 'gsap';
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './motion';

type ScrollKit = { gsap: typeof Gsap; ScrollTrigger: typeof ST; lenis: Lenis | null };
let kit: Promise<ScrollKit> | null = null;
let lenisRef: Lenis | null = null;

export function loadScroll(): Promise<ScrollKit> {
  if (kit) return kit;
  kit = (async () => {
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);
    gsap.registerPlugin(ScrollTrigger);
    let lenis: Lenis | null = null;
    if (!prefersReducedMotion()) {
      const { default: LenisCtor } = await import('lenis');
      lenis = new LenisCtor({ duration: 1.1, smoothWheel: true, syncTouch: false });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis?.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    lenisRef = lenis;
    return { gsap, ScrollTrigger, lenis };
  })();
  return kit;
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const offset = id === 'top' ? 0 : -56;
  if (lenisRef) {
    lenisRef.scrollTo(el, { offset, duration: 1.2 });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
  // Move focus for keyboard and screen reader users without scrolling again.
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

export function stopScroll(stop: boolean) {
  if (lenisRef) {
    if (stop) lenisRef.stop();
    else lenisRef.start();
  }
  document.documentElement.style.overflow = stop ? 'hidden' : '';
}

export async function refreshScroll() {
  if (!kit) return;
  const { ScrollTrigger } = await kit;
  ScrollTrigger.refresh();
}
