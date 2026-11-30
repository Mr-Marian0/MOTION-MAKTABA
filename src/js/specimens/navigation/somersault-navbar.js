/** Somersault Navbar: the marker is a little block standing under the link; it crouches, leaps and somersaults through the air to the link you pick, landing on its feet. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Somersault Navbar',
  element: 'Navbar',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Direction-aware', 'Discrete'],
  effect: ['Somersaulting', 'Leaping', 'Squashing'],
  purpose: ['Orientation', 'Feedback', 'Delight'],
  properties: ['Position', 'Rotation', 'Scale'],
  description: 'A small block stands under the current link like a gymnast. Click another link and it crouches, springs up and somersaults forward through a full turn (two for far links) on a high arc, then lands squarely under the new link, squashing on impact and straightening up.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Gym, Classes, Coaches, Events, Join' },
    { key: 'height', label: 'Leap height', group: 'Motion', type: 'range', min: 0.5, max: 4, step: 0.25, unit: 'em', default: 1.8, live: true },
    { key: 'speed', label: 'Air time', group: 'Motion', type: 'range', min: 0.3, max: 1.4, step: 0.05, unit: 's', default: 0.6, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-smr">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">${links(labelsOf(p.labels, ['Gym', 'Classes', 'Coaches', 'Events', 'Join']))}</ul>
          <i class="sp-smr__block" aria-hidden="true"></i>
        </nav>
        <p class="sp-note">Click a link</p>
      </div>`);
    const bar = k.$('.sp-bar');
    const block = k.$('.sp-smr__block');
    const as = k.$$('.sp-nv__links a');
    const cx = (a) => a.getBoundingClientRect().left + a.offsetWidth / 2 - bar.getBoundingClientRect().left - bar.clientLeft;
    let tl;

    const pick = chooser(k, as, (i) => {
      tl?.kill();
      const x1 = cx(as[i]);
      if (reducedMotion) return gsap.set(block, { x: x1, y: 0, rotation: 0 });
      const x0 = gsap.getProperty(block, 'x');
      const dir = Math.sign(x1 - x0) || 1;
      const em = parseFloat(getComputedStyle(bar).fontSize);
      const turns = Math.abs(x1 - x0) > 14 * em ? 2 : 1;
      const d = Number(p.speed) * (turns === 2 ? 1.3 : 1);
      const h = Number(p.height) * em * (turns === 2 ? 1.3 : 1);
      tl = gsap.timeline()
        .set(block, { rotation: 0 })
        .to(block, { scaleY: 0.6, scaleX: 1.25, transformOrigin: '50% 100%', duration: 0.12, ease: 'power2.in' }) // crouch
        .to(block, { scaleY: 1.15, scaleX: 0.9, duration: 0.08, ease: 'power2.out' })
        .addLabel('air')
        .to(block, { x: x1, duration: d, ease: 'none' }, 'air')
        .to(block, { y: -h, duration: d / 2, ease: 'power2.out' }, 'air')
        .to(block, { y: 0, duration: d / 2, ease: 'power2.in' }, `air+=${d / 2}`)
        .to(block, { rotation: dir * 360 * turns, scaleY: 1, scaleX: 1, transformOrigin: '50% 50%', duration: d * 0.9, ease: 'power1.inOut' }, 'air')
        .to(block, { scaleY: 0.65, scaleX: 1.3, transformOrigin: '50% 100%', duration: 0.07, ease: 'power2.out' }) // land
        .to(block, { scaleY: 1, scaleX: 1, rotation: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    });
    k.resize(bar, () => !tl?.isActive() && gsap.set(block, { x: cx(as[pick.at]) }));

    return () => k.destroy();
  },
};
