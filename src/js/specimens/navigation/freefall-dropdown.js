/** Free-fall Dropdown: the menu's floor appears, and the items drop onto it in true free fall from above the bar, landing with a thud; closing opens a trapdoor and they fall through. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { toggler } from './_nav.js';

export const meta = {
  title: 'Free-fall Dropdown',
  element: 'Dropdown',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Gravity-driven', 'Randomized', 'Toggle-dependent'],
  effect: ['Free-fall', 'Falling', 'Impact-motion'],
  purpose: ['Hierarchy', 'Delight', 'Navigation'],
  properties: ['Position', 'Scale', 'Rotation'],
  description: 'Open the menu and its items fall into it from above the top of the page, each released at a different moment and from a different height. They accelerate the way real dropped things do (distance grows with the square of time), hit the stack with a little squash and settle. Closing drops the floor out like a trapdoor, and they all fall away.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Apples, Pears, Plums, Quinces' },
    { key: 'gravity', label: 'Gravity', group: 'Motion', type: 'range', min: 40, max: 300, step: 10, unit: 'em/s²', default: 120, live: true },
    tone('#4f6b4a'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-ffl">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">
            <li><a href="#">Orchard</a></li>
            <li class="sp-ffl__has">
              <button type="button" class="sp-nv__plain sp-nv__trigger" aria-expanded="false">Fruit <em aria-hidden="true">▾</em></button>
              <div class="sp-ffl__menu"><ul>${labelsOf(p.labels, ['Apples', 'Pears', 'Plums', 'Quinces']).map((l) => `<li class="sp-ffl__item"><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('')}</ul><i class="sp-ffl__floor" aria-hidden="true"></i></div>
            </li>
            <li><a href="#">Recipes</a></li>
          </ul>
        </nav>
        <p class="sp-note">Press “Fruit”</p>
      </div>`);
    const trig = k.$('.sp-nv__trigger');
    const menu = k.$('.sp-ffl__menu');
    const floor = k.$('.sp-ffl__floor');
    const items = k.$$('.sp-ffl__item');
    gsap.set([...items, floor], { autoAlpha: 0 });
    let tl;

    toggler(k, stage, trig, menu, (open) => {
      tl?.kill();
      menu.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      gsap.to(trig.querySelector('em'), { rotation: open ? 180 : 0, duration: 0.4 });
      const em = parseFloat(getComputedStyle(menu).fontSize);
      const g = Number(p.gravity) * em;
      const top = stage.getBoundingClientRect().top;
      tl = gsap.timeline();
      if (open) {
        tl.fromTo(floor, { autoAlpha: 1, scaleX: 0 }, { scaleX: 1, duration: 0.25, ease: 'power2.out' }, 0);
        // Lowest item first, so each lands on the one below it.
        let landed = 0;
        [...items].reverse().forEach((it, j) => {
          gsap.set(it, { y: 0, rotation: 0 });
          const h = it.getBoundingClientRect().top - top + it.offsetHeight + em * (1 + Math.random() * 3); // start fully above the stage
          const t = Math.sqrt((2 * h) / g); // free fall: h = ½gt²
          const at = Math.max(0.15 + j * 0.12 + Math.random() * 0.08, landed + 0.1 - t); // never land before the item below
          landed = at + t;
          tl.fromTo(it, { y: -h, autoAlpha: 1, rotation: (Math.random() - 0.5) * 16 }, { y: 0, rotation: 0, duration: t, ease: 'power2.in' }, at) // power2.in IS constant acceleration
            .to(it, { scaleY: 0.8, scaleX: 1.08, duration: 0.06, ease: 'power2.out' }, at + t)
            .to(it, { scaleY: 1, scaleX: 1, duration: 0.45, ease: 'elastic.out(1, 0.4)' }, at + t + 0.06);
          if (j) tl.to(items.slice(items.length - j), { y: '0.12em', duration: 0.05, yoyo: true, repeat: 1 }, at + t); // the thud jolts the ones below
        });
      } else {
        const drop = stage.getBoundingClientRect().bottom - menu.getBoundingClientRect().top;
        tl.to(floor, { rotation: 70, transformOrigin: '0% 50%', duration: 0.25, ease: 'power2.in' }, 0)
          .to(items, { y: drop, rotation: () => (Math.random() - 0.5) * 60, duration: Math.sqrt((2 * drop) / g), ease: 'power2.in', stagger: { each: 0.03, from: 'end' } }, 0.1)
          .set([...items, floor], { autoAlpha: 0, rotation: 0 });
      }
      if (reducedMotion) tl.progress(1);
    });
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
