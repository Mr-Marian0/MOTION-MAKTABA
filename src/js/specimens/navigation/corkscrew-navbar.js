/** Corkscrew Navbar: the links screw themselves into the bar, travelling along a helix while turning about it. Hover gives a link a quick extra turn. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Corkscrew Navbar',
  element: 'Navbar',
  trigger: ['In view', 'Click', 'Hover'],
  behavior: ['Staggered', 'Sequential', 'Visibility-dependent'],
  effect: ['Corkscrew-motion', 'Screw-motion', 'Helical-motion'],
  purpose: ['Delight', 'Branding', 'Affordance'],
  properties: ['Position', 'Rotation', 'Depth (z)'],
  description: 'When the bar comes into view each link screws itself in from the right: it travels along a tight helix while turning about its own axis, like a screw driven into wood, and seats with a little bite. Hover a link to give it one more turn; click the logo to drive them all in again.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Tools, Hardware, Timber, Projects, Help' },
    { key: 'turns', label: 'Turns', group: 'Motion', type: 'range', min: 1, max: 5, step: 0.5, default: 3, live: true },
    { key: 'radius', label: 'Helix radius', group: 'Motion', type: 'range', min: 0, max: 2, step: 0.1, unit: 'em', default: 0.8, live: true },
    { key: 'stagger', label: 'Stagger', group: 'Motion', type: 'range', min: 0, max: 0.4, step: 0.02, unit: 's', default: 0.12, live: true },
    tone('#6e4f33'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-cork">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <button type="button" class="sp-nv__plain sp-logo" aria-label="Replay">MM</button>
          <ul class="sp-nv__links">${links(labelsOf(p.labels, ['Tools', 'Hardware', 'Timber', 'Projects', 'Help']))}</ul>
        </nav>
        <p class="sp-note">Hover a link · click the logo to replay</p>
      </div>`);
    const as = k.$$('.sp-nv__links a');
    const bar = k.$('.sp-bar');
    chooser(k, as, (i) => !reducedMotion && gsap.fromTo(as[i], { rotationX: 0 }, { rotationX: 360, duration: 0.6, ease: 'back.out(1.6)' }));
    gsap.set(as, { transformPerspective: 500 });

    let busy = 0; // links still screwing in
    let played = false;
    const screwIn = () => {
      if (reducedMotion || busy) return;
      played = true;
      gsap.set(as, { autoAlpha: 0 });
      const em = parseFloat(getComputedStyle(bar).fontSize);
      const travel = bar.offsetWidth;
      as.forEach((a, i) => {
        const s = k.track({ t: 0 });
        busy++;
        const turns = Number(p.turns);
        const r = Number(p.radius) * em;
        const dx = travel - a.offsetLeft;
        gsap.to(s, {
          t: 1, duration: 0.9 + turns * 0.15, delay: i * Number(p.stagger), ease: 'power2.out',
          onStart: () => gsap.set(a, { autoAlpha: 1 }),
          onComplete: () => busy--,
          onUpdate: () => {
            const u = 1 - s.t; // what is left of the path
            const ang = u * turns * Math.PI * 2;
            gsap.set(a, { x: u * dx, y: r * u * Math.sin(ang), z: r * u * Math.cos(ang) - r * u, rotationX: (u * turns * 360) % 360 });
          },
        });
      });
    };
    gsap.set(as, { autoAlpha: reducedMotion ? 1 : 0 });
    k.inView(bar, () => !played && screwIn(), 0.5);
    k.on(k.$('.sp-logo'), 'click', screwIn);
    as.forEach((a) => k.on(a, 'pointerenter', () => !reducedMotion && !busy && !gsap.isTweening(a) && gsap.fromTo(a, { rotationX: 0 }, { rotationX: 360, duration: 0.7, ease: 'power3.out' })));

    return () => k.destroy();
  },
};
