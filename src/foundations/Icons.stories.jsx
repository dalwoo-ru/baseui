import { useState, useEffect, useMemo, useCallback, useDeferredValue, memo } from '../react.js';
import { TextInput } from '../components/TextInput.jsx';
import { ToastProvider, useToast } from '../components/Toast.jsx';
import { meta } from '../stories/_helpers.jsx';
import { MIN_STROKE, MAX_STROKE } from '../icon-weight.js';
import { Icon } from '../components/Icon.jsx';
import { Button } from '../components/Button.jsx';
import { ICON_SET_OPTIONS, BASE_SET, iconSetOf, loadIconSet, iconSetLoaded } from '../icon-sets.js';
import { applyTheme, loadTheme, saveTheme } from '../../site/theme.js';

const PAGE = 600;   // the icons a set shows at first: a set has up to six thousand

const SOURCES = { outline: () => import('../../lib/line-HpXc8B8J.js'), filled: () => import('../../lib/solid-BKvSM0yD.js') };
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

function useIcons(variant, set) {
  const [icons, setIcons] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    setIcons(null);
    setFailed(false);
    if (set !== BASE_SET) {
      loadIconSet(set)
        .then((data) => live && setIcons((variant === 'filled' && data.filled ? Object.keys(data.filled) : Object.keys(data.line)).map((n) => [n, null])))
        .catch(() => live && setFailed(true));
      return () => { live = false; };
    }
    SOURCES[variant]()
      .then((m) => {
        if (live) setIcons(Object.entries(m).filter(([, v]) => typeof v === 'function'));
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [variant, set]);
  return { icons, failed };
}

const Cell = memo(({ name, Icon: Glyph, importText, onCopy, strokeWidth, size, set, variant }) => (
  <button type="button" className="icon-cell" aria-label={name} title={importText} onClick={() => onCopy(name)}>
    {Glyph ? <Glyph size={size || 24} {...(strokeWidth ? { strokeWidth } : {})} /> : <Icon set={set} name={name} size={size || 24} filled={variant === 'filled'} weight={strokeWidth || 2} />}
    <span aria-hidden="true" className="icon-name">
      {name}
    </span>
  </button>
));

function Gallery({ set = BASE_SET, variant: asked, strokeWidth, size }) {
  const { toast } = useToast();
  const variant = asked === 'filled' && iconSetOf(set).can.filled ? 'filled' : 'outline';   // a set without solid icons shows the outline ones
  const { icons, failed } = useIcons(variant, set);
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => setLimit(PAGE), [set, variant, size]);
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const importText = useCallback((name) => (set === BASE_SET ? `import { ${name} } from 'baseui-kit/icons/${variant === 'filled' ? 'solid' : 'line'}'` : `<Icon set="${set}" name="${name}"${variant === 'filled' ? ' filled' : ''} />`), [variant, set]);
  const copy = useCallback(
    (name) => {
      const notify = () => toast({ message: 'Copied', variant: 'inverse', status: 'success', duration: 2000 });
      const text = importText(name);
      const fallback = () => {
        const active = document.activeElement,
          area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.append(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        if (active instanceof HTMLElement) active.focus();
        if (ok) notify();
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(notify).catch(fallback);
      else fallback();
    },
    [importText, toast],
  );
  const shown = useMemo(() => {
    if (!icons) return null;
    const q = norm(deferred);
    return q ? icons.filter(([n]) => norm(n).includes(q)) : deferred.trim() ? [] : icons;
  }, [icons, deferred]);
  if (failed) return <p className="icon-status">Could not load the icons. Refresh the page</p>;
  if (!icons || !shown) return <p className="icon-status">Loading icons…</p>;
  return (
    <div className="icon-gallery">
      <div className="icon-toolbar">
        <div style={{ flex: '1 1 auto' }}>
          <TextInput
            label="Search"
            labelPlacement="none"
            placeholder="Search icons"
            size="sm"
            value={query}
            clearable
            actionLabel="Clear search"
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="sr-only" role="status">{`${shown.length} of ${icons.length} icons`}</span>
      </div>
      {shown.length === 0 ? (
        <p className="icon-status">{`Nothing found for “${query}”`}</p>
      ) : (
        <div className="icon-grid" style={{ opacity: query === deferred ? 1 : 0.6 }}>
          {shown.slice(0, limit).map(([name, Glyph]) => (
            <Cell
              key={name}
              name={name}
              Icon={Glyph}
              importText={importText(name)}
              onCopy={copy}
              strokeWidth={variant === 'outline' ? strokeWidth : undefined}
              size={size}
              set={set}
              variant={variant}
            />
          ))}
        </div>
      )}
      {shown.length > limit && (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 'var(--bui-spacing-4)' }}>
          <Button variant="secondary" label={`Show more (${shown.length - limit})`} onClick={() => setLimit((n) => n + PAGE)} />
        </div>
      )}
    </div>
  );
}

const meta0 = {
  ...meta({
    title: 'Foundations/Icons',
    component: Gallery,
    args: { set: BASE_SET, variant: 'outline', strokeWidth: 2, size: 24 },
    argTypes: {
      // the set is the setting of the theme `iconSet`: the whole site follows it
      set: {
        control: 'select',
        options: ICON_SET_OPTIONS,
        apply: (v) => { const t = { ...loadTheme(), iconSet: v }; applyTheme(t); saveTheme(t); },
        description: 'The icon set: the Base catalog or an open-source library. It is the icon set of the theme, so every icon of the site follows it',
      },
      variant: {
        control: 'inline-radio',
        options: ['outline', 'filled'],
        disabled: (args) => !iconSetOf(args.set).can.filled,
        description: 'Style: outline icons or filled icons (off where the set has no solid icons)',
      },
      strokeWidth: {
        control: { type: 'range', min: MIN_STROKE, max: MAX_STROKE, step: 0.25 },
        disabled: (args) => !iconSetOf(args.set).can.weight || (args.variant === 'filled' && iconSetOf(args.set).can.filled),
        description: 'Stroke width of an outline icon (Phosphor takes the nearest of its thin, light, regular and bold; off in Material and for solid icons)',
      },
      size: { control: { type: 'range', min: 16, max: 64, step: 4 }, description: 'Icon size in px' },
    },
    description:
      'The icon sets: the Base catalog the components are made with, and the open-source libraries Lucide, Tabler, Phosphor, Hugeicons and Material Symbols. The set is chosen with `set` and is the setting of the theme. The style is chosen with `variant`: `outline` (a contour whose stroke width is set with `strokeWidth` from 1 to 2.5, 2 by default) or `filled`; a setting a set does not have is off. Click an icon to copy its import. The `Icon` component has the standard stroke everywhere',
  }),
  tags: ['!autodocs'],
};
// the set starts from the theme
Object.defineProperty(meta0, 'args', { get: () => ({ set: loadTheme().iconSet || BASE_SET, variant: 'outline', strokeWidth: 2, size: 24 }), enumerable: true });
export default meta0;
export const Playground = {
  render: (args) => (
    <ToastProvider placement="bottom-center" limit={1}>
      <Gallery {...args} />
    </ToastProvider>
  ),
  parameters: {
    docs: {
      description: { story: 'Switch `variant` (outline or filled), the stroke width `strokeWidth` (outline) and the size `size`' },
      source: { originalSource: '<IconGallery variant="outline" strokeWidth={2} size={24} />' },
    },
  },
};
export const __namedExportsOrder = ['Playground'];
