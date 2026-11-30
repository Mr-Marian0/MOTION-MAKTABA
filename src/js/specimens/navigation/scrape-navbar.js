/** Scrape Navbar: the underline is a stripe of paint; a palette knife scrapes it off the old link, carries the paint along and spreads it under the new one. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Scrape Navbar',
  element: 'Navbar',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Direction-aware', 'Sequential', 'Friction-responsive'],
  effect: ['Scraping', 'Sliding', 'Sweeping'],
  purpose: ['Orientation', 'Continuity', 'Delight'],
  properties: ['Position', 'Size', 'Rotation'],
  description: 'The underline is a thick stripe of paint. Click another link and a palette knife drops onto the old stripe and slides along the bar: it scrapes the paint up as it goes, carries a growing blob of it on its blade, and spreads it back out as a fresh stripe under the new link before lifting away.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Studio, Paintings, Prints, Shop, About' },
    { key: 'speed', label: 'Knife speed', group: 'Motion', type: 'range', min: 10, max: 80, step: 5, unit: 'em/s', default: 30, live: true },
    { key: 'thick', label: 'Paint thickness', group: 'Size', type: 'range', min: 2, max: 10, step: 1, unit: 'px', default: 5, css: '--sp-thick' },
    tone('#b3412e', 'tone', '--sp-accent', 'Paint'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-scr">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">${links(labelsOf(p.labels, ['Studio', 'Paintings', 'Prints', 'Shop', 'About']))}</ul>
          <i class="sp-scr__paint" aria-hidden="true"></i><i class="sp-scr__paint" aria-hidden="true"></i>
          <span class="sp-scr__knife" aria-hidden="true"><i class="sp-scr__blob"></i></span>
        </nav>
        <p class="sp-note">Click a link</p>
      </div>`);
    const bar = k.$('.sp-bar');
    let [cur, spare] = k.$$('.sp-scr__paint'); // the visible stripe, and the one the knife will lay next
    const knife = k.$('.sp-scr__knife');
    const blob = k.$('.sp-scr__blob');
    const as = k.$$('.sp-nv__links a');
    const box = (a) => ({ x: a.getBoundingClientRect().left - bar.getBoundingClientRect().left - bar.clientLeft, w: a.offsetWidth });
    const span = (el, a, b) => gsap.set(el, { x: a, width: Math.max(0, b - a) }); // empty once b ≤ a
    gsap.set(knife, { autoAlpha: 0 });
    let tl;

    const pick = chooser(k, as, (i, prev) => {
      tl?.kill();
      const old = cur;
      const neu = spare;
      [cur, spare] = [neu, old];
      const o = box(as[prev]);
      const t = box(as[i]);
      const dir = Math.sign(t.x - o.x) || 1;
      if (reducedMotion) return (span(old, 0, 0), span(neu, t.x, t.x + t.w));
      const from = dir > 0 ? o.x : o.x + o.w;
      const to = dir > 0 ? t.x + t.w : t.x;
      const em = parseFloat(getComputedStyle(bar).fontSize);
      const s = k.track({ kx: from });
      const scraped = () => Math.max(0, Math.min(o.w, dir > 0 ? s.kx - o.x : o.x + o.w - s.kx));
      const laid = () => Math.max(0, Math.min(t.w, dir > 0 ? s.kx - t.x : t.x + t.w - s.kx));
      const draw = () => {
        // old stripe: only what the knife hasn't reached; new stripe: only what it has passed
        if (dir > 0) span(old, Math.max(o.x, s.kx), o.x + o.w), span(neu, t.x, Math.min(t.x + t.w, s.kx));
        else span(old, o.x, Math.min(o.x + o.w, s.kx)), span(neu, Math.max(t.x, s.kx), t.x + t.w);
        gsap.set(knife, { x: s.kx, scaleX: dir });
        gsap.set(blob, { scale: Math.max(0.15, (scraped() - laid() * 0.9) / Math.max(o.w, 1)) });
      };
      span(neu, 0, 0);
      tl = gsap.timeline();
      tl.set(knife, { autoAlpha: 1 })
        .fromTo(knife, { y: -0.8 * em, rotation: -25 * dir }, { y: 0, rotation: 0, duration: 0.15, ease: 'power2.in', onStart: draw })
        .to(s, { kx: to, duration: Math.abs(to - from) / (Number(p.speed) * em), ease: 'power1.inOut', onUpdate: draw })
        .to(knife, { y: -0.8 * em, rotation: 20 * dir, autoAlpha: 0, duration: 0.25, ease: 'power2.out' });
    });
    k.resize(bar, () => {
      if (tl?.isActive()) return;
      const t = box(as[pick.at]);
      span(spare, 0, 0);
      span(cur, t.x, t.x + t.w);
    });

    return () => k.destroy();
  },
};
