import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { motionQuery } from './motion';

gsap.registerPlugin(ScrollTrigger);

const nextKeys = ['ArrowDown', 'PageDown', ' '];
const prevKeys = ['ArrowUp', 'PageUp'];
// Mouse and trackpad screens only: touch devices keep normal page scrolling (no trap).
const size = '(min-width: 1024px) and (min-height: 600px) and (hover: hover) and (pointer: fine)';

// Section-to-section stepping inside ONE wrapper (Lenis never owns the page).
// One gesture moves one section; at either end the wheel falls through to the page.
export function initSectionSnap(wrapper) {
  const content = wrapper.querySelector('.rd-snap-content');
  const panels = [...content.children];
  const media = gsap.matchMedia();

  const motion = motionQuery();
  media.add(motion === 'all' ? size : `${size} and ${motion}`, () => {
    document.body.classList.add('rd-snap-on');
    wrapper.classList.add('is-snapping');
    wrapper.tabIndex = 0;

    const lenis = new Lenis({
      wrapper, content, autoRaf: false, smoothWheel: true, lerp: .12,
      // The Observer decides every step; Lenis only animates scrollTo.
      virtualScroll: () => false,
    });
    const tick = time => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', ScrollTrigger.update);

    let stops = [];
    let animating = false;

    // A section taller than the box gets extra stops so its lower half is never skipped.
    function measure() {
      const height = wrapper.clientHeight;
      const max = content.scrollHeight - height;
      stops = [];
      panels.forEach(panel => {
        const top = Math.min(panel.offsetTop, max);
        const bottom = panel.offsetTop + panel.offsetHeight;
        stops.push(top);
        for (let at = top + height * .85; at + height < bottom; at += height * .85) stops.push(Math.min(at, max));
        if (bottom - height > top + 4) stops.push(Math.min(bottom - height, max));
      });
      stops = [...new Set(stops.map(Math.round))].sort((a, b) => a - b);
    }
    measure();
    const resize = new ResizeObserver(() => { measure(); ScrollTrigger.refresh(); });
    resize.observe(content);

    const currentStop = () => {
      const top = wrapper.scrollTop + 4;
      let index = 0;
      stops.forEach((stop, i) => { if (stop <= top) index = i; });
      return index;
    };
    // True when the step can happen inside the box; false means release to the page.
    function canStep(direction) {
      const index = currentStop();
      return direction > 0 ? index < stops.length - 1 : index > 0 || wrapper.scrollTop > 4;
    }
    function step(direction) {
      if (animating || !canStep(direction)) return;
      const index = currentStop();
      const target = direction > 0 ? stops[index + 1] : (wrapper.scrollTop > stops[index] + 4 ? stops[index] : stops[index - 1]);
      animating = true;
      // Settle the page on the box first so each section fills the screen.
      const offset = wrapper.getBoundingClientRect().top;
      if (Math.abs(offset) > 2) window.scrollBy({ top: offset, behavior: 'instant' });
      // If frames stall (background tab, throttled device), land on the target anyway
      // so a captured wheel can never leave the box stuck.
      const fallback = window.setTimeout(() => {
        lenis.scrollTo(target, { immediate: true, force: true });
        animating = false;
      }, 1600);
      lenis.scrollTo(target, {
        lock: true, duration: .9, force: true,
        onComplete: () => {
          window.clearTimeout(fallback);
          window.setTimeout(() => { animating = false; }, 120);
        },
      });
    }

    // Measured synchronously so the trap-or-release decision never uses a stale flag.
    const fullyVisible = () => {
      const rect = wrapper.getBoundingClientRect();
      const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
      return visible / rect.height >= .95;
    };

    // Native non-passive listener: Observer's wheel listener is passive unless it
    // prevents every event, which would trap the wheel at the ends.
    const onWheel = event => {
      if (!fullyVisible() || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const direction = event.deltaY > 0 ? 1 : -1;
      if (!canStep(direction)) return; // outward at an end: the page scrolls
      event.preventDefault();
      if (Math.abs(event.deltaY) >= 4) step(direction);
    };
    wrapper.addEventListener('wheel', onWheel, { passive: false });

    const onKey = event => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey
        || event.target.closest('input, select, textarea, button, summary, [contenteditable]')) return;
      const direction = nextKeys.includes(event.key) ? 1 : prevKeys.includes(event.key) ? -1 : 0;
      if (!direction || !canStep(direction)) return;
      event.preventDefault();
      if (!event.repeat) step(direction);
    };
    wrapper.addEventListener('keydown', onKey);

    return () => {
      wrapper.removeEventListener('keydown', onKey);
      wrapper.removeEventListener('wheel', onWheel);
      resize.disconnect();
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      wrapper.scrollTop = 0;
      wrapper.removeAttribute('tabindex');
      wrapper.classList.remove('is-snapping');
      document.body.classList.remove('rd-snap-on');
    };
  });

  return () => media.revert();
}

// Inner item stages check this so the wheel belongs to section stepping while it runs.
export const sectionSnapActive = () => document.body.classList.contains('rd-snap-on');
