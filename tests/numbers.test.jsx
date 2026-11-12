// The numbers: one format for the Number Input, the Slider and the Progress Bar; large steps; the committed value; an indeterminate bar.
import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NumberInput } from '../src/components/NumberInput.jsx';
import { Slider } from '../src/components/Slider.jsx';
import { ProgressBar } from '../src/components/ProgressBar.jsx';
import { formatNumber } from '../src/number-format.js';

const USD = { style: 'currency', currency: 'USD' };

describe('formatNumber', () => {
  test('writes a number as Intl does, and leaves it alone without a format', () => {
    expect(formatNumber(1234.5, USD, 'en-US')).toBe('$1,234.50');
    expect(formatNumber(0.25, { style: 'percent' }, 'en-US')).toBe('25%');
    expect(formatNumber(7)).toBe('7');
    expect(formatNumber('')).toBe('');
  });
});

describe('Number Input', () => {
  test('out of focus it is written with the format, in focus it is the plain number; a form gets the number', async () => {
    const user = userEvent.setup();
    const { container } = render(<form><NumberInput aria-label="Price" name="price" defaultValue={1200} format={USD} locale="en-US" /></form>);
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('$1,200.00');
    await user.click(input);
    expect(input).toHaveValue('1200');
    expect(container.querySelector('input[type=hidden][name=price]')).toHaveValue('1200');
  });
  test('Shift is a large step, Alt a small one, Page Up a large one; the sum is rounded', async () => {
    const user = userEvent.setup();
    render(<NumberInput aria-label="N" defaultValue={0.1} />);
    const input = screen.getByRole('textbox');
    await user.click(input);
    await user.keyboard('{Alt>}{ArrowUp}{ArrowUp}{/Alt}');
    expect(input).toHaveValue('0.3');
    await user.keyboard('{Shift>}{ArrowUp}{/Shift}');
    expect(input).toHaveValue('10.3');
    await user.keyboard('{PageDown}');
    expect(input).toHaveValue('0.3');
  });
  test('onValueCommitted is called when the change is done, not on every key', async () => {
    const user = userEvent.setup();
    const committed = vi.fn();
    const changed = vi.fn();
    render(<NumberInput aria-label="N" defaultValue={1} onValueChange={changed} onValueCommitted={committed} />);
    const input = screen.getByRole('textbox');
    await user.click(input);
    await user.keyboard('{ArrowUp}{ArrowUp}');
    expect(changed).toHaveBeenCalledTimes(2);
    expect(committed).not.toHaveBeenCalled();
    await user.tab();
    expect(committed).toHaveBeenCalledWith(3);
    await user.click(screen.getByRole('button', { name: 'Increase', hidden: true }));
    expect(committed).toHaveBeenLastCalledWith(4);
  });
});

describe('Slider', () => {
  test('the value is written with the format, and a large step is Shift with an arrow or Page Up', () => {
    render(<Slider label="Budget" showValue defaultValue={20} format={USD} locale="en-US" />);
    expect(screen.getByText('$20.00')).toBeInTheDocument();
    const input = screen.getByRole('slider');
    expect(input).toHaveAttribute('aria-valuetext', '$20.00');
    fireEvent.keyDown(input, { key: 'PageUp' });
    expect(screen.getByText('$30.00')).toBeInTheDocument();
    fireEvent.keyDown(input, { key: 'ArrowLeft', shiftKey: true });
    expect(screen.getByText('$20.00')).toBeInTheDocument();
  });
});

describe('Progress Bar', () => {
  test('min and max set the scale, the format writes the value, and a screen reader hears it', () => {
    render(<ProgressBar label="Storage" showValue value={3} min={0} max={12} format={{ style: 'unit', unit: 'gigabyte' }} locale="en-US" getAriaValueText={(text) => `${text} of 12`} />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '3');
    expect(bar).toHaveAttribute('aria-valuemax', '12');
    expect(bar).toHaveAttribute('aria-valuetext', '3 GB of 12');
    expect(bar.querySelector('.bui-progress__fill')).toHaveStyle({ width: '25%' });
    expect(screen.getByText('3 GB')).toBeInTheDocument();
  });
  test('without a value, or with null, it is indeterminate; at the max it is complete', () => {
    const { rerender } = render(<ProgressBar label="Loading" value={null} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('data-indeterminate');
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow');
    rerender(<ProgressBar label="Loading" value={100} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('data-complete');
  });
});

describe('NumberInput buttons', () => {
  test('the plus and minus change the value although the page gives no onValueCommitted', async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    render(<NumberInput aria-label="N" defaultValue={5} min={0} onValueChange={changed} />);
    await user.click(screen.getByRole('button', { name: 'Increase', hidden: true }));
    expect(screen.getByRole('textbox').value).toBe('6');
    await user.click(screen.getByRole('button', { name: 'Decrease', hidden: true }));
    expect(screen.getByRole('textbox').value).toBe('5');
    expect(changed).toHaveBeenCalledTimes(2);
  });
});
