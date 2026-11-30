/** Ballistic Pagination: a shot sits on the current page; pick another and it is lobbed there on a true ballistic arc. Hover shows the trajectory. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { pages, chooser } from './_nav.js';

export const meta = {
  title: 'Ballistic Pagination',
  element: 'Pagination',
  trigger: ['Click', 'Hover', 'Keyboard'],
  behavior: ['Gravity-driven', 'Physics-driven', 'Discrete'],
  effect: ['Ballistic-motion', 'Parabolic-motion', 'Impact-motion'],
  purpose: ['Progress', 'Feedback', 'Affordance'],
  properties: ['Position', 'Path', 'Scale'],
  description: 'A small shot rests on the current page number. Hover another page and its trajectory is dotted in; click and the shot is lobbed along that exact parabola, spinning, and lands with a thump that knocks the number down a little. Farther pages get higher, longer lobs.',
  params: [
    { key: 'pages', label: 'Pages', group: 'Content', type: 'range', min: 3, max: 9, step: 1, default: 7 },
    { key: 'loft', label: 'Loft', group: 'Motion', type: 'range', min: 0.3, max: 2, step: 0.1, unit: '×', default: 1, live: true },
    { key: 'guide', label: 'Show trajectory', group: 'Appearance', type: 'toggle', default: true, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-bal">
        <nav class="sp-nv__pill" aria-label="Pagination">
          <svg class="sp-bal__svg" aria-hidden="true"><path class="sp-bal__arc" /></svg>
          <i class="sp-bal__shot" aria-hidden="true"></i>
          ${pages(Number(p.pages) || 7)}
        </nav>
        <p class="sp-note">Hover a page to aim · click to fire</p>
      </div>`);
    const pill = k.$('.sp-nv__pill');
    const shot = k.$('.sp-bal__shot');
    const arc = k.$('.sp-bal__arc');
    const btns = k.$$('.sp-nv__pg');
    const s = k.track({ t: 1, x0: 0, x1: 0, h: 0 });
    const cx = (b) => b.offsetLeft + b.offsetWidth / 2;
    const em = () => parseFloat(getComputedStyle(pill).fontSize);
    const loft = (x0, x1) => Math.min(Math.max(Math.abs(x1 - x0) * 0.55, 1.5 * em()), 6 * em()) * Number(p.loft);
    const draw = () => gsap.set(shot, { x: s.x0 + (s.x1 - s.x0) * s.t, y: -4 * s.h * s.t * (1 - s.t), rotation: s.t * 540 });
    const aim = (b) => {
      const x0 = cx(btns[pick.at]);
      const x1 = cx(b);
      const h = loft(x0, x1);
      arc.setAttribute('d', `M${x0} 0 Q${(x0 + x1) / 2} ${-2 * h} ${x1} 0`); // a quadratic Bézier with this control point IS the parabola
    };

    const pick = chooser(k, btns, (i, prev) => {
      arc.classList.remove('is-on');
      gsap.killTweensOf(s);
      Object.assign(s, { t: 0, x0: gsap.getProperty(shot, 'x'), x1: cx(btns[i]) });
      s.h = loft(s.x0, s.x1);
      if (reducedMotion) return ((s.t = 1), draw());
      const flight = 0.45 + Math.sqrt(Math.abs(s.x1 - s.x0) / em()) * 0.12;
      gsap.to(s, {
        t: 1, duration: flight, ease: 'none', onUpdate: draw,
        onComplete: () => {
          gsap.fromTo(btns[i], { y: '0.35em' }, { y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
          gsap.fromTo(shot, { scaleX: 1.5, scaleY: 0.6 }, { scaleX: 1, scaleY: 1, duration: 0.4, ease: 'back.out(3)' });
        },
      });
      gsap.fromTo(btns[prev], { y: 0 }, { y: '0.15em', duration: 0.08, yoyo: true, repeat: 1 }); // recoil at launch
    });
    btns.forEach((b, i) => {
      k.on(b, 'pointerenter', () => p.guide && i !== pick.at && (aim(b), arc.classList.add('is-on')));
      k.on(b, 'pointerleave', () => arc.classList.remove('is-on'));
    });
    k.resize(pill, () => !gsap.isTweening(s) && gsap.set(shot, { x: cx(btns[pick.at]), y: 0 }));

    return () => k.destroy();
  },
};
