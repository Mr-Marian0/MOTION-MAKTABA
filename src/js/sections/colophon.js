/**
 * COLOPHON — the foot of every page: the site logo and the credit line with the version.
 * Markup: <footer data-section="colophon" class="colophon tear-edge--top tear-v3"></footer>
 * Content comes from src/data/site.js.
 */
import { SITE } from '../../data/site.js';

const brandUrl = new URL(`../../assets/brand/${SITE.logo}`, import.meta.url).href;

export default {
  name: 'colophon',
  init(el) {
    el.setAttribute('aria-label', 'Credits');
    el.innerHTML = `
      <p class="colophon__sign folio">
        <img class="brand-logo colophon__brand" src="${brandUrl}" alt="${SITE.name}" width="720" height="367" loading="lazy" decoding="async" />
        <span>Developed by <b>${SITE.developer}</b></span>
        <span class="colophon__ver">v${SITE.version}</span>
        <span>© ${SITE.year} ${SITE.name}</span>
      </p>`;
  },
};
