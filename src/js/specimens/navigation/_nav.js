/**
 * Shared markup + wiring for the Navigation designs added one per motion-effect family.
 * Pair with `@import url('_nav.css');` in the design's CSS.
 */
import { esc } from '../_kit.js';

export const links = (labels, cls = '') =>
  labels.map((l, i) => `<li><a href="#" class="${cls}"${i ? '' : ' aria-current="page"'}>${esc(l)}</a></li>`).join('');

export const tabs = (labels) =>
  labels.map((l, i) => `<button type="button" role="tab" class="sp-nv__tab" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${esc(l)}</button>`).join('');

export const pages = (n) =>
  Array.from({ length: n }, (_, i) => `<button type="button" class="sp-nv__pg"${i ? '' : ' aria-current="page"'} aria-label="Page ${i + 1}">${i + 1}</button>`).join('');

export const crumbs = (labels) =>
  labels.map((l, i) => `${i ? '<li class="sp-nv__sep" aria-hidden="true">/</li>' : ''}<li><a href="#"${i === labels.length - 1 ? ' aria-current="page"' : ''}>${esc(l)}</a></li>`).join('');

export const burger = (label = 'Menu') =>
  `<button type="button" class="sp-nv__burger" aria-expanded="false" aria-label="${esc(label)}"><i></i><i></i><i></i></button>`;

/**
 * Make one of `items` (links, page buttons or role="tab" buttons) the current one by click or arrow keys.
 * onPick(i, prev) runs on every change. Returns { at, go(i) }.
 */
export function chooser(k, items, onPick, start = 0) {
  let at = start;
  const isTab = items[0]?.getAttribute('role') === 'tab';
  const mark = () =>
    items.forEach((el, j) => {
      if (isTab) (el.setAttribute('aria-selected', String(j === at)), (el.tabIndex = j === at ? 0 : -1));
      else if (j === at) el.setAttribute('aria-current', 'page');
      else el.removeAttribute('aria-current');
    });
  const go = (i, focus) => {
    i = (i + items.length) % items.length;
    if (focus) items[i].focus();
    if (i === at) return;
    const prev = at;
    at = i;
    mark();
    onPick(i, prev);
  };
  items.forEach((el, i) => {
    k.on(el, 'click', (e) => (e.preventDefault(), go(i)));
    k.on(el, 'keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) (e.preventDefault(), go(i + d, true));
    });
  });
  mark();
  return { get at() { return at; }, go };
}

/**
 * Open/close wiring for a menu button: click toggles, Escape and a press outside `keep` close it.
 * run(open) plays the motion. Returns { open, set(v) }.
 */
export function toggler(k, root, btn, keep, run) {
  let open = false;
  const set = (v) => {
    if (v === open) return;
    open = v;
    btn.setAttribute('aria-expanded', String(v));
    run(v);
  };
  k.on(btn, 'click', () => set(!open));
  k.on(root, 'keydown', (e) => e.key === 'Escape' && open && (set(false), btn.focus()));
  k.on(root, 'pointerdown', (e) => open && !btn.contains(e.target) && !keep.contains(e.target) && set(false));
  return { get open() { return open; }, set };
}

/** Stop the placeholder href="#" links from jumping the page. */
export const noJump = (k) => k.$$('a[href="#"]').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));
