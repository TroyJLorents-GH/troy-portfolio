// Shares Blueprint's motion choice (localStorage `bp-view`, `bp-motion-offer`).
// Reduced motion is respected by default; a visitor can opt in, and the choice persists.
const stored = key => { try { return window.localStorage.getItem(key); } catch { return null; } };
const store = (key, value) => { try { window.localStorage.setItem(key, value); } catch { /* this visit only */ } };

export const motionOptIn = () => stored('bp-view') === 'motion';
// Media query for "animations allowed": always true after an opt-in.
export const motionQuery = () => (motionOptIn() ? 'all' : '(prefers-reduced-motion: no-preference)');

export function offerMotion() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced || motionOptIn() || stored('bp-motion-offer') === 'dismissed') return () => {};
  const offer = document.createElement('div');
  offer.className = 'rd-motion-offer';
  offer.setAttribute('role', 'region');
  offer.setAttribute('aria-label', 'Motion preference');
  offer.innerHTML = '<p>Animations are reduced on this device.</p><button type="button" data-accept>Turn on motion</button><button type="button" data-dismiss aria-label="Keep animations reduced">×</button>';
  offer.addEventListener('click', event => {
    if (event.target.closest('[data-accept]')) {
      store('bp-view', 'motion');
      window.location.reload();
    } else if (event.target.closest('[data-dismiss]')) {
      store('bp-motion-offer', 'dismissed');
      offer.remove();
    }
  });
  document.body.append(offer);
  return () => offer.remove();
}
