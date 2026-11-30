/** Expand Tabs: inactive tabs are just icons; the chosen tab expands to show its label while the one you left contracts back to an icon. */
import { kit, esc, labelsOf, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { chooser } from './_nav.js';

const ICONS = ['◐', '✦', '▣', '✉', '♫'];

export const meta = {
  title: 'Expand Tabs',
  element: 'Tabs',
  trigger: ['Click', 'Keyboard', 'Hover'],
  behavior: ['Self-expanding', 'Self-collapsing', 'State-dependent'],
  effect: ['Expansion', 'Contracting', 'Scaling'],
  purpose: ['Focus', 'Hierarchy', 'Affordance'],
  properties: ['Size', 'Layout', 'Opacity'],
  description: 'A compact tab bar of icons. The chosen tab expands into a pill that spells out its label, while the tab you left contracts back to just its icon at the same moment, so the bar keeps its length. Hovering an icon peeks it slightly larger.',
  params: [
    { key: 'labels', label: 'Tabs', group: 'Content', type: 'text', default: 'Home, Explore, Library, Inbox, Music' },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 's', default: 0.5, live: true },
    { key: 'ease', label: 'Ease', group: 'Motion', type: 'choice', options: ['Smooth', 'Back', 'Elastic'], default: 'Back', live: true },
    tone('#4f6b4a'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Home', 'Explore', 'Library', 'Inbox', 'Music']).slice(0, 5);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-exp">
        <div class="sp-nv__tabs sp-exp__bar" role="tablist" aria-label="Specimen tabs">
          ${labels.map((l, i) => `<button type="button" role="tab" class="sp-nv__tab sp-exp__tab" aria-selected="${!i}" tabindex="${i ? -1 : 0}" aria-label="${esc(l)}"><span class="sp-exp__icon" aria-hidden="true">${ICONS[i]}</span><span class="sp-exp__label"><span>${esc(l)}</span></span></button>`).join('')}
        </div>
        <section class="sp-nv__sheet" role="tabpanel"><b>${esc(labels[0])}</b>${bars(3)}</section>
      </div>`);
    const tbs = k.$$('.sp-exp__tab');
    const lbls = k.$$('.sp-exp__label');
    const title = k.$('.sp-nv__sheet b');
    const ease = () => ({ Smooth: 'power3.out', Back: 'back.out(1.7)', Elastic: 'elastic.out(1, 0.6)' })[p.ease] || 'power3.out';
    gsap.set(lbls, { width: 0, autoAlpha: 0 });
    gsap.set(lbls[0], { width: 'auto', autoAlpha: 1 });

    chooser(k, tbs, (i, prev) => {
      title.textContent = labels[i];
      const d = reducedMotion ? 0 : Number(p.speed);
      gsap.to(lbls[prev], { width: 0, autoAlpha: 0, duration: d * 0.7, ease: 'power2.inOut', overwrite: true });
      gsap.to(lbls[i], { width: 'auto', autoAlpha: 1, duration: d, ease: ease(), overwrite: true });
      gsap.fromTo(tbs[i].firstChild, { scale: 0.7 }, { scale: 1, duration: d, ease: ease() });
    });
    tbs.forEach((t) => {
      k.on(t, 'pointerenter', () => !reducedMotion && gsap.to(t.firstChild, { scale: 1.25, duration: 0.25, ease: 'power2.out' }));
      k.on(t, 'pointerleave', () => gsap.to(t.firstChild, { scale: 1, duration: 0.4, ease: 'back.out(2)' }));
    });

    return () => k.destroy();
  },
};
