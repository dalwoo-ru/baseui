import { describe } from '../doc.js';
import * as line from '../../lib/line-HpXc8B8J.js';
import * as solid from '../../lib/solid-BKvSM0yD.js';
import { useIconWeight, DEFAULT_STROKE, MIN_STROKE, MAX_STROKE } from '../icon-weight.js';
import { useState, useEffect } from '../react.js';
import { useRootAttr } from '../theme-flags.js';
import { ICON_SET_OPTIONS, BASE_SET, iconSetOf, loadIconSet, iconSetLoaded, resolveIconName, phosphorStyle } from '../icon-sets.js';

export const ICON_NAMES = Object.keys(line).filter((k) => typeof line[k] === 'function');

/** The data of an icon set once it is loaded (the base set has none); the icon is drawn again when it arrives. */
function useIconSet(id) {
  const [, bump] = useState(0);
  useEffect(() => {
    if (id === BASE_SET || iconSetLoaded(id)) return undefined;
    let on = true;
    loadIconSet(id).then(() => on && bump((n) => n + 1)).catch(() => {});   // a set that is not there (an install without lib/icons) leaves the Base icon
    return () => { on = false; };
  }, [id]);
  return id === BASE_SET ? null : iconSetLoaded(id);
}

/**
 * An icon of the catalog by name. The outline icon has the standard stroke (2) everywhere. With weight="auto" the stroke follows the text
 * beside it (see src/icon-weight.js); a text too bold for the thickest stroke gets the filled icon.
 */
export function Icon({ name, size = 24, weight = DEFAULT_STROKE, filled, set, ...rest }) {
  const auto = String(weight) === 'auto';
  const [ref, w] = useIconWeight(auto && filled === undefined, size);
  const solidNow = filled ?? (auto && w.filled);
  const stroke = auto ? w.stroke : Math.max(MIN_STROKE, Math.min(MAX_STROKE, Number(weight) || DEFAULT_STROKE));
  const root = useRootAttr('icon-set');
  const setId = set || root || BASE_SET;
  const data = useIconSet(setId);
  const found = data && resolveIconName(data, setId, name);
  if (found) {
    // an icon of another set: the svg is made here from the inside of the icon, and a setting the set does not have is left out
    const { can } = iconSetOf(setId);
    const solidIcon = !!(solidNow && can.filled && data.filled?.[found]);
    const styled = can.weight === 'style' && !solidIcon ? (data.styles?.[phosphorStyle(stroke)] || data.line) : data.line;
    const drawn = solidIcon ? data.filled[found] : styled[found] ?? data.line[found];
    const stroked = data.kind === 'stroke' && !solidIcon;
    return (
      <span ref={ref} data-slot="icon" data-set={setId} data-filled={solidIcon || undefined} style={{ display: 'contents' }}>
        <svg
          viewBox={data.viewBox}
          width={size}
          height={size}
          aria-hidden="true"
          focusable="false"
          {...(stroked
            ? { fill: 'none', stroke: 'currentColor', strokeWidth: can.weight === 'stroke' ? stroke * (can.strokeScale || 1) : 2, strokeLinecap: 'round', strokeLinejoin: 'round' }
            : { fill: 'currentColor' })}
          {...rest}
          dangerouslySetInnerHTML={{ __html: drawn }}
        />
      </span>
    );
  }
  const Component = (solidNow ? solid : line)[name];
  if (!Component) return null;
  // the catalog icons are plain function components, so a wrapper without a box of its own carries the ref
  return (
    <span ref={ref} data-slot="icon" data-filled={solidNow || undefined} style={{ display: 'contents' }}>
      <Component size={size} {...(solidNow ? {} : { strokeWidth: stroke })} {...rest} />
    </span>
  );
}
describe(Icon, 'An icon of the catalog. The outline icon has the standard stroke everywhere; `weight="auto"` makes it follow the text it stands next to', {
  name: ['string', null, 'Name in the catalog, for example `Star01`'],
  size: ['number', '24', 'Size in px'],
  weight: [
    "'auto' | number",
    `${DEFAULT_STROKE}`,
    `Stroke width from ${MIN_STROKE} to ${MAX_STROKE}; the standard one (${DEFAULT_STROKE}) by default. auto matches the weight of the text beside the icon, and is off unless you ask for it`,
  ],
  filled: ['boolean', null, 'Force the filled (true) or the outline (false) icon; by default the outline one (with weight auto, the text decides). A set without solid icons draws the outline one'],
  set: [
    ICON_SET_OPTIONS.map((v) => `'${v}'`).join(' | '),
    null,
    'The icon set; by default the one of the theme (`data-icon-set` on `<html>`). The name is looked up in the set, else the nearest name by its words is taken, else the icon of the base set. `weight` is a stroke width in Base, Lucide, Tabler and Hugeicons, a style (thin, light, regular, bold) in Phosphor and nothing in Material; `filled` is not in Lucide and Hugeicons',
  ],
});
