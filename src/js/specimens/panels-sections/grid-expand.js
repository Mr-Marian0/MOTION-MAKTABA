/** Grid Expand: a small fanned stack of photos. "Show all" scales each one from its spot in the stack up to its tile in a full grid; "Show less" shrinks them back into the stack. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { toggle } from './_pn.js';

export const meta = {
  title: 'Grid Expand',
  element: 'Expandable panel',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Staggered', 'Reversible'],
  effect: ['Scaling', 'Expansion', 'Contracting'],
  purpose: ['Continuity', 'Hierarchy', 'Focus'],
  properties: ['Scale', 'Position', 'Layout', 'Rotation'],
  description: 'A panel shows a small fanned stack of photos. Press "Show all" and every photo scales and travels from its place in the stack to its own tile in a full grid, one after another. "Show less" shrinks them back into the pile.',
  params: [
    { key: 'count', label: 'Photos', group: 'Content', type: 'range', min: 4, max: 12, step: 1, default: 9 },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.4, step: 0.05, unit: 's', default: 0.7, live: true },
    { key: 'stagger', label: 'Stagger', group: 'Motion', type: 'range', min: 0, max: 0.12, step: 0.01, unit: 's', default: 0.04, live: true },
    tone('#a07a52', 'tone', '--sp-accent', 'Photos'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.count);
    const tiles = Array.from({ length: n }, (_, i) => `<i class="sp-gx__tile" style="--h:${(i * 37) % 360}"></i>`).join('');
    k.html(`
      <div class="sp sp-pn sp-gx">
        <section class="sp-gx__panel sp-pn__sheet">
          <header class="sp-gx__head"><b>Trip to the coast</b><button type="button" class="sp-pn__btn sp-gx__btn" aria-expanded="false">Show all ${n}</button></header>
          <div class="sp-gx__tiles is-stack">${tiles}</div>
        </section>
      </div>`);
    const btn = k.$('.sp-gx__btn');
    const box = k.$('.sp-gx__tiles');
    const ts = k.$$('.sp-gx__tile');
    const tilt = (i) => (i < 3 ? [-8, 4, 12][i] : 0);
    const stackState = (i) => ({ rotation: tilt(i), autoAlpha: i < 3 ? 1 : 0 });
    ts.forEach((t, i) => gsap.set(t, stackState(i)));

    toggle(k, btn, (open) => {
      btn.textContent = open ? 'Show less' : `Show all ${n}`;
      gsap.killTweensOf(ts);
      // FLIP: measure unrotated, switch layout, measure again, animate the difference away.
      const before = ts.map((t) => gsap.getProperty(t, 'rotation'));
      const alpha = ts.map((t) => gsap.getProperty(t, 'opacity'));
      gsap.set(ts, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0 });
      const first = ts.map((t) => t.getBoundingClientRect());
      box.classList.toggle('is-stack', !open);
      const last = ts.map((t) => t.getBoundingClientRect());
      const t = reducedMotion ? 0 : Number(p.speed);
      ts.forEach((el, i) => {
        const [f, l] = [first[i], last[i]];
        gsap.fromTo(el,
          { x: f.left - l.left, y: f.top - l.top, scaleX: f.width / l.width, scaleY: f.height / l.height, rotation: before[i], autoAlpha: alpha[i] || (open ? 0 : 1) },
          { x: 0, y: 0, scaleX: 1, scaleY: 1, ...(open ? { rotation: 0, autoAlpha: 1 } : stackState(i)), transformOrigin: '0 0', duration: t, ease: open ? 'back.out(1.2)' : 'power3.inOut', delay: (open ? i : n - 1 - i) * Number(p.stagger) * (t ? 1 : 0) });
      });
    });

    return () => k.destroy();
  },
};
