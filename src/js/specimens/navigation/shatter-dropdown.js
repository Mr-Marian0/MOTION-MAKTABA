/** Shatter Dropdown: the menu implodes together out of flying shards when it opens, and shatters into falling glass when it closes. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { toggler } from './_nav.js';

// Points around the panel's edge (%); each shard is the triangle (impact point, edge[i], edge[i+1]).
const EDGE = [[0, 0], [35, 0], [70, 0], [100, 0], [100, 30], [100, 65], [100, 100], [70, 100], [40, 100], [0, 100], [0, 60], [0, 25]];

export const meta = {
  title: 'Shatter Dropdown',
  element: 'Dropdown',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Randomized', 'Gravity-driven'],
  effect: ['Shattering', 'Imploding', 'Fragmentation'],
  purpose: ['Feedback', 'Delight', 'Branding'],
  properties: ['Position', 'Rotation', 'Clip & mask'],
  description: 'Open the menu and a dozen glass shards fly in from all around and slam together into the panel, an implosion that ends in a single crisp pane. Close it and the pane cracks from the point where it was struck and falls apart, the shards tumbling down and away.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Windows, Mirrors, Lenses, Prisms' },
    { key: 'scatter', label: 'Scatter', group: 'Motion', type: 'range', min: 1, max: 10, step: 0.5, unit: 'em', default: 5, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.6, step: 0.05, unit: 's', default: 0.7, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const items = labelsOf(p.labels, ['Windows', 'Mirrors', 'Lenses', 'Prisms']).map((l) => `<li><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('');
    const hit = [42, 38]; // impact point, %
    const shards = EDGE.map((a, i) => {
      const b = EDGE[(i + 1) % EDGE.length];
      return `<ul class="sp-nv__menu sp-sht__shard" style="clip-path:polygon(${hit[0]}% ${hit[1]}%, ${a[0]}% ${a[1]}%, ${b[0]}% ${b[1]}%)">${items}</ul>`;
    }).join('');
    k.html(`
      <div class="sp sp-nv sp-sht">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">
            <li><a href="#">Studio</a></li>
            <li class="sp-sht__has">
              <button type="button" class="sp-nv__plain sp-nv__trigger" aria-expanded="false">Glass <em aria-hidden="true">▾</em></button>
              <div class="sp-sht__box">
                <ul class="sp-nv__menu sp-sht__menu">${items}</ul>
                <div class="sp-sht__shards" aria-hidden="true" inert>${shards}</div>
              </div>
            </li>
            <li><a href="#">Visit</a></li>
          </ul>
        </nav>
        <p class="sp-note">Press “Glass” to open · again to shatter it</p>
      </div>`);
    const trig = k.$('.sp-nv__trigger');
    const box = k.$('.sp-sht__box');
    const menu = k.$('.sp-sht__menu');
    const parts = k.$$('.sp-sht__shard');
    gsap.set([menu, ...parts], { autoAlpha: 0 });
    let tl;
    // Each shard flies along the line from the impact point through its own middle.
    const away = (i, em, far) => {
      const a = EDGE[i];
      const b = EDGE[(i + 1) % EDGE.length];
      const dx = (a[0] + b[0]) / 2 - hit[0];
      const dy = (a[1] + b[1]) / 2 - hit[1];
      const len = Math.hypot(dx, dy) || 1;
      return { x: (dx / len) * far * em, y: (dy / len) * far * em };
    };

    toggler(k, stage, trig, box, (open) => {
      tl?.kill();
      menu.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      gsap.to(trig.querySelector('em'), { rotation: open ? 180 : 0, duration: 0.4 });
      if (reducedMotion) return gsap.set(menu, { autoAlpha: open ? 1 : 0 });
      const em = parseFloat(getComputedStyle(box).fontSize);
      const far = Number(p.scatter);
      const d = Number(p.speed);
      tl = gsap.timeline();
      if (open) {
        tl.set(menu, { autoAlpha: 0 });
        parts.forEach((s, i) => {
          const o = away(i, em, far * (0.7 + Math.random() * 0.6));
          tl.fromTo(s, { ...o, rotation: (Math.random() - 0.5) * 220, autoAlpha: 0 }, { x: 0, y: 0, rotation: 0, autoAlpha: 1, duration: d, ease: 'power3.in' }, Math.random() * d * 0.25);
        });
        tl.set(menu, { autoAlpha: 1 }).set(parts, { autoAlpha: 0 })
          .fromTo(box, { scale: 1.06 }, { scale: 1, duration: 0.4, ease: 'elastic.out(1, 0.4)' }); // the slam
      } else {
        tl.set(parts, { x: 0, y: 0, rotation: 0, autoAlpha: 1 }).set(menu, { autoAlpha: 0 });
        parts.forEach((s, i) => {
          const o = away(i, em, far * 0.35);
          tl.to(s, { x: o.x, y: o.y + far * em * (1 + Math.random()), rotation: (Math.random() - 0.5) * 300, autoAlpha: 0, duration: d * 1.2, ease: 'power2.in' }, Math.random() * 0.08);
        });
      }
    });
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
