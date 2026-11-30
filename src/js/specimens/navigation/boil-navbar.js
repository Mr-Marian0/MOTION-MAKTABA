/** Boil Navbar: the current link is circled by hand, and the pencil loop "boils" like hand-drawn animation: Perlin noise redraws it a little differently a few times a second. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

// 1D Perlin (gradient) noise: smooth random values, the same input always giving the same output.
const G = Array.from({ length: 256 }, (_, i) => Math.sin(i * 127.1 + 311.7) * 43758.5453 % 1);
const perlin = (x) => {
  const i = Math.floor(x);
  const f = x - i;
  const g0 = G[i & 255] * 2;
  const g1 = G[(i + 1) & 255] * 2;
  const u = f * f * f * (f * (f * 6 - 15) + 10); // fade curve
  return (g0 * f + (g1 * (f - 1) - g0 * f) * u) * 2;
};
const P = 14; // points around the loop

export const meta = {
  title: 'Boil Navbar',
  element: 'Navbar',
  trigger: ['Click', 'Keyboard', 'Idle'],
  behavior: ['Procedural', 'Continuous', 'Seeded-random'],
  effect: ['Perlin-noise-motion', 'Procedural-motion', 'Jittering'],
  purpose: ['Orientation', 'Branding', 'Decoration'],
  properties: ['Shape', 'Path'],
  description: 'The current link is circled in pencil, and the loop never sits still: like the "line boil" of hand-drawn cartoons, it is redrawn a few times a second, each time a little different, its wobble driven by Perlin noise so it shimmers without jumping. Click another link and a fresh loop is scribbled round it while the old one is rubbed out.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Sketches, Comics, Zines, Shop, About' },
    { key: 'fps', label: 'Boil rate', group: 'Motion', type: 'range', min: 2, max: 24, step: 1, unit: 'fps', default: 8, live: true },
    { key: 'rough', label: 'Roughness', group: 'Shape', type: 'range', min: 0, max: 0.4, step: 0.02, default: 0.14, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Pencil'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-boil">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">${links(labelsOf(p.labels, ['Sketches', 'Comics', 'Zines', 'Shop', 'About']))}</ul>
          <svg class="sp-boil__svg" aria-hidden="true"><path class="sp-boil__loop" pathLength="1" /><path class="sp-boil__loop" pathLength="1" /></svg>
        </nav>
        <p class="sp-note">Click a link</p>
      </div>`);
    const bar = k.$('.sp-bar');
    const as = k.$$('.sp-nv__links a');
    let [cur, spare] = k.$$('.sp-boil__loop');
    const shape = new Map([[cur, null], [spare, null]]); // which link each loop circles
    let frame = 0;

    const loop = (a, seed, t) => {
      const b = bar.getBoundingClientRect();
      const r = a.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(bar).fontSize);
      const cx = r.left - b.left + r.width / 2;
      const cy = r.top - b.top + r.height / 2;
      const rx = r.width / 2 + 0.75 * em;
      const ry = r.height / 2 + 0.45 * em;
      const rough = Number(p.rough);
      // a loop that goes round a bit more than once, like a quick pencil circle
      const pts = Array.from({ length: P + 3 }, (_, i) => {
        const a2 = -2.3 + (i / P) * Math.PI * 2;
        const w = 1 + rough * perlin(seed + i * 0.73 + t * 0.9) + (i > P ? 0.08 : 0);
        return [cx + Math.cos(a2) * rx * w, cy + Math.sin(a2) * ry * w];
      });
      let d = `M${pts[0]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        d += `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
      }
      return d;
    };
    const redraw = () => shape.forEach((a, el) => a && el.setAttribute('d', loop(a, el === cur ? 3.1 : 9.4, frame)));
    let acc = 0;
    const tick = (_t, ms) => {
      acc += ms;
      if (acc < 1000 / Number(p.fps)) return; // stepped, like animation drawn "on twos"
      acc = 0;
      frame++;
      redraw();
    };

    chooser(k, as, (i) => {
      const old = cur;
      [cur, spare] = [spare, cur];
      shape.set(cur, as[i]);
      redraw();
      gsap.killTweensOf([cur, old]);
      if (reducedMotion) return (gsap.set(cur, { strokeDashoffset: 0, autoAlpha: 1 }), gsap.set(old, { autoAlpha: 0 }));
      gsap.fromTo(cur, { strokeDashoffset: 1, autoAlpha: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut' }); // scribble on
      gsap.to(old, { strokeDashoffset: -1, duration: 0.35, ease: 'power2.in' }); // rub out
    });
    shape.set(cur, as[0]);
    gsap.set(cur, { strokeDashoffset: 0 });
    gsap.set(spare, { strokeDashoffset: 1 });
    k.resize(bar, redraw);
    if (!reducedMotion) gsap.ticker.add(tick);

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
