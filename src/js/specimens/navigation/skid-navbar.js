/** Skid Navbar: the highlight pill races to the new link, brakes too late and skids past it, leaving rubber marks, then rolls back into place. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Skid Navbar',
  element: 'Navbar',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Friction-responsive', 'Momentum-driven', 'Direction-aware'],
  effect: ['Skidding', 'Sliding', 'Decelerating'],
  purpose: ['Orientation', 'Feedback', 'Delight'],
  properties: ['Position', 'Shape', 'Size'],
  description: 'The highlight is a little car. It leans back as it accelerates toward the link you chose, brakes late, leans forward and skids past it, leaving two fading tyre marks on the bar, then eases back to stop under the link.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Garage, Models, Tours, Shop, Contact' },
    { key: 'grip', label: 'Skid length', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, unit: 'em', default: 1.4, live: true },
    { key: 'marks', label: 'Tyre marks', group: 'Appearance', type: 'toggle', default: true, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.6, step: 0.05, unit: 's', default: 0.7, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-skid">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">${links(labelsOf(p.labels, ['Garage', 'Models', 'Tours', 'Shop', 'Contact']))}</ul>
          <i class="sp-skid__marks" aria-hidden="true"></i>
          <i class="sp-skid__car" aria-hidden="true"></i>
        </nav>
        <p class="sp-note">Click a link far away</p>
      </div>`);
    const bar = k.$('.sp-bar');
    const car = k.$('.sp-skid__car');
    const marks = k.$('.sp-skid__marks');
    const as = k.$$('.sp-nv__links a');
    const box = (a) => {
      const pad = parseFloat(getComputedStyle(car).fontSize) * 0.6; // the pill reaches 0.6em past each side of the link
      return { x: a.getBoundingClientRect().left - bar.getBoundingClientRect().left - bar.clientLeft - pad, width: a.offsetWidth + pad * 2 };
    };

    const pick = chooser(k, as, (i) => {
      const t = box(as[i]);
      const x0 = gsap.getProperty(car, 'x');
      const dir = Math.sign(t.x - x0) || 1;
      const em = parseFloat(getComputedStyle(car).fontSize);
      const over = Number(p.grip) * em;
      const d = Number(p.speed);
      gsap.killTweensOf([car, marks]);
      if (reducedMotion) return gsap.set(car, t);
      const brakeAt = t.x - dir * over * 0.6;
      const stopAt = t.x + dir * over;
      const tl = gsap.timeline();
      tl.to(car, { x: brakeAt, width: t.width, skewX: dir * 12, duration: d * 0.5, ease: 'power2.in' }) // accelerate, leaning back
        .to(car, { x: stopAt, skewX: -dir * 16, rotation: dir * 2, duration: d * 0.4, ease: 'power3.out' }) // brake, lean forward, skid
        .to(car, { x: t.x, skewX: 0, rotation: 0, duration: d * 0.8, ease: 'elastic.out(1, 0.6)' });
      if (p.marks && over) {
        tl.fromTo(marks,
          { x: Math.min(brakeAt, stopAt) + t.width * 0.15, width: Math.abs(stopAt - brakeAt) + t.width * 0.7, scaleX: 0, transformOrigin: dir > 0 ? '0% 50%' : '100% 50%', autoAlpha: 0.55 },
          { scaleX: 1, duration: d * 0.4, ease: 'power3.out' }, d * 0.5)
          .to(marks, { autoAlpha: 0, duration: 1.4, ease: 'power1.in' }, '+=0.3');
      }
    });
    k.resize(bar, () => !gsap.isTweening(car) && gsap.set(car, box(as[pick.at])));

    return () => k.destroy();
  },
};
