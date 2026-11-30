/** Crawl Breadcrumbs: an inchworm marks where you are; pick another crumb and it inches its way there, arching and stretching. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { crumbs, chooser } from './_nav.js';

export const meta = {
  title: 'Crawl Breadcrumbs',
  element: 'Breadcrumbs',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Procedural', 'Direction-aware', 'Sequential'],
  effect: ['Crawling', 'Locomotion'],
  purpose: ['Wayfinding', 'Orientation', 'Delight'],
  properties: ['Position', 'Shape', 'Path'],
  description: 'A little inchworm sits under the current crumb. Pick another crumb and it crawls there the way an inchworm does: it pulls its tail up into an arch, then stretches its head forward, again and again, turning round first if it has to go back.',
  params: [
    { key: 'path', label: 'Path', group: 'Content', type: 'text', default: 'Garden, Beds, Herbs, Basil' },
    { key: 'pace', label: 'Step time', group: 'Motion', type: 'range', min: 0.1, max: 0.6, step: 0.02, unit: 's', default: 0.26, live: true },
    { key: 'length', label: 'Worm length', group: 'Size', type: 'range', min: 1.4, max: 3.6, step: 0.1, unit: 'em', default: 2.4 },
    tone('#4f6b4a'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const path = labelsOf(p.path, ['Garden', 'Beds', 'Herbs', 'Basil']);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-crawl">
        <nav class="sp-crawl__wrap" aria-label="Breadcrumb">
          <ol class="sp-nv__crumbs">${crumbs(path)}</ol>
          <svg class="sp-crawl__svg" aria-hidden="true"><path class="sp-crawl__body" /><circle class="sp-crawl__head" r="0" /></svg>
        </nav>
        <p class="sp-note">Click a crumb</p>
      </div>`);
    const wrap = k.$('.sp-crawl__wrap');
    const body = k.$('.sp-crawl__body');
    const head = k.$('.sp-crawl__head');
    const as = k.$$('.sp-nv__crumbs a');
    const s = k.track({ b: 0, f: 0 }); // tail and head x, px
    let L = 30;
    let Y = 0;
    let tl;

    const render = () => {
      const c = Math.abs(s.f - s.b);
      const h = Math.sqrt(Math.max(0, L * L - c * c)) * 0.55; // the shorter the chord, the higher the arch
      body.setAttribute('d', `M${s.b} ${Y} Q${(s.b + s.f) / 2} ${Y - 2 * h} ${s.f} ${Y}`);
      head.setAttribute('cx', s.f);
      head.setAttribute('cy', Y - L * 0.08);
    };
    const center = (a) => a.getBoundingClientRect().left + a.offsetWidth / 2 - wrap.getBoundingClientRect().left;
    const rest = (g, dir = 1) => Object.assign(s, { b: g - (dir * L) / 2, f: g + (dir * L) / 2 });

    const pick = chooser(k, as, (i) => {
      tl?.kill();
      const g = center(as[i]);
      const dir = Math.sign(g - (s.b + s.f) / 2) || 1;
      if (reducedMotion) return (rest(g, dir), render());
      const step = Number(p.pace);
      tl = gsap.timeline({ onUpdate: render });
      if (Math.sign(s.f - s.b) !== dir) {
        // Turn round: the head swings over the body to the other side.
        tl.to(s, { f: s.b, duration: step * 0.5, ease: 'power2.in' }).to(s, { f: s.b + dir * L, duration: step * 0.5, ease: 'power2.out' });
      }
      let f = Math.sign(s.f - s.b) === dir ? s.f : s.b + dir * L;
      const goal = g + (dir * L) / 2;
      while (dir * (goal - f) > 1) {
        const stride = Math.min(L * 0.65, dir * (goal - f));
        tl.to(s, { b: f - dir * L * 0.35, duration: step, ease: 'power2.inOut' }) // tail catches up: arch
          .to(s, { f: (f += dir * stride), duration: step, ease: 'power2.inOut' }); // head reaches forward: stretch
      }
      tl.to(s, { b: goal - dir * L, duration: step, ease: 'power2.out' });
    }, path.length - 1);

    k.resize(wrap, () => {
      const em = parseFloat(getComputedStyle(wrap).fontSize);
      L = Number(p.length) * em;
      Y = wrap.offsetHeight - em * 0.75;
      head.setAttribute('r', em * 0.32);
      if (!tl?.isActive()) rest(center(as[pick.at]), Math.sign(s.f - s.b) || 1);
      render();
    });

    return () => k.destroy();
  },
};
