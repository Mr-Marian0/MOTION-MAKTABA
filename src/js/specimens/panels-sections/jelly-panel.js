/** Jelly Panel: before it opens, the panel crouches (anticipation); then it springs open past its full height and settles, while its rows arrive a beat late and jiggle into place (follow-through). */
import { kit, esc } from '../_kit.js';
import { tone } from '../_params.js';
import { toggle } from './_pn.js';

export const meta = {
  title: 'Jelly Panel',
  element: 'Expandable panel',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Elastic', 'Staggered', 'Reversible'],
  effect: ['Anticipation-motion', 'Follow-through', 'Overshoot-motion', 'Squashing'],
  purpose: ['Feedback', 'Delight', 'Affordance'],
  properties: ['Scale', 'Size', 'Position'],
  description: 'An order summary card built on the classic animation principles. Press "Show items": the card first crouches down a little, as if gathering itself, then springs open past its full height and settles. Its rows lag behind the card, land late and jiggle into place. Closing stretches it up first, then it drops shut.',
  params: [
    { key: 'crouch', label: 'Anticipation', group: 'Motion', type: 'range', min: 0, max: 0.2, step: 0.01, unit: '×', default: 0.08, live: true },
    { key: 'overshoot', label: 'Overshoot', group: 'Motion', type: 'range', min: 0.5, max: 4, step: 0.1, default: 2, live: true },
    { key: 'lag', label: 'Row lag', group: 'Motion', type: 'range', min: 0, max: 0.15, step: 0.01, unit: 's', default: 0.06, live: true },
    tone('#4f6b4a', 'tone', '--sp-accent', 'Card'),
  ],
};

const ROWS = [['Oat flat white', '€4.20'], ['Cardamom bun', '€3.80'], ['Sourdough loaf', '€6.50'], ['Jam, small', '€4.00']];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-jel">
        <article class="sp-jel__card sp-pn__sheet">
          <header class="sp-jel__head"><b>Order #2041</b><span>€18.50</span></header>
          <div class="sp-jel__more"><ul class="sp-jel__rows">${ROWS.map(([a, b]) => `<li class="sp-jel__row"><span>${esc(a)}</span><span>${esc(b)}</span></li>`).join('')}</ul></div>
          <button type="button" class="sp-pn__btn sp-jel__btn" aria-expanded="false">Show items</button>
        </article>
      </div>`);
    const card = k.$('.sp-jel__card');
    const more = k.$('.sp-jel__more');
    const rows = k.$$('.sp-jel__row');
    const btn = k.$('.sp-jel__btn');
    gsap.set(more, { height: 0 });
    let tl;

    toggle(k, btn, (open) => {
      btn.textContent = open ? 'Hide items' : 'Show items';
      tl?.kill();
      if (reducedMotion) return gsap.set(more, { height: open ? 'auto' : 0 });
      const c = Number(p.crouch);
      const o = Number(p.overshoot);
      gsap.set(card, { transformOrigin: '50% 100%' });
      tl = gsap.timeline();
      if (open)
        tl.to(card, { scaleY: 1 - c, scaleX: 1 + c * 0.5, duration: 0.18, ease: 'power2.in' }) // anticipation
          .to(card, { scaleY: 1, scaleX: 1, duration: 0.6, ease: `elastic.out(1, 0.45)` })
          .to(more, { height: more.scrollHeight, duration: 0.55, ease: `back.out(${o})` }, '<')
          .fromTo(rows, { y: '-1.2em', autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'elastic.out(1, 0.4)', stagger: Number(p.lag) }, '<0.08'); // follow-through
      else
        tl.to(card, { scaleY: 1 + c * 0.6, scaleX: 1 - c * 0.3, duration: 0.15, ease: 'power2.out' })
          .to(rows, { y: '-0.6em', autoAlpha: 0, duration: 0.2, stagger: { each: Number(p.lag) * 0.5, from: 'end' } }, '<')
          .to(more, { height: 0, duration: 0.3, ease: 'power3.in' })
          .to(card, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' }, '<0.15');
    }, more);

    return () => (tl?.kill(), k.destroy());
  },
};
