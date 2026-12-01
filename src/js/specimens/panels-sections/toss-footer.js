/** Toss Footer: signing up to the newsletter folds your note into an envelope and lobs it in a high arc across the footer into a mailbox, whose flag pops up. */
import { kit, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page } from './_pn.js';

export const meta = {
  title: 'Toss Footer',
  element: 'Footer',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Event-driven', 'Gravity-driven', 'Sequential'],
  effect: ['Parabolic-motion', 'Ballistic-motion', 'Spinning'],
  purpose: ['Feedback', 'Delight', 'Storytelling'],
  properties: ['Position', 'Rotation', 'Scale'],
  description: 'A newsletter footer with a little mailbox at the far end. Press Subscribe and an envelope pops out of the button and is thrown in a high arc, rising fast, slowing at the top and falling faster, spinning as it flies, into the mailbox. The mailbox flag flips up.',
  params: [
    { key: 'height', label: 'Throw height', group: 'Motion', type: 'range', min: 1, max: 8, step: 0.25, unit: 'em', default: 4, live: true },
    { key: 'speed', label: 'Flight time', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 0.9, live: true },
    { key: 'spin', label: 'Spin', group: 'Motion', type: 'range', min: 0, max: 720, step: 30, unit: '°', default: 360, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Mailbox'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-toss">
        ${page('Letters', 'From the studio', bars(4))}
        <footer class="sp-toss__foot">
          <div class="sp-toss__form"><span class="sp-pn__kick">Monthly letter</span><span class="sp-toss__field">you@mail.com</span><button type="button" class="sp-pn__btn sp-toss__send">Subscribe</button></div>
          <span class="sp-toss__box" aria-hidden="true"><i class="sp-toss__flag"></i><i class="sp-toss__slot"></i></span>
          <i class="sp-toss__env" aria-hidden="true"></i>
          <span class="sp-toss__msg" role="status"></span>
        </footer>
      </div>`);
    const foot = k.$('.sp-toss__foot');
    const send = k.$('.sp-toss__send');
    const env = k.$('.sp-toss__env');
    const slot = k.$('.sp-toss__slot');
    const flag = k.$('.sp-toss__flag');
    const msg = k.$('.sp-toss__msg');
    let tl;
    const rel = (el) => {
      const f = foot.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return { x: r.left - f.left + r.width / 2, y: r.top - f.top + r.height / 2 };
    };

    k.on(send, 'click', () => {
      tl?.kill();
      const a = rel(send);
      const b = rel(slot);
      msg.textContent = 'Subscribed. First letter on the 1st.';
      if (reducedMotion) return gsap.set(flag, { rotation: -90 });
      const t = Number(p.speed);
      const peak = Math.min(a.y, b.y) - Number(p.height) * parseFloat(getComputedStyle(foot).fontSize);
      gsap.set(flag, { rotation: 0 });
      tl = gsap.timeline()
        .set(env, { x: a.x, y: a.y, rotation: 0, scale: 0.3, autoAlpha: 1 })
        .to(env, { scale: 1, duration: 0.15, ease: 'back.out(3)' })
        .addLabel('fly')
        .to(env, { x: b.x, duration: t, ease: 'none' }, 'fly') // constant sideways speed…
        .to(env, { keyframes: [{ y: peak, duration: t / 2, ease: 'power2.out' }, { y: b.y, duration: t / 2, ease: 'power2.in' }] }, 'fly') // …while gravity bends the path
        .to(env, { rotation: Number(p.spin), duration: t, ease: 'none' }, 'fly')
        .to(env, { scale: 0.4, autoAlpha: 0, duration: 0.12 })
        .to(flag, { rotation: -90, duration: 0.5, ease: 'elastic.out(1, 0.4)' })
        .fromTo(k.$('.sp-toss__box'), { scaleY: 0.9 }, { scaleY: 1, duration: 0.4, ease: 'elastic.out(1, 0.4)', transformOrigin: '50% 100%' }, '<');
    });

    return () => (tl?.kill(), k.destroy());
  },
};
