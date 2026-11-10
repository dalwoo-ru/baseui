// A choice of one of a few options with a label over it: the size and the dough of a pizza. The Segmented Control of baseui with its label as a heading of the group.
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';

/** `options`: [{ value, label }]; the value is the string of the chosen one. */
export function OptionPicker({ label, options, value, onValueChange }) {
  return (
    <div className="dd-picker">
      <SegmentedControl label={label} fullWidth shape="full" options={options} value={value} onValueChange={onValueChange} />
    </div>
  );
}
