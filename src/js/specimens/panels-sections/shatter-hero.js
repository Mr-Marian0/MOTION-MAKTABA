/** Shatter Hero: click the glass hero and cracks race out from where you hit it; then it breaks into shards that fall away under gravity, revealing the next hero. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { seeded } from './_pn.js';

export const meta = {
  title: 'Shatter Hero',
  element: 'Hero section',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Event-driven', 'Position-aware', 'Gravity-driven', 'Staggered'],
  effect: ['Shattering', 'Breaking', 'Gravity-motion', 'Tumbling'],
  purpose: ['Storytelling', 'Delight', 'Continuity'],
  properties: ['Clip & mask', 'Position', 'Rotation', 'Path'],
  description: 'The first hero is a pane of glass. Click anywhere on it: cracks shoot out from that spot, the pane holds for a heartbeat, then breaks into shards that tumble and fall off the bottom of the screen, nearest the impact first, revealing the next hero underneath.',
  params: [
    { key: 'rays', label: 'Cracks', group: 'Shape', type: 'range', min: 5, max: 16, step: 1, default: 10 },
    { key: 'hold', label: 'Hold before break', group: 'Motion', type: 'range', min: 0, max: 1, step: 0.05, unit: 's', default: 0.3, live: true },
    { key: 'fall', label: 'Fall time', group: 'Motion', type: 'range', min: 0.6, max: 2.5, step: 0.1, unit: 's', default: 1.3, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Glass'),
  ],
};

const GLASS = '<span class="sp-pn__kick">Season one</span><b class="sp-shh__title">Break the routine</b><span class="sp-shh__hint">Click the glass</span>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-shh">
        <section class="sp-pn__center sp-shh__next"><span class="sp-pn__kick">Season two</span><b class="sp-shh__title">Now, something new</b><button type="button" class="sp-pn__btn sp-shh__again">Put the glass back</button></section>
        <button type="button" class="sp-shh__glass" aria-label="Break the glass"><span class="sp-pn__center">${GLASS}</span></button>
        <svg class="sp-shh__cracks" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div class="sp-shh__shards" aria-hidden="true"></div>
      </div>`);
    const glass = k.$('.sp-shh__glass');
    const cracks = k.$('.sp-shh__cracks');
    const box = k.$('.sp-shh__shards');
    const again = k.$('.sp-shh__again');
    again.tabIndex = -1;
    let tl;

    const pt = (cx, cy, a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    const smash = (cx, cy) => {
      const rnd = seeded(Math.round(cx * 97 + cy * 13) || 7);
      const n = Number(p.rays);
      const angles = Array.from({ length: n }, (_, i) => ((i + rnd() * 0.7) / n) * Math.PI * 2);
      const rings = [0, 9 + rnd() * 6, 28 + rnd() * 10, 160];
      const polys = [];
      for (let r = 0; r < rings.length - 1; r++)
        for (let i = 0; i < n; i++) {
          const [a, b] = [angles[i], angles[(i + 1) % n] + (i === n - 1 ? Math.PI * 2 : 0)];
          const wob = (q) => q * (0.9 + rnd() * 0.2);
          polys.push(r === 0
            ? [[cx, cy], pt(cx, cy, a, wob(rings[1])), pt(cx, cy, b, wob(rings[1]))]
            : [pt(cx, cy, a, rings[r]), pt(cx, cy, a, rings[r + 1]), pt(cx, cy, b, rings[r + 1]), pt(cx, cy, b, rings[r])]);
        }
      cracks.innerHTML = angles.map((a) => `<path d="M${cx} ${cy}L${pt(cx, cy, a, 160).join(' ')}" pathLength="1"/>`).join('')
        + rings.slice(1, 3).map((r) => `<path d="M${angles.map((a) => pt(cx, cy, a, r).join(' ')).join('L')}Z" pathLength="1"/>`).join('');
      box.innerHTML = polys.map((pl) => `<span class="sp-shh__shard" style="clip-path:polygon(${pl.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(',')})"><span class="sp-pn__center">${GLASS}</span></span>`).join('');
      return k.$$('.sp-shh__shard').map((s, i) => {
        const pl = polys[i];
        const [mx, my] = pl.reduce(([x, y], q) => [x + q[0] / pl.length, y + q[1] / pl.length], [0, 0]);
        return { s, dx: mx - cx, dy: my - cy, d: Math.hypot(mx - cx, my - cy) };
      });
    };

    k.on(glass, 'click', (e) => {
      const r = glass.getBoundingClientRect();
      const cx = e.detail ? ((e.clientX - r.left) / r.width) * 100 : 50;
      const cy = e.detail ? ((e.clientY - r.top) / r.height) * 100 : 45;
      glass.tabIndex = -1;
      again.tabIndex = 0;
      if (reducedMotion) return gsap.set(glass, { autoAlpha: 0 });
      const shards = smash(cx, cy);
      const paths = k.$$('.sp-shh__cracks path');
      tl?.kill();
      tl = gsap.timeline()
        .set(cracks, { autoAlpha: 1 })
        .fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.25, ease: 'power3.out', stagger: 0.01 })
        .addLabel('break', `+=${p.hold}`)
        .set(glass, { autoAlpha: 0 }, 'break')
        .set([box, ...shards.map((q) => q.s)], { autoAlpha: 1 }, 'break')
        .set(cracks, { autoAlpha: 0 }, 'break');
      const f = Number(p.fall);
      shards.forEach(({ s, dx, dy, d }) => {
        const at = `break+=${(d * 0.006).toFixed(3)}`; // shards nearest the impact go first
        tl.to(s, { x: `${dx * 0.6}%`, rotation: gsap.utils.random(-35, 35), duration: f, ease: 'power1.out' }, at)
          // a small kick up for shards above the impact, then gravity takes over
          .to(s, { keyframes: [{ y: `${Math.min(0, dy) * 0.15}%`, duration: f * 0.15, ease: 'power1.out' }, { y: '140%', duration: f * 0.85, ease: 'power2.in' }] }, at);
      });
    });

    k.on(again, 'click', () => {
      tl?.kill();
      box.innerHTML = '';
      gsap.set(cracks, { autoAlpha: 0 });
      gsap.fromTo(glass, { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: reducedMotion ? 0 : 0.5, ease: 'power2.out' });
      glass.tabIndex = 0;
      again.tabIndex = -1;
      glass.focus();
    });

    return () => (tl?.kill(), k.destroy());
  },
};
