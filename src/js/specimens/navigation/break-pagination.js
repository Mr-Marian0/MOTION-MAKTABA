/** Break Pagination: the page marker cracks into four pieces that fly separately to the new page and reconstruct the disc there. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { pages, chooser } from './_nav.js';

export const meta = {
  title: 'Break Pagination',
  element: 'Pagination',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Discrete', 'Staggered', 'Keyboard-controlled'],
  effect: ['Breaking', 'Reconstructing', 'Fragmentation'],
  purpose: ['Progress', 'Feedback', 'Delight'],
  properties: ['Position', 'Rotation', 'Shape'],
  description: 'The ink disc behind the current page cracks into four quarters when you pick another page. Each quarter takes its own arc and spin to get there, and they snap back together into a whole disc on arrival.',
  params: [
    { key: 'pages', label: 'Pages', group: 'Content', type: 'range', min: 3, max: 9, step: 1, default: 6 },
    { key: 'scatter', label: 'Scatter', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, unit: 'em', default: 1.4, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.5, step: 0.05, unit: 's', default: 0.7, live: true },
    tone('#111111'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-brk">
        <nav class="sp-nv__pill" aria-label="Pagination">
          <span class="sp-brk__mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
          ${pages(Number(p.pages) || 6)}
        </nav>
        <p class="sp-note">Pick a page · or use ← →</p>
      </div>`);
    const mark = k.$('.sp-brk__mark');
    const bits = k.$$('.sp-brk__mark i');
    const btns = k.$$('.sp-nv__pg');
    const place = () => gsap.set(mark, { x: btns[pick.at].offsetLeft });
    // Each quarter's outward direction (top-left, top-right, bottom-left, bottom-right).
    const out = [[-1, -1], [1, -1], [-1, 1], [1, 1]];

    const pick = chooser(k, btns, (i) => {
      const d = Number(p.speed);
      const em = parseFloat(getComputedStyle(mark).fontSize);
      const dx = btns[i].offsetLeft - gsap.getProperty(mark, 'x');
      gsap.killTweensOf([mark, ...bits]);
      if (reducedMotion) return place();
      gsap.set(mark, { x: btns[i].offsetLeft });
      bits.forEach((b, j) => {
        const [ox, oy] = out[j];
        const lift = (Number(p.scatter) + Math.random()) * em;
        gsap.timeline()
          .set(b, { x: -dx })
          .to(b, { x: -dx + ox * 0.15 * em, y: oy * 0.15 * em, rotation: ox * 8, duration: 0.1, ease: 'power2.out' }) // the crack
          .to(b, { x: ox * 0.2 * em, rotation: ox * oy * (90 + Math.random() * 180), duration: d, ease: 'power2.inOut', delay: j * 0.04 })
          .to(b, { y: oy * lift - lift * 0.8, duration: d / 2, ease: 'power2.out' }, '<')
          .to(b, { y: oy * 0.2 * em, duration: d / 2, ease: 'power2.in' }, `<${d / 2}`)
          .to(b, { x: 0, y: 0, rotation: 0, duration: 0.35, ease: 'back.out(3)' });
      });
    });
    k.resize(k.$('.sp-nv__pill'), place);

    return () => k.destroy();
  },
};
