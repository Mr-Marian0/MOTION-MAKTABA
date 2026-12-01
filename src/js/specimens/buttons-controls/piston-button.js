/** Piston Button: the button is the head of a piston. Press drives it down into its cylinder and it shoots back up; hold it and it keeps pumping. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { btn } from './_bc.js';

export const meta = {
  title: 'Piston Button',
  element: 'Primary button',
  trigger: ['Click', 'Long-press', 'Keyboard'],
  behavior: ['Long-press-controlled', 'Repeating', 'Interruptible'],
  effect: ['Piston-motion', 'Reciprocating', 'Recoiling'],
  purpose: ['Feedback', 'Affordance', 'Delight'],
  properties: ['Position', 'Scale'],
  description: 'The button sits on a rod that runs down into a cylinder. Press and it is driven down, then kicks back up. Press and hold and it keeps pumping up and down, counting each stroke, until you let go.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Pump' },
    { key: 'stroke', label: 'Stroke', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.1, unit: 'em', default: 1, live: true },
    { key: 'rate', label: 'Pump time', group: 'Motion', type: 'range', min: 0.12, max: 0.6, step: 0.02, unit: 's', default: 0.24, live: true },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const word = labelsOf(p.label, ['Pump'])[0];
    k.html(`
      <div class="sp sp-bc sp-piston">
        <div class="sp-piston__rig">
          <div class="sp-piston__head">${btn(word, 'sp-piston__btn')}<i class="sp-piston__rod" aria-hidden="true"></i></div>
          <i class="sp-piston__cyl" aria-hidden="true"></i>
        </div>
        <p class="sp-note">Click · hold to keep pumping</p>
      </div>`);
    const b = k.$('.sp-piston__btn');
    const head = k.$('.sp-piston__head');
    const cyl = k.$('.sp-piston__cyl');
    const txt = k.$('.sp-bc__txt');
    let count = 0;
    let hold;
    let pumping;
    const stroke = () => {
      count += 1;
      txt.textContent = `${word} ×${count}`;
    };
    const down = () => gsap.to(head, { y: `${p.stroke}em`, duration: reducedMotion ? 0 : Number(p.rate) * 0.5, ease: 'power2.in', overwrite: 'auto' });
    const up = () => {
      gsap.to(head, { y: 0, duration: reducedMotion ? 0 : 0.6, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      if (!reducedMotion) gsap.fromTo(cyl, { scaleX: 1.06 }, { scaleX: 1, duration: 0.3, ease: 'power2.out' });
    };
    const stop = () => {
      hold?.kill();
      if (pumping) (pumping.kill(), (pumping = null));
    };

    k.on(b, 'pointerdown', () => {
      stop();
      down();
      hold = gsap.delayedCall(0.35, () => {
        if (reducedMotion) return;
        const r = Number(p.rate);
        pumping = gsap.timeline({ repeat: -1 })
          .to(head, { y: 0, duration: r * 0.5, ease: 'power2.out' })
          .call(stroke)
          .to(head, { y: `${p.stroke}em`, duration: r * 0.5, ease: 'power2.in' });
      });
    });
    const release = () => {
      if (!hold) return;
      stop();
      hold = null;
      up();
    };
    k.on(b, 'pointerup', release);
    k.on(b, 'pointerleave', release);
    k.on(b, 'click', (e) => {
      if (e.detail === 0) (down(), gsap.delayedCall(0.12, up)); // keyboard press
      stroke();
    });

    return () => (stop(), k.destroy());
  },
};
