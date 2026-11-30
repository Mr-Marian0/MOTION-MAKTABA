/** Liquefy Tabs: the solid tab marker melts into a puddle, flows under the new tab, drips once, and sets solid again. */
import { kit, esc, labelsOf, bars, uid } from '../_kit.js';
import { tone } from '../_params.js';
import { tabs, chooser } from './_nav.js';

export const meta = {
  title: 'Liquefy Tabs',
  element: 'Tabs',
  trigger: ['Click', 'Keyboard'],
  behavior: ['State-dependent', 'Sequential'],
  effect: ['Liquefaction', 'Solidification', 'Phase-change'],
  purpose: ['Feedback', 'Continuity', 'Delight'],
  properties: ['Shape', 'Position', 'Size'],
  description: 'The marker behind the active tab is a block of wax. Pick another tab and it liquefies: it slumps into a puddle, flows along the rail to the new tab, a drop falls off it, and it rises and sets back into a crisp block.',
  params: [
    { key: 'labels', label: 'Tabs', group: 'Content', type: 'text', default: 'Brief, Sketches, Final' },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.1, unit: 's', default: 1, live: true },
    { key: 'drip', label: 'Drip', group: 'Appearance', type: 'toggle', default: true, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Brief', 'Sketches', 'Final']).slice(0, 5);
    const id = uid('liq');
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-liq">
        <svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="${id}">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" /><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
        </filter></svg>
        <div class="sp-nv__tabs" role="tablist" aria-label="Specimen tabs">
          <div class="sp-liq__goo" aria-hidden="true"><i class="sp-liq__blob"></i><i class="sp-liq__drop"></i></div>
          ${tabs(labels)}
        </div>
        <section class="sp-nv__sheet" role="tabpanel"><b>${esc(labels[0])}</b>${bars(3)}</section>
      </div>`);
    const goo = k.$('.sp-liq__goo');
    const blob = k.$('.sp-liq__blob');
    const drop = k.$('.sp-liq__drop');
    const tbs = k.$$('.sp-nv__tab');
    const title = k.$('.sp-nv__sheet b');
    const fit = (i) => ({ x: tbs[i].offsetLeft, width: tbs[i].offsetWidth });

    const pick = chooser(k, tbs, (i) => {
      title.textContent = labels[i];
      const d = Number(p.speed);
      gsap.killTweensOf([blob, drop]);
      if (reducedMotion) return gsap.set(blob, fit(i));
      goo.style.filter = `url(#${id})`;
      const tl = gsap.timeline({ onComplete: () => (goo.style.filter = '') });
      tl.to(blob, { scaleY: 0.3, scaleX: 1.15, borderRadius: '50%', duration: d * 0.3, ease: 'power2.in' }) // melt
        .to(blob, { ...fit(i), duration: d * 0.4, ease: 'power1.inOut' }) // flow
        .to(blob, { scaleY: 1.12, scaleX: 0.94, borderRadius: '0.6em', duration: d * 0.2, ease: 'power2.out' }) // rise
        .to(blob, { scaleY: 1, scaleX: 1, borderRadius: '0.3em', duration: d * 0.3, ease: 'elastic.out(1, 0.5)' }); // set
      if (p.drip) {
        tl.fromTo(drop, { x: fit(i).x + fit(i).width / 2, y: 0, scale: 1, autoAlpha: 1 }, { y: '2.6em', scale: 0.4, duration: d * 0.35, ease: 'power2.in' }, d * 0.62)
          .set(drop, { autoAlpha: 0 });
      }
    });
    k.resize(k.$('.sp-nv__tabs'), () => !gsap.isTweening(blob) && gsap.set(blob, fit(pick.at)));

    return () => k.destroy();
  },
};
