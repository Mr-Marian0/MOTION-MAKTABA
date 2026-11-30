/** Caustic Breadcrumbs: the current crumb sits in a little pool of water, its floor rippling with the net of bright caustic light you see at the bottom of a swimming pool. */
import { kit, labelsOf, uid } from '../_kit.js';
import { tone } from '../_params.js';
import { crumbs, chooser } from './_nav.js';

export const meta = {
  title: 'Caustic Breadcrumbs',
  element: 'Breadcrumbs',
  trigger: ['Click', 'Keyboard', 'Idle'],
  behavior: ['Continuous', 'Procedural', 'Selection-dependent'],
  effect: ['Caustic-motion', 'Light-effect', 'Water-motion'],
  purpose: ['Orientation', 'Decoration', 'Branding'],
  properties: ['Color', 'Clip & mask'],
  description: 'The crumb you are on sits in a small pool, and across its floor plays the shifting net of bright lines that sunlight makes through rippling water. The light pattern is generated live from noise and never repeats. Pick another crumb and the pool drains from the old one and fills under the new one.',
  params: [
    { key: 'path', label: 'Path', group: 'Content', type: 'text', default: 'Resort, Pools, Lagoon, Cabana' },
    { key: 'flow', label: 'Ripple speed', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, unit: '×', default: 1, live: true },
    { key: 'sharp', label: 'Line sharpness', group: 'Appearance', type: 'range', min: 1.5, max: 8, step: 0.5, default: 4, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Water'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const path = labelsOf(p.path, ['Resort', 'Pools', 'Lagoon', 'Cabana']);
    const id = uid('caustic');
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-cst">
        <svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
          <feTurbulence type="turbulence" baseFrequency="0.05 0.07" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1.3 0 0 0 1.05" result="inv" />
          <feComponentTransfer in="inv" result="lines"><feFuncA type="gamma" amplitude="1" exponent="4" offset="0" /></feComponentTransfer>
          <feComposite in="lines" in2="SourceGraphic" operator="in" result="lit" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="lit" /></feMerge>
        </filter></svg>
        <nav aria-label="Breadcrumb"><ol class="sp-nv__crumbs">${crumbs(path)}</ol></nav>
        <p class="sp-note">Pick a crumb</p>
      </div>`);
    const as = k.$$('.sp-nv__crumbs a');
    as.forEach((a) => a.insertAdjacentHTML('afterbegin', `<span class="sp-cst__pool" aria-hidden="true" style="filter:url(#${id})"></span>`));
    const pools = as.map((a) => a.firstChild);
    const noise = k.$(`#${id} feTurbulence`);
    const gamma = k.$(`#${id} feFuncA`);
    let t = 0;
    const tick = (_time, ms) => {
      t += (ms / 1000) * Number(p.flow);
      // drifting the noise frequency on two incommensurate sines makes the light net wobble and never loop
      noise.setAttribute('baseFrequency', `${(0.05 + 0.008 * Math.sin(t * 0.9)).toFixed(4)} ${(0.07 + 0.01 * Math.sin(t * 0.63 + 1)).toFixed(4)}`);
      gamma.setAttribute('exponent', p.sharp);
    };
    gsap.set(pools, { autoAlpha: 0, scaleY: 0 });
    const pick = chooser(k, as, (i, prev) => {
      const d = reducedMotion ? 0 : 1;
      gsap.to(pools[prev], { scaleY: 0, autoAlpha: 0, duration: 0.4 * d, ease: 'power2.in' });
      gsap.to(pools[i], { scaleY: 1, autoAlpha: 1, duration: 0.6 * d, ease: 'power2.out', delay: 0.15 * d });
    }, path.length - 1);
    gsap.set(pools[pick.at], { autoAlpha: 1, scaleY: 1 });
    tick(0, 0);
    if (!reducedMotion) gsap.ticker.add(tick);

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
