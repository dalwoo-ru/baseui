// The components of the project: what each one guarantees by itself.
import { describe, expect, test, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductTile } from '../components/producttile.jsx';
import { OptionPicker } from '../components/optionpicker.jsx';

describe('ProductTile', () => {
  test('shows the name and the price, writes "from", and opens on a press', async () => {
    const onClick = vi.fn();
    render(<ProductTile name="Пепперони" price={339} from onClick={onClick} />);
    const tile = screen.getByRole('button', { name: /Пепперони/ });
    expect(tile).toHaveTextContent(/от 339\s₽/);
    await userEvent.click(tile);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  test('a mark is shown, a color makes the card colored, no picture shows the fallback', () => {
    render(<ProductTile name="Том ям" price={369} badge="суперцена" hero="#0050a5" />);
    expect(screen.getByText('суперцена')).toBeInTheDocument();
    const tile = screen.getByRole('button', { name: /Том ям/ });
    expect(tile.className).toContain('dd-tile--hero');
    expect(tile.querySelector('img')).toBeNull();
  });
  test('a product without a price shows none', () => {
    render(<ProductTile name="Мерч" />);
    expect(screen.getByRole('button', { name: 'Мерч' }).querySelector('.dd-tile__price')).toBeNull();
  });
});

describe('OptionPicker', () => {
  test('reports the chosen option', async () => {
    const onValueChange = vi.fn();
    render(<OptionPicker label="Размер" options={[{ value: '25', label: '25 см' }, { value: '30', label: '30 см' }]} value="25" onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('radio', { name: '30 см' }));
    expect(onValueChange).toHaveBeenCalledWith('30', expect.anything());
  });
});
