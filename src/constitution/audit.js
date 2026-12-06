// auditConstitution(): finds the violations of the constitution that a script can see in a rendered page
// (the rules with check: 'auto' in rules.js). It reads computed styles and geometry, so run it in a browser,
// or in jsdom for the rules that do not need layout. It is a floor, not a review: a clean audit does not mean a good interface.
import { RULES_BY_ID } from './rules.js';
import { FILLER, VAGUE_ANSWERS, VAGUE_CONFIRM, VAGUE_EMPTY, VAGUE_ERRORS, VAGUE_LABELS, said } from './words.js';

const MIN_FONT = 12;

function parseColor(value) {
  if (!value || value === 'transparent') return null;
  let m = value.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4] };
  m = value.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/);
  if (m) return { r: +m[1] * 255, g: +m[2] * 255, b: +m[3] * 255, a: m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4] };
  // the other spaces a browser may answer with (oklab, oklch, lab, lch, color(display-p3 …)): the browser itself turns them into sRGB through a canvas
  return /^(oklab|oklch|lab|lch|hwb|color)\(/.test(value) ? viaCanvas(value) : null;
}
let probe;
/** A color in a space the audit does not read, as sRGB: what a canvas paints with it. null where there is no canvas (jsdom). */
function viaCanvas(value) {
  try {
    if (probe === undefined) probe = typeof document === 'undefined' || /jsdom/i.test(navigator.userAgent) ? null : document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    if (!probe) return null;
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = '#000';
    probe.fillStyle = value;
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  } catch { return null; }
}
const visible = (el, win) => {
  for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
    const cs = win.getComputedStyle(node);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
  }
  return true;
};
const isDisabled = (el) => el.closest('[disabled], [aria-disabled="true"], [data-disabled], .bui-switch--disabled') !== null;
const describeEl = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/)[0]}` : ''}`;
const nameOf = (el) => {
  if (el.getAttribute('aria-label')?.trim()) return true;
  const by = el.getAttribute('aria-labelledby');
  if (by && by.split(/\s+/).some((id) => el.ownerDocument.getElementById(id)?.textContent.trim())) return true;
  if (el.labels && [...el.labels].some((l) => l.textContent.trim())) return true;
  if (el.closest('label')?.textContent.trim()) return true;
  if (el.getAttribute('title')?.trim()) return true;
  return false;
};

/**
 * Audits a rendered page (or a subtree) and returns one entry per broken rule:
 * [{ id, note, count, elements }] where note is ready for a ConstitutionBanner.
 */
export function auditConstitution(root = typeof document === 'undefined' ? null : document.body, options = {}) {
  if (!root) return [];
  /** @type {Document} */
  const doc = /** @type {any} */ (root.ownerDocument || root);
  const win = doc.defaultView;
  const found = new Map();
  const add = (id, el, note) => {
    if (!RULES_BY_ID[id]) throw new Error(`Unknown rule ${id}`);
    const entry = found.get(id) || { id, notes: [], elements: [] };
    entry.elements.push(el);
    if (entry.notes.length < 3) entry.notes.push(note);
    found.set(id, entry);
  };
  const all = [...root.querySelectorAll('*')].filter((el) => !el.closest('[data-constitution-banner], script, style'));
  // the Secondary text color of the page, for H5; null when the tokens are not loaded (jsdom, a page without tokens.css)
  const secondaryColor = (() => {
    const raw = win.getComputedStyle(doc.documentElement).getPropertyValue('--bui-text-and-icon-secondary').trim();
    if (!raw) return null;
    // the token's own value, put through a probe so that it is in the form the computed style of text has
    const probe = doc.createElement('span');
    probe.style.color = raw;
    doc.body.append(probe);
    const c = win.getComputedStyle(probe).color;
    probe.remove();
    return c;
  })();
  // D11: the resolved colors of the tokens; null when the tokens are not loaded (jsdom)
  const tokenColor = (name) => {
    const raw = win.getComputedStyle(doc.documentElement).getPropertyValue(name).trim();
    if (!raw) return null;
    const probe = doc.createElement('span');
    probe.style.backgroundColor = raw;
    doc.body.append(probe);
    const c = win.getComputedStyle(probe).backgroundColor;
    probe.remove();
    return c;
  };
  const secondaryBg = tokenColor('--bui-background-secondary');
  const groundOk = new Set([tokenColor('--bui-background-primary'), tokenColor('--bui-extensions-background-surface')]);

  for (const el of /** @type {any[]} */ (all)) {
    if (!visible(el, win)) continue;
    const cs = win.getComputedStyle(el);
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
    const hasText = own.length > 0;

    if (hasText) {
      // jsdom leaves em and keyword sizes unresolved; a browser always returns px
      const size = cs.fontSize.endsWith('px') ? parseFloat(cs.fontSize) : NaN;
      // H5: a sentence or more of main-size text in Secondary is main text set too quiet
      if (secondaryColor && cs.color === secondaryColor && size >= 14 && own.length >= 70 && !el.closest('[data-constitution-example], [data-slot*="caption"], [class*="caption"], [class*="details"], [class*="muted"], [class*="subtitle"], [class*="description"], [class*="hint"], small, figcaption, label, [role="tooltip"]')) add('H5', el, `${describeEl(el)} sets ${own.length} characters of main text in Secondary`);
      // H2 size
      if (size < MIN_FONT) add('H2', el, `${describeEl(el)} is ${size}px`);
    }

    // C6: a leaf of text that ends with a period (the last sentence of a piece of text has none)
    if (hasText && el.children.length === 0 && /^(P|LI|SPAN|DIV|TD|TH|BUTTON|A|LABEL|H[1-6]|FIGCAPTION|CAPTION|DD|DT|SMALL|STRONG|EM|B|OUTPUT)$/.test(el.tagName) && /[^.\s]\.$/.test(own) && !/(\b(e\.g|i\.e|etc|vs)|\.\.)\.?$/i.test(own) && !/\s\p{L}\.$/u.test(own) && !el.closest('pre, code, kbd, textarea, [contenteditable], [data-user-content], [data-constitution-example]')) {
      add('C6', el, `${describeEl(el)} ends with a period`);
    }

    // D11: a Secondary background on Primary or Surface only
    if (secondaryBg && cs.backgroundColor === secondaryBg && cs.backgroundImage === 'none' && !el.closest('[data-constitution-example]')) {
      let ground = null;
      for (let node = el.parentElement; node && node.nodeType === 1; node = node.parentElement) {
        const c = win.getComputedStyle(node);
        if (c.backgroundImage !== 'none') break;
        const k = parseColor(c.backgroundColor);
        if (k && k.a === 1) { ground = c.backgroundColor; break; }
      }
      if (ground && !groundOk.has(ground)) add('D11', el, `${describeEl(el)} has background-secondary on ${ground}`);
    }

    // D12: a filled element inside the box of the container that holds it
    if (!(el.tagName === 'SPAN' && cs.display === 'inline') && cs.position !== 'absolute' && cs.position !== 'fixed' && !el.closest('[data-constitution-example], svg, [role="tooltip"], .bui-avatar__status')) {
      const fill = parseColor(cs.backgroundColor);
      if (fill && fill.a > 0.05) {
        let box = el.parentElement;
        while (box && box !== doc.body) {
          const bs = win.getComputedStyle(box);
          const k = parseColor(bs.backgroundColor);
          if ((k && k.a > 0.05) || (bs.borderTopWidth !== '0px' && bs.borderTopStyle !== 'none')) break;
          box = box.parentElement;
        }
        if (box && box !== doc.body && box !== doc.documentElement) {
          const a = el.getBoundingClientRect();
          const c = box.getBoundingClientRect();
          if (a.width > 0 && c.width > 0 && (a.left < c.left - 1 || a.right > c.right + 1) && win.getComputedStyle(box).overflowX === 'visible') add('D12', el, `${describeEl(el)} sticks out of ${describeEl(box)} by ${Math.round(Math.max(c.left - a.left, a.right - c.right))}px`);
        }
      }
    }

    // D13: a count written into the label of a tab, a segment or a token. A count is in brackets, has a plus, or is a number of two digits or more after one word;
    // a number at the end of a longer label or of one digit is more often part of a name (Diablo 4, Counter Strike 2, EA Sports FC 27), so it is left alone
    if (hasText && /^(segmented|tab|token)-label$/.test(el.getAttribute('data-slot') || '') && (/(\(\d+\)|\s\d+\+)$/.test(own) || (/\s\d{2,}$/.test(own) && own.trim().split(/\s+/).length <= 2)) && !/\b(of|step|page|week|day|year|top|q|season|chapter|part|level|tier|episode|act|vol)\b/i.test(own)) add('D13', el, `${describeEl(el)} has the count in its label ("${own}"): use the counter`);

    // A7 images
    if (el.tagName === 'IMG' && !el.hasAttribute('alt')) add('A7', el, `${describeEl(el)} has no alt`);

    // A6 names
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) && !/^(hidden|submit|button|reset|image)$/.test(el.type || '') && el.getAttribute('aria-hidden') !== 'true' && !nameOf(el)) {
      add('A6', el, `${describeEl(el)} has no label${el.getAttribute('placeholder') ? ' (the placeholder is not one)' : ''}`);
    }
    if ((el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') && !el.textContent.trim() && !nameOf(el)) add('A6', el, `${describeEl(el)} has no name`);
  }

  // D18: the fields of one form (or of one section of it) stand at one gap, down and across
  const scopes = new Map();
  for (const f of /** @type {any[]} */ ([...root.querySelectorAll('.bui-field')])) {
    if (!visible(f, win) || f.closest('[data-constitution-example]')) continue;
    const scope = f.closest('.bui-form__section, form, [data-slot="form"]');
    if (scope) scopes.set(scope, [...(scopes.get(scope) || []), f]);
  }
  for (const [scope, list] of scopes) {
    if (list.length < 2) continue;
    const rects = list.map((f) => f.getBoundingClientRect());
    const gaps = [];
    const near = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > Math.min(a.width, b.width) / 2;
    const level = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.height, b.height) / 2;
    const order = rects.map((r, i) => i).sort((x, y) => rects[x].top - rects[y].top || rects[x].left - rects[y].left);
    for (const i of order) {
      let down = null; let across = null;
      for (const j of order) {
        if (i === j) continue;
        const a = rects[i]; const b = rects[j];
        if (near(a, b) && b.top >= a.bottom - 1 && (!down || b.top < down.top)) down = b;
        if (level(a, b) && b.left >= a.right - 1 && (!across || b.left < across.left)) across = b;
      }
      if (down) gaps.push(Math.round(down.top - rects[i].bottom));
      if (across) gaps.push(Math.round(across.left - rects[i].right));
    }
    const real = gaps.filter((g) => g >= 0 && g <= 64);
    if (real.length > 1 && Math.max(...real) - Math.min(...real) > 1) {
      add('D18', scope, `${describeEl(scope)}: the gaps between its fields are ${[...new Set(real)].sort((x, y) => x - y).join(', ')}px; use Form and FormRow, which give one gap in both directions`);
    }
  }

  // D19: the highlight of a row of a list is not cut by a box, and the rows of a list of a page stand on their text (the bleed is not taken away)
  for (const header of /** @type {any[]} */ ([...root.querySelectorAll('.bui-list__header')])) {
    if (!visible(header, win) || header.closest('[data-constitution-example]')) continue;
    const r = header.getBoundingClientRect();
    if (!(r.width > 0)) continue;
    for (let n = header.parentElement; n && n !== doc.body && n !== doc.documentElement; n = n.parentElement) {
      if (!/(auto|scroll|hidden|clip)/.test(win.getComputedStyle(n).overflowX)) continue;
      const c = n.getBoundingClientRect();
      if (r.left < c.left - 1 || r.right > c.right + 1) { add('D19', header, `the highlight of a row of ${describeEl(header)} is cut by ${describeEl(n)}; put the list in a bui-list-scroll box`); break; }
    }
    if (!header.closest('.bui-card, .bui-dialog__popup, .bui-popover, .bui-dropdown__popup, .bui-collapsible, .bui-list__nested-wrap') && parseFloat(win.getComputedStyle(header).marginLeft) === 0) add('D19', header, `the rows of ${describeEl(header)} have no room for the highlight, so the text is inset from the edge of the content; do not set --bui-list-bleed to 0 on a list of a page`);
  }

  // D15: a button in one row with an input has the height, the text size and the icon size of the input
  const fields = [...root.querySelectorAll('.bui-field')].filter((f) => visible(f, win));
  for (const btn of /** @type {any[]} */ ([...root.querySelectorAll('.bui-button')])) {
    // a button under an open dialog or drawer (the page behind it is aria-hidden) is not in a row with the fields of the dialog
    if (!visible(btn, win) || btn.closest('.bui-field') || btn.closest('[data-constitution-example]') || btn.closest('[aria-hidden="true"], [inert]')) continue;
    const b = btn.getBoundingClientRect();
    if (!(b.width > 0)) continue;
    for (const f of fields) {
      const cell = f.querySelector('.bui-field__cell') || f;
      const r = cell.getBoundingClientRect();
      const overlap = Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top);
      const gap = b.left >= r.right ? b.left - r.right : r.left >= b.right ? r.left - b.right : -1;
      if (overlap < Math.min(b.height, r.height) * 0.6 || gap < 0 || gap > 48) continue;
      const input = f.querySelector('input, textarea, [role="combobox"]');
      const fieldText = input ? parseFloat(win.getComputedStyle(input).fontSize) : NaN;
      const btnText = parseFloat(win.getComputedStyle(btn).fontSize);
      if (Math.abs(b.height - r.height) > 1 || (fieldText && btn.getAttribute('data-slot') !== 'icon-button' && btnText !== fieldText)) {
        add('D15', btn, `${describeEl(btn)} is ${Math.round(b.height)}px with ${btnText}px text beside a field of ${Math.round(r.height)}px with ${fieldText}px text`);
        break;
      }
      // the icons of the row are one size too (the icon of the button and the icon or the action of the field)
      const btnIcon = btn.querySelector('svg')?.getBoundingClientRect().width;
      const fieldIcon = f.querySelector('.bui-field__icon svg, .bui-field__action svg')?.getBoundingClientRect().width;
      if (btnIcon && fieldIcon && Math.abs(btnIcon - fieldIcon) > 1) {
        add('D15', btn, `${describeEl(btn)} has a ${Math.round(btnIcon)}px icon beside a field with a ${Math.round(fieldIcon)}px icon`);
        break;
      }
    }
  }

  // D15: buttons side by side in one row have one icon size (a button with a label and an icon button next to it, outside a ControlRow)
  {
    const seen = new Set();
    for (const btn of /** @type {any[]} */ ([...root.querySelectorAll('.bui-button')])) {
      if (!visible(btn, win) || btn.closest('.bui-field') || btn.closest('[data-constitution-example]') || seen.has(btn)) continue;
      const icon = btn.querySelector('svg')?.getBoundingClientRect().width;
      if (!icon) continue;
      const b = btn.getBoundingClientRect();
      for (const other of /** @type {any[]} */ ([...(btn.parentElement?.children || [])])) {
        if (other === btn || !other.matches?.('.bui-button') || !visible(other, win)) continue;
        const o = other.getBoundingClientRect();
        const otherIcon = other.querySelector('svg')?.getBoundingClientRect().width;
        const overlap = Math.min(b.bottom, o.bottom) - Math.max(b.top, o.top);
        const gap = b.left >= o.right ? b.left - o.right : o.left >= b.right ? o.left - b.right : -1;
        if (!otherIcon || overlap < Math.min(b.height, o.height) * 0.6 || gap < 0 || gap > 48 || Math.abs(icon - otherIcon) <= 1) continue;
        seen.add(btn); seen.add(other);
        add('D15', other, `${describeEl(other)} has a ${Math.round(otherIcon)}px icon beside a button with a ${Math.round(icon)}px icon; put them in a ControlRow`);
        break;
      }
    }
  }

  // U11: a disabled button next to empty fields (in the same form, dialog or card): the button should be active and the form should show the errors
  for (const btn of /** @type {any[]} */ ([...root.querySelectorAll('.bui-button')])) {
    if (!visible(btn, win) || btn.hasAttribute('data-loading') || btn.hasAttribute('data-loading-disabled') || !(btn.disabled || btn.hasAttribute('data-disabled')) || btn.getAttribute('data-variant') !== 'primary') continue;
    const scope = btn.closest('form, [role="dialog"], [data-slot="card"], section') || null;
    if (!scope) continue;
    const empty = [...scope.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea')].filter((i) => !i.disabled && !i.readOnly && !i.closest('[inert]') && visible(i, win) && i.value === '');
    if (empty.length) add('U11', btn, `${describeEl(btn)} is disabled while ${empty.length} field${empty.length === 1 ? ' is' : 's are'} empty`);
  }

  // U16: a form with fields that does not say novalidate: the browser would draw its own bubble over the error of the component
  for (const form of /** @type {any[]} */ ([...root.querySelectorAll('form')])) {
    if (!visible(form, win) || form.noValidate) continue;
    if (form.querySelector('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, select')) add('U16', form, `${describeEl(form)} has fields and no novalidate: the browser draws its own error bubble`);
  }

  // D16: a link inside text has the color of the text and an underline (a link that is a whole list item is navigation); a link inside a card is checked like any other, only the hit area of a clickable card is not a link in text
  for (const a of /** @type {any[]} */ ([...root.querySelectorAll('a[href]')])) {
    if (!visible(a, win) || !a.parentElement || a.closest('nav, [role="navigation"], [role="tab"], [role="menu"], button, [data-slot="breadcrumbs"], .bui-breadcrumbs, [data-slot="card-hit"], .bui-card__hit, [data-constitution-example]')) continue;
    const item = a.closest('li, p, td, dd');
    if (!item || (item.tagName === 'LI' && a.textContent.trim() === item.textContent.trim())) continue;
    const own = win.getComputedStyle(a), around = win.getComputedStyle(a.parentElement);
    if (!`${own.textDecorationLine} ${own.textDecoration}`.includes('underline')) add('D16', a, `${describeEl(a)} in text has no underline`);
    else if (own.color !== around.color) add('D16', a, `${describeEl(a)} in text is not in the color of the text around it`);
  }

  // H2: the text right under a big heading is 16px or more (a 14px note under a 28px title looks detached and is easy to skip)
  for (const h of /** @type {any[]} */ ([...root.querySelectorAll('h1, h2, h3, [role="heading"]')])) {
    if (!visible(h, win) || h.closest('[data-constitution-example]')) continue;
    const headSize = parseFloat(win.getComputedStyle(h).fontSize);
    const next = h.nextElementSibling;
    if (!(headSize >= 24) || !next || !['P', 'DIV', 'SPAN'].includes(next.tagName) || !visible(next, win)) continue;
    const own = [...next.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
    const size = parseFloat(win.getComputedStyle(next).fontSize);
    if (own.length >= 40 && size < 16) add('H2', next, `${describeEl(next)} is ${size}px under a ${headSize}px heading`);
  }

  // A9 structure: one h1, no skipped levels
  const headings = [...root.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')].filter((h) => visible(h, win));
  const level = (h) => Number(h.tagName[1]) || Number(h.getAttribute('aria-level')) || 2;
  if (headings.filter((h) => level(h) === 1).length > 1) add('A9', headings.find((h) => level(h) === 1), 'More than one h1');
  headings.forEach((h, i) => {
    const prev = i ? level(headings[i - 1]) : 0;
    if (i && level(h) > prev + 1) add('A9', h, `h${prev} is followed by h${level(h)}`);
  });

  // U1 one primary action per container
  const groups = new Map();
  for (const b of root.querySelectorAll('button[data-variant="primary"], a[data-variant="primary"]')) {
    if (!visible(b, win) || isDisabled(b)) continue;
    const scope = b.closest('[role="dialog"], .bui-card, form, section, article, main') || root;
    groups.set(scope, [...(groups.get(scope) || []), b]);
  }
  for (const [, buttons] of groups) if (buttons.length > 1) add('U1', buttons[1], `${buttons.length} primary buttons in one place`);

  // The rules marked check: partial: only the clear cases are found here (the markup that cannot be right); everything else about them still needs a review
  const live = [...root.querySelectorAll('*')].filter((el) => !el.closest('[data-constitution-banner], [data-constitution-example], script, style') && visible(el, win) && !isDisabled(el));
  for (const el of live) {
    const role = el.getAttribute('role');
    // A4 keyboard: a control that is not a real one has to be reached with a key, and nothing jumps the order
    if (/^(button|link|tab|menuitem|checkbox|switch|radio|option)$/.test(role || '') && !/^(BUTTON|A|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(el.tagName) && !el.hasAttribute('tabindex') && !el.closest('[role="listbox"], [role="menu"], [role="tablist"], [role="radiogroup"]')) add('A4', el, `${describeEl(el)} is a ${role} that the keyboard cannot reach (no tabindex); use a real button or link`);
    if (el.hasAttribute('tabindex') && Number(el.getAttribute('tabindex')) > 0) add('A4', el, `${describeEl(el)} has tabindex ${el.getAttribute('tabindex')}, which breaks the reading order`);
    // A10 dialogs: a dialog has a name
    if ((role === 'dialog' || role === 'alertdialog') && !nameOf(el)) add('A10', el, `${describeEl(el)} is a dialog without a name (aria-labelledby or aria-label)`);
    // U16.2 errors are described: a field marked invalid points to its message
    if (el.getAttribute('aria-invalid') === 'true' && (/^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) || /^(combobox|textbox)$/.test(role || ''))) {
      const ids = `${el.getAttribute('aria-describedby') || ''} ${el.getAttribute('aria-errormessage') || ''}`.split(/\s+/).filter(Boolean);
      if (!ids.some((id) => doc.getElementById(id)?.textContent.trim())) add('U16', el, `${describeEl(el)} is invalid but no message describes it (aria-describedby)`);
    }
    // U7 links navigate: a link that goes nowhere is a button
    if (el.tagName === 'A' && !role && (!el.hasAttribute('href') || el.getAttribute('href') === '#' || /^javascript:/i.test(el.getAttribute('href')))) add('U7', el, `${describeEl(el)} is a link that goes nowhere; use a button for an action`);
    // U10 tooltips are hints: nothing to press inside
    if (role === 'tooltip' && el.querySelector('a, button, input, select, textarea, [tabindex]')) add('U10', el, `${describeEl(el)} is a tooltip with something to press inside it; a tooltip is a hint, put the control in the interface`);
  }

  // The words and the markup that a rule names as wrong, word for word (src/constitution/words.js): the clear cases of rules that are otherwise read by a person.
  // An element is judged by its whole text, so a sentence that merely contains "error" is not found.
  const errorIds = new Set(live.filter((el) => el.getAttribute('aria-invalid') === 'true').flatMap((el) => `${el.getAttribute('aria-describedby') || ''} ${el.getAttribute('aria-errormessage') || ''}`.split(/\s+/)).filter(Boolean));
  for (const el of live) {
    const role = el.getAttribute('role') || '';
    const text = said(el.tagName === 'INPUT' ? el.getAttribute('value') : el.textContent);
    const pressed = el.tagName === 'BUTTON' || /^(button|tab|menuitem)$/.test(role) || (el.tagName === 'A' && el.hasAttribute('data-variant')) || (el.tagName === 'INPUT' && /^(submit|button)$/.test(el.getAttribute('type') || ''));
    // A6 the name of a control has the words on it (a control that opens a list shows its value, not its name, and is left out): a person who speaks to the screen says what they see, and a reader hears what a sighted person reads
    const spoken = el.getAttribute('aria-label');
    const shown = said((el.textContent || '').replace(/[\d\s·•+%]+$/, ''));
    if (pressed && spoken && !el.hasAttribute('aria-haspopup') && role !== 'combobox' && /\p{L}{3,}/u.test(shown) && !said(spoken).includes(shown)) add('A6', el, `${describeEl(el)} reads "${el.textContent.trim()}" and is named "${spoken}"; the name starts with the words a person sees`);
    // C1 buttons say the action
    if (pressed && VAGUE_LABELS.has(text)) add('C1', el, `the button "${(el.textContent || el.getAttribute('value') || '').trim()}" does not say what it does; start with a verb and name the outcome ("Save changes")`);
    // D6 icons: an emoji is not an icon of the catalog
    if (pressed && text && /^(\p{Extended_Pictographic}|\uFE0F|\u200D|\s)+$/u.test(el.textContent.trim())) add('D6', el, `${describeEl(el)} has an emoji for an icon; take the icon from the catalog (\`Icon\`)`);
    // C2 errors: what, why, how to fix
    if ((role === 'alert' || errorIds.has(el.id) || el.matches('[data-test="inputError"], [data-slot$="-error"]')) && VAGUE_ERRORS.has(text)) add('C2', el, `the error "${el.textContent.trim()}" does not say what happened or what to do`);
    if (!el.children.length) {
      // C3 empty states, C5 plain language
      if (VAGUE_EMPTY.has(text)) add('C3', el, `"${el.textContent.trim()}" is an empty state that says nothing; say what the place is for and how to start`);
      if (FILLER.test(el.textContent)) add('C5', el, `${describeEl(el)} has a filler text (lorem ipsum) where the words of the product should be`);
    }
    // D9 badges mark exceptions: a badge is a label, it is not pressed
    if (el.matches('[data-slot="badge"], .bui-badge') && (/^(BUTTON|A)$/.test(el.tagName) || /^(button|link)$/.test(role) || el.hasAttribute('tabindex') || el.hasAttribute('onclick'))) add('D9', el, `${describeEl(el)} is a badge that can be pressed; a badge is a label, a thing to press is a \`Token\` or a \`Button\``);
    // A12 media and time: nothing plays by itself with sound, nothing scrolls by itself
    if ((el.tagName === 'VIDEO' && el.hasAttribute('autoplay') && !el.hasAttribute('muted')) || (el.tagName === 'AUDIO' && el.hasAttribute('autoplay')) || el.tagName === 'MARQUEE') add('A12', el, `${describeEl(el)} starts by itself; start media on request and give it controls`);
  }
  // A8 not by color alone: what is marked with a status says it in words too, by its own text or name, or by the text it stands beside
  for (const el of live) {
    if (!el.matches('[data-status]:not([data-status=""]):not([data-status="neutral"]):not([data-status="info"]), [aria-invalid="true"]') || el.matches('input, textarea, select')) continue;
    const words = (node) => (node.textContent || '').trim() || node.getAttribute('aria-label') || node.getAttribute('title') || [...node.querySelectorAll('[aria-label], [title], img[alt]')].some((x) => (x.getAttribute('aria-label') || x.getAttribute('title') || x.getAttribute('alt') || '').trim());
    if (!words(el) && !(el.parentElement && (el.parentElement.textContent || '').trim())) add('A8', el, `${describeEl(el)} shows the status ${el.getAttribute('data-status') || 'error'} by its color alone; say it in a word or a named icon`);
  }
  // H1 one focal point: the largest words of a screen are one thing, or the items of one set (the titles of a row of tiles). Two different things set
  // equally large are two starts. Measured, so only where the styles are loaded
  if (secondaryColor) {
    /** @type {Array<{ size: number, el: Element }>} */
    const sized = [];
    for (const el of live) {
      // the content of the screen: the bar of the site (its mark, its menu) and what is drawn, not written, do not compete with it
      if (el.closest('[aria-hidden="true"], svg, [data-slot="avatar"], input, textarea, select, nav, footer, [role="banner"], [role="navigation"], body > header, #root > header, #root > * > header')) continue;
      // words, not figures: a price, a total or a count may stand as large as the title of what it is the price of
      if (![...el.childNodes].some((n) => n.nodeType === 3 && /\p{L}{3,}/u.test(n.textContent))) continue;
      const size = parseFloat(win.getComputedStyle(el).fontSize) || 0;
      const box = el.getBoundingClientRect();
      if (size && box.width > 0 && (root !== doc.body || box.top < win.innerHeight)) sized.push({ size, el });   // of a page, the first screen: what a person sees at once
    }
    const top = Math.max(0, ...sized.map((x) => x.size));
    const kinds = new Map();
    const largest = sized.filter((x) => x.size > top - 0.5).map((x) => x.el);
    for (const el of largest.filter((x) => !largest.some((y) => y !== x && y.contains(x)))) kinds.set(`${el.tagName} ${typeof el.className === 'string' ? el.className : ''}`, el);
    if (top >= 20 && kinds.size > 1) add('H1', [...kinds.values()][1], `${kinds.size} different things are set in the largest size of the screen (${top}px): ${[...kinds.values()].slice(0, 3).map(describeEl).join(', ')}; one of them leads`);
  }
  // H4 line length and leading: a paragraph of several lines has no more than 90 characters a line (the rule asks for 45 to 75, the rest is slack for
  // a short last line) and a line height of 1.4 or more. Measured, so only where the styles are loaded
  if (secondaryColor) {
    for (const el of live) {
      if (el.tagName !== 'P' || el.closest('[aria-hidden="true"]')) continue;
      const text = (el.textContent || '').trim();
      const cs = win.getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      const leading = parseFloat(cs.lineHeight);
      const height = el.getBoundingClientRect().height;
      if (!size || !leading || !height) continue;
      const lines = Math.round(height / leading);
      if (lines < 2) continue;
      if (text.length / lines > 90) add('H4', el, `${describeEl(el)} runs to ${Math.round(text.length / lines)} characters a line; keep a paragraph to 45–75 (give it a max width of about 65ch)`);
      else if (lines >= 3 && leading / size < 1.39) add('H4', el, `${describeEl(el)} has a line height of ${(leading / size).toFixed(2)}; a paragraph needs 1.4 or more`);
    }
  }
  // D8 cards are for discrete things: a card does not stand in a card
  for (const el of live) {
    if (el.matches('[data-slot="card"], .bui-card') && el.parentElement?.closest('[data-slot="card"], .bui-card')) add('D8', el, `${describeEl(el)} is a card in a card; group the inner things with spacing, a heading or rows`);
  }
  // U5 destructive actions: a confirmation names the action and the object in its title (U5.2), and its buttons say what they do (U5.4)
  for (const dialog of live.filter((el) => el.getAttribute('role') === 'alertdialog')) {
    const title = (dialog.getAttribute('aria-labelledby') || '').split(/\s+/).map((id) => doc.getElementById(id)?.textContent || '').join(' ') || dialog.getAttribute('aria-label') || '';
    if (VAGUE_CONFIRM.has(said(title).replace(/\?$/, ''))) add('U5', dialog, `the confirmation is titled "${title.trim()}"; title it with the action and the object ("Delete 3 files?")`);
    for (const b of dialog.querySelectorAll('button')) if (VAGUE_ANSWERS.has(said(b.textContent))) add('U5', b, `the button "${b.textContent.trim()}" of a confirmation does not say what it does; label it with the verb ("Delete files", "Keep files")`);
  }
  // A14 the focus is not covered: a bar pinned to the top or the bottom of the screen has room kept for it, so what gets the focus is scrolled out from under it
  if (root === doc.body && secondaryColor) {
    const pad = (side) => parseFloat(win.getComputedStyle(doc.documentElement)[`scrollPadding${side}`]) || 0;
    const scrolls = doc.documentElement.scrollHeight > win.innerHeight + 1;
    for (const el of scrolls ? live : []) {
      const cs = win.getComputedStyle(el);
      if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
      const box = el.getBoundingClientRect();
      if (box.width < win.innerWidth * 0.9 || box.height < 24 || box.height > win.innerHeight * 0.35 || el.closest('[role="dialog"], [role="alertdialog"]')) continue;
      const side = box.top <= 1 ? 'Top' : box.bottom >= win.innerHeight - 1 ? 'Bottom' : null;
      if (side && pad(side) < box.height - 1) add('A14', el, `${describeEl(el)} is pinned to the ${side.toLowerCase()} of the screen (${Math.round(box.height)}px) and the page keeps ${pad(side)}px for it; set \`scroll-padding-${side.toLowerCase()}\` on the page to its height`);
    }
  }
  // U9 feedback in the right place: banners of one status are not stacked
  const banners = new Map();
  for (const b of live.filter((el) => el.matches('[data-slot="banner"]'))) {
    const key = b.getAttribute('data-status');
    const at = banners.get(b.parentElement) || {};
    at[key] = [...(at[key] || []), b];
    banners.set(b.parentElement, at);
  }
  for (const at of banners.values()) for (const [status, list] of Object.entries(at)) if (list.length > 1) add('U9', list[1], `${list.length} banners of the status ${status} are stacked; say it in one banner`);
  // M2.2 zoom: the page does not lock the scale
  if (root === doc.body) {
    const viewport = doc.querySelector('meta[name="viewport"]')?.getAttribute('content') || '';
    const max = Number((viewport.match(/maximum-scale\s*=\s*([\d.]+)/i) || [])[1] || 10);
    if (/user-scalable\s*=\s*(no|0)/i.test(viewport) || max < 2) add('M2', doc.documentElement, `the viewport locks the zoom (${viewport}); let people zoom to 200%`);
  }

  // M4 a list of options is a sheet on a phone: no menu of options floats over the page while the window is narrower than 768px
  if (win.innerWidth < 768) {
    for (const menu of /** @type {any[]} */ ([...root.querySelectorAll('.bui-dropdown')])) {
      if (menu.hasAttribute('data-suggestions')) continue;   // the suggestions under a field of free text are not a choice
      if (visible(menu, win) && menu.getBoundingClientRect().width > 0) add('M4', menu, `${describeEl(menu)} is a menu over the page on a phone; a list of options is a bottom sheet below 768px (Dropdown has sheet on by default)`);
    }
  }

  // M2 horizontal scroll
  const scroller = doc.documentElement;
  if (root === doc.body && scroller.scrollWidth > scroller.clientWidth + 1) add('M2', scroller, `the page scrolls sideways (${scroller.scrollWidth}px in ${scroller.clientWidth}px)`);

  return [...found.values()].map(({ id, notes, elements }) => ({ id, note: notes.join('; ') + (elements.length > notes.length ? ` and ${elements.length - notes.length} more` : ''), count: elements.length, elements }));
}
