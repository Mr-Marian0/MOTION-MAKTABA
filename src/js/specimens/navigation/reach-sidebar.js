/** Reach Sidebar: a jointed robot arm on the page reaches over and points at the sidebar item under your pointer; its elbow and wrist angles are solved by inverse kinematics every frame. */
import { kit, bars, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

const SEG = 3; // arm segments

export const meta = {
  title: 'Reach Sidebar',
  element: 'Sidebar',
  trigger: ['Hover', 'Click', 'Keyboard', 'Focus'],
  behavior: ['Pointer-tracking', 'Constrained', 'Following'],
  effect: ['Inverse-kinematic-motion', 'Kinematic-motion', 'Physics-based-motion'],
  purpose: ['Focus', 'Orientation', 'Delight'],
  properties: ['Rotation', 'Position'],
  description: 'A three-jointed robot arm is bolted to the page beside the sidebar. Its fingertip goes after the item you hover (or the current one), and the arm works out for itself how to bend its shoulder, elbow and wrist to get there: inverse kinematics, solved fresh every frame. Out of reach, it stretches straight toward the item.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Assembly, Welding, Paint, Inspection, Shipping, Office' },
    { key: 'length', label: 'Arm length', group: 'Size', type: 'range', min: 6, max: 16, step: 0.5, unit: 'em', default: 11, live: true },
    { key: 'speed', label: 'Response', group: 'Motion', type: 'range', min: 1, max: 15, step: 0.5, default: 6, live: true },
    tone('#c9a227', 'tone', '--sp-accent', 'Arm'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-ik">
        <nav class="sp-nv__side" aria-label="Specimen sidebar">
          <b>Plant</b>
          <ul>${links(labelsOf(p.labels, ['Assembly', 'Welding', 'Paint', 'Inspection', 'Shipping', 'Office']))}</ul>
        </nav>
        <div class="sp-nv__page"><p class="sp-note sp-note--inline">Hover the sidebar items</p>${bars(6)}</div>
        <svg class="sp-ik__svg" aria-hidden="true">
          <rect class="sp-ik__base" />
          ${Array.from({ length: SEG }, () => '<line class="sp-ik__bone" />').join('')}
          ${Array.from({ length: SEG }, () => '<circle class="sp-ik__joint" r="5" />').join('')}
          <g class="sp-ik__claw"><path d="M0 0 L9 -5 M0 0 L9 5" /><circle r="3" /></g>
        </svg>
      </div>`);
    const root = k.$('.sp-ik');
    const as = k.$$('.sp-nv__side a');
    const bones = k.$$('.sp-ik__bone');
    const joints = k.$$('.sp-ik__joint');
    const claw = k.$('.sp-ik__claw');
    const base = k.$('.sp-ik__base');
    let hover = null;
    let pts = [];
    let goal = { x: 0, y: 0 };
    let tip = null;
    const pick = chooser(k, as, () => {});
    as.forEach((a) => {
      k.on(a, 'pointerenter', () => (hover = a));
      k.on(a, 'focus', () => (hover = a));
      k.on(a, 'pointerleave', () => hover === a && (hover = null));
      k.on(a, 'blur', () => hover === a && (hover = null));
    });
    const em = () => parseFloat(getComputedStyle(root).fontSize);
    const target = () => {
      const a = hover || as[pick.at];
      const r = root.getBoundingClientRect();
      const b = a.getBoundingClientRect();
      return { x: b.right - r.left + 0.3 * em(), y: b.top - r.top + b.height / 2 }; // just off the item's right edge
    };
    const anchor = () => ({ x: 17 * em(), y: root.clientHeight * 0.62 });

    // FABRIK: drag the chain to the target from the tip, then back to the anchor, a few times.
    const solve = (t) => {
      const L = (Number(p.length) * em()) / SEG;
      const A = anchor();
      if (pts.length !== SEG + 1) pts = Array.from({ length: SEG + 1 }, (_, i) => ({ x: A.x - i * L * 0.7, y: A.y - i * L * 0.7 }));
      for (let it = 0; it < 12; it++) {
        pts[SEG] = { ...t };
        for (let i = SEG - 1; i >= 0; i--) {
          const dx = pts[i].x - pts[i + 1].x, dy = pts[i].y - pts[i + 1].y, d = Math.hypot(dx, dy) || 1;
          pts[i] = { x: pts[i + 1].x + (dx / d) * L, y: pts[i + 1].y + (dy / d) * L };
        }
        pts[0] = { ...A };
        for (let i = 1; i <= SEG; i++) {
          const dx = pts[i].x - pts[i - 1].x, dy = pts[i].y - pts[i - 1].y, d = Math.hypot(dx, dy) || 1;
          pts[i] = { x: pts[i - 1].x + (dx / d) * L, y: pts[i - 1].y + (dy / d) * L };
        }
      }
    };
    const draw = () => {
      bones.forEach((b, i) => (b.setAttribute('x1', pts[i].x), b.setAttribute('y1', pts[i].y), b.setAttribute('x2', pts[i + 1].x), b.setAttribute('y2', pts[i + 1].y)));
      joints.forEach((j, i) => (j.setAttribute('cx', pts[i].x), j.setAttribute('cy', pts[i].y)));
      const e = pts[SEG], f = pts[SEG - 1];
      const u = em();
      claw.setAttribute('transform', `translate(${e.x} ${e.y}) rotate(${(Math.atan2(e.y - f.y, e.x - f.x) * 180) / Math.PI}) scale(${u / 10})`);
      const A = anchor();
      base.setAttribute('x', A.x - 1.2 * u); base.setAttribute('y', A.y - 0.6 * u); base.setAttribute('width', 2.4 * u); base.setAttribute('height', 4 * u);
    };
    const tick = (_t, ms) => {
      goal = target();
      tip ||= { ...goal };
      const f = reducedMotion ? 1 : 1 - Math.exp((-ms / 1000) * Number(p.speed)); // ease the fingertip toward its goal
      tip.x += (goal.x - tip.x) * f;
      tip.y += (goal.y - tip.y) * f;
      solve(tip);
      draw();
    };
    gsap.ticker.add(tick);

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
