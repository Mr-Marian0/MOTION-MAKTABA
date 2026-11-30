/** Frost Sidebar: picking an item freezes it: ice crystals grow across it and set into a frosted block, while the old selection melts and drips away. */
import { kit, bars, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { chooser } from './_nav.js';

// A six-armed flake with a pair of side branches on every arm, drawn in a −10…10 box.
const FLAKE = Array.from({ length: 6 }, (_, i) => {
  const a = (i * Math.PI) / 3;
  const pt = (r, da = 0) => `${(Math.cos(a + da) * r).toFixed(2)} ${(Math.sin(a + da) * r).toFixed(2)}`;
  const b = (r, s) => `M${pt(r)} L${(Math.cos(a) * r + Math.cos(a + s) * 3).toFixed(2)} ${(Math.sin(a) * r + Math.sin(a + s) * 3).toFixed(2)}`;
  return `M0 0 L${pt(9)} ${b(5, 0.8)} ${b(5, -0.8)}`;
}).join(' ');

export const meta = {
  title: 'Frost Sidebar',
  element: 'Sidebar',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Sequential', 'Staggered'],
  effect: ['Crystallization', 'Freezing', 'Melting'],
  purpose: ['Feedback', 'Delight', 'Branding'],
  properties: ['Color', 'Shape', 'Opacity'],
  description: 'The selected item is frozen into a block of frost. Pick another and ice crystals grow across it, flake by flake, arm by arm, until they set into a pale frosted slab behind the label. At the same moment the old slab softens, sags and drips away.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Glaciers, Fjords, Tundra, Auroras, Huts' },
    { key: 'flakes', label: 'Crystals', group: 'Appearance', type: 'range', min: 2, max: 9, step: 1, default: 5 },
    { key: 'speed', label: 'Freeze time', group: 'Motion', type: 'range', min: 0.3, max: 2, step: 0.1, unit: 's', default: 0.9, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Ice tint'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.flakes) || 5;
    const ice = `<span class="sp-frz__ice" aria-hidden="true"><i class="sp-frz__slab"></i>${Array.from({ length: n }, (_, j) => `<svg class="sp-frz__flake" viewBox="-10 -10 20 20" style="left:${((j + 0.5) / n) * 100}%;--s:${0.7 + ((j * 37) % 5) / 10}"><path d="${FLAKE}" pathLength="1" /></svg>`).join('')}</span>`;
    k.html(`
      <div class="sp sp-nv sp-frz">
        <nav class="sp-nv__side" aria-label="Specimen sidebar">
          <b>North</b>
          <ul>${labelsOf(p.labels, ['Glaciers', 'Fjords', 'Tundra', 'Auroras', 'Huts']).map((l, i) => `<li><a href="#"${i ? '' : ' aria-current="page"'}>${ice}${esc(l)}</a></li>`).join('')}</ul>
        </nav>
        <div class="sp-nv__page"><p class="sp-note sp-note--inline">Pick an item to freeze it</p>${bars(6)}</div>
      </div>`);
    const as = k.$$('.sp-nv__side a');
    const ices = as.map((a) => a.querySelector('.sp-frz__ice'));
    const freeze = (i, d) => {
      const el = ices[i];
      const paths = el.querySelectorAll('path');
      const tl = gsap.timeline();
      tl.set(el, { autoAlpha: 1, y: 0, scaleY: 1, filter: 'blur(0px)' })
        .set(el.firstChild, { opacity: 0 })
        .set(el.querySelectorAll('svg'), { opacity: 1 })
        .fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d * 0.6, ease: 'power1.out', stagger: { each: (d * 0.3) / n, from: 'random' } })
        .fromTo(el.querySelectorAll('svg'), { scale: 0.3, rotation: -30 }, { scale: 1, rotation: 0, duration: d * 0.6, ease: 'power2.out', stagger: { each: (d * 0.3) / n, from: 'random' } }, 0)
        .to(el.firstChild, { opacity: 1, duration: d * 0.4, ease: 'power2.in' }, d * 0.5)
        .to(el.querySelectorAll('svg'), { opacity: 0.3, duration: d * 0.4 }, d * 0.7); // crystals sink into the slab so the label reads
      if (reducedMotion) tl.progress(1);
    };
    const melt = (i, d) => {
      const el = ices[i];
      if (reducedMotion) return gsap.set(el, { autoAlpha: 0 });
      gsap.timeline()
        .to(el, { scaleY: 0.6, y: '0.4em', filter: 'blur(1.5px)', duration: d * 0.7, ease: 'power1.in' })
        .to(el, { autoAlpha: 0, y: '1.2em', duration: d * 0.4, ease: 'power2.in' }, '-=0.15');
    };
    gsap.set(ices, { autoAlpha: 0 });
    freeze(0, 0.01);
    chooser(k, as, (i, prev) => {
      gsap.killTweensOf([ices[i], ices[prev], ...ices[i].querySelectorAll('*')]);
      melt(prev, Number(p.speed));
      freeze(i, Number(p.speed));
    });

    return () => k.destroy();
  },
};
