/** Confetti Footer: joining the club throws a handful of paper confetti out of the button; the scraps scatter up and out, flutter as they spin, and drift down off the footer. */
import { kit, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page } from './_pn.js';

export const meta = {
  title: 'Confetti Footer',
  element: 'Footer',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Event-driven', 'Randomized', 'Gravity-driven', 'Temporary'],
  effect: ['Scattering', 'Particle-motion', 'Tumbling'],
  purpose: ['Feedback', 'Delight', 'Branding'],
  properties: ['Position', 'Rotation', 'Opacity', 'Color'],
  description: 'A membership footer. Press Join and a burst of paper confetti flies out of the button: the scraps scatter up and outward in every direction, spin and flutter, slow down at the top, then drift down past the footer edge and fade.',
  params: [
    { key: 'count', label: 'Confetti', group: 'Shape', type: 'range', min: 10, max: 80, step: 5, default: 40 },
    { key: 'power', label: 'Burst', group: 'Motion', type: 'range', min: 2, max: 14, step: 0.5, unit: 'em', default: 7, live: true },
    { key: 'time', label: 'Hang time', group: 'Motion', type: 'range', min: 0.6, max: 3, step: 0.1, unit: 's', default: 1.6, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Confetti'),
  ],
};

const COLORS = ['var(--sp-accent)', 'var(--color-kraft)', 'var(--color-paper-core)', '#4f6b4a', '#2f4a6b'];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.count);
    k.html(`
      <div class="sp sp-pn sp-conf">
        ${page('Club', 'Members get more', bars(4))}
        <footer class="sp-conf__foot">
          <div><b class="sp-conf__h">Join the club</b><span class="sp-conf__sub">Early access, free returns, birthday treats.</span></div>
          <button type="button" class="sp-pn__btn sp-conf__btn">Join</button>
          <span class="sp-conf__burst" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="background:${COLORS[i % COLORS.length]}"></i>`).join('')}</span>
          <span class="sp-conf__msg" role="status"></span>
        </footer>
      </div>`);
    const btn = k.$('.sp-conf__btn');
    const burst = k.$('.sp-conf__burst');
    const bits = k.$$('.sp-conf__burst i');
    const msg = k.$('.sp-conf__msg');

    k.on(btn, 'click', () => {
      msg.textContent = 'Welcome to the club!';
      gsap.fromTo(btn, { scale: 0.9 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      if (reducedMotion) return;
      const f = foot();
      const b = btn.getBoundingClientRect();
      gsap.set(burst, { left: b.left - f.left + b.width / 2, top: b.top - f.top + b.height / 2 });
      const pow = Number(p.power);
      const t = Number(p.time);
      gsap.killTweensOf(bits);
      bits.forEach((bit) => {
        const a = gsap.utils.random(-Math.PI * 0.95, -Math.PI * 0.05); // upward fan
        const v = gsap.utils.random(0.4, 1) * pow;
        const dx = Math.cos(a) * v;
        const peak = Math.sin(a) * v;
        gsap.set(bit, { x: 0, y: 0, rotation: 0, autoAlpha: 1, scale: gsap.utils.random(0.6, 1.2) });
        gsap.to(bit, { x: `${dx}em`, duration: t, ease: 'power2.out' });
        gsap.to(bit, { keyframes: [{ y: `${peak}em`, duration: t * 0.35, ease: 'power2.out' }, { y: `${peak + pow * 0.9}em`, duration: t * 0.65, ease: 'power1.in' }] });
        gsap.to(bit, { rotation: gsap.utils.random(-720, 720), rotationX: gsap.utils.random(180, 900), duration: t, ease: 'none' });
        gsap.to(bit, { autoAlpha: 0, duration: t * 0.3, delay: t * 0.7 });
      });
    });
    function foot() {
      return k.$('.sp-conf__foot').getBoundingClientRect();
    }

    return () => k.destroy();
  },
};
