import type { gsap as GsapInstance } from 'gsap';
import type { ScrollTrigger as ScrollTriggerClass } from 'gsap/ScrollTrigger';

export type GsapBundle = { gsap: typeof GsapInstance; ScrollTrigger: typeof ScrollTriggerClass };

let bundle: Promise<GsapBundle> | null = null;

/**
 * Loads GSAP + ScrollTrigger once, on demand, and registers the plugin.
 * Kept out of the initial bundle so first paint never waits for animation code.
 * Each caller continues in its own task, in the order they asked: set up back to back, the page's
 * scenes would block taps and typing for the length of all of them together.
 */
export function loadGsap(): Promise<GsapBundle> {
  bundle ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, st]) => {
    g.gsap.registerPlugin(st.ScrollTrigger);
    // QA hook: `?qa` on page load exposes ScrollTrigger for automated checks.
    if (new URLSearchParams(window.location.search).has('qa')) (window as unknown as { __azScrollTrigger?: unknown }).__azScrollTrigger = st.ScrollTrigger;
    return { gsap: g.gsap, ScrollTrigger: st.ScrollTrigger };
  });
  return bundle.then(b => new Promise(resolve => setTimeout(() => resolve(b), 0)));
}
