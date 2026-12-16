// Shared motion for the homepage. Everything loud moves on one beat (120 a minute: the pace of
// the prayer); the prophetic word moves slowly; reduced motion gets the final, still state.

export const BEAT = 500;
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Run once when an element first comes into view. */
export function onView(el: Element | null, cb: () => void, threshold = 0.25) {
  if (!el) return;
  if (!('IntersectionObserver' in window)) { cb(); return; }
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) { io.disconnect(); cb(); }
  }, { threshold });
  io.observe(el);
}

/** Largest font size (px) at which every line of `el` fits its box. Lines are its children. */
export function fit(el: HTMLElement, max: number, min = 28) {
  const box = el.clientWidth;
  if (!box) return;
  let lo = min, hi = max;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    el.style.fontSize = `${mid}px`;
    const widest = Math.max(...[...el.children].map((c) => (c as HTMLElement).scrollWidth));
    if (widest <= box) lo = mid; else hi = mid;
  }
  el.style.fontSize = `${lo}px`;
}

/** 0 at the top of the element entering, 1 when its end leaves: for pinned, scrubbed scenes. */
export function progress(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  const span = r.height - innerHeight;
  return span <= 0 ? 1 : Math.min(1, Math.max(0, -r.top / span));
}
