/** Crawl Sidebar: a caterpillar sits on the sidebar's edge. Open it and the caterpillar crawls across, a ripple running down its body at every step, pulling the sidebar open behind it. */
import { kit, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle, em } from './_pn.js';

export const meta = {
  title: 'Crawl Sidebar',
  element: 'Sidebar panel',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Sequential', 'Direction-aware', 'Reversible'],
  effect: ['Crawling', 'Traveling-wave', 'Locomotion'],
  purpose: ['Delight', 'Storytelling', 'Feedback'],
  properties: ['Position', 'Size'],
  description: 'A little caterpillar rests on the sidebar’s edge. Open the menu and it crawls across the page in short steps, a hump rippling from its tail to its head each time, dragging the sidebar edge along with it. Close it and it turns round and crawls back.',
  params: [
    { key: 'steps', label: 'Steps', group: 'Motion', type: 'range', min: 3, max: 14, step: 1, default: 7, live: true },
    { key: 'pace', label: 'Step time', group: 'Motion', type: 'range', min: 0.12, max: 0.6, step: 0.02, unit: 's', default: 0.26, live: true },
    tone('#4f6b4a', 'tone', '--sp-accent', 'Caterpillar'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-crawl">
        ${page('Garden', 'Seedlings', bars(6))}
        <aside class="sp-crawl__side"><nav class="sp-crawl__nav" aria-label="Garden"><a href="#">Seeds</a><a href="#">Bulbs</a><a href="#">Tools</a><a href="#">Journal</a></nav></aside>
        <span class="sp-crawl__bug" aria-hidden="true">${'<i></i>'.repeat(7)}</span>
        <button type="button" class="sp-pn__btn sp-pn__corner sp-crawl__btn" aria-expanded="false">Menu</button>
      </div>`);
    const side = k.$('.sp-crawl__side');
    const bug = k.$('.sp-crawl__bug');
    const segs = k.$$('.sp-crawl__bug i');
    const st = k.track({ w: 0 });
    let full = 0;
    let tl;
    const paint = () => {
      side.style.width = `${st.w}px`;
      gsap.set(bug, { x: st.w });
    };
    k.resize(stage, () => {
      full = 13 * em(side);
      if (!tl?.isActive()) (st.w = side.inert === false ? full : 0), paint();
    });

    toggle(k, k.$('.sp-crawl__btn'), (open) => {
      tl?.kill();
      const target = open ? full : 0;
      gsap.set(bug, { scaleX: open ? 1 : -1 });
      if (reducedMotion) return (st.w = target), paint();
      const n = Number(p.steps);
      const t = Number(p.pace);
      const from = st.w;
      tl = gsap.timeline({ onUpdate: paint });
      for (let s = 1; s <= n; s++) {
        const at = (s - 1) * t;
        // Tail end bunches first, the hump runs forward, then the head reaches ahead.
        segs.forEach((sg, j) => {
          const order = open ? j : segs.length - 1 - j;
          tl.to(sg, { keyframes: { y: [0, '-0.45em', 0] }, duration: t * 0.55, ease: 'none' }, at + (order / segs.length) * t * 0.45);
        });
        tl.to(st,{ w: from + ((target - from) * s) / n, duration: t * 0.6, ease: 'power1.inOut' }, at + t * 0.4);
      }
    }, side);

    return () => (tl?.kill(), k.destroy());
  },
};
