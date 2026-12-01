/** Caustic Hero: a swimming-pool hero lit from above: rippling caustic light lines wander over the tiles, and they focus where the cursor is, like sunlight through moving water. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Caustic Hero',
  element: 'Hero section',
  trigger: ['Load', 'Cursor move'],
  behavior: ['Continuous', 'Looping', 'Pointer-tracking'],
  effect: ['Caustic-motion', 'Shimmering', 'Refraction-motion'],
  purpose: ['Decoration', 'Branding', 'Storytelling'],
  properties: ['Position', 'Opacity', 'Clip & mask'],
  description: 'A hero for a lido, seen from the bottom of the pool. Two layers of wavy light drift across the tiles in different directions, and where they overlap they form the bright, ever-changing net of lines you see under sunlit water. Around the cursor the light gathers and gets brighter.',
  params: [
    { key: 'speed', label: 'Water speed', group: 'Motion', type: 'range', min: 0.2, max: 3, step: 0.1, unit: '×', default: 1, live: true },
    { key: 'glow', label: 'Cursor glow', group: 'Appearance', type: 'range', min: 0, max: 1, step: 0.05, default: 0.6, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Water'),
  ],
};

// Wavy light texture: turbulence turned into thin bright bands (rendered once as an image).
const NET = (seed) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='c' x='0' y='0'><feTurbulence type='fractalNoise' baseFrequency='0.012 0.018' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feComponentTransfer><feFuncA type='table' tableValues='0 0 0 1 0 0 1 0 0'/></feComponentTransfer><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.9 0'/></filter><rect width='300' height='300' filter='url(#c)'/></svg>`)}")`;

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-caus">
        <i class="sp-caus__tiles" aria-hidden="true"></i>
        <i class="sp-caus__net" aria-hidden="true"></i>
        <i class="sp-caus__net" aria-hidden="true"></i>
        <i class="sp-caus__glow" aria-hidden="true"></i>
        <div class="sp-pn__center sp-caus__copy"><span class="sp-pn__kick">Open-air lido</span><b class="sp-caus__title">Dive in</b><span class="sp-pn__btn">Swim times</span></div>
      </div>`);
    const root = k.$('.sp-caus');
    const [a, b] = k.$$('.sp-caus__net');
    const glow = k.$('.sp-caus__glow');
    a.style.backgroundImage = NET(3);
    b.style.backgroundImage = NET(9);
    if (reducedMotion) return () => k.destroy();
    const st = k.track({ t: 0 });
    const tick = (_, dt) => {
      st.t += (dt / 1000) * Number(p.speed);
      a.style.backgroundPosition = `${st.t * 18}px ${st.t * 9}px`;
      b.style.backgroundPosition = `${-st.t * 13}px ${st.t * 16}px`;
    };
    gsap.ticker.add(tick);
    const qx = gsap.quickTo(glow, 'x', { duration: 0.6, ease: 'power3.out' });
    const qy = gsap.quickTo(glow, 'y', { duration: 0.6, ease: 'power3.out' });
    k.on(root, 'pointermove', (e) => {
      const r = root.getBoundingClientRect();
      qx(e.clientX - r.left);
      qy(e.clientY - r.top);
      gsap.to(glow, { autoAlpha: Number(p.glow), duration: 0.4, overwrite: 'auto' });
    });
    k.on(root, 'pointerleave', () => gsap.to(glow, { autoAlpha: 0, duration: 0.6 }));

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
