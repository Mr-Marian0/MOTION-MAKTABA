/** Antenna Button: a robot-face button with two springy antennae. The head reacts to hover, the cursor and clicks; the antennae always lag behind and wobble to a stop. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Antenna Button',
  element: 'Icon button',
  trigger: ['Hover', 'Cursor move', 'Click', 'Keyboard'],
  behavior: ['Pointer-tracking', 'Elastic', 'Trailing'],
  effect: ['Follow-through', 'Secondary-motion', 'Wiggle'],
  purpose: ['Delight', 'Affordance', 'Branding'],
  properties: ['Rotation', 'Position'],
  description: 'A round robot face with two antennae. Hover and it hops up; move the cursor and it tilts toward it; click and it shakes its head. Each time, the antennae lag behind the head, bend the other way, then wobble back into place.',
  params: [
    { key: 'tilt', label: 'Head tilt', group: 'Motion', type: 'range', min: 0, max: 25, step: 1, unit: '°', default: 14, live: true },
    { key: 'lag', label: 'Antenna lag', group: 'Motion', type: 'range', min: 0.5, max: 3, step: 0.1, unit: '×', default: 1.6, live: true },
    { key: 'wobble', label: 'Wobble', group: 'Motion', type: 'range', min: 0.15, max: 0.8, step: 0.05, default: 0.3, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-bc sp-ant">
        <div class="sp-ant__zone">
          <button type="button" class="sp-bc__icon sp-ant__head" aria-label="Ask the bot">
            <i class="sp-ant__ant sp-ant__ant--l" aria-hidden="true"></i><i class="sp-ant__ant sp-ant__ant--r" aria-hidden="true"></i>
            <span class="sp-ant__face" aria-hidden="true"><i></i><i></i></span>
          </button>
        </div>
        <p class="sp-note">Hover · move · click</p>
      </div>`);
    const zone = k.$('.sp-ant__zone');
    const head = k.$('.sp-ant__head');
    const ants = k.$$('.sp-ant__ant');
    if (reducedMotion) return () => k.destroy();
    let rot = 0;

    // Antennae react to a head turn of `d` degrees: they lag (bend the other way), then wobble back.
    const follow = (d, dy = 0) =>
      ants.forEach((a, i) =>
        gsap.fromTo(a, { rotation: -d * Number(p.lag) + (i ? 1 : -1) * dy * 18 }, { rotation: 0, duration: 1.2, ease: `elastic.out(1, ${p.wobble})`, delay: i * 0.04, overwrite: true })
      );
    const turn = (to) => {
      const d = to - rot;
      if (Math.abs(d) < 1.5) return;
      rot = to;
      gsap.to(head, { rotation: to, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      follow(d);
    };

    k.on(head, 'pointerenter', () => {
      gsap.fromTo(head, { y: 0 }, { y: '-0.5em', duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 1 });
      follow(0, 1);
    });
    k.on(zone, 'pointermove', (e) => {
      const r = zone.getBoundingClientRect();
      turn(Math.round(((e.clientX - r.left) / r.width - 0.5) * 2 * Number(p.tilt)));
    });
    k.on(zone, 'pointerleave', () => turn(0));
    k.on(head, 'click', () => {
      gsap.to(head, { keyframes: { rotation: [rot, rot - 16, rot + 14, rot - 8, rot] }, duration: 0.5, ease: 'none' });
      follow(-22);
      gsap.delayedCall(0.2, () => follow(28));
    });

    return () => k.destroy();
  },
};
