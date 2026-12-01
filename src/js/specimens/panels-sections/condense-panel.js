/** Condense Panel: the hidden part of the article hangs over the panel as faint vapor. "Read more" condenses it into words that set sharp; "Read less" evaporates them back into rising mist. */
import { kit, esc } from '../_kit.js';
import { tone } from '../_params.js';
import { toggle } from './_pn.js';

export const meta = {
  title: 'Condense Panel',
  element: 'Expandable panel',
  trigger: ['Click', 'Keyboard', 'Idle'],
  behavior: ['Toggle-dependent', 'Randomized', 'Looping', 'Reversible'],
  effect: ['Solidification', 'Dissolving', 'Phase-change', 'Drifting'],
  purpose: ['Storytelling', 'Delight', 'Continuity'],
  properties: ['Opacity', 'Blur', 'Position', 'Size'],
  description: 'Below the teaser, the rest of the article is only a faint vapor of drifting specks. Press "Read more" and the specks sink in and condense into words, each one sharpening out of a blur as the panel grows. "Read less" evaporates the words: they blur, rise and fade back into mist.',
  params: [
    { key: 'blur', label: 'Vapor blur', group: 'Appearance', type: 'range', min: 0, max: 12, step: 1, unit: 'px', default: 6, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 1, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Ink'),
  ],
};

const MORE = 'At dawn the bay is still enough to hear the boats knock. By nine the mist has gone and the town opens its shutters one by one, like a book being read aloud.';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-cnd">
        <article class="sp-cnd__panel sp-pn__sheet">
          <span class="sp-pn__kick">Travel · 4 min</span>
          <b class="sp-cnd__h">Morning on the bay</b>
          <p class="sp-cnd__p">Fog sits on the water until the first ferry cuts through it.</p>
          <div class="sp-cnd__more"><p class="sp-cnd__p">${MORE.split(' ').map((w) => `<span class="sp-cnd__w">${esc(w)}</span>`).join(' ')}</p></div>
          <span class="sp-cnd__mist" aria-hidden="true">${'<i></i>'.repeat(16)}</span>
          <button type="button" class="sp-pn__btn sp-cnd__btn" aria-expanded="false">Read more</button>
        </article>
      </div>`);
    const btn = k.$('.sp-cnd__btn');
    const more = k.$('.sp-cnd__more');
    const words = k.$$('.sp-cnd__w');
    const mist = k.$$('.sp-cnd__mist i');
    const blur = () => `blur(${p.blur}px)`;
    gsap.set(more, { height: 0 });
    gsap.set(words, { autoAlpha: 0, filter: blur(), y: '-1em' });
    // Mist: specks drifting up and fading, each on its own loop.
    const drift = reducedMotion ? [] : mist.map((m, i) => {
      const d = gsap.utils.random(2, 3.5);
      gsap.set(m, { left: `${(i / mist.length) * 100}%` });
      return gsap.timeline({ repeat: -1, delay: i * 0.18 })
        .fromTo(m, { y: '1em', x: 0 }, { y: '-1.6em', x: `${gsap.utils.random(-1, 1)}em`, duration: d, ease: 'sine.out' })
        .fromTo(m, { opacity: 0 }, { opacity: 0.7, duration: d * 0.3 }, 0)
        .to(m, { opacity: 0, duration: d * 0.7 }, d * 0.3);
    });

    toggle(k, btn, (open) => {
      btn.textContent = open ? 'Read less' : 'Read more';
      const t = reducedMotion ? 0 : Number(p.speed);
      gsap.killTweensOf([more, ...words]);
      drift.forEach((d) => (open ? d.pause() : d.restart(true)));
      if (open) gsap.to(mist, { opacity: 0, duration: 0.3 });
      if (open) {
        gsap.to(more, { height: more.scrollHeight, duration: t * 0.6, ease: 'power2.out' });
        gsap.fromTo(words, { autoAlpha: 0, filter: blur(), y: '-1em', scale: 1.3 }, { autoAlpha: 1, filter: 'blur(0px)', y: 0, scale: 1, duration: t * 0.6, ease: 'power2.out', stagger: { amount: t * 0.6, from: 'random' } });
      } else {
        gsap.to(words, { autoAlpha: 0, filter: blur(), y: '-1.4em', scale: 1.2, duration: t * 0.5, ease: 'power1.in', stagger: { amount: t * 0.4, from: 'random' } });
        gsap.to(more, { height: 0, duration: t * 0.5, ease: 'power2.inOut', delay: t * 0.45 });
      }
    }, more);

    return () => (drift.forEach((d) => d.kill()), k.destroy());
  },
};
