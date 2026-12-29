import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initWorkStage } from './workStage';
import { stageExperience, stageRepos, stageSkills } from './stageBuilder';
import { buildExperienceTrack, initExperienceTrack } from './experienceTrack';
import { initSectionSnap } from './sectionSnap';
import { initPageScroll } from './pageScroll';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { motionQuery, offerMotion } from './motion';
import { templateHero, animateTemplateHero } from './templateHero';
import { buildWorkView } from './work';
import { initBuildSteps } from './buildSteps';
import './redesign.scss';

const resumeUrl = '/assets/Lorents%20Troy%20-%20Resume.pdf';
const defaultPortrait = 'studio';
const comparisonPortraits = ['green', 'blue', 'light-blue'];

function makeElement(tag, className, html) {
  const element = document.createElement(tag);
  element.className = className;
  if (html) element.innerHTML = html;
  return element;
}

function renderHero(heroVariant, portraitColor) {
  const bookmarkedHero = heroVariant === '21st';
  const [width, height] = portraitColor === defaultPortrait ? [1217, 1280] : [768, 808];
  const portraitImage = `<img src="/assets/blueprint/troy-portrait-${portraitColor}.jpg" alt="Troy Lorents" width="${width}" height="${height}" fetchpriority="high" decoding="async">`;
  const portrait = `<figure class="rd-portrait">${portraitImage}</figure>`;
  const copy = `<div class="rd-hero-copy">
          ${bookmarkedHero ? '' : '<h1 id="rd-name">Troy Lorents</h1>'}
          <p class="rd-role">Senior Full-Stack &amp; AI Engineer</p>
          <p class="rd-intro">I build full-stack products and AI systems, from the database and API to the experience people use. I develop applications at Arizona State University and founded useKnockout and Automate Flows.</p>
          <div class="rd-actions">
            <a class="rd-button" href="#work">View selected work <span aria-hidden="true">↓</span></a>
            <a class="rd-text-link" href="${resumeUrl}" target="_blank" rel="noopener noreferrer">Resume <span aria-hidden="true">↗</span></a>
          </div>
        </div>`;

  // Composition based on Portfolio Hero by waleedkibhen on 21st.dev.
  const stage = `<div class="rd-bookmark-stage">
    <h1 id="rd-name"><span>Troy</span> <span>Lorents</span></h1>
    ${portrait}
  </div>`;
  const layout = heroVariant === 'template' ? templateHero(portraitImage) :
    `<div class="rd-container rd-hero-layout">${bookmarkedHero ? stage + copy : copy + portrait}</div>`;
  return `<section class="rd-hero rd-hero-${bookmarkedHero ? 'bookmark' : heroVariant}" id="about" aria-labelledby="rd-name">
      ${layout}
      <ul class="rd-stats rd-container" aria-label="Impact at Arizona State University">
        <li><strong>450+</strong><span>SAMS users at ASU</span></li>
        <li><strong>~80%</strong><span>Less hiring processing time</span></li>
        <li><strong><s>$850</s> $60</strong><span>Monthly AWS hosting</span></li>
        <li><strong>600+</strong><span>Student .NET projects hosted</span></li>
      </ul>
    </section>`;
}

function buildHome(main, sourceMain, links, workUrl, heroVariant, portraitColor) {
  main.innerHTML = `
    ${renderHero(heroVariant, portraitColor)}
    <div class="rd-snap" role="region" aria-label="Portfolio sections"><div class="rd-snap-content">
    <div class="rd-sheet rd-snap-panel" data-rd-slot="skills"></div>
    <div class="rd-sheet rd-snap-panel" data-rd-slot="experience"></div>
    <div class="rd-snap-panel rd-snap-projects">
    <section class="rd-selected rd-container" id="work" aria-labelledby="rd-work-title">
      <header class="rd-section-header">
        <h2 id="rd-work-title">Projects</h2>
        <a class="rd-text-link" href="${workUrl}">Case studies <span aria-hidden="true">↗</span></a>
      </header>
      <div class="rd-stage" role="group" aria-roledescription="carousel" aria-labelledby="rd-work-title">
        <div class="rd-stage-viewport" id="rd-stage-viewport">
      <article class="rd-stage-panel" aria-labelledby="rd-panel-knockout">
        <div class="rd-stage-outer"><div class="rd-stage-inner">
        <div class="rd-feature rd-knockout">
        <div class="rd-feature-copy">
          <h3 id="rd-panel-knockout">useKnockout</h3>
          <p>An image processing platform with a browser workspace, a commercial API, and SDKs for Python, Node.js, and React.</p>
          <div class="rd-actions">
            <a class="rd-text-link" href="${workUrl}#case-useknockout">Case study <span aria-hidden="true">↗</span></a>
            <a class="rd-text-link rd-secondary-link" data-rd-link="knockout" target="_blank" rel="noopener noreferrer">Visit product <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div class="rd-stage-visual">
          <figure class="rd-product-frame">
            <img src="/assets/blueprint/useknockout-homepage.png" alt="useKnockout homepage showing its background removal tool" width="2000" height="1125" loading="lazy" decoding="async">
          </figure>
        </div>
        </div>
        </div></div>
      </article>
      <article class="rd-stage-panel" aria-labelledby="rd-panel-the-terraces">
        <div class="rd-stage-outer"><div class="rd-stage-inner">
          <div class="rd-feature">
            <div class="rd-feature-copy">
              <h3 id="rd-panel-the-terraces">The Terraces</h3>
              <p>A featured project on the DEVOPS Residences website. From the homepage, visitors can tour The Terraces, explore its hillside site plan, and watch a sketch become a coastal render.</p>
              <div class="rd-actions">
                <a class="rd-text-link" data-rd-link="devopsResidences" target="_blank" rel="noopener noreferrer">Showcase homepage <span aria-hidden="true">↗</span></a>
                <a class="rd-text-link rd-secondary-link" data-rd-link="terraces" target="_blank" rel="noopener noreferrer">Tour The Terraces <span aria-hidden="true">↗</span></a>
                <a class="rd-text-link rd-secondary-link" href="${workUrl}#case-the-terraces">Case study <span aria-hidden="true">↗</span></a>
              </div>
            </div>
            <div class="rd-stage-visual">
              <figure class="rd-product-frame">
                <img src="/assets/blueprint/the-terraces-preview.jpg" alt="Stepped garden residences and an infinity pool overlooking Coral Bay" width="1440" height="810" loading="lazy" decoding="async">
              </figure>
            </div>
          </div>
        </div></div>
      </article>
      <article class="rd-stage-panel" aria-labelledby="rd-panel-peptideiq">
        <div class="rd-stage-outer"><div class="rd-stage-inner">
        <div class="rd-feature rd-peptideiq">
        <div class="rd-feature-copy">
          <h3 id="rd-panel-peptideiq">PeptideIQ</h3>
          <p>Protocol planning and tracking, from dosage math to the injection log. Built with React and TypeScript on MUI X Pro.</p>
          <div class="rd-actions">
            <a class="rd-text-link" href="${workUrl}#case-peptideiq">Case study <span aria-hidden="true">↗</span></a>
            <a class="rd-text-link rd-secondary-link" data-rd-link="peptideiq" target="_blank" rel="noopener noreferrer">Visit product <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div class="rd-stage-visual">
          <figure class="rd-product-frame">
            <img src="/assets/blueprint/peptideiq-hero.png" alt="PeptideIQ homepage" width="1292" height="778" loading="lazy" decoding="async">
          </figure>
        </div>
        </div>
        </div></div>
      </article>
      <article class="rd-stage-panel" aria-labelledby="rd-panel-agent-os">
        <div class="rd-stage-outer"><div class="rd-stage-inner">
        <div class="rd-feature rd-agent-os">
        <div class="rd-feature-copy">
          <h3 id="rd-panel-agent-os">Agent OS</h3>
          <p>A platform for multi-agent AI workflows that a single model cannot hold in one pass, with provider-agnostic routing and an approval queue.</p>
          <div class="rd-actions">
            <a class="rd-text-link" href="${workUrl}#case-agent-os">Case study <span aria-hidden="true">↗</span></a>
            <a class="rd-text-link rd-secondary-link" data-rd-link="agentOs" target="_blank" rel="noopener noreferrer">Explore Agent OS <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div class="rd-stage-visual">
        <figure class="rd-system" aria-labelledby="rd-agent-caption">
          <figcaption id="rd-agent-caption">How a request moves through Agent OS</figcaption>
          <div class="rd-system-steps">
            <ol>
              <li><span class="rd-node" aria-hidden="true"></span><strong>LLM router</strong><span>Fallback and cost tracking</span></li>
              <li><span class="rd-node" aria-hidden="true"></span><strong>Six agents</strong><span>Approval queue and memory</span></li>
              <li><span class="rd-node" aria-hidden="true"></span><strong>Stores</strong><span>Neo4j, Redis, Qdrant</span></li>
            </ol>
            <div class="rd-system-track" aria-hidden="true"><div class="rd-system-progress"></div></div>
          </div>
        </figure>
        </div>
        </div>
        </div></div>
      </article>
      <article class="rd-stage-panel" aria-labelledby="rd-panel-sams">
        <div class="rd-stage-outer"><div class="rd-stage-inner">
        <div class="rd-feature rd-sams">
        <div class="rd-feature-copy">
          <h3 id="rd-panel-sams">SAMS</h3>
          <p>I built ASU’s student hiring platform across the database, API, and React frontend. It serves 450+ users and cut processing time by about 80%.</p>
          <div class="rd-actions">
            <a class="rd-text-link" href="${workUrl}#case-sams">Case study <span aria-hidden="true">↗</span></a>
            <a class="rd-text-link rd-secondary-link" href="${workUrl}#build">Try class lookup <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <div class="rd-stage-visual">
        <figure class="rd-system" aria-labelledby="rd-system-caption">
          <figcaption id="rd-system-caption">How class lookup works</figcaption>
          <div class="rd-system-steps">
            <ol>
              <li><span class="rd-node" aria-hidden="true"></span><strong>Course records</strong><span>SQL Server</span></li>
              <li><span class="rd-node" aria-hidden="true"></span><strong>Filtered results</strong><span>FastAPI</span></li>
              <li><span class="rd-node" aria-hidden="true"></span><strong>Class lookup</strong><span>React</span></li>
            </ol>
            <div class="rd-system-track" aria-hidden="true"><div class="rd-system-progress"></div></div>
          </div>
        </figure>
        </div>
        </div>
        </div></div>
      </article>
      <article class="rd-stage-panel" aria-labelledby="rd-panel-aether">
        <div class="rd-stage-outer"><div class="rd-stage-inner">
          <div class="rd-feature">
            <div class="rd-feature-copy">
              <h3 id="rd-panel-aether">AETHER</h3>
              <p>A free reference library of motion components for other developers. Run each one live, tune it, and copy its full source. Built with GSAP, anime.js, WebGL, SVG, and CSS.</p>
              <div class="rd-actions">
                <a class="rd-text-link" href="https://aether-motion-lab-gilt.vercel.app/" target="_blank" rel="noopener noreferrer">Browse the components <span aria-hidden="true">↗</span></a>
              </div>
            </div>
            <div class="rd-stage-visual">
              <figure class="rd-product-frame">
                <img src="/assets/blueprint/aether-preview.jpg" alt="AETHER homepage with a grid of live motion components and filters by tool" width="1440" height="810" loading="lazy" decoding="async">
              </figure>
            </div>
          </div>
        </div></div>
      </article>
      <article class="rd-stage-panel" aria-labelledby="rd-panel-gsap-explorer">
        <div class="rd-stage-outer"><div class="rd-stage-inner">
          <div class="rd-feature">
            <div class="rd-feature-copy">
              <h3 id="rd-panel-gsap-explorer">GSAP Explorer</h3>
              <p>A free reference site for web animation. Try every GSAP plugin, play with Anime.js and Three.js effects, work through fix guides, and copy the code into your own project.</p>
              <div class="rd-actions">
                <a class="rd-text-link" href="https://gsap-explorer.vercel.app/" target="_blank" rel="noopener noreferrer">Explore the site <span aria-hidden="true">↗</span></a>
                <a class="rd-text-link rd-secondary-link" href="https://gsap-explorer.vercel.app/playground.html" target="_blank" rel="noopener noreferrer">Open playground <span aria-hidden="true">↗</span></a>
              </div>
            </div>
            <div class="rd-stage-visual">
              <figure class="rd-product-frame">
                <img src="/assets/blueprint/gsap-explorer-preview.jpg" alt="GSAP Explorer homepage with two intertwined 3D coils beside the headline Explore GSAP in motion" width="1440" height="810" loading="lazy" decoding="async">
              </figure>
            </div>
          </div>
        </div></div>
      </article>
        </div>
        <div class="rd-stage-toolbar" hidden>
          <div class="rd-stage-controls" role="group" aria-label="Browse selected work">
            <button type="button" class="rd-stage-arrow" data-rd-step="-1" aria-label="Previous project" aria-controls="rd-stage-viewport">←</button>
            <button type="button" class="rd-stage-dot" data-rd-panel="0" aria-label="Show useKnockout" aria-controls="rd-stage-viewport"><span></span></button>
            <button type="button" class="rd-stage-dot" data-rd-panel="1" aria-label="Show The Terraces" aria-controls="rd-stage-viewport"><span></span></button>
            <button type="button" class="rd-stage-dot" data-rd-panel="2" aria-label="Show PeptideIQ" aria-controls="rd-stage-viewport"><span></span></button>
            <button type="button" class="rd-stage-dot" data-rd-panel="3" aria-label="Show Agent OS" aria-controls="rd-stage-viewport"><span></span></button>
            <button type="button" class="rd-stage-dot" data-rd-panel="4" aria-label="Show SAMS" aria-controls="rd-stage-viewport"><span></span></button>
            <button type="button" class="rd-stage-dot" data-rd-panel="5" aria-label="Show AETHER" aria-controls="rd-stage-viewport"><span></span></button>
            <button type="button" class="rd-stage-dot" data-rd-panel="6" aria-label="Show GSAP Explorer" aria-controls="rd-stage-viewport"><span></span></button>
            <button type="button" class="rd-stage-arrow" data-rd-step="1" aria-label="Next project" aria-controls="rd-stage-viewport">→</button>
          </div>
          <p class="rd-stage-hint" id="rd-stage-hint">
            <span class="rd-stage-hint-keys">Scroll or use ↑ ↓ to browse.</span>
            <span class="rd-stage-hint-touch">Tap the panel, then swipe to browse.</span>
            <span class="rd-stage-hint-static">Use the arrows to browse.</span>
          </p>
          <button type="button" class="rd-stage-exit">Exit gestures</button>
          <p class="rd-sr-only" role="status" aria-atomic="true" data-rd-stage-status></p>
        </div>
      </div>
    </section>
    </div>
    <div class="rd-sheet rd-snap-panel" data-rd-slot="repos"></div>
    </div></div>`;
  Object.entries(links).forEach(([key, href]) => {
    const link = main.querySelector(`[data-rd-link="${key}"]`);
    if (link && href) link.href = href;
  });

  // Move source nodes so search, accordions, and their handlers keep working.
  const fill = (slot, sections) => {
    const target = main.querySelector(`[data-rd-slot="${slot}"]`);
    sections.forEach(([id, heading]) => {
      const section = sourceMain.querySelector(`#${id}`);
      if (!section) return;
      section.querySelector('.eyebrow')?.remove();
      const title = section.querySelector('h2');
      if (title) title.textContent = heading;
      target.append(section);
    });
  };
  fill('skills', [['skills', 'Skills']]);
  fill('experience', [['experience', 'Work experience'], ['education', 'Education & credentials']]);
  fill('repos', [['projects', 'GitHub repos']]);
  main.querySelector('#education')?.classList.add('rd-education-compact');
  // Each section browses as its own continuous-sections stage, like Projects.
  stageSkills(main.querySelector('#skills'));
  // The default page scrolls roles sideways as a timeline; section stepping keeps the stage.
  if (heroVariant === 'template') buildExperienceTrack(main.querySelector('#experience'));
  else stageExperience(main.querySelector('#experience'));
  stageRepos(main.querySelector('#projects'));

  const contact = sourceMain.querySelector('#contact');
  contact.classList.add('rd-contact', 'rd-container');
  contact.querySelector('.eyebrow')?.remove();
  main.append(contact);
}

function animateHome(main, heroVariant) {
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add(motionQuery(), () => {
    // Inside section stepping, scrubs follow the box instead of the page.
    const scroller = main.querySelector('.rd-snap.is-snapping') || undefined;
    const enter = !window.location.hash && window.scrollY < 80;
    let disposeHero;
    if (heroVariant === 'template') {
      disposeHero = animateTemplateHero(main, enter);
    } else if (enter) {
      const hero = gsap.timeline({ defaults: { duration: .7, ease: 'power3.out' } });
      if (heroVariant === '21st') {
        hero.from('.rd-bookmark-stage h1 span', { opacity: .4, filter: 'blur(10px)', y: 16, stagger: .10 }, 0)
          .from('.rd-bookmark-stage .rd-portrait img', { opacity: .72, scale: 1.045, transformOrigin: 'center top' }, .10)
          .from('.rd-hero-copy > *', { y: 12, opacity: .7, stagger: .06 }, .18);
      } else {
        hero.from('.rd-hero-copy > *', { y: 18, opacity: .65, stagger: .08 }, 0)
          .from('.rd-portrait img', { scale: 1.035, transformOrigin: 'center top', clipPath: 'inset(0 3% 3% 3%)' }, 0);
      }
    }

    gsap.fromTo('.rd-product-frame img', { scale: 1.09, yPercent: 3 }, {
      scale: 1.02, yPercent: 0, ease: 'none',
      scrollTrigger: { scroller, trigger: '.rd-knockout', start: 'top 92%', end: 'center 44%', scrub: true },
    });

    gsap.utils.toArray('.rd-system').forEach(figure => {
      const system = gsap.timeline({
        scrollTrigger: { scroller, trigger: figure, start: 'top 94%', end: 'center 50%', scrub: true },
        defaults: { ease: 'none' },
      });
      system.from(figure.querySelector('.rd-system-progress'), { scaleX: 0, duration: 1 }, 0);
      figure.querySelectorAll('li').forEach((stage, index) => system.from(stage, { opacity: .63, y: 5, duration: .34 }, index * .33));
    });
    return disposeHero;
  }, main);
  return () => media.revert();
}

export function initRedesign(params) {
  const shell = document.querySelector('.page-shell');
  const sourceMain = shell.querySelector('main');
  // Existing shared section URLs still reach their full content after the split.
  const initialFragment = window.location.hash;
  let initialHash = initialFragment.slice(1);
  try { initialHash = decodeURIComponent(initialHash); } catch { /* Keep malformed hashes harmless. */ }
  const hashTarget = document.getElementById(initialHash);
  // Skills, experience, education, and the repo archive now live on the home page.
  const workHash = ['build', 'impact'].includes(initialHash)
    || !!hashTarget?.closest('#impact, .engineering-story, .work-case');
  const work = params.get('section') === 'work' || (!params.has('section') && workHash);
  const requestedHero = params.get('hero');
  const heroVariant = ['21st', 'side-by-side'].includes(requestedHero) ? requestedHero : 'template';
  const requestedPortrait = params.get('photo');
  const portraitColor = heroVariant !== 'side-by-side' && comparisonPortraits.includes(requestedPortrait) ? requestedPortrait : defaultPortrait;
  const heroQuery = heroVariant === 'template' ? '' : `&hero=${heroVariant}`;
  const photoQuery = portraitColor === defaultPortrait ? '' : `&photo=${portraitColor}`;
  const homeUrl = `?view=redesign${heroQuery}${photoQuery}`;
  const workUrl = `${homeUrl}&section=work`;
  const main = makeElement('main', work ? 'rd-work-page' : 'rd-home');
  main.id = 'portfolio-content';
  main.tabIndex = -1;

  const oldNav = shell.querySelector('nav');
  const links = {
    knockout: sourceMain.querySelector('#project-live').href,
    peptideiq: sourceMain.querySelector('#project-peptideiq')?.href,
    agentOs: sourceMain.querySelector('#selected-agent-os')?.href,
    terraces: sourceMain.querySelector('#project-the-terraces')?.href,
    devopsResidences: sourceMain.querySelector('#project-devops-residences')?.href,
    github: oldNav.querySelector('#nav-github').href,
    linkedin: oldNav.querySelector('#nav-linkedin').href,
  };
  const header = makeElement('header', 'rd-header', `
    <div class="rd-container rd-header-inner">
      <a class="rd-wordmark" href="${work ? homeUrl : '#about'}" aria-label="Troy Lorents, introduction">TL<span>.</span></a>
      <nav aria-label="Primary navigation">
        <a href="${work ? homeUrl : ''}#skills">Skills</a>
        <a href="${work ? homeUrl : ''}#experience">Experience</a>
        <a href="${work ? homeUrl : ''}#work">Projects</a>
        <a href="${work ? homeUrl : ''}#projects">Repos</a>
        <a href="${work ? homeUrl : ''}#contact">Contact</a>
      </nav>
      <a class="rd-nav-resume" href="${resumeUrl}" target="_blank" rel="noopener noreferrer">Résumé <span aria-hidden="true">↗</span></a>
    </div>`);
  const footer = makeElement('footer', 'rd-footer', `
    <div class="rd-container rd-footer-inner">
      <p>© ${new Date().getFullYear()} Troy Lorents</p>
      <nav aria-label="Professional links">
        <a href="${resumeUrl}" target="_blank" rel="noopener noreferrer">Resume</a>
        <a href="${links.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href="${links.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </nav>
    </div>`);

  const disposeWork = work ? buildWorkView(main, sourceMain) : undefined;
  if (!work) buildHome(main, sourceMain, links, workUrl, heroVariant, portraitColor);

  document.body.classList.add('portfolio-redesign');
  oldNav.replaceWith(header);
  sourceMain.replaceWith(main, footer);
  document.querySelector('.scroll-progress')?.remove();
  const skip = document.querySelector('#skip-content');
  if (skip) {
    skip.href = '#portfolio-content';
    skip.textContent = 'Skip to content';
  }
  if (work) document.title = 'Work | Troy Lorents';

  if (window.location.hash) {
    // A reload may restore the old scroll position after the first layout frame.
    // Align the rebuilt section once the browser finishes that restoration.
    const alignFragment = () => requestAnimationFrame(() => {
      if (window.location.hash !== initialFragment) return;
      const targetId = initialHash === 'hero' ? 'about' : initialHash === 'portfolio' ? 'work' : initialHash;
      const target = document.getElementById(targetId);
      if (target && main.contains(target)) {
        const smoother = ScrollSmoother.get();
        if (smoother) smoother.scrollTo(target, false, 'top 16px');
        else target.scrollIntoView({ block: 'start' });
      }
    });
    if (document.readyState === 'complete') alignFragment();
    else window.addEventListener('pageshow', alignFragment, { once: true });
  }
  if (work) {
    const disposeSteps = initBuildSteps(main.querySelector('.engineering-story'));
    return () => {
      disposeSteps();
      disposeWork();
    };
  }
  const disposeStages = [...main.querySelectorAll('.rd-stage')].map(initWorkStage);
  const disposeScroll = heroVariant === 'template'
    ? initPageScroll(header, main, footer)
    : initSectionSnap(main.querySelector('.rd-snap'));
  // Created before the Projects scrubs so triggers refresh in page order.
  const disposeTrack = initExperienceTrack(main.querySelector('#experience'));
  const disposeMotion = animateHome(main, heroVariant);
  const disposeOffer = offerMotion();
  return () => {
    disposeOffer();
    disposeMotion();
    disposeTrack();
    disposeScroll();
    disposeStages.forEach(dispose => dispose());
  };
}
