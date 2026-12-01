/** Swarm FAB: a cloud of specks buzzes around the button. Open it and they fly together into the action buttons; close it and the actions burst back into the swarm. */
import { kit, esc, labelsOf, fabToggle } from '../_kit.js';
import { tone } from '../_params.js';
import { em } from './_bc.js';

export const meta = {
  title: 'Swarm FAB',
  element: 'FAB',
  trigger: ['Load', 'Click', 'Keyboard'],
  behavior: ['Autonomous', 'Activation-dependent', 'Self-organizing', 'Reversible'],
  effect: ['Swarming', 'Flocking', 'Convergence', 'Scattering'],
  purpose: ['Delight', 'Hierarchy', 'Branding'],
  properties: ['Position', 'Scale', 'Opacity'],
  description: 'Tiny specks circle the button like a swarm of bees. Press it and they stream toward set spots and gather into the action buttons, which pop up where they meet. Close it and the actions break back into specks and rejoin the swarm.',
  params: [
    { key: 'labels', label: 'Actions', group: 'Content', type: 'text', default: 'Like, Save, Share' },
    { key: 'count', label: 'Specks', group: 'Shape', type: 'range', min: 9, max: 36, step: 3, default: 18 },
    { key: 'buzz', label: 'Swarm speed', group: 'Motion', type: 'range', min: 0.2, max: 3, step: 0.1, unit: '×', default: 1, live: true },
    tone('#3e2c1f'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const acts = labelsOf(p.labels, ['Like', 'Save', 'Share']).slice(0, 4);
    const n = Number(p.count);
    const spot = (i) => {
      const a = ((acts.length > 1 ? i / (acts.length - 1) : 0.5) * 90 * Math.PI) / 180;
      return { x: Math.sin(a) * 5.6, y: -Math.cos(a) * 5.6 }; // em, on a quarter arc
    };
    k.html(`
      <div class="sp sp-fabx sp-swarm">
        <div class="sp-fabx__hub">
          ${'<i class="sp-swarm__bee"></i>'.repeat(n)}
          ${acts.map((a, i) => `<button type="button" class="sp-swarm__act" aria-label="${esc(a)}" style="left:${spot(i).x}em;top:${spot(i).y}em"><span>${esc(a[0])}</span></button>`).join('')}
        </div>
        <button type="button" class="sp-fabx__main" aria-expanded="false" aria-label="Actions"><i aria-hidden="true">+</i></button>
        <p class="sp-note">Click the button</p>
      </div>`);
    const hub = k.$('.sp-fabx__hub');
    const bees = k.$$('.sp-swarm__bee');
    const items = k.$$('.sp-swarm__act');
    const st = k.track({ m: 0 }); // 0 = swarming, 1 = gathered
    const seeds = bees.map(() => [Math.random() * 6.28, Math.random() * 6.28, 0.6 + Math.random() * 0.9, 0.6 + Math.random() * 0.9, 1.8 + Math.random() * 1.6]);
    let time = 0;
    gsap.set(items, { scale: 0, autoAlpha: 0 });

    const tick = (_, dt) => {
      time += (dt / 1000) * Number(p.buzz);
      const e = em(hub);
      bees.forEach((b, i) => {
        const [p1, p2, f1, f2, r] = seeds[i];
        const sx = Math.sin(time * f1 * 2 + p1) * r;
        const sy = Math.cos(time * f2 * 2 + p2) * r * 0.8 - 0.4;
        const t = spot(i % items.length);
        const x = sx + (t.x - sx) * st.m;
        const y = sy + (t.y - sy) * st.m;
        b.style.transform = `translate(${x * e}px, ${y * e}px)`;
      });
    };
    if (reducedMotion) gsap.set(bees, { autoAlpha: 0 });
    else gsap.ticker.add(tick);

    fabToggle(k, gsap, k.$('.sp-fabx__main'), items, (open) => {
      const tl = gsap.timeline();
      if (open)
        tl.to(st, { m: 1, duration: 0.7, ease: 'power3.inOut' })
          .to(items, { scale: 1, autoAlpha: 1, duration: 0.4, ease: 'back.out(2.5)', stagger: 0.06 }, '-=0.1')
          .to(bees, { autoAlpha: 0, duration: 0.15 }, '<');
      else
        tl.to(items, { scale: 0, autoAlpha: 0, duration: 0.2, ease: 'power2.in' })
          .set(bees, { autoAlpha: reducedMotion ? 0 : 1 })
          .to(st, { m: 0, duration: 0.8, ease: 'power2.out' });
      return tl;
    }, reducedMotion);

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
