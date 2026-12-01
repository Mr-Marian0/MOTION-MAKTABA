/** Impact Hero: the headline's letters slam down onto the baseline one by one. Each hit squashes the letter and puffs dust; the last, heaviest hit shakes the whole hero, followed by two smaller aftershocks. */
import { kit, esc } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Impact Hero',
  element: 'Hero section',
  trigger: ['Load', 'In view', 'Click', 'Keyboard'],
  behavior: ['Sequential', 'Gravity-driven', 'Collision-responsive'],
  effect: ['Impact-motion', 'Aftershock-motion', 'Squashing', 'Shaking'],
  purpose: ['Branding', 'Storytelling', 'Focus'],
  properties: ['Position', 'Scale', 'Rotation'],
  description: 'The big headline is dropped onto the page letter by letter. Each letter falls, hits the baseline, squashes flat for an instant and kicks up a little dust. The final word lands hardest: the whole hero shakes, then shudders twice more, smaller each time, as aftershocks.',
  params: [
    { key: 'title', label: 'Headline', group: 'Content', type: 'text', default: 'HEAVY DUTY' },
    { key: 'force', label: 'Shake', group: 'Motion', type: 'range', min: 0, max: 1.5, step: 0.05, unit: 'em', default: 0.6, live: true },
    { key: 'gap', label: 'Time between letters', group: 'Motion', type: 'range', min: 0.03, max: 0.3, step: 0.01, unit: 's', default: 0.09, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Dust'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const text = String(p.title || 'HEAVY DUTY').slice(0, 18);
    k.html(`
      <div class="sp sp-pn sp-imp">
        <div class="sp-imp__shake">
          <div class="sp-pn__center">
            <span class="sp-pn__kick">Workwear since 1961</span>
            <button type="button" class="sp-imp__title" aria-label="${esc(text)} (replay)">${[...text].map((c) => (c === ' ' ? '<span class="sp-imp__sp"> </span>' : `<span class="sp-imp__ch" aria-hidden="true">${esc(c)}<i class="sp-imp__dust"></i></span>`)).join('')}</button>
            <span class="sp-imp__floor" aria-hidden="true"></span>
          </div>
        </div>
      </div>`);
    const shaker = k.$('.sp-imp__shake');
    const chars = k.$$('.sp-imp__ch');
    const dust = k.$$('.sp-imp__dust');
    let tl;

    const play = () => {
      tl?.kill();
      if (reducedMotion) return gsap.set(chars, { y: 0, autoAlpha: 1 });
      const f = Number(p.force);
      const g = Number(p.gap);
      tl = gsap.timeline();
      chars.forEach((c, i) => {
        const at = i * g;
        const last = i === chars.length - 1;
        tl.fromTo(c, { y: '-4em', autoAlpha: 1, scaleY: 1.2, scaleX: 0.9 }, { y: 0, scaleY: 1.2, duration: 0.32, ease: 'power3.in' }, at)
          .to(c, { scaleY: 0.6, scaleX: 1.3, duration: 0.06, ease: 'power2.out' })
          .to(c, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.35)' })
          .fromTo(dust[i], { scaleX: 0.2, autoAlpha: 0.9 }, { scaleX: 1.8, y: '-0.2em', autoAlpha: 0, duration: 0.5, ease: 'power2.out' }, '<');
        if (last && f) {
          const hit = at + 0.32;
          [1, 0.45, 0.2].forEach((s, n) => {
            const t0 = hit + n * 0.45;
            tl.to(shaker, { keyframes: { x: [0, -f * s, f * s * 0.8, -f * s * 0.5, f * s * 0.3, 0].map((v) => `${v}em`), y: [0, f * s * 0.4, -f * s * 0.2, 0].map((v) => `${v}em`) }, duration: 0.35 - n * 0.05, ease: 'none' }, t0);
          });
        }
      });
    };
    gsap.set(chars, { autoAlpha: 0 });
    k.inView(shaker, () => !tl && play(), 0.3);
    k.on(k.$('.sp-imp__title'), 'click', play);

    return () => (tl?.kill(), k.destroy());
  },
};
