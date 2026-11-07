// The settings of a theme are one list, and the places that show them say what the components say: the values of the shape are the values of the `shape` of the components,
// every setting of the theme has a line in its documentation, and the options of a documented setting are the options of the code.
import { describe, expect, test } from 'vitest';
import { literalsOf } from '../site/controls-docs.js';
import { DEFAULT, PRESETS, PRESET_OPTIONS, SHAPE_OPTIONS, MOTION_OPTIONS, ICON_SET_OPTIONS, BRAND_OPTIONS } from '../site/theme.js';
import { Button } from '../src/components/Button.jsx';
import { Badge } from '../src/components/Badge.jsx';
import { SegmentedControl } from '../src/components/SegmentedControl.jsx';
import { Switch } from '../src/components/Switch.jsx';
import { Avatar } from '../src/components/Avatar.jsx';
import ThemeSettings from '../src/theming/ThemeSettings.stories.jsx';

const literals = (component, prop) => literalsOf(component.__docgenInfo.props[prop].tsType.raw);

describe('theme settings', () => {
  test('the shapes of the theme are the shapes of the components', () => {
    for (const [name, c] of Object.entries({ Button, Badge, SegmentedControl, Switch })) expect([name, literals(c, 'shape')]).toEqual([name, SHAPE_OPTIONS]);
    // an avatar has one more: square
    expect(literals(Avatar, 'shape')).toEqual(expect.arrayContaining(SHAPE_OPTIONS));
  });
  test('every setting of the default theme is documented, and its options are the options of the code', () => {
    const docs = ThemeSettings.component.__docgenInfo.props;
    for (const key of Object.keys(DEFAULT)) expect([key, key in docs]).toEqual([key, true]);
    expect(literals(ThemeSettings.component, 'shape')).toEqual(SHAPE_OPTIONS);
    expect(literals(ThemeSettings.component, 'motion')).toEqual(MOTION_OPTIONS);
    expect(literals(ThemeSettings.component, 'iconSet')).toEqual(ICON_SET_OPTIONS);
    expect(literals(ThemeSettings.component, 'brand')).toEqual(BRAND_OPTIONS);
    expect(literals(ThemeSettings.component, 'preset')).toEqual(PRESET_OPTIONS);
  });
  test('the presets use only values that exist', () => {
    for (const [name, p] of Object.entries(PRESETS)) {
      expect([name, SHAPE_OPTIONS.includes(p.shape)]).toEqual([name, true]);
      expect([name, MOTION_OPTIONS.includes(p.motion)]).toEqual([name, true]);
      expect([name, BRAND_OPTIONS.includes(p.brand)]).toEqual([name, true]);
    }
  });
});
