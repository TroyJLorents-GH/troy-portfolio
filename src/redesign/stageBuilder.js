// Builds the same panel markup as the Projects stage so initWorkStage can drive any section.
// Items carry existing DOM nodes, which are moved (not copied) to keep their content and handlers.
export function buildStage({ id, label, noun, items }) {
  const stage = document.createElement('div');
  stage.className = `rd-stage rd-stage-${id}`;
  stage.setAttribute('role', 'group');
  stage.setAttribute('aria-roledescription', 'carousel');
  stage.setAttribute('aria-label', label);
  stage.dataset.rdNoun = noun;

  const viewport = document.createElement('div');
  viewport.className = 'rd-stage-viewport';
  viewport.id = `rd-${id}-viewport`;

  items.forEach((item, index) => {
    const panel = document.createElement('article');
    panel.className = 'rd-stage-panel';
    const titleId = `rd-${id}-panel-${index}`;
    panel.setAttribute('aria-labelledby', titleId);
    panel.innerHTML = `<div class="rd-stage-outer"><div class="rd-stage-inner"><div class="rd-feature">
      <div class="rd-feature-copy"></div><div class="rd-stage-visual"></div>
    </div></div></div>`;
    const copy = panel.querySelector('.rd-feature-copy');
    if (item.meta) {
      const meta = document.createElement('p');
      meta.className = 'rd-stage-meta';
      meta.textContent = item.meta;
      copy.append(meta);
    }
    const heading = document.createElement('h3');
    heading.id = titleId;
    heading.textContent = item.title;
    copy.append(heading, ...(item.copy || []));
    panel.querySelector('.rd-stage-visual').append(...(item.visual || []));
    viewport.append(panel);
  });

  const navigation = id === 'skills'
    ? `<select class="rd-skill-picker" aria-label="Choose a skill group" aria-controls="${viewport.id}"></select>`
    : items.map((item, index) => `<button type="button" class="rd-stage-dot" data-rd-panel="${index}" aria-label="Show ${item.title.replace(/"/g, '&quot;')}" aria-controls="${viewport.id}"><span></span></button>`).join('');
  const toolbar = document.createElement('div');
  toolbar.className = 'rd-stage-toolbar';
  toolbar.hidden = true;
  toolbar.innerHTML = `
    <div class="rd-stage-controls" role="group" aria-label="Browse ${label}">
      <button type="button" class="rd-stage-arrow" data-rd-step="-1" aria-label="Previous ${noun}" aria-controls="${viewport.id}">←</button>
      ${navigation}
      <button type="button" class="rd-stage-arrow" data-rd-step="1" aria-label="Next ${noun}" aria-controls="${viewport.id}">→</button>
    </div>
    <p class="rd-stage-hint" id="rd-${id}-hint">
      <span class="rd-stage-hint-keys">Scroll or use ↑ ↓ to browse.</span>
      <span class="rd-stage-hint-touch">Tap the panel, then swipe to browse.</span>
      <span class="rd-stage-hint-static">Use the arrows to browse.</span>
    </p>
    <button type="button" class="rd-stage-exit">Exit gestures</button>
    <p class="rd-sr-only" role="status" aria-atomic="true" data-rd-stage-status></p>`;

  const picker = toolbar.querySelector('.rd-skill-picker');
  if (picker) items.forEach((item, index) => picker.add(new Option(item.title, String(index))));
  stage.append(viewport, toolbar);
  return stage;
}

const text = node => node?.textContent.trim() ?? '';

export function stageSkills(section) {
  const groups = [...section.querySelectorAll('details')];
  if (!groups.length) return;
  const items = groups.map(group => {
    const [name, count] = group.querySelectorAll('summary > span');
    const grid = group.querySelector('summary + div');
    grid.classList.add('rd-skill-grid');
    const description = document.createElement('p');
    description.textContent = group.dataset.description;
    return {
      title: text(name),
      meta: text(count).replace(/\s*\+$/, ''),
      copy: group.dataset.description ? [description] : [],
      visual: [grid],
    };
  });
  const list = groups[0].parentElement;
  const stage = buildStage({ id: 'skills', label: 'skill groups', noun: 'skill group', items });
  // The group picker and arrows sit beside the section heading, above the panel.
  const heading = section.querySelector(':scope > div:first-child');
  if (heading && heading !== list) {
    const head = document.createElement('div');
    head.className = 'rd-stage-head';
    head.append(heading, stage.querySelector('.rd-stage-controls'));
    stage.prepend(head);
  }
  list.replaceWith(stage);
}

export function stageExperience(section) {
  const rows = [...section.querySelectorAll('.career-row')];
  if (!rows.length) return;
  const items = rows.map(row => {
    const [dates, body] = row.children;
    const [role, company, summary] = body.querySelectorAll(':scope > h3, :scope > p');
    const details = body.querySelector('details');
    summary?.classList.remove('mt-4');
    const org = document.createElement('p');
    org.textContent = text(company);
    return { meta: text(dates), title: text(role), copy: [org], visual: [summary, details].filter(Boolean) };
  });
  rows[0].before(buildStage({ id: 'experience', label: 'roles', noun: 'role', items }));
  rows.forEach(row => row.remove());
}

export function stageRepos(section) {
  const cards = [...section.querySelectorAll('.archive-card')];
  const list = section.querySelector('#project-list');
  if (!cards.length || !list) return;
  const searchText = cards.map(card => card.dataset.search || '');
  const items = cards.map(card => ({
    title: text(card.querySelector('summary')),
    copy: [card.querySelector('.archive-links')].filter(Boolean),
    visual: [card.querySelector('.project-copy'), card.querySelector('.project-tags')].filter(Boolean),
  }));
  const stage = buildStage({ id: 'repos', label: 'repositories', noun: 'repository', items });
  section.querySelector('.section-intro')?.remove();
  list.replaceWith(stage);

  // Replace the source input so its show/hide handler no longer targets the moved cards.
  // Search now jumps the stage to the first matching repository.
  const input = section.querySelector('#project-search');
  const count = section.querySelector('#project-count');
  const empty = section.querySelector('#project-empty');
  if (!input) return;
  const fresh = input.cloneNode(true);
  input.replaceWith(fresh);
  fresh.placeholder = 'Jump to a repo by name, technology, or keyword';
  fresh.addEventListener('input', () => {
    const query = fresh.value.trim().toLowerCase();
    const matches = query ? searchText.reduce((found, value, i) => (value.includes(query) ? [...found, i] : found), []) : [];
    if (count) count.textContent = query ? `${matches.length} match${matches.length === 1 ? '' : 'es'}` : `${cards.length} repos`;
    if (empty) empty.hidden = !query || matches.length > 0;
    if (matches.length) stage.rdGoto?.(matches[0]);
  });
  if (count) count.textContent = `${cards.length} repos`;
}
