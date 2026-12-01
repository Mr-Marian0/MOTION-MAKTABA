/**
 * CENSUS — inside Section 2 (Collection).
 *
 * A simple table (Category + Effects) and, separately, the total on a kraft plate.
 * Counts are read live from src/js/specimens/<category>/index.js, so adding a
 * design to any drawer updates this block with no edits here.
 *
 * Interaction
 *   - scroll in: the total counts up from zero (once)
 *   - hover / focus a row: the number rolls to that category's count,
 *     the label names it and the note shows its share of the total
 *   - leave the table: the number rolls back to the total
 *   - click / Enter on the number: count up again from zero
 * Reduced motion: numbers swap instantly, no rolling.
 */
import { cards } from '../../data/cards.js';
import { loadModule } from '../core/registry.js';

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export default {
  name: 'census',
  _ctx: null,
  _off: null,

  async init(el, { gsap, reducedMotion }) {
    const body = el.querySelector('[data-census-rows]');
    const numEl = el.querySelector('[data-census-num]');
    const label = el.querySelector('[data-census-label]');
    const note = el.querySelector('[data-census-note]');
    const sr = el.querySelector('[data-census-sr]');
    const btn = el.querySelector('[data-census-recount]');
    const plate = el.querySelector('[data-census-plate]');
    if (!body || !numEl) return;

    // One entry per drawer, in drawer order; a drawer without designs counts 0.
    const rows = await Promise.all(
      cards.map((c) =>
        loadModule('specimens', `${c.category}/index`)
          .then((m) => ({ ...c, count: (m.default || []).length }))
          .catch(() => ({ ...c, count: 0 }))
      )
    );
    const total = rows.reduce((sum, r) => sum + r.count, 0);
    const width = String(total).length;
    const fmt = (n) => String(Math.round(n)).padStart(width, '0');

    body.innerHTML =
      rows
        .map(
          (r, i) => `
        <tr data-census-row="${i}">
          <th scope="row">
            <a href="library/${esc(r.category)}.html" data-transition data-transition-label="${esc(r.title)}">${esc(r.title)}</a>
          </th>
          <td>${r.count}</td>
        </tr>`
        )
        .join('') +
      `<tr class="census__sum"><th scope="row">Total</th><td>${total}</td></tr>`;

    if (sr) sr.textContent = `${total} motion effects in total. Press to count again.`;

    // ---- The rolling number ----
    const state = { v: 0 };
    let tween = null;
    const render = () => (numEl.textContent = fmt(state.v));

    const rollTo = (target, { from, duration = 0.7 } = {}) => {
      tween?.kill();
      if (from !== undefined) state.v = from;
      if (reducedMotion) {
        state.v = target;
        return render();
      }
      tween = gsap.to(state, { v: target, duration, ease: 'expo.out', onUpdate: render });
    };

    const showTotal = () => {
      el.classList.remove('is-focused');
      if (label) label.textContent = 'Total motion effects';
      if (note) note.textContent = `Across ${rows.length} drawers · tap the number to recount`;
      rollTo(total);
    };

    const showRow = (i) => {
      const r = rows[i];
      el.classList.add('is-focused');
      body.querySelectorAll('[data-census-row]').forEach((tr) => tr.classList.toggle('is-active', tr.dataset.censusRow === String(i)));
      if (label) label.textContent = r.title;
      if (note) note.textContent = `${Math.round((r.count / total) * 100)}% of all ${total} effects`;
      rollTo(r.count, { duration: 0.55 });
    };

    // ---- Events ----
    const onOver = (e) => {
      const tr = e.target.closest('[data-census-row]');
      if (tr) showRow(Number(tr.dataset.censusRow));
    };
    const onLeave = () => {
      body.querySelectorAll('.is-active').forEach((tr) => tr.classList.remove('is-active'));
      showTotal();
    };
    const onFocusOut = (e) => {
      if (!body.contains(e.relatedTarget)) onLeave();
    };
    const onRecount = () => {
      onLeave();
      rollTo(total, { from: 0, duration: 1.8 });
      if (!reducedMotion) gsap.fromTo(plate, { rotation: -1.5 }, { rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' });
    };

    body.addEventListener('mouseover', onOver);
    body.addEventListener('focusin', onOver);
    body.addEventListener('mouseleave', onLeave);
    body.addEventListener('focusout', onFocusOut);
    btn?.addEventListener('click', onRecount);
    this._off = () => {
      body.removeEventListener('mouseover', onOver);
      body.removeEventListener('focusin', onOver);
      body.removeEventListener('mouseleave', onLeave);
      body.removeEventListener('focusout', onFocusOut);
      btn?.removeEventListener('click', onRecount);
    };

    // Label + note start on the total.
    if (label) label.textContent = 'Total motion effects';
    if (note) note.textContent = `Across ${rows.length} drawers · tap the number to recount`;

    if (reducedMotion) {
      state.v = total;
      return render();
    }

    // ---- Scroll-in: rows deal in, plate settles, number counts up ----
    render();
    this._ctx = gsap.context(() => {
      const trs = body.querySelectorAll('tr');
      gsap.set(trs, { opacity: 0, y: 18 });
      gsap.set(plate, { opacity: 0, y: 60, rotation: 6 });

      gsap
        .timeline({ scrollTrigger: { trigger: el, start: 'top 75%', once: true } })
        .to(trs, { opacity: 1, y: 0, duration: 0.6, ease: 'expo.out', stagger: 0.06 }, 0)
        .to(plate, { opacity: 1, y: 0, rotation: 0, duration: 1.1, ease: 'expo.out' }, 0.1)
        .add(() => rollTo(total, { from: 0, duration: 2.2 }), 0.3);
    }, el);
  },

  destroy() {
    this._off?.();
    this._ctx?.revert();
  },
};
