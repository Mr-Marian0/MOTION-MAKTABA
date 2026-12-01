/** Flock Hero: a flock of paper birds wheels across the sky. Each bird only steers by its neighbours (keep apart, match heading, stay close) and toward a goal; move the cursor and the goal follows it. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Flock Hero',
  element: 'Hero section',
  trigger: ['Load', 'Cursor move'],
  behavior: ['Self-organizing', 'Cursor-following', 'Autonomous', 'Continuous'],
  effect: ['Flocking', 'Swarming', 'Flying'],
  purpose: ['Decoration', 'Branding', 'Delight'],
  properties: ['Position', 'Rotation'],
  description: 'A sky hero with a flock of little paper birds. Nobody leads: each bird keeps a little space from its neighbours, turns to match their heading and stays near the group, while the whole flock is drawn toward a goal. The goal wanders on its own, and follows the cursor when it is over the hero.',
  params: [
    { key: 'count', label: 'Birds', group: 'Shape', type: 'range', min: 6, max: 60, step: 2, default: 28 },
    { key: 'speed', label: 'Speed', group: 'Motion', type: 'range', min: 0.5, max: 3, step: 0.1, unit: '×', default: 1, live: true },
    { key: 'pull', label: 'Cursor pull', group: 'Motion', type: 'range', min: 0, max: 2, step: 0.1, unit: '×', default: 1, live: true },
    tone('#111111', 'tone', '--sp-accent', 'Birds'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.count);
    k.html(`
      <div class="sp sp-pn sp-flock">
        <div class="sp-flock__sky" aria-hidden="true">${'<i class="sp-flock__bird"></i>'.repeat(n)}</div>
        <div class="sp-pn__center sp-flock__copy"><span class="sp-pn__kick">Field guide</span><b class="sp-flock__title">Birds of the coast</b><span class="sp-pn__btn">Start reading</span></div>
      </div>`);
    const root = k.$('.sp-flock');
    const birds = k.$$('.sp-flock__bird');
    let W = 1;
    let H = 1;
    k.resize(root, () => ((W = root.clientWidth), (H = root.clientHeight)));
    W = root.clientWidth || 600;
    H = root.clientHeight || 450;
    const B = birds.map(() => ({ x: Math.random() * W, y: Math.random() * H * 0.6, vx: Math.random() - 0.5, vy: Math.random() - 0.5 }));
    let goal = null; // cursor, when over the hero
    let time = 0;
    const draw = () => birds.forEach((el, i) => (el.style.transform = `translate(${B[i].x}px, ${B[i].y}px) rotate(${Math.atan2(B[i].vy, B[i].vx)}rad)`));
    draw();
    if (reducedMotion) return () => k.destroy();

    const tick = (_, dt) => {
      const s = Math.min(dt, 50) / 16.7;
      time += dt / 1000;
      const e = W / 40; // ~1em at card size
      const g = goal || { x: W * (0.5 + 0.35 * Math.sin(time * 0.3)), y: H * (0.35 + 0.2 * Math.sin(time * 0.47)) };
      const max = 2.2 * Number(p.speed) * (W / 600);
      B.forEach((b, i) => {
        let [sx, sy, ax, ay, cx, cy, m] = [0, 0, 0, 0, 0, 0, 0];
        B.forEach((o, j) => {
          if (i === j) return;
          const dx = o.x - b.x;
          const dy = o.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < e * 4) {
            m++;
            ax += o.vx;
            ay += o.vy;
            cx += o.x;
            cy += o.y;
            if (d < e * 1.2 && d > 0) (sx -= dx / d), (sy -= dy / d);
          }
        });
        if (m) {
          b.vx += (ax / m - b.vx) * 0.05 + (cx / m - b.x) * 0.0008;
          b.vy += (ay / m - b.vy) * 0.05 + (cy / m - b.y) * 0.0008;
        }
        b.vx += sx * 0.12 + (g.x - b.x) * 0.0004 * (goal ? Number(p.pull) * 2 : 1);
        b.vy += sy * 0.12 + (g.y - b.y) * 0.0004 * (goal ? Number(p.pull) * 2 : 1);
        const v = Math.hypot(b.vx, b.vy) || 1;
        const lim = Math.min(max, Math.max(max * 0.5, v));
        b.vx = (b.vx / v) * lim;
        b.vy = (b.vy / v) * lim;
        b.x += b.vx * s;
        b.y += b.vy * s;
      });
      draw();
    };
    gsap.ticker.add(tick);
    k.on(root, 'pointermove', (e) => {
      const r = root.getBoundingClientRect();
      goal = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    k.on(root, 'pointerleave', () => (goal = null));

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
