/** Balloon Panel: "Show details" sends each detail row floating up from below on its own balloon, swaying; as each arrives its balloon pops. Hiding lets them sink away. */
import { kit, esc } from '../_kit.js';
import { tone } from '../_params.js';
import { toggle } from './_pn.js';

export const meta = {
  title: 'Balloon Panel',
  element: 'Expandable panel',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Staggered', 'Sequential', 'Reversible'],
  effect: ['Rising', 'Swaying', 'Exploding'],
  purpose: ['Delight', 'Storytelling', 'Hierarchy'],
  properties: ['Position', 'Rotation', 'Scale', 'Opacity'],
  description: 'A party invite card. Press "Show details" and the panel opens while each detail row rises up into it from below, hanging from its own balloon and swaying on the way up. When a row reaches its place, its balloon pops. "Hide details" lets the rows sink back down.',
  params: [
    { key: 'rows', label: 'Details', group: 'Content', type: 'text', default: 'Sat 14 June · 7pm, The Boathouse, Dress: anything bright, RSVP by Friday' },
    { key: 'speed', label: 'Rise time', group: 'Motion', type: 'range', min: 0.5, max: 2.5, step: 0.05, unit: 's', default: 1.1, live: true },
    { key: 'sway', label: 'Sway', group: 'Motion', type: 'range', min: 0, max: 20, step: 1, unit: '°', default: 8, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Balloons'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const rows = String(p.rows || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 5);
    k.html(`
      <div class="sp sp-pn sp-bal">
        <article class="sp-bal__card sp-pn__sheet">
          <span class="sp-pn__kick">You're invited</span>
          <b class="sp-bal__h">Mira turns thirty</b>
          <ul class="sp-bal__list">${rows.map((r, i) => `<li class="sp-bal__row"><i class="sp-bal__balloon" style="--h:${i * 70}" aria-hidden="true"></i>${esc(r)}</li>`).join('')}</ul>
          <button type="button" class="sp-pn__btn sp-bal__btn" aria-expanded="false">Show details</button>
        </article>
      </div>`);
    const btn = k.$('.sp-bal__btn');
    const list = k.$('.sp-bal__list');
    const rs = k.$$('.sp-bal__row');
    const bs = k.$$('.sp-bal__balloon');
    gsap.set(list, { height: 0 });
    gsap.set(rs, { autoAlpha: 0 });
    let tl;

    toggle(k, btn, (open) => {
      btn.textContent = open ? 'Hide details' : 'Show details';
      const t = reducedMotion ? 0 : Number(p.speed);
      const s = Number(p.sway);
      tl?.kill();
      tl = gsap.timeline();
      if (open) {
        gsap.set(bs, { scale: 1, autoAlpha: 1 });
        tl.to(list, { height: list.scrollHeight, duration: t * 0.4, ease: 'power2.out' });
        rs.forEach((r, i) => {
          const at = i * t * 0.25;
          tl.fromTo(r, { y: '7em', autoAlpha: 0, rotation: 0 }, { y: 0, autoAlpha: 1, duration: t, ease: 'power1.out' }, at)
            .to(r, { keyframes: { rotation: [s, -s * 0.7, s * 0.4, 0] }, duration: t, ease: 'sine.inOut' }, at)
            .to(bs[i], { scale: 1.5, duration: 0.08, ease: 'power2.out' }, at + t)
            .to(bs[i], { scale: 0, autoAlpha: 0, duration: 0.1 }, '>');
        });
      } else {
        tl.to(rs, { y: '3em', autoAlpha: 0, duration: t * 0.4, ease: 'power2.in', stagger: { each: 0.05, from: 'end' } })
          .to(list, { height: 0, duration: t * 0.35, ease: 'power2.inOut' }, '-=0.1');
      }
    }, list);

    return () => (tl?.kill(), k.destroy());
  },
};
