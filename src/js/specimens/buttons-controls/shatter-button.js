/** Shatter Button: clicking breaks the button into triangular shards that blow apart, hang for a beat, then fly back and fuse together. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { btn } from './_bc.js';

export const meta = {
  title: 'Shatter Button',
  element: 'Primary button',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Event-driven', 'Randomized', 'Reversible'],
  effect: ['Shattering', 'Reassembly', 'Exploding'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Position', 'Rotation', 'Clip & mask'],
  description: 'The button is cut into a grid of triangles. Click and the shards blow outward and tumble, pause in the air, then fly back and fuse into a whole button again, now with the next label.',
  params: [
    { key: 'labels', label: 'Labels', group: 'Content', type: 'text', default: 'Break the ice, Ice broken' },
    { key: 'cols', label: 'Columns', group: 'Shape', type: 'range', min: 2, max: 6, step: 1, default: 4 },
    { key: 'force', label: 'Blast', group: 'Motion', type: 'range', min: 0.5, max: 4, step: 0.1, unit: 'em', default: 2.2, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 1, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Break the ice', 'Ice broken']);
    const cols = Number(p.cols);
    // Each grid cell is split along a diagonal into two triangles (percent coordinates).
    const tris = [];
    for (let c = 0; c < cols; c++)
      for (let r = 0; r < 2; r++) {
        const [x0, x1, y0, y1] = [(c / cols) * 100, ((c + 1) / cols) * 100, r * 50, r * 50 + 50];
        const flipD = (c + r) % 2;
        tris.push(flipD ? [[x0, y0], [x1, y0], [x0, y1]] : [[x0, y0], [x1, y0], [x1, y1]]);
        tris.push(flipD ? [[x1, y0], [x1, y1], [x0, y1]] : [[x0, y0], [x1, y1], [x0, y1]]);
      }
    const shard = (t) => `<span class="sp-shat__shard" aria-hidden="true" style="clip-path:polygon(${t.map(([x, y]) => `${x}% ${y}%`).join(',')})"><span class="sp-shat__face"></span></span>`;
    k.html(`<div class="sp sp-bc sp-shat">${btn(labels[0], 'sp-shat__btn', tris.map(shard).join(''))}<p class="sp-note">Click it</p></div>`);
    const el = k.$('.sp-shat__btn');
    const txt = k.$('.sp-bc__txt');
    const shards = k.$$('.sp-shat__shard');
    const faces = k.$$('.sp-shat__face');
    const sync = () => faces.forEach((f) => (f.textContent = txt.textContent));
    sync();
    let i = 0;

    k.on(el, 'click', () => {
      i = (i + 1) % labels.length;
      if (reducedMotion) return (txt.textContent = labels[i]), sync();
      const t = Number(p.speed);
      const f = Number(p.force);
      gsap.killTweensOf(shards);
      el.classList.add('is-broken');
      const tl = gsap.timeline({ onComplete: () => el.classList.remove('is-broken') });
      shards.forEach((s, j) => {
        const [cx, cy] = tris[j].reduce(([a, b], [x, y]) => [a + x / 3, b + y / 3], [0, 0]);
        const ang = Math.atan2(cy - 50, (cx - 50) * 0.5);
        const dist = f * (0.7 + Math.random() * 0.6);
        tl.to(s, { x: `${Math.cos(ang) * dist}em`, y: `${Math.sin(ang) * dist}em`, rotation: gsap.utils.random(-120, 120), duration: t * 0.4, ease: 'expo.out' }, 0)
          .to(s, { x: 0, y: 0, rotation: 0, duration: t * 0.5, ease: 'power4.in' }, t * 0.55 + Math.random() * 0.1);
      });
      tl.call(() => ((txt.textContent = labels[i]), sync()), null, t * 0.45)
        .fromTo(el, { scale: 1.06 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.4)' });
    });

    return () => k.destroy();
  },
};
