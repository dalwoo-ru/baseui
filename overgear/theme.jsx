// The local theme of Overgear: the settings that shape the corners, the motion and the surfaces. They live in their own cookie, so
// the documentation site keeps its theme and Overgear (the showcase and the example) keeps this one.
import { useState, useEffect } from '../src/react.js';
import { Button } from '../src/components/Button.jsx';
import { Badge } from '../src/components/Badge.jsx';
import { Card } from '../src/components/Card.jsx';
import { TextField } from '../src/components/TextField.jsx';
import { Switch } from '../src/components/Switch.jsx';
import { Slider } from '../src/components/Slider.jsx';
import { SegmentedControl } from '../src/components/SegmentedControl.jsx';
import { Tabs, TabList, Tab } from '../src/components/Tabs.jsx';
import { applyTheme, saveTheme, loadTheme, DEFAULT, MOTION_OPTIONS, BRAND_OPTIONS } from '../site/theme.js';

export const COOKIE = 'baseui-overgear-theme';
// Overgear starts from the default of the system; the brand stays the default one (white in the dark theme)
const START = { ...DEFAULT };

const seg = (values) => values.map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }));

function Row({ title, hint, children }) {
  return (
    <div className="ov-setting">
      <div className="ov-setting__text">
        <span className="ov-setting__title">{title}</span>
        <span className="ov-note">{hint}</span>
      </div>
      <div className="ov-setting__control">{children}</div>
    </div>
  );
}

export function Theme() {
  const [theme, setTheme] = useState(() => loadTheme(COOKIE));
  const set = (patch) => setTheme((t) => ({ ...t, ...patch }));
  useEffect(() => {
    applyTheme(theme);
    saveTheme(theme, COOKIE);
  }, [JSON.stringify(theme)]);
  return (
    <>
      <section className="ov-section">
        <h2 className="ov-h2">Settings</h2>
        <p className="ov-note">They apply at once to this showcase and to the example, and are kept on this device. The documentation site has its own theme</p>
        <div className="ov-settings">
          <Row title="Shape" hint="Buttons, fields and tags: rounded by the radius, or pills">
            <SegmentedControl label="Shape" items={seg(['rounded', 'circle'])} value={theme.shape} onValueChange={(shape) => set({ shape })} />
          </Row>
          <Row title="Radius" hint="The base radius in px; every radius token scales from it, 0 is square">
            <Slider label="Radius" showValue min={0} max={24} step={2} value={theme.radius} onValueChange={(radius) => set({ radius })} />
          </Row>
          <Row title="Animation" hint="Off: nothing moves. Basic: simple transitions. Enhanced: highlights slide, menus grow from their trigger">
            <SegmentedControl label="Animation" items={seg(MOTION_OPTIONS)} value={theme.motion} onValueChange={(motion) => set({ motion })} />
          </Row>
          <Row title="Floating" hint="Bars and panels float above the content: rounded, inset, with a shadow">
            <Switch label="Floating" checked={theme.floating} onCheckedChange={(floating) => set({ floating })} />
          </Row>
          <Row title="Glass" hint="Translucent, blurred surfaces for bars, menus, dialogs and toasts">
            <Switch label="Glass" checked={theme.glass} onCheckedChange={(glass) => set({ glass })} />
          </Row>
          <Row title="Brand" hint="The color of primary buttons and of the current step; the default is white in the dark theme">
            <SegmentedControl label="Brand" items={seg(['default', 'blue', 'green', 'orange'])} value={['default', 'blue', 'green', 'orange'].includes(theme.brand) ? theme.brand : 'default'} onValueChange={(brand) => set({ brand })} />
          </Row>
        </div>
        <div className="ov-actions">
          <Button variant="secondary" label="Reset" onClick={() => setTheme({ ...START })} />
        </div>
      </section>
      <section className="ov-section">
        <h2 className="ov-h2">Preview</h2>
        <div className="ov-mode">
          <div className="ov-row">
            <Button variant="primary" label="Primary" />
            <Button variant="secondary" label="Secondary" />
            <Button variant="ghost" label="Ghost" />
            <Badge variant="primary" label="Badge" />
            <Badge label="Secondary" />
          </div>
          <div className="ov-row">
            <div style={{ width: 240 }}><TextField label="Search" defaultValue="" /></div>
            <SegmentedControl label="Range" items={seg(['day', 'week', 'month'])} defaultValue="week" />
          </div>
          <Tabs defaultValue="a">
            <TabList label="Sections"><Tab value="a">Overview</Tab><Tab value="b">Activity</Tab><Tab value="c">Settings</Tab></TabList>
          </Tabs>
          <Card variant="surface" padding={4}><span className="ov-note">A card with a surface</span></Card>
        </div>
      </section>
    </>
  );
}
