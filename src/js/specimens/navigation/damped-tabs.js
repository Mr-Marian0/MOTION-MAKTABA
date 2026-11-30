/** Damped Tabs: the tab underline is a real damped spring. Overdamped it creeps in without overshoot; underdamped it rings back and forth; a live trace plots how it settled. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { tabs, chooser } from './_nav.js';

const ZETA = { Overdamped: 2.4, Critical: 1, Underdamped: 0.16 };

export const meta = {
  title: 'Damped Tabs',
  element: 'Tabs',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Spring-driven', 'Physics-driven', 'Oscillating'],
  effect: ['Overdamped-motion', 'Underdamped-motion', 'Oscillating'],
  purpose: ['Feedback', 'Orientation'],
  properties: ['Position', 'Size'],
  description: 'The underline under the active tab hangs on a spring whose damping you choose. Overdamped, it slides in slowly and never passes the tab; critical, it arrives as fast as it can without passing; underdamped, it overshoots and rings back and forth before settling. The trace under the tabs draws its distance from the tab over time, so you can see the curve.',
  params: [
    { key: 'labels', label: 'Tabs', group: 'Content', type: 'text', default: 'Signal, Noise, Filter, Output' },
    { key: 'damping', label: 'Damping', group: 'Motion', type: 'choice', options: Object.keys(ZETA), default: 'Overdamped', live: true },
    { key: 'period', label: 'Spring period', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 's', default: 0.45, live: true },
    { key: 'trace', label: 'Show trace', group: 'Appearance', type: 'toggle', default: true },
    tone('#2f4a6b'),
  ],
  variants: { Underdamped: { damping: 'Underdamped' }, Critical: { damping: 'Critical' } },
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Signal', 'Noise', 'Filter', 'Output']).slice(0, 5);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-dmp">
        <div class="sp-nv__tabs" role="tablist" aria-label="Specimen tabs">${tabs(labels)}<i class="sp-dmp__line" aria-hidden="true"></i></div>
        <section class="sp-nv__sheet" role="tabpanel">
          <b>${esc(labels[0])}</b>
          ${p.trace ? `<svg class="sp-dmp__scope" viewBox="0 0 240 60" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="30" x2="240" y2="30" /><polyline /></svg><small class="sp-dmp__zeta"></small>` : ''}
        </section>
      </div>`);
    const tbs = k.$$('.sp-nv__tab');
    const line = k.$('.sp-dmp__line');
    const title = k.$('.sp-nv__sheet b');
    const poly = k.$('.sp-dmp__scope polyline');
    const zeta = k.$('.sp-dmp__zeta');
    const s = { x: 0, w: 0, vx: 0, vw: 0, tx: 0, tw: 0, amp: 1 };
    const hist = [];
    let running = false;

    const show = () => {
      gsap.set(line, { x: s.x, width: Math.max(0, s.w) });
      if (!poly) return;
      poly.setAttribute('points', hist.map((v, i) => `${240 - (hist.length - 1 - i) * 2},${30 - v * 26}`).join(' '));
      zeta.textContent = `${p.damping} · ζ = ${ZETA[p.damping]}`;
    };
    const step = (_t, ms) => {
      const subs = Math.ceil(Math.min(ms / 1000, 0.032) / 0.003); // small sub-steps keep heavy damping stable
      const dt = Math.min(ms / 1000, 0.032) / subs;
      const w0 = (Math.PI * 2) / Number(p.period);
      const z = ZETA[p.damping] ?? 1;
      for (let n = 0; n < subs; n++) {
        for (const [x, v, t] of [['x', 'vx', 'tx'], ['w', 'vw', 'tw']]) {
          s[v] += (-w0 * w0 * (s[x] - s[t]) - 2 * z * w0 * s[v]) * dt; // F = −kx − cv (semi-implicit Euler)
          s[x] += s[v] * dt;
        }
      }
      hist.push((s.x - s.tx) / s.amp);
      if (hist.length > 121) hist.shift();
      show();
      if (Math.abs(s.x - s.tx) < 0.2 && Math.abs(s.vx) < 2 && Math.abs(s.w - s.tw) < 0.2 && !hist.slice(-60).some((v) => Math.abs(v) > 0.003)) {
        running = false;
        gsap.ticker.remove(step);
      }
    };
    const target = (i, jump) => {
      s.tx = tbs[i].offsetLeft;
      s.tw = tbs[i].offsetWidth;
      s.amp = Math.abs(s.x - s.tx) || 1;
      if (jump || reducedMotion) return (Object.assign(s, { x: s.tx, w: s.tw, vx: 0, vw: 0 }), show());
      if (!running) (running = true), gsap.ticker.add(step);
    };

    const pick = chooser(k, tbs, (i) => ((title.textContent = labels[i]), target(i)));
    k.resize(k.$('.sp-nv__tabs'), () => target(pick.at, !running));

    return { destroy: () => (gsap.ticker.remove(step), k.destroy()), update: () => show() };
  },
};
