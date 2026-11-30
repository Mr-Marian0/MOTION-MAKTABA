/** Follow Menu: the menu panel slams in and stops dead, but the items inside carry on, overshoot and settle a beat later: follow-through. */
import { kit, esc, labelsOf, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { burger, toggler } from './_nav.js';

export const meta = {
  title: 'Follow Menu',
  element: 'Hamburger menu',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Staggered', 'Inertial'],
  effect: ['Follow-through', 'Secondary-motion', 'Overshoot-motion'],
  purpose: ['Navigation', 'Continuity', 'Delight'],
  properties: ['Position', 'Shape'],
  description: 'The menu panel slides in from the right and stops dead, but its contents are loose: each item keeps travelling, leans with its own momentum, overshoots past its place and swings back, the lower ones later than the upper. Closing, the panel leaves first and the items are dragged after it.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Work, Studio, Journal, Contact' },
    { key: 'carry', label: 'Follow-through', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, unit: 'em', default: 1.4, live: true },
    { key: 'lag', label: 'Lag', group: 'Motion', type: 'range', min: 0, max: 0.2, step: 0.01, unit: 's', default: 0.06, live: true },
    tone('#3e2c1f', 'tone', '--sp-accent', 'Panel color'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-flw">
        <div class="sp-flw__page"><span class="sp-logo">MM</span>${bars(5)}</div>
        <nav class="sp-flw__panel" aria-label="Specimen menu">
          <ul>${labelsOf(p.labels, ['Work', 'Studio', 'Journal', 'Contact']).map((l) => `<li class="sp-flw__item"><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('')}</ul>
        </nav>
        ${burger('Open menu')}
        <p class="sp-note">Press the menu button</p>
      </div>`);
    const btn = k.$('.sp-nv__burger');
    const panel = k.$('.sp-flw__panel');
    const items = k.$$('.sp-flw__item');
    const [top, mid, low] = btn.children;
    gsap.set(panel, { xPercent: 102 });
    let tl;

    toggler(k, stage, btn, panel, (open) => {
      tl?.kill();
      panel.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      const em = parseFloat(getComputedStyle(panel).fontSize);
      const carry = Number(p.carry) * em;
      const lag = Number(p.lag);
      tl = gsap.timeline();
      tl.to(top, { y: open ? '0.45em' : 0, rotation: open ? 45 : 0, duration: 0.5, ease: 'back.out(3)' }, 0)
        .to(low, { y: open ? '-0.45em' : 0, rotation: open ? -45 : 0, duration: 0.5, ease: 'back.out(3)' }, 0.04)
        .to(mid, { scaleX: open ? 0 : 1, duration: 0.2 }, 0);
      if (open) {
        tl.to(panel, { xPercent: 0, duration: 0.35, ease: 'power4.out' }, 0);
        items.forEach((it, i) => {
          // Pushed in with the panel; it stops, the item does not: on past its place, leaning, then back.
          tl.fromTo(it, { x: carry * 1.5, skewX: 0 }, { x: -carry, skewX: 12, duration: 0.3 + i * lag, ease: 'power2.out' }, 0.25)
            .to(it, { x: 0, skewX: 0, duration: 1.1, ease: 'elastic.out(1, 0.35)' }, `>-0.02`);
        });
      } else {
        tl.to(items, { x: '-1.2em', skewX: -14, duration: 0.18, ease: 'power2.out', stagger: lag }, 0) // the panel pulls; items lean back
          .to(panel, { xPercent: 102, duration: 0.45, ease: 'power3.in' }, 0.08)
          .to(items, { x: carry * 2, skewX: 10, duration: 0.4, ease: 'power2.in', stagger: lag }, 0.2);
      }
      if (reducedMotion) tl.progress(1);
    });
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
