/** Datamosh Hero: switching slides is done like a broken video file: blocks of the old picture smear and slide around, the new picture bleeds in block by block, and the frame finally snaps clean. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Datamosh Hero',
  element: 'Hero section',
  trigger: ['Click', 'Keyboard', 'Load'],
  behavior: ['Randomized', 'Auto-advancing', 'Discrete', 'Interruptible'],
  effect: ['Datamoshing', 'Glitching', 'Motion-smear'],
  purpose: ['Branding', 'Storytelling', 'Delight'],
  properties: ['Position', 'Scale', 'Clip & mask'],
  description: 'A two-slide hero that changes slides like a corrupted video. Blocks of the old slide get dragged sideways and smeared, the new slide leaks in one block at a time at random, a few blocks stutter, and after a moment everything snaps into the clean new picture.',
  params: [
    { key: 'grid', label: 'Blocks', group: 'Shape', type: 'choice', options: ['Chunky', 'Medium', 'Fine'], default: 'Medium' },
    { key: 'smear', label: 'Smear', group: 'Motion', type: 'range', min: 0, max: 6, step: 0.25, unit: 'em', default: 2.5, live: true },
    { key: 'time', label: 'Glitch time', group: 'Motion', type: 'range', min: 0.3, max: 2, step: 0.05, unit: 's', default: 0.9, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Slide B'),
  ],
};

const SLIDES = [
  { cls: 'a', kick: 'Vol. 1', title: 'Signal' },
  { cls: 'b', kick: 'Vol. 2', title: 'Noise' },
];
const slide = (s) => `<div class="sp-mosh__slide sp-mosh__slide--${s.cls}"><span class="sp-pn__kick">${s.kick}</span><b class="sp-mosh__title">${s.title}</b></div>`;

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const [cols, rows] = { Chunky: [5, 4], Medium: [8, 6], Fine: [12, 9] }[p.grid] || [8, 6];
    const blocks = Array.from({ length: cols * rows }, (_, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      return `<span class="sp-mosh__block" style="left:${(c / cols) * 100}%;top:${(r / rows) * 100}%;width:${100 / cols}%;height:${100 / rows}%"><span class="sp-mosh__in" style="left:${-c * 100}%;top:${-r * 100}%;width:${cols * 100}%;height:${rows * 100}%">${slide(SLIDES[0])}${slide(SLIDES[1])}</span></span>`;
    }).join('');
    k.html(`
      <div class="sp sp-pn sp-mosh" data-at="0">
        <div class="sp-mosh__base">${slide(SLIDES[0])}${slide(SLIDES[1])}</div>
        <div class="sp-mosh__blocks" aria-hidden="true">${blocks}</div>
        <button type="button" class="sp-pn__btn sp-pn__corner sp-mosh__btn">Next slide</button>
      </div>`);
    const root = k.$('.sp-mosh');
    const bs = k.$$('.sp-mosh__block');
    let at = 0;
    let tl;
    const show = (el, i) => el.setAttribute('data-at', String(i));
    const r = gsap.utils.random;

    const go = () => {
      const from = at;
      at = 1 - at;
      tl?.kill();
      if (reducedMotion) return show(root, at);
      const t = Number(p.time);
      const s = Number(p.smear);
      bs.forEach((b) => show(b, from));
      tl = gsap.timeline({ onComplete: () => gsap.set(bs, { autoAlpha: 0, x: 0, scaleX: 1 }) }).set(bs, { autoAlpha: 1 });
      show(root, at); // the clean new slide waits underneath
      bs.forEach((b) => {
        const swap = r(0.15, 0.85) * t;
        // Smear: drag the old block sideways in jerky steps, stretched, then leak the new slide in.
        tl.to(b, { x: `${r(-s, s)}em`, scaleX: r(1, 1.8), duration: swap, ease: 'steps(3)' }, 0)
          .call(() => show(b, at), null, swap)
          .to(b, { x: `${r(-s, s) * 0.4}em`, duration: (t - swap) * 0.6, ease: 'steps(2)' }, swap)
          .to(b, { autoAlpha: 0, duration: 0.01 }, t + r(0, 0.15));
      });
    };
    k.on(k.$('.sp-mosh__btn'), 'click', go);

    return () => (tl?.kill(), k.destroy());
  },
};
