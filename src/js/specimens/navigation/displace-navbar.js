/** Displace Navbar: the pointer presses into the bar like a thumb into rubber: links near it are displaced outward, the one under it swells. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Displace Navbar',
  element: 'Navbar',
  trigger: ['Cursor move', 'Hover', 'Click'],
  behavior: ['Proximity-aware', 'Repulsive', 'Elastic'],
  effect: ['Displacement', 'Deformation'],
  purpose: ['Focus', 'Affordance', 'Delight'],
  properties: ['Position', 'Scale', 'Spacing'],
  description: 'Run the pointer along the bar: the links nearest it are shoved aside, as if a thumb pressed into a rubber strip, and the link right under it swells. Leave the bar and the strip springs flat again.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Index, Work, Lab, Archive, Contact' },
    { key: 'force', label: 'Push', group: 'Motion', type: 'range', min: 0, max: 2.5, step: 0.1, unit: 'em', default: 1.2, live: true },
    { key: 'reach', label: 'Reach', group: 'Motion', type: 'range', min: 2, max: 12, step: 0.5, unit: 'em', default: 5, live: true },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-dsp">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">${links(labelsOf(p.labels, ['Index', 'Work', 'Lab', 'Archive', 'Contact']))}</ul>
        </nav>
        <p class="sp-note">Slide the pointer along the links</p>
      </div>`);
    const list = k.$('.sp-nv__links');
    const as = k.$$('.sp-nv__links a');
    chooser(k, as, () => {});

    k.on(list, 'pointermove', (e) => {
      if (reducedMotion) return;
      const em = parseFloat(getComputedStyle(list).fontSize);
      const px = e.clientX - list.getBoundingClientRect().left;
      const R = Number(p.reach) * em;
      as.forEach((a) => {
        const u = (a.offsetLeft + a.offsetWidth / 2 - px) / R;
        const f = Math.exp(-u * u);
        // u·e^(−u²) is 0 under the pointer and peaks just beside it: a dent with a raised rim.
        gsap.to(a, { x: 2.33 * u * f * Number(p.force) * em, scale: 1 + 0.3 * f, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
      });
    });
    k.on(list, 'pointerleave', () => gsap.to(as, { x: 0, scale: 1, duration: 1.1, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' }));

    return () => k.destroy();
  },
};
