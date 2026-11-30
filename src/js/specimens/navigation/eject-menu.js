/** Eject Menu: the menu button is a slot; pressing it ejects the menu cards upward out of the slot like toast, each popping up past its place and dropping back to rest. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { burger, toggler } from './_nav.js';

export const meta = {
  title: 'Eject Menu',
  element: 'Hamburger menu',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Staggered', 'Gravity-driven'],
  effect: ['Ejecting', 'Rising', 'Overshoot-motion'],
  purpose: ['Navigation', 'Delight'],
  properties: ['Position', 'Rotation', 'Clip & mask'],
  description: 'The menu button sits on a long slot. Press it and the menu cards are ejected straight up out of the slot one after another, like toast from a toaster: each shoots past its resting place, wobbles a little in the air and drops back down to sit in its row. Close the menu and they sink back into the slot.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Breakfast, Lunch, Dinner, Drinks' },
    { key: 'pop', label: 'Pop height', group: 'Motion', type: 'range', min: 0, max: 4, step: 0.25, unit: 'em', default: 1.5, live: true },
    { key: 'stagger', label: 'Stagger', group: 'Motion', type: 'range', min: 0, max: 0.3, step: 0.01, unit: 's', default: 0.1, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-ej">
        <div class="sp-ej__unit">
          <ul class="sp-ej__stack">${labelsOf(p.labels, ['Breakfast', 'Lunch', 'Dinner', 'Drinks']).map((l) => `<li class="sp-ej__card"><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('')}</ul>
          <div class="sp-ej__base"><i class="sp-ej__slot" aria-hidden="true"></i>${burger('Open menu')}</div>
        </div>
        <p class="sp-note">Press the button</p>
      </div>`);
    const btn = k.$('.sp-nv__burger');
    const stack = k.$('.sp-ej__stack');
    const cards = k.$$('.sp-ej__card');
    const [top, mid, low] = btn.children;
    const below = (c) => stack.clientHeight - c.offsetTop + 4; // far enough down to hide under the slot
    const hide = () => cards.forEach((c) => gsap.set(c, { y: below(c) }));
    k.resize(stack, () => btn.getAttribute('aria-expanded') !== 'true' && !gsap.isTweening(cards[0]) && hide());
    let tl;

    toggler(k, stage, btn, stack, (open) => {
      tl?.kill();
      stack.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      const em = parseFloat(getComputedStyle(stack).fontSize);
      const each = Number(p.stagger);
      tl = gsap.timeline();
      tl.to(top, { y: open ? '0.45em' : 0, rotation: open ? 45 : 0, duration: 0.3, ease: 'back.out(2)' }, 0)
        .to(low, { y: open ? '-0.45em' : 0, rotation: open ? -45 : 0, duration: 0.3, ease: 'back.out(2)' }, 0)
        .to(mid, { scaleX: open ? 0 : 1, duration: 0.2 }, 0);
      if (open) {
        tl.fromTo(btn, { y: 0 }, { y: '0.3em', duration: 0.08, yoyo: true, repeat: 1 }, 0); // the lever clunks down
        [...cards].reverse().forEach((c, j) => {
          const at = 0.1 + j * each;
          const tilt = (j % 2 ? -1 : 1) * (3 + Math.random() * 4);
          tl.fromTo(c, { y: below(c), rotation: 0 }, { y: -Number(p.pop) * em * (1 + j * 0.15), rotation: tilt, duration: 0.32, ease: 'power3.out' }, at)
            .to(c, { y: 0, rotation: 0, duration: 0.5, ease: 'bounce.out' }, at + 0.32);
        });
      } else {
        tl.to(cards, { y: (i) => below(cards[i]), rotation: 0, duration: 0.35, ease: 'power2.in', stagger: each * 0.5 }, 0);
      }
      if (reducedMotion) tl.progress(1);
    });
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
