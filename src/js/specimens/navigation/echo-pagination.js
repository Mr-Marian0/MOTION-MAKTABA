/** Echo Pagination: when the marker moves, a train of fading echoes follows it a beat apart, repeating its exact motion, and they catch up and vanish into it. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { pages, chooser } from './_nav.js';

export const meta = {
  title: 'Echo Pagination',
  element: 'Pagination',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Trailing', 'Sequential', 'Discrete'],
  effect: ['Echo-motion', 'Afterimage-motion', 'Ghosting'],
  purpose: ['Continuity', 'Feedback', 'Decoration'],
  properties: ['Position', 'Opacity', 'Scale'],
  description: 'The page marker moves with a train of echoes behind it. Each echo is a fainter, slightly smaller copy that performs exactly the same move a beat later, so a jump between pages plays out like a stuttering repeat; the echoes catch up one by one and fold into the marker when it lands.',
  params: [
    { key: 'pages', label: 'Pages', group: 'Content', type: 'range', min: 3, max: 9, step: 1, default: 7 },
    { key: 'echoes', label: 'Echoes', group: 'Appearance', type: 'range', min: 1, max: 8, step: 1, default: 4 },
    { key: 'lag', label: 'Beat', group: 'Motion', type: 'range', min: 0.02, max: 0.2, step: 0.01, unit: 's', default: 0.07, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 's', default: 0.5, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const e = Number(p.echoes) || 4;
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-ech">
        <nav class="sp-nv__pill" aria-label="Pagination">
          ${Array.from({ length: e }, (_, j) => `<i class="sp-ech__dot sp-ech__dot--echo" style="--j:${j + 1}" aria-hidden="true"></i>`).reverse().join('')}
          <i class="sp-ech__dot" aria-hidden="true"></i>
          ${pages(Number(p.pages) || 7)}
        </nav>
        <p class="sp-note">Jump between far pages</p>
      </div>`);
    const btns = k.$$('.sp-nv__pg');
    const main = k.$('.sp-ech__dot:not(.sp-ech__dot--echo)');
    const echoes = k.$$('.sp-ech__dot--echo').reverse(); // nearest echo first
    gsap.set(echoes, { autoAlpha: 0 });

    const pick = chooser(k, btns, (i) => {
      const x = btns[i].offsetLeft;
      const d = Number(p.speed);
      gsap.killTweensOf([main, ...echoes]);
      if (reducedMotion) return gsap.set([main, ...echoes], { x });
      gsap.fromTo(main, { scale: 0.85 }, { x, scale: 1, duration: d, ease: 'power3.inOut' });
      echoes.forEach((el, j) => {
        const lag = (j + 1) * Number(p.lag);
        gsap.timeline()
          .set(el, { x: gsap.getProperty(main, 'x'), autoAlpha: 0.55 * (1 - j / (e + 1)) })
          .to(el, { x, duration: d, ease: 'power3.inOut' }, lag) // the same move, a beat later
          .to(el, { autoAlpha: 0, duration: 0.15 });
      });
    });
    k.resize(k.$('.sp-nv__pill'), () => !gsap.isTweening(main) && gsap.set([main, ...echoes], { x: btns[pick.at].offsetLeft }));

    return () => k.destroy();
  },
};
