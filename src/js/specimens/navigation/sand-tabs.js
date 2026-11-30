/** Sand Tabs: the underline is a little ridge of sand grains; choosing a tab blows it apart and the grains rain down to pile up under the new tab. */
import { kit, esc, labelsOf, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { tabs, chooser } from './_nav.js';

const ROWS = 2;

export const meta = {
  title: 'Sand Tabs',
  element: 'Tabs',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Randomized', 'Gravity-driven', 'Self-organizing'],
  effect: ['Dispersion', 'Accumulation', 'Particle-motion'],
  purpose: ['Feedback', 'Continuity', 'Delight'],
  properties: ['Position', 'Opacity'],
  description: 'The underline is a ridge of sand, grain by grain. Pick another tab and the ridge is blown apart: the grains disperse up into a loose cloud, drift over and rain down under the new tab, where they accumulate from the bottom row up until the ridge is whole again.',
  params: [
    { key: 'labels', label: 'Tabs', group: 'Content', type: 'text', default: 'Dunes, Oasis, Caravan, Stars' },
    { key: 'grains', label: 'Grains', group: 'Content', type: 'range', min: 16, max: 80, step: 2, default: 44 },
    { key: 'scatter', label: 'Scatter', group: 'Motion', type: 'range', min: 0.5, max: 5, step: 0.25, unit: 'em', default: 2.2, live: true },
    tone('#c9a227', 'tone', '--sp-accent', 'Sand'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Dunes', 'Oasis', 'Caravan', 'Stars']).slice(0, 5);
    const n = Number(p.grains) || 44;
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-snd">
        <div class="sp-nv__tabs" role="tablist" aria-label="Specimen tabs">${tabs(labels)}<span class="sp-snd__sand" aria-hidden="true">${'<i></i>'.repeat(n)}</span></div>
        <section class="sp-nv__sheet" role="tabpanel"><b>${esc(labels[0])}</b>${bars(3)}</section>
      </div>`);
    const tbs = k.$$('.sp-nv__tab');
    const grains = k.$$('.sp-snd__sand i');
    const title = k.$('.sp-nv__sheet b');
    // Slot j of the ridge under tab i: bottom row first, so the pile builds upward.
    const slot = (i, j) => {
      const t = tbs[i];
      const size = grains[0].offsetWidth;
      const per = Math.ceil(n / ROWS);
      const row = Math.floor(j / per);
      const col = j % per;
      const inset = row * size * 2; // upper rows are shorter: a ridge
      return { x: t.offsetLeft + inset + ((col + 0.5) / per) * (t.offsetWidth - inset * 2), y: t.offsetTop + t.offsetHeight + 2 - row * size * 0.9 };
    };
    const settle = (i) => grains.forEach((g, j) => gsap.set(g, slot(i, j)));

    const pick = chooser(k, tbs, (i) => {
      title.textContent = labels[i];
      gsap.killTweensOf(grains);
      if (reducedMotion) return settle(i);
      const em = parseFloat(getComputedStyle(tbs[0]).fontSize);
      const sc = Number(p.scatter) * em;
      grains.forEach((g, j) => {
        const x = gsap.getProperty(g, 'x');
        const y = gsap.getProperty(g, 'y');
        const to = slot(i, j);
        const mid = { x: x + (to.x - x) * (0.3 + Math.random() * 0.4) + (Math.random() - 0.5) * sc * 2, y: Math.min(y, to.y) - sc * (0.4 + Math.random()) };
        gsap.timeline({ delay: Math.random() * 0.12 })
          .to(g, { ...mid, duration: 0.35 + Math.random() * 0.2, ease: 'power2.out' }) // disperse
          .to(g, { x: to.x, duration: 0.55, ease: 'sine.inOut' })
          .to(g, { y: to.y, duration: 0.55, ease: 'power2.in' }, '<') // rain down
          .to(g, { y: to.y - 1.5, duration: 0.06, yoyo: true, repeat: 1 }, `+=${(j / n) * 0.25}`); // settle into the pile
      });
    });
    k.resize(k.$('.sp-nv__tabs'), () => !gsap.isTweening(grains[0]) && settle(pick.at));

    return () => k.destroy();
  },
};
