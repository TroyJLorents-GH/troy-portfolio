import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motionQuery } from './motion';

gsap.registerPlugin(ScrollTrigger);

// Mouse and trackpad screens tall enough to hold the whole walkthrough; everything else keeps plain tabs.
const size = '(min-width: 901px) and (min-height: 720px) and (hover: hover) and (pointer: fine)';

// Pins the SAMS walkthrough and lets scrolling step through its layers in order.
// The tabs stay clickable: picking one scrolls to that layer's part of the pinned range.
export function initBuildSteps(story) {
  if (!story) return () => {};
  const tabs = [...story.querySelectorAll('.engineering-tabs [role="tab"]')];
  const panels = [...story.querySelectorAll('.engineering-panel')];
  const fill = story.querySelector('.engineering-progress div');
  const count = tabs.length;
  if (count < 2 || count !== panels.length) return () => {};
  const media = gsap.matchMedia();
  const motion = motionQuery();

  media.add(motion === 'all' ? size : `${size} and ${motion}`, () => {
    // Every layer gets the tallest layer's height so the pinned block never changes size.
    const measure = () => {
      story.style.removeProperty('--rd-step-height');
      const hidden = panels.map(panel => panel.hidden);
      panels.forEach(panel => { panel.hidden = false; });
      const tallest = Math.max(...panels.map(panel => panel.offsetHeight));
      panels.forEach((panel, index) => { panel.hidden = hidden[index]; });
      story.style.setProperty('--rd-step-height', `${tallest}px`);
    };
    measure();
    if (story.offsetHeight > window.innerHeight - 24) {
      story.style.removeProperty('--rd-step-height');
      return undefined;
    }
    story.classList.add('rd-stepping');
    ScrollTrigger.addEventListener('refreshInit', measure);

    let active = tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
    let driving = false;
    const pick = index => {
      if (index === active) return;
      active = index;
      driving = true;
      tabs[index].click();
      driving = false;
    };
    const trigger = ScrollTrigger.create({
      trigger: story,
      pin: true,
      start: 'center center',
      end: () => `+=${Math.round(window.innerHeight * 0.5 * count)}`,
      onUpdate: self => {
        if (fill) gsap.set(fill, { scaleX: self.progress });
        pick(Math.min(count - 1, Math.floor(self.progress * count)));
      },
    });
    if (fill) gsap.set(fill, { scaleX: trigger.progress });

    // Layer i owns an equal slice of the range; a click lands in the middle of its slice.
    const show = index => {
      active = index;
      const top = trigger.start + (trigger.end - trigger.start) * ((index + 0.5) / count);
      window.scrollTo({ top, behavior: 'smooth' });
    };
    const onClick = event => {
      if (driving) return;
      const index = tabs.indexOf(event.target.closest('[role="tab"]'));
      if (index >= 0) show(index);
    };
    // Arrow keys move the selection first; the scroll position then follows it.
    const onKey = () => requestAnimationFrame(() => {
      const index = tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true');
      if (index >= 0 && index !== active) show(index);
    });
    const tablist = story.querySelector('.engineering-tabs');
    tablist.addEventListener('click', onClick);
    tablist.addEventListener('keydown', onKey);

    // Switching case studies above changes the page height, so the pin range is re-measured.
    const above = document.querySelector('#work');
    let frame = 0;
    const observer = above && new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    observer?.observe(above);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      tablist.removeEventListener('keydown', onKey);
      tablist.removeEventListener('click', onClick);
      ScrollTrigger.removeEventListener('refreshInit', measure);
      trigger.kill();
      if (fill) gsap.set(fill, { clearProps: 'transform' });
      story.style.removeProperty('--rd-step-height');
      story.classList.remove('rd-stepping');
    };
  });

  return () => media.revert();
}
