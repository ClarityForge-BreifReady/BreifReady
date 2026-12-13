import { FEATURES } from '../config/features';

const KEY = 'briefready.intro.v1';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Pure read. The intro plays once per browser tab session.
export function shouldPlayIntro() {
  if (!FEATURES.intro || prefersReducedMotion()) return false;
  try {
    if (window.sessionStorage.getItem(KEY)) return false;
    if (new URLSearchParams(window.location.search).get('intro') === 'off') return false;
    return true;
  } catch {
    return false; // storage blocked: skip it rather than replaying on every load
  }
}

export function markIntroSeen() {
  try {
    window.sessionStorage.setItem(KEY, '1');
  } catch {
    /* ignore */
  }
}