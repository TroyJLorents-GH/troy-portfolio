import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { motionQuery } from './motion';

gsap.registerPlugin(ScrollTrigger);

const text = node => node?.textContent.trim() ?? '';
// "September 2024 to Present" becomes "Sep 2024" for the rail.
const startLabel = dates => dates.split(' to ')[0].replace(/^([A-Za-z]{3})[a-z]*/, '$1');

// Rebuilds the career rows as one list of role cards. Without motion (or on touch and
// small screens) the list is a plain vertical stack; initExperienceTrack turns it into
// a pinned horizontal timeline. Source nodes are moved, not copied.
export function buildExperienceTrack(section) {
  const rows = [...section.querySelectorAll('.career-row')];
  if (!rows.length) return;
  const pin = document.createElement('div');
  pin.className = 'rd-track';
  const heading = section.querySelector('.section-heading');
  if (heading) pin.append(heading);

  const rail = document.createElement('nav');
  rail.className = 'rd-rail';
  rail.setAttribute('aria-label', 'Career timeline');
  rail.innerHTML = '<div class="rd-rail-line" aria-hidden="true"><div class="rd-rail-fill"></div></div><ol></ol>';
  const ticks = rail.querySelector('ol');

  const viewport = document.createElement('div');
  viewport.className = 'rd-track-window';
  const list = document.createElement('ol');
  list.className = 'rd-track-list';
  viewport.append(list);

  rows.forEach((row, index) => {
    const [dates, body] = row.children;
    const [role, company, summary] = body.querySelectorAll(':scope > h3, :scope > p');
    const details = body.querySelector('details');
    summary?.classList.remove('mt-4');

    const item = document.createElement('li');
    item.className = 'rd-job';
    const card = document.createElement('article');
    const titleId = `rd-job-${index}`;
    card.setAttribute('aria-labelledby', titleId);
    const head = document.createElement('div');
    head.className = 'rd-job-head';
    dates.className = 'rd-stage-meta';
    role.id = titleId;
    company.className = 'rd-job-org';
    head.append(dates, role, company);
    const copy = document.createElement('div');
    copy.className = 'rd-job-copy';
    copy.append(...[summary, details].filter(Boolean));
    card.append(head, copy);
    item.append(card);
    list.append(item);

    const tick = document.createElement('li');
    tick.innerHTML = '<button type="button"><span class="rd-rail-dot" aria-hidden="true"></span><span class="rd-rail-date"></span></button>';
    const button = tick.querySelector('button');
    button.dataset.rdJob = String(index);
    button.setAttribute('aria-label', `Show ${text(role)}, ${text(company)}`);
    tick.querySelector('.rd-rail-date').textContent = startLabel(text(dates));
    ticks.append(tick);
  });

  rows[0].before(pin);
  rows.forEach(row => row.remove());
  pin.append(rail, viewport);
}

// Mouse and trackpad screens with room for the pinned view; everything else keeps the stack.
const size = '(min-width: 900px) and (min-height: 560px) and (hover: hover) and (pointer: fine)';

// Pins the section and lets vertical scroll move the role cards sideways.
// Role i is fully in view at progress i / (count - 1), which is where its rail tick sits.
export function initExperienceTrack(section) {
  const pin = section?.querySelector('.rd-track');
  if (!pin) return () => {};
  const viewport = pin.querySelector('.rd-track-window');
  const list = pin.querySelector('.rd-track-list');
  const jobs = [...list.children];
  const buttons = [...pin.querySelectorAll('.rd-rail button')];
  const fill = pin.querySelector('.rd-rail-fill');
  const last = Math.max(1, jobs.length - 1);
  const media = gsap.matchMedia();
  const motion = motionQuery();

  media.add(motion === 'all' ? size : `${size} and ${motion}`, () => {
    pin.classList.add('is-tracking');
    const distance = () => Math.max(0, list.scrollWidth - viewport.clientWidth);
    // Cards bleed to the screen edge; the first one lines up with the page container.
    const measure = () => {
      gsap.set(list, { x: 0 });
      pin.style.setProperty('--rd-track-gutter', `${Math.max(20, Math.round(pin.getBoundingClientRect().left))}px`);
      pin.style.setProperty('--rd-job-max', `${Math.max(240, window.innerHeight - (viewport.getBoundingClientRect().top - pin.getBoundingClientRect().top) - 32)}px`);
    };
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);

    let active = -1;
    const mark = progress => {
      const index = Math.round(progress * last);
      if (index === active) return;
      active = index;
      jobs.forEach((job, i) => job.classList.toggle('is-current', i === index));
      buttons.forEach((button, i) => button.setAttribute('aria-current', i === index ? 'true' : 'false'));
    };

    const tween = gsap.to(list, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        pin: true,
        start: 'top top',
        end: () => `+=${distance()}`,
        scrub: true,
        invalidateOnRefresh: true,
        // Sits above Projects on the page, so its pin spacing must be measured first.
        refreshPriority: 1,
        onUpdate: self => {
          gsap.set(fill, { scaleX: self.progress });
          mark(self.progress);
        },
      },
    });
    const trigger = tween.scrollTrigger;
    gsap.set(fill, { scaleX: trigger.progress });
    mark(trigger.progress);

    const show = (index, animate = true) => {
      const top = trigger.start + (trigger.end - trigger.start) * (index / last);
      const smoother = ScrollSmoother.get();
      if (smoother) smoother.scrollTo(top, animate);
      else window.scrollTo({ top, behavior: animate ? 'smooth' : 'instant' });
    };
    const onClick = event => {
      const button = event.target.closest('[data-rd-job]');
      if (button) show(Number(button.dataset.rdJob));
    };
    // Tabbing into a card that is off to the side brings its role into view.
    const onFocus = event => {
      const job = event.target.closest('.rd-job');
      if (!job) return;
      const box = job.getBoundingClientRect();
      if (box.left < 0 || box.right > window.innerWidth) show(jobs.indexOf(job));
    };
    // Opening or closing a role's details changes the pinned height, so the spacer is re-measured.
    const onToggle = () => ScrollTrigger.refresh();
    pin.addEventListener('click', onClick);
    list.addEventListener('focusin', onFocus);
    list.addEventListener('toggle', onToggle, true);

    return () => {
      list.removeEventListener('toggle', onToggle, true);
      list.removeEventListener('focusin', onFocus);
      pin.removeEventListener('click', onClick);
      ScrollTrigger.removeEventListener('refreshInit', measure);
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set([list, fill], { clearProps: 'transform' });
      jobs.forEach(job => job.classList.remove('is-current'));
      buttons.forEach(button => button.removeAttribute('aria-current'));
      pin.style.removeProperty('--rd-track-gutter');
      pin.style.removeProperty('--rd-job-max');
      pin.classList.remove('is-tracking');
    };
  });

  return () => media.revert();
}
