import gsap from 'gsap';
import { TextPlugin } from 'gsap/TextPlugin';
import './templateHero.scss';

gsap.registerPlugin(TextPlugin);

const specialties = ['websites', 'AI agents', 'chatbots', 'apps', 'databases', 'backends', 'frontends', 'games', 'brands'];

// Adapted from the local Shadcn Space Resume preview. See /licenses/shadcn-space-resume.txt.
export function templateHero(portraitColor) {
  return `<div class="rd-container rd-template-grid">
    <div class="rd-template-copy">
      <p class="rd-template-eyebrow">Full-stack products. Intelligent systems.</p>
      <h1 id="rd-name">I'm Troy <span>Lorents.</span></h1>
      <p class="rd-template-role">Senior Full-Stack<br>&amp; AI Engineer</p>
      <p class="rd-template-intro">I build the whole product, from the database and API to the experience people use. 9+ years of experience, with a focus on full-stack applications and AI systems.</p>
      <p class="rd-template-founder">Founder, useKnockout &amp; Automate Flows</p>
      <div class="rd-template-actions">
        <a class="rd-template-primary" href="/assets/Lorents%20Troy%20-%20Resume.pdf" target="_blank" rel="noopener noreferrer">View resume <span aria-hidden="true">↗</span></a>
        <span class="rd-template-profile">
          <a href="https://automateflows.21st.dev/" target="_blank" rel="noopener noreferrer" aria-describedby="rd-profile-rank">My 21st.dev profile <span aria-hidden="true">↗</span></a>
          <small id="rd-profile-rank">Weekly rank #3 of 772 · <time datetime="2026-11-29">Nov 29, 2026</time></small>
        </span>
        <span class="rd-template-profile">
          <a href="https://intheloop.engineering.asu.edu/2026/06/02/congratulations-to-the-2026-fulton-difference-award-winners/" target="_blank" rel="noopener noreferrer" aria-describedby="rd-award-note">2026 Innovation Award <span aria-hidden="true">↗</span></a>
          <small id="rd-award-note">Fulton Difference Award, ASU Engineering</small>
        </span>
        <a href="https://yourpeptideiq.com/" target="_blank" rel="noopener noreferrer">Explore PeptideIQ <span aria-hidden="true">↗</span></a>
        <a href="#contact">Let’s talk <span aria-hidden="true">↓</span></a>
      </div>
    </div>
    <figure class="rd-template-portrait">
      <img src="/assets/blueprint/troy-portrait-${portraitColor}.jpg" alt="Troy Lorents" width="768" height="808" fetchpriority="high" decoding="async">
      <figcaption>
        <span class="rd-sr-only">I build ${specialties.slice(0, -1).join(', ')}, and ${specialties[specialties.length - 1]}.</span>
        <span class="rd-template-caption" aria-hidden="true">I build <strong data-build-word>${specialties[0]}.</strong></span>
        <button type="button" data-word-toggle aria-label="Pause word animation" aria-pressed="false" title="Pause word animation" hidden>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path class="rd-pause-icon" d="M6 5h4v14H6zm8 0h4v14h-4z"/>
            <path class="rd-play-icon" d="M7 4v16l13-8z"/>
          </svg>
        </button>
      </figcaption>
    </figure>
  </div>`;
}

// Called inside the page's existing motion matchMedia context.
export function animateTemplateHero(main, enter) {
  const grid = main.querySelector('.rd-template-grid');
  if (enter) {
    gsap.timeline({ defaults: { duration: .8, ease: 'power3.out' } })
      .from(grid.querySelectorAll('.rd-template-copy > *'), { y: 20, opacity: .4, stagger: .065 }, 0)
      .from(grid.querySelector('.rd-template-portrait'), { y: 20, opacity: .65 }, .05);
  }

  const caption = grid.querySelector('figcaption');
  const word = caption.querySelector('[data-build-word]');
  const button = caption.querySelector('[data-word-toggle]');
  const timeline = gsap.timeline({ repeat: -1, paused: true });
  [...specialties.slice(1), specialties[0]].forEach(nextWord => {
    timeline.to(word, { duration: .24, text: { value: '', rtl: true }, ease: 'none' }, '+=2')
      .to(word, { duration: .55, text: nextWord + '.', ease: 'none' });
  });

  let userPaused = false;
  let visible = false;
  const sync = () => timeline.paused(userPaused || !visible || document.hidden);
  const toggle = () => {
    userPaused = !userPaused;
    button.setAttribute('aria-pressed', String(userPaused));
    button.title = userPaused ? 'Resume word animation' : 'Pause word animation';
    sync();
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(caption);
  button.hidden = false;
  button.addEventListener('click', toggle);
  document.addEventListener('visibilitychange', sync);

  return () => {
    observer.disconnect();
    button.removeEventListener('click', toggle);
    document.removeEventListener('visibilitychange', sync);
    button.hidden = true;
    button.setAttribute('aria-pressed', 'false');
    button.title = 'Pause word animation';
    word.textContent = specialties[0] + '.';
  };
}
