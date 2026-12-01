/** Wave Footer: the footer's top edge is a water surface. The cursor skimming over it makes ripples that spread out in both directions, bounce off the ends and slowly calm. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page } from './_pn.js';

export const meta = {
  title: 'Wave Footer',
  element: 'Footer',
  trigger: ['Cursor move', 'Hover', 'Click'],
  behavior: ['Physics-driven', 'Pointer-tracking', 'Velocity-aware', 'Continuous'],
  effect: ['Surface-wave', 'Wave-propagation', 'Damped-oscillation'],
  purpose: ['Delight', 'Branding', 'Decoration'],
  properties: ['Shape', 'Path'],
  description: 'The top of the footer is a strip of water. Skim the cursor across it and it disturbs the surface where it passes, faster movement making bigger waves; the ripples run outward both ways, reflect off the edges and gradually die down. Clicking drops a stone in.',
  params: [
    { key: 'splash', label: 'Splash', group: 'Motion', type: 'range', min: 0.2, max: 3, step: 0.1, unit: '×', default: 1, live: true },
    { key: 'calm', label: 'Calming', group: 'Motion', type: 'range', min: 0.9, max: 0.995, step: 0.005, default: 0.985, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Water'),
  ],
};

const N = 80;

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-wave">
        ${page('Harbour', 'Swim school', bars(4))}
        <footer class="sp-wave__foot">
          <svg class="sp-wave__svg" aria-hidden="true"><path/></svg>
          <div class="sp-wave__cols">${['Lessons', 'Pool times', 'Contact'].map((h) => `<nav aria-label="${esc(h)}"><b>${esc(h)}</b><a href="#">Adults</a><a href="#">Kids</a></nav>`).join('')}</div>
        </footer>
      </div>`);
    const foot = k.$('.sp-wave__foot');
    const svg = k.$('.sp-wave__svg');
    const path = k.$('.sp-wave__svg path');
    const h = new Float32Array(N);
    const v = new Float32Array(N);
    let W = 0;
    let H = 0;
    const draw = () => {
      const base = H * 0.55;
      let d = `M0 ${H + 2}L0 ${(base + h[0]).toFixed(1)}`;
      for (let i = 1; i < N; i++) d += `L${((i / (N - 1)) * W).toFixed(1)} ${(base + h[i]).toFixed(1)}`;
      path.setAttribute('d', `${d}L${W} ${H + 2}Z`);
    };
    k.resize(svg, () => ((W = svg.clientWidth), (H = svg.clientHeight), draw()));
    if (reducedMotion) return () => k.destroy();

    const tick = () => {
      // Each point is pulled toward its neighbours (wave travels) and back to rest; ends reflect.
      for (let i = 0; i < N; i++) {
        const l = h[i > 0 ? i - 1 : 1];
        const r = h[i < N - 1 ? i + 1 : N - 2];
        v[i] += (l + r - 2 * h[i]) * 0.25 - h[i] * 0.01;
        v[i] *= Number(p.calm);
      }
      for (let i = 0; i < N; i++) h[i] += v[i];
      draw();
    };
    gsap.ticker.add(tick);
    const poke = (x, amount) => {
      const i = Math.round((x / W) * (N - 1));
      for (let j = -2; j <= 2; j++) if (i + j >= 0 && i + j < N) v[i + j] += amount * (1 - Math.abs(j) * 0.3);
    };
    let last = null;
    k.on(foot, 'pointermove', (e) => {
      const r = svg.getBoundingClientRect();
      const x = e.clientX - r.left;
      if (last !== null && e.clientY < r.bottom + 20) poke(x, Math.min(8, Math.abs(x - last)) * 0.35 * Number(p.splash));
      last = x;
    });
    k.on(foot, 'pointerleave', () => (last = null));
    k.on(foot, 'click', (e) => poke(e.clientX - svg.getBoundingClientRect().left, 9 * Number(p.splash)));

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
