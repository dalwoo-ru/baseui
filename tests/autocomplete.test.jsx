// The Autocomplete Input (free text with suggestions) and the Combobox Input (a choice that is always one of the options).
import { describe, test, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AutocompleteInput } from '../src/components/AutocompleteInput.jsx';
import { ComboboxInput } from '../src/components/ComboboxInput.jsx';

const CITIES = ['Berlin', 'Bern', 'Paris'];

describe('Autocomplete Input', () => {
  test('it suggests as the person types, filters, and takes a suggestion into the text', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<AutocompleteInput label="City" options={CITIES} onValueChange={onValueChange} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'Ber');
    expect(await screen.findByRole('option', { name: 'Berlin' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Paris' })).toBeNull();
    await user.click(screen.getByRole('option', { name: 'Bern' }));
    expect(input).toHaveValue('Bern');
    expect(onValueChange).toHaveBeenLastCalledWith('Bern', expect.anything());
  });
  test('the text can be anything, not one of the options', async () => {
    const user = userEvent.setup();
    render(<AutocompleteInput label="City" options={CITIES} />);
    const input = screen.getByRole('combobox');
    await user.type(input, 'Atlantis');
    await user.tab();
    expect(input).toHaveValue('Atlantis');
  });
  test('it says what to write when nothing matches, and that it is searching', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<AutocompleteInput label="City" options={CITIES} emptyText="No city" />);
    await user.type(screen.getByRole('combobox'), 'zz');
    expect(await screen.findByText('No city')).toBeInTheDocument();
    rerender(<AutocompleteInput label="City" options={CITIES} emptyText="No city" searching searchingText="Looking" />);
    expect(await screen.findByText('Looking')).toBeInTheDocument();
  });
  test('filter={null} shows the options as they are', async () => {
    const user = userEvent.setup();
    render(<AutocompleteInput label="City" options={CITIES} filter={null} />);
    await user.type(screen.getByRole('combobox'), 'zz');
    expect(await screen.findAllByRole('option')).toHaveLength(3);
  });
});

describe('Combobox Input', () => {
  test('the value is one of the options', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ComboboxInput label="Team" options={[{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }]} onValueChange={onValueChange} />);
    await user.click(screen.getByRole('combobox'));
    await user.click(await screen.findByRole('option', { name: 'Beta' }));
    expect(onValueChange).toHaveBeenCalledWith('b', expect.anything());
  });
});
