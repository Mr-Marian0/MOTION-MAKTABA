/** Cam Tabs: each tab rides on an eccentric cam; all cams share one shaft. Picking a tab turns the shaft until that tab's cam lifts it highest. */
import { kit, esc, labelsOf, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { chooser } from './_nav.js';

const E = 0.55; // eccentricity: axle-to-centre distance, em

export const meta = {
  title: 'Cam Tabs',
  element: 'Tabs',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Synchronized', 'Coordinated', 'State-dependent'],
  effect: ['Cam-motion', 'Mechanical-rotation', 'Mechanical-motion'],
  purpose: ['Feedback', 'Delight', 'Hierarchy'],
  properties: ['Position', 'Rotation'],
  description: 'Every tab stands on a follower rod resting on an off-centre cam, and all the cams sit on one shaft, each turned a little further than the last. Pick a tab and the crank turns the shaft the short way round until that tab\'s cam lobe points straight up: the chosen tab rises to the top while its neighbours ride partway up or down on their own cams.',
  params: [
    { key: 'labels', label: 'Tabs', group: 'Content', type: 'text', default: 'Gears, Levers, Pulleys, Springs' },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 2, step: 0.1, unit: 's', default: 0.9, live: true },
    tone('#6e4f33'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Gears', 'Levers', 'Pulleys', 'Springs']).slice(0, 5);
    const n = labels.length;
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-cam">
        <div class="sp-cam__rig">
          <i class="sp-cam__shaft" aria-hidden="true"></i>
          <i class="sp-cam__crank" aria-hidden="true"></i>
          <div class="sp-cam__row" role="tablist" aria-label="Specimen tabs">
            ${labels.map((l, i) => `<div class="sp-cam__col" role="none"><button type="button" role="tab" class="sp-nv__tab sp-cam__tab" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${esc(l)}</button><i class="sp-cam__cam" aria-hidden="true"></i></div>`).join('')}
          </div>
        </div>
        <section class="sp-nv__sheet" role="tabpanel"><b>${esc(labels[0])}</b>${bars(2)}</section>
      </div>`);
    const tabsEls = k.$$('.sp-cam__tab');
    const cams = k.$$('.sp-cam__cam');
    const crank = k.$('.sp-cam__crank');
    const title = k.$('.sp-nv__sheet b');
    const s = k.track({ shaft: 0 });
    const phase = (j) => (j * 360) / n;

    const render = () => {
      const em = parseFloat(getComputedStyle(crank).fontSize);
      gsap.set(crank, { rotation: s.shaft });
      cams.forEach((c, j) => {
        const th = s.shaft + phase(j);
        gsap.set(c, { rotation: th });
        // The cam's top edge sits E·cos θ above its mid height, so the follower (tab) rides there.
        gsap.set(tabsEls[j], { y: -E * (1 + Math.cos((th * Math.PI) / 180)) * em });
      });
    };

    chooser(k, tabsEls, (i) => {
      title.textContent = labels[i];
      let delta = (-phase(i) - s.shaft) % 360;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      gsap.killTweensOf(s);
      gsap.to(s, { shaft: s.shaft + delta, duration: reducedMotion ? 0 : Number(p.speed), ease: 'power2.inOut', onUpdate: render });
    });
    k.resize(k.$('.sp-cam__row'), render);

    return () => k.destroy();
  },
};
