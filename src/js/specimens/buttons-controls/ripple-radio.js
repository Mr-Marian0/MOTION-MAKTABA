/** Ripple Radio: the options float on water. Choosing one drops a ring wave from it; each other option bobs as the wave passes under it. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { radios, radioGroup, em } from './_bc.js';

export const meta = {
  title: 'Ripple Radio',
  element: 'Radio',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Cascading', 'Position-aware'],
  effect: ['Surface-wave', 'Ripple-deformation', 'Bobbing'],
  purpose: ['Feedback', 'Continuity', 'Delight'],
  properties: ['Position', 'Scale', 'Opacity'],
  description: 'Options sit in a row like floats on a pond. Pick one and it dips, sending rings out across the surface; each of the others bobs up and down as the wave reaches it, the far ones later and less.',
  params: [
    { key: 'labels', label: 'Options', group: 'Content', type: 'text', default: 'Calm, Breeze, Gust, Storm, Gale' },
    { key: 'wave', label: 'Wave speed', group: 'Motion', type: 'range', min: 4, max: 30, step: 1, unit: 'em/s', default: 12, live: true },
    { key: 'height', label: 'Bob height', group: 'Motion', type: 'range', min: 0.1, max: 1.2, step: 0.05, unit: 'em', default: 0.5, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-bc sp-ripple">
        <div class="sp-ripple__pond">${radios(labelsOf(p.labels, ['Calm', 'Breeze', 'Gust', 'Storm', 'Gale']))}${'<i class="sp-ripple__ring" aria-hidden="true"></i>'.repeat(2)}</div>
        <p class="sp-note">Pick one</p>
      </div>`);
    const pond = k.$('.sp-ripple__pond');
    const items = k.$$('.sp-bc__radio');
    const dots = k.$$('.sp-bc__dot');
    const rings = k.$$('.sp-ripple__ring');
    const cx = (el) => el.getBoundingClientRect().left + el.offsetWidth / 2;

    radioGroup(k, items, (i) => {
      if (reducedMotion) return;
      const e = em(pond);
      const h = Number(p.height);
      const spd = Number(p.wave) * e; // px per second
      const pr = pond.getBoundingClientRect();
      const c = dots[i].getBoundingClientRect();
      gsap.set(rings, { left: c.left - pr.left + c.width / 2, top: c.top - pr.top + c.height / 2 });
      rings.forEach((r, n) => gsap.fromTo(r, { scale: 0, autoAlpha: 0.7 }, { scale: (pond.offsetWidth / r.offsetWidth) * 2, autoAlpha: 0, duration: (pond.offsetWidth * 1.2) / spd, ease: 'none', delay: n * 0.18, overwrite: true }));
      gsap.fromTo(dots[i], { y: `${h}em`, scale: 0.8 }, { y: 0, scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.35)', overwrite: true });
      dots.forEach((d, j) => {
        if (j === i) return;
        const dist = Math.abs(cx(d) - cx(dots[i]));
        const fall = Math.max(0.25, 1 - dist / (pond.offsetWidth * 1.2));
        gsap.timeline({ delay: dist / spd })
          .to(d, { y: `-${h * fall}em`, duration: 0.18, ease: 'sine.out', overwrite: true })
          .to(d, { y: `${h * fall * 0.5}em`, duration: 0.3, ease: 'sine.inOut' })
          .to(d, { y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      });
    });

    return () => k.destroy();
  },
};
