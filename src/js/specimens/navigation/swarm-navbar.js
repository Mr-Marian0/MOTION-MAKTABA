/** Swarm Navbar: a flock of specks circles the current link; hover another and the whole flock migrates there, keeping its spacing and heading together. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Swarm Navbar',
  element: 'Navbar',
  trigger: ['Hover', 'Click', 'Focus'],
  behavior: ['Self-organizing', 'Autonomous', 'Following', 'Continuous'],
  effect: ['Swarming', 'Flocking', 'Particle-motion'],
  purpose: ['Orientation', 'Focus', 'Delight'],
  properties: ['Position'],
  description: 'Instead of an underline, a small flock of specks circles the current link. Each speck follows three simple rules: keep near the link, keep clear of its neighbours, and fly the way its neighbours fly. Hover another link and the flock migrates over to it as one, then drifts home when you leave.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Hive, Garden, Honey, Visit, Contact' },
    { key: 'count', label: 'Specks', group: 'Content', type: 'range', min: 6, max: 40, step: 1, default: 20 },
    { key: 'speed', label: 'Top speed', group: 'Motion', type: 'range', min: 2, max: 16, step: 0.5, unit: 'em/s', default: 7, live: true },
    { key: 'align', label: 'Flock together', group: 'Behavior', type: 'range', min: 0, max: 6, step: 0.5, default: 2.5, live: true },
    tone('#c9a227'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.count) || 20;
    k.html(`
      <div class="sp sp-nv sp-swm">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">${links(labelsOf(p.labels, ['Hive', 'Garden', 'Honey', 'Visit', 'Contact']))}</ul>
          <div class="sp-swm__flock" aria-hidden="true">${'<i></i>'.repeat(n)}</div>
        </nav>
        <p class="sp-note">Hover the links</p>
      </div>`);
    const bar = k.$('.sp-bar');
    const as = k.$$('.sp-nv__links a');
    const dots = k.$$('.sp-swm__flock i');
    const pick = chooser(k, as, () => {});
    let focus = null; // hovered/focused link, else the current one
    as.forEach((a) => {
      k.on(a, 'pointerenter', () => (focus = a));
      k.on(a, 'focus', () => (focus = a));
      k.on(a, 'pointerleave', () => focus === a && (focus = null));
      k.on(a, 'blur', () => focus === a && (focus = null));
    });

    const goal = () => {
      const a = focus || as[pick.at];
      const b = bar.getBoundingClientRect();
      const r = a.getBoundingClientRect();
      return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, rx: r.width / 2 + 8, ry: r.height / 2 + 6 };
    };
    const g0 = goal();
    const boids = dots.map((el, i) => {
      const a = (i / n) * Math.PI * 2;
      return { el, x: g0.x + Math.cos(a) * g0.rx, y: g0.y + Math.sin(a) * g0.ry, vx: 0, vy: 0 };
    });
    const draw = () => boids.forEach((b) => (b.el.style.transform = `translate(${b.x}px, ${b.y}px)`));

    const tick = (_t, ms) => {
      const dt = Math.min(ms / 1000, 0.05);
      const em = parseFloat(getComputedStyle(bar).fontSize);
      const g = goal();
      const max = Number(p.speed) * em;
      const sep = 0.8 * em;
      const near = 2.5 * em;
      for (const b of boids) {
        // 1. Cohesion: stay on an ellipse around the link (pulled in from outside, pushed out from inside), circling it.
        const dx = g.x - b.x;
        const dy = (g.y - b.y) * (g.rx / g.ry);
        const d = Math.hypot(dx, dy) || 1;
        const pull = ((d - g.rx) / g.rx) * 45 * em;
        let ax = (dx / d) * pull - (dy / d) * 22 * em;
        let ay = ((dy / d) * pull + (dx / d) * 22 * em) * (g.ry / g.rx);
        let mx = 0, my = 0, m = 0;
        for (const o of boids) {
          if (o === b) continue;
          const ox = o.x - b.x;
          const oy = o.y - b.y;
          const od = Math.hypot(ox, oy) || 1;
          // 2. Separation: shy away from anyone too close.
          if (od < sep) (ax -= (ox / od) * (1 - od / sep) * 60 * em), (ay -= (oy / od) * (1 - od / sep) * 60 * em);
          // 3. Alignment: note how the neighbours fly.
          if (od < near) (mx += o.vx), (my += o.vy), m++;
        }
        if (m) (ax += (mx / m - b.vx) * Number(p.align)), (ay += (my / m - b.vy) * Number(p.align));
        b.vx += (ax + (Math.random() - 0.5) * 20 * em) * dt;
        b.vy += (ay + (Math.random() - 0.5) * 20 * em) * dt;
        const v = Math.hypot(b.vx, b.vy);
        if (v > max) (b.vx *= max / v), (b.vy *= max / v);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
      draw();
    };
    draw();
    if (!reducedMotion) gsap.ticker.add(tick);

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
