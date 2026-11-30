/** Pixel Burger: the hamburger icon is drawn in pixels; pressing it blows the pixels apart, and they rebuild as an ×, then back again. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { toggler } from './_nav.js';

const G = 7; // icon grid, cells per side
const BURGER = [1, 3, 5].flatMap((r) => Array.from({ length: G }, (_, c) => [c, r]));
const CROSS = Array.from({ length: G }, (_, i) => [[i, i], [G - 1 - i, i]]).flat().filter((c, i, a) => a.findIndex((d) => d[0] === c[0] && d[1] === c[1]) === i);

export const meta = {
  title: 'Pixel Burger',
  element: 'Hamburger menu',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Randomized', 'Reversible'],
  effect: ['Pixel-explosion', 'Glitching', 'Reassembly'],
  purpose: ['Feedback', 'Delight', 'Branding'],
  properties: ['Position', 'Rotation', 'Opacity'],
  description: 'The menu icon is built from little square pixels. Press it and the three bars blow apart into a burst of spinning pixels that then fly back and rebuild themselves as an ×, while the menu flickers on line by line. Press again and the × explodes and rebuilds the bars.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Start, Levels, Scores, Options' },
    { key: 'blast', label: 'Blast radius', group: 'Motion', type: 'range', min: 0.5, max: 6, step: 0.25, unit: 'em', default: 3, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.1, unit: 's', default: 0.9, live: true },
    tone('#111111'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-pxb">
        <button type="button" class="sp-pxb__btn" aria-expanded="false" aria-label="Menu"><span class="sp-pxb__grid">${'<i></i>'.repeat(BURGER.length)}</span></button>
        <ul class="sp-pxb__menu">${labelsOf(p.labels, ['Start', 'Levels', 'Scores', 'Options']).map((l) => `<li><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('')}</ul>
        <p class="sp-note">Press the pixel icon</p>
      </div>`);
    const btn = k.$('.sp-pxb__btn');
    const px = k.$$('.sp-pxb__grid i');
    const menu = k.$('.sp-pxb__menu');
    const rows = k.$$('.sp-pxb__menu li');
    const cell = () => parseFloat(getComputedStyle(px[0]).width);
    const lay = (shape) => px.map((_, i) => shape[i % shape.length]);
    const put = (shape) => lay(shape).forEach(([c, r], i) => gsap.set(px[i], { x: c * cell(), y: r * cell(), rotation: 0, autoAlpha: 1 }));
    gsap.set(rows, { autoAlpha: 0 });
    let tl;

    const t = toggler(k, stage, btn, menu, (open) => {
      tl?.kill();
      menu.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      if (reducedMotion) return (put(open ? CROSS : BURGER), gsap.set(rows, { autoAlpha: open ? 1 : 0 }));
      const em = parseFloat(getComputedStyle(btn).fontSize);
      const c = cell();
      const mid = ((G - 1) / 2) * c;
      const d = Number(p.speed);
      const to = lay(open ? CROSS : BURGER);
      tl = gsap.timeline();
      tl.to(btn, { x: 3, duration: 0.04, repeat: 3, yoyo: true, ease: 'steps(1)' }, 0); // glitch shudder
      px.forEach((el, i) => {
        const x = gsap.getProperty(el, 'x');
        const y = gsap.getProperty(el, 'y');
        const a = Math.atan2(y - mid, x - mid) + (Math.random() - 0.5) * 1.2;
        const r = (0.4 + Math.random()) * Number(p.blast) * em;
        tl.to(el, { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, rotation: (Math.random() - 0.5) * 540, duration: d * 0.4, ease: 'power3.out' }, 0.04)
          .to(el, { x: to[i][0] * c, y: to[i][1] * c, rotation: 0, duration: d * 0.5, ease: 'power3.inOut' }, d * 0.4 + Math.random() * d * 0.15);
      });
      tl.to(rows, { autoAlpha: open ? 1 : 0, duration: 0.24, ease: 'steps(3)', stagger: open ? 0.08 : { each: 0.04, from: 'end' } }, open ? d * 0.3 : 0);
    });
    k.resize(btn, () => !tl?.isActive() && put(t.open ? CROSS : BURGER));
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
