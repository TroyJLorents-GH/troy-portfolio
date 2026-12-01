import './work.scss';

// Move source nodes so links, input state, and existing handlers keep their identity.
export function buildWorkView(main, sourceMain) {
  const header = document.createElement('header');
  header.className = 'rd-work-intro';
  header.innerHTML = '<h1>Projects &amp; case studies</h1><nav aria-label="Work page sections"><a href="#work">Case studies</a><a href="#build">SAMS walkthrough</a><a href="#impact">Impact at ASU</a></nav>';
  main.append(header);
  const move = id => {
    const node = sourceMain.querySelector(`#${id}`);
    if (node) main.append(node);
    return node;
  };
  const work = move('work');
  const existingBuild = sourceMain.querySelector('#build');
  const story = sourceMain.querySelector('.engineering-story');
  if (existingBuild) main.append(existingBuild);
  else if (story) {
    const build = document.createElement('section');
    build.id = 'build';
    build.className = 'rd-build-section';
    const title = story.querySelector('.engineering-guide h2');
    title.id = 'rd-build-title';
    title.textContent = 'SAMS class lookup';
    build.setAttribute('aria-labelledby', title.id);
    // Experience lives on the home page; from here the next stop is the impact numbers.
    const skip = story.querySelector('#hero-skip');
    if (skip) {
      skip.href = '#impact';
      skip.textContent = 'Skip to impact ↓';
    }
    const hint = story.querySelector('.engineering-scroll-hint');
    if (hint) hint.textContent = 'SCROLL TO STEP THROUGH ↓';
    build.append(story);
    main.append(build);
  }
  // Skills, experience, education, and repos live on the home page.
  move('impact');

  const headings = {
    work: 'Case studies',
  };
  Object.entries(headings).forEach(([id, heading]) => {
    const section = main.querySelector(`#${id}`);
    const title = section?.querySelector('h2');
    if (title) title.textContent = heading;
    section?.querySelector('.eyebrow')?.remove();
  });

  const disposers = [];
  function wireTabs(root, tabSelector, panelSelector) {
    if (!root) return;
    const tabs = [...root.querySelectorAll(tabSelector)];
    const panels = [...root.querySelectorAll(panelSelector)];
    if (!tabs.length || tabs.length !== panels.length) return;
    root.classList.add('rd-tabs-ready');
    const select = index => {
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
        panels[i].setAttribute('role', 'tabpanel');
        panels[i].setAttribute('aria-labelledby', tab.id);
      });
    };
    tabs.forEach((tab, index) => {
      const click = () => select(index);
      const key = event => {
        let next;
        if (['ArrowRight', 'ArrowDown'].includes(event.key)) next = (index + 1) % tabs.length;
        else if (['ArrowLeft', 'ArrowUp'].includes(event.key)) next = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        select(next);
        tabs[next].focus();
      };
      tab.addEventListener('click', click);
      tab.addEventListener('keydown', key);
      disposers.push(() => {
        tab.removeEventListener('click', click);
        tab.removeEventListener('keydown', key);
      });
    });
    const hashIndex = panels.findIndex(panel => `#${panel.id}` === window.location.hash);
    select(hashIndex >= 0 ? hashIndex : 0);
    const hash = () => {
      const index = panels.findIndex(panel => `#${panel.id}` === window.location.hash);
      if (index >= 0) select(index);
    };
    window.addEventListener('hashchange', hash);
    disposers.push(() => window.removeEventListener('hashchange', hash));
  }
  wireTabs(work, '.case-rail [role="tab"]', '.work-case');
  wireTabs(main.querySelector('.engineering-story'), '.engineering-tabs [role="tab"]', '.engineering-panel');
  return () => disposers.forEach(dispose => dispose());
}
