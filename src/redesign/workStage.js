import gsap from 'gsap';
import { Observer } from 'gsap/Observer';
import { SplitText } from 'gsap/SplitText';
import { sectionSnapActive } from './sectionSnap';
import { motionQuery } from './motion';

gsap.registerPlugin(Observer, SplitText);

const interactive = 'a, button, input, select, textarea, summary, [contenteditable]';
const forwardKeys = ['ArrowDown', 'ArrowRight', 'PageDown'];
const backKeys = ['ArrowUp', 'ArrowLeft', 'PageUp'];

// Transition inspired by GreenSock's Animated Continuous Sections (CodePen XWzRraJ).
export function initWorkStage(stage) {
  const panels = Array.from(stage.querySelectorAll('.rd-stage-panel'));
  const outers = panels.map(panel => panel.querySelector('.rd-stage-outer'));
  const inners = panels.map(panel => panel.querySelector('.rd-stage-inner'));
  const visuals = panels.map(panel => panel.querySelector('.rd-stage-visual'));
  const headings = panels.map(panel => panel.querySelector('h3'));
  const titles = headings.map(heading => heading.textContent);
  const dots = Array.from(stage.querySelectorAll('[data-rd-panel]'));
  const skillPicker = stage.querySelector('.rd-skill-picker');
  const toolbar = stage.querySelector('.rd-stage-toolbar');
  const mode = stage.querySelector('.rd-stage-exit');
  const status = stage.querySelector('[data-rd-stage-status]');
  const wrap = gsap.utils.wrap(0, panels.length);
  const events = new AbortController();
  const { signal } = events;
  const media = gsap.matchMedia();
  let current = 0;
  let transition;
  let splits;
  let hovered = false;
  let focused = false;
  let fullyVisible = false;
  let released = false;
  let wheelHandled = false;
  let wheelTimer;
  let dragHandled = false;

  function selectPanel(index, announce = true) {
    panels.forEach((panel, i) => {
      const active = i === index;
      panel.inert = !active;
      if (!active) panel.querySelectorAll('details[open]').forEach(details => { details.open = false; });
      if (active) panel.removeAttribute('aria-hidden');
      else panel.setAttribute('aria-hidden', 'true');
      dots[i]?.setAttribute('aria-current', active ? 'true' : 'false');
    });
    if (skillPicker) skillPicker.selectedIndex = index;
    if (announce) status.textContent = `${titles[index]}, ${stage.dataset.rdNoun || 'project'} ${index + 1} of ${panels.length}`;
  }

  function settle() {
    transition?.kill();
    transition = undefined;
    gsap.set([...outers, ...inners, ...visuals], { clearProps: 'transform' });
    if (splits) gsap.set(splits.flatMap(split => split.chars), { clearProps: 'transform,opacity,visibility' });
    panels.forEach((panel, index) => {
      gsap.set(panel, { autoAlpha: index === current ? 1 : 0, zIndex: index === current ? 1 : 0 });
    });
  }

  function goto(index, direction) {
    index = wrap(index);
    if (index === current) return;
    // Give explicit controls priority even mid-animation.
    if (transition) settle();
    const previous = current;
    if (panels[previous].contains(document.activeElement)) stage.focus({ preventScroll: true });
    current = index;
    selectPanel(index);
    if (!splits) {
      settle();
      return;
    }

    gsap.set(panels[previous], { zIndex: 0 });
    gsap.set(panels[index], { autoAlpha: 1, zIndex: 1 });
    transition = gsap.timeline({
      defaults: { duration: .95, ease: 'power2.inOut' },
      onComplete: settle,
    });
    transition
      .to(visuals[previous], { yPercent: -12 * direction }, 0)
      .fromTo(outers[index], { yPercent: 100 * direction }, { yPercent: 0 }, 0)
      .fromTo(inners[index], { yPercent: -100 * direction }, { yPercent: 0 }, 0)
      .fromTo(visuals[index], { yPercent: 12 * direction }, { yPercent: 0 }, 0)
      .fromTo(splits[index].chars, { autoAlpha: 0, yPercent: 120 * direction },
        { autoAlpha: 1, yPercent: 0, duration: .62, ease: 'power2.out', stagger: .024 }, .18);
  }

  function advance(observer, direction) {
    if (observer.event.type === 'wheel') {
      if (wheelHandled) return;
      wheelHandled = true;
    } else {
      if (dragHandled) return;
      dragHandled = true;
    }
    if (!transition) goto(current + direction, direction);
  }

  const observer = Observer.create({
    target: stage,
    type: 'wheel,touch,pointer',
    wheelSpeed: -1,
    tolerance: 10,
    dragMinimum: 8,
    lockAxis: true,
    debounce: false,
    preventDefault: true,
    ignoreCheck: event => {
      if (event.type === 'wheel') {
        // Section stepping owns the wheel while it runs; items still browse by drag, keys, and arrows.
        return sectionSnapActive() || event.target.closest?.('select, input, textarea') || event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
      }
      return /^(pointerdown|mousedown|touchstart)$/.test(event.type) && (
        event.touches?.length > 1 || Boolean(event.target.closest?.(interactive))
      );
    },
    onUp: self => advance(self, 1),
    onDown: self => advance(self, -1),
    onPress: () => { dragHandled = false; },
    onWheel: () => {
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => { wheelHandled = false; }, 190);
    },
  });
  observer.disable();

  function sync() {
    const engage = fullyVisible && !released && (hovered || focused);
    if (engage) observer.enable();
    else observer.disable();
    stage.classList.toggle('is-observing', engage);
    stage.classList.toggle('is-gesture-ready', fullyVisible && !released);
    mode.textContent = released ? 'Enable gestures' : 'Exit gestures';
  }

  function release() {
    released = true;
    sync();
  }

  const visibility = new IntersectionObserver(([entry]) => {
    fullyVisible = entry.isIntersecting && entry.intersectionRatio >= .95;
    sync();
  }, { threshold: [0, .95, 1] });
  visibility.observe(stage);

  stage.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    hovered = true;
    sync();
  }, { signal });
  stage.addEventListener('pointerleave', event => {
    if (event.pointerType === 'touch') return;
    hovered = false;
    sync();
  }, { signal });
  stage.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch' && fullyVisible && !released && !event.target.closest(interactive)) {
      stage.focus({ preventScroll: true });
    }
  }, { signal });
  stage.addEventListener('focusin', () => { focused = true; sync(); }, { signal });
  stage.addEventListener('focusout', event => {
    focused = stage.contains(event.relatedTarget);
    sync();
  }, { signal });
  stage.addEventListener('keydown', event => {
    if (!observer.isEnabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey
      || event.shiftKey || event.target.closest('input, select, textarea, [contenteditable]')) return;
    const direction = forwardKeys.includes(event.key) ? 1 : backKeys.includes(event.key) ? -1 : 0;
    if (!direction) return;
    event.preventDefault();
    if (!event.repeat && !transition) goto(current + direction, direction);
  }, { signal });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && observer.isEnabled) release();
  }, { signal });
  skillPicker?.addEventListener('change', () => {
    const index = skillPicker.selectedIndex;
    goto(index, index > current ? 1 : -1);
  }, { signal });
  // On the stage, not the toolbar: Skills keeps its arrows and picker beside the heading.
  stage.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === mode) {
      released = !released;
      sync();
      return;
    }
    if (button.hasAttribute('data-rd-step')) {
      const step = Number(button.dataset.rdStep);
      goto(current + step, step);
    } else if (button.hasAttribute('data-rd-panel')) {
      const index = Number(button.dataset.rdPanel);
      goto(index, index > current ? 1 : -1);
    }
  }, { signal });

  stage.classList.add('is-ready');
  stage.tabIndex = 0;
  stage.setAttribute('aria-describedby', stage.querySelector('.rd-stage-hint')?.id || 'rd-stage-hint');
  // Lets section controls (such as repo search) move the stage without the wheel.
  stage.rdGoto = index => goto(index, index > current ? 1 : -1);
  toolbar.hidden = false;
  selectPanel(current, false);
  settle();
  media.add(motionQuery(), () => {
    let active = true;
    // Wait for the display font before measuring the headline lines.
    Promise.resolve(document.fonts?.ready).then(() => {
      if (!active) return;
      splits = headings.map(heading => SplitText.create(heading, {
        type: 'chars,words,lines', linesClass: 'rd-stage-line', aria: 'auto', autoSplit: true,
      }));
    });
    return () => {
      active = false;
      settle();
      splits?.forEach(split => split.revert());
      splits = undefined;
    };
  });

  return () => {
    events.abort();
    visibility.disconnect();
    observer.kill();
    window.clearTimeout(wheelTimer);
    media.revert();
    settle();
    gsap.set(panels, { clearProps: 'opacity,visibility,zIndex' });
    panels.forEach(panel => {
      panel.inert = false;
      panel.removeAttribute('aria-hidden');
    });
    toolbar.hidden = true;
    delete stage.rdGoto;
    stage.classList.remove('is-ready', 'is-observing', 'is-gesture-ready');
    stage.removeAttribute('tabindex');
    stage.removeAttribute('aria-describedby');
  };
}
