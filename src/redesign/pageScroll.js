import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { motionQuery } from './motion';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

// The browser owns the scrollbar. Keep fixed UI (skip link, assistant, motion
// controls) outside the content that ScrollSmoother translates.
export function initPageScroll(header, main, footer) {
  const media = gsap.matchMedia();
  const desktop = '(hover: hover) and (pointer: fine)';
  const motion = motionQuery();
  media.add(motion === 'all' ? desktop : desktop + ' and ' + motion, () => {
    const wrapper = document.createElement('div');
    const content = document.createElement('div');
    header.before(wrapper);
    wrapper.append(content);
    content.append(header, main, footer);
    const smoother = ScrollSmoother.create({
      wrapper, content, smooth: .55,
      onFocusIn: (_smoother, event) => event.target.tabIndex !== -1,
    });
    // A hidden-overflow wrapper can scroll a second time when the browser
    // focuses a control. Clip it so only the document scrollbar moves.
    wrapper.style.overflow = 'clip';

    function scrollToFragment(id, animate) {
      const target = document.getElementById(id);
      if (!target || !content.contains(target)) return false;
      smoother.scrollTo(target, animate, 'top 16px');
      return true;
    }

    function followLink(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a[href^="#"]');
      if (!link || link.target || link.hasAttribute('download')) return;
      const id = link.hash.slice(1);
      if (!scrollToFragment(id, true)) return;
      event.preventDefault();
      if (link.hash !== window.location.hash) window.history.pushState(null, '', link.hash);
      const target = document.getElementById(id);
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }

    const restoreFragment = () => scrollToFragment(window.location.hash.slice(1), false);
    document.addEventListener('click', followLink);
    window.addEventListener('hashchange', restoreFragment);
    return () => {
      document.removeEventListener('click', followLink);
      window.removeEventListener('hashchange', restoreFragment);
      smoother.kill();
      wrapper.replaceWith(header, main, footer);
    };
  });
  return () => media.revert();
}
