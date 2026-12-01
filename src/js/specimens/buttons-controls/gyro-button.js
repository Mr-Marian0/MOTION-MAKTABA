/** Gyro Button: two tilted rings circle the icon like a gyroscope, slowly precessing and nodding. Hover spins them up; a click gives them a hard spin that winds down. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { icon } from './_bc.js';

export const meta = {
  title: 'Gyro Button',
  element: 'Icon button',
  trigger: ['Load', 'Hover', 'Click', 'Keyboard'],
  behavior: ['Looping', 'Hover-dependent', 'Continuous', 'Inertial'],
  effect: ['Precession', 'Nutation', 'Gyroscopic-motion'],
  purpose: ['Decoration', 'Affordance', 'Delight'],
  properties: ['Rotation', 'Depth (z)'],
  description: 'Two tilted rings surround the button. Their tilted axes slowly sweep round (precession) while nodding slightly (nutation), like a gyroscope. Hover and they speed up; click and they whirl fast, then wind back down.',
  params: [
    { key: 'tilt', label: 'Ring tilt', group: 'Shape', type: 'range', min: 40, max: 85, step: 1, unit: '°', default: 70 },
    { key: 'period', label: 'Turn time', group: 'Motion', type: 'range', min: 2, max: 12, step: 0.5, unit: 's', default: 6 },
    { key: 'boost', label: 'Hover boost', group: 'Motion', type: 'range', min: 1, max: 6, step: 0.5, unit: '×', default: 3, live: true },
    tone('#111111'),
  ],
};

const COMPASS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-bc sp-gyro">
        <div class="sp-gyro__wrap">
          <i class="sp-gyro__ring" aria-hidden="true"></i><i class="sp-gyro__ring sp-gyro__ring--b" aria-hidden="true"></i>
          ${icon('Explore', COMPASS, 'sp-gyro__btn')}
        </div>
        <p class="sp-note">Hover · click to spin</p>
      </div>`);
    const b = k.$('.sp-gyro__btn');
    const rings = k.$$('.sp-gyro__ring');
    const tilt = Number(p.tilt);
    gsap.set(rings[0], { rotationX: tilt, rotation: 0 });
    gsap.set(rings[1], { rotationX: tilt, rotation: 90 });
    if (reducedMotion) return () => k.destroy();

    const per = Number(p.period);
    const spin = gsap.timeline({ repeat: -1 })
      .to(rings[0], { rotation: '+=360', duration: per, ease: 'none' }, 0)
      .to(rings[1], { rotation: '-=360', duration: per * 1.3, ease: 'none' }, 0);
    const nod = gsap.to(rings, { rotationX: tilt - 8, duration: 0.7, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: 0.35 });
    const speed = (v, d = 0.6) => gsap.to([spin, nod], { timeScale: v, duration: d, ease: 'power2.out', overwrite: true });

    k.on(b, 'pointerenter', () => speed(Number(p.boost)));
    k.on(b, 'pointerleave', () => speed(1));
    k.on(b, 'click', () => {
      gsap.set([spin, nod], { timeScale: 14 });
      speed(b.matches(':hover') ? Number(p.boost) : 1, 2.4);
      gsap.fromTo(b, { scale: 0.9 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
    });

    return () => (spin.kill(), nod.kill(), k.destroy());
  },
};
