/**
 * COLOPHON — the credits strip at the foot of every page.
 * Markup: <footer data-section="colophon" class="colophon tear-edge--top tear-v3"></footer>
 * Content comes from src/data/site.js, so the version lives in one place.
 */
import { SITE } from '../../data/site.js';

export default {
  name: 'colophon',
  init(el) {
    el.setAttribute('aria-label', 'Credits');
    el.innerHTML = `
      <div class="colophon__inner">
        <p class="colophon__mark" aria-hidden="true">M</p>
        <dl class="colophon__card">
          <div><dt class="folio">Developer</dt><dd>${SITE.developer}</dd></div>
          <div><dt class="folio">Version</dt><dd><span class="colophon__ver">v${SITE.version}</span></dd></div>
          <div><dt class="folio">Filed</dt><dd>${SITE.year}</dd></div>
        </dl>
        <p class="colophon__sign folio">© ${SITE.year} ${SITE.name} · Designed &amp; developed by ${SITE.developer}</p>
      </div>`;
  },
};
