/** Spline Sidebar: a smooth spline winds down the sidebar through every item; the marker bead rides along that curve to the item you pick, inking the route behind it. */
import { kit, bars, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Spline Sidebar',
  element: 'Sidebar',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Snap-to-path', 'Position-aware', 'Continuous'],
  effect: ['Spline-following', 'Path-following', 'Curved-path-motion'],
  purpose: ['Wayfinding', 'Progress', 'Continuity'],
  properties: ['Position', 'Path'],
  description: 'A Catmull-Rom spline snakes down the sidebar margin, passing through a knot beside every item. The bead marking where you are travels along the curve itself, not straight up or down, and the part of the route from the top to the bead is inked in, so the line also shows how far down the list you are.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Start, Basics, Layout, Motion, Colour, Finish' },
    { key: 'swing', label: 'Curve width', group: 'Shape', type: 'range', min: 0, max: 2, step: 0.1, unit: 'em', default: 1.1 },
    { key: 'speed', label: 'Speed', group: 'Motion', type: 'range', min: 5, max: 60, step: 5, unit: 'em/s', default: 20, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-spl">
        <nav class="sp-nv__side" aria-label="Specimen sidebar">
          <b>Course</b>
          <ul>${links(labelsOf(p.labels, ['Start', 'Basics', 'Layout', 'Motion', 'Colour', 'Finish']))}</ul>
          <svg class="sp-spl__svg" aria-hidden="true"><path class="sp-spl__route" /><path class="sp-spl__done" /><g class="sp-spl__knots"></g><circle class="sp-spl__bead" r="5" /></svg>
        </nav>
        <div class="sp-nv__page"><p class="sp-note sp-note--inline">Pick any item</p>${bars(6)}</div>
      </div>`);
    const side = k.$('.sp-nv__side');
    const route = k.$('.sp-spl__route');
    const done = k.$('.sp-spl__done');
    const bead = k.$('.sp-spl__bead');
    const knots = k.$('.sp-spl__knots');
    const as = k.$$('.sp-nv__side a');
    let at = [0]; // route length at each knot
    let total = 1;
    const s = k.track({ l: 0 });

    const place = () => {
      const pt = route.getPointAtLength(s.l);
      bead.setAttribute('cx', pt.x);
      bead.setAttribute('cy', pt.y);
      done.style.strokeDasharray = `${s.l} ${total}`;
    };
    const build = () => {
      const em = parseFloat(getComputedStyle(side).fontSize);
      const pts = as.map((a, i) => [1.4 * em + (i % 2 ? 1 : -1) * Number(p.swing) * em * 0.5, a.offsetTop + a.offsetHeight / 2]);
      // Catmull-Rom → cubic Bézier: control points are ⅙ of the neighbours' difference away.
      const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
      let d = `M${pts[0]}`;
      const seg = knots.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')); // measured in the DOM (some browsers can't measure a detached path)
      at = [0];
      for (let i = 0; i < pts.length - 1; i++) {
        const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
        const c = `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
        d += c;
        seg.setAttribute('d', `M${p1} ${c}`);
        at.push(at[i] + seg.getTotalLength());
      }
      route.setAttribute('d', d);
      done.setAttribute('d', d);
      total = route.getTotalLength();
      knots.innerHTML = pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" />`).join('');
    };

    const pick = chooser(k, as, (i) => {
      gsap.killTweensOf(s);
      const em = parseFloat(getComputedStyle(side).fontSize);
      const dist = Math.abs(at[i] - s.l);
      gsap.to(s, { l: at[i], duration: reducedMotion ? 0 : 0.25 + dist / (Number(p.speed) * em), ease: 'power2.inOut', onUpdate: place });
    });
    k.resize(side, () => (build(), gsap.isTweening(s) || (s.l = at[pick.at]), place()));

    return () => k.destroy();
  },
};
