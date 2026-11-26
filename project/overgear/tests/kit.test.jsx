// The kit components of Overgear (components/kit.jsx): what each one guarantees by itself.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test } from 'vitest';
import { Callout, Mark, Quantity, SellerBlock, OfferCard, CALLOUT_TONES, MARK_TONES } from '../components/kit.jsx';

const TIERS = [{ quantity: 100, rate: 5 }, { quantity: 500, rate: 10 }];

describe('Callout and Mark', () => {
  test('a callout is a note with its tone, title and text', () => {
    for (const tone of CALLOUT_TONES) {
      const { unmount } = render(<Callout tone={tone} title="Title">Text</Callout>);
      expect(screen.getByRole('note')).toHaveAttribute('data-tone', tone);
      unmount();
    }
    render(<Callout title="Heads up">Details</Callout>);
    expect(screen.getByText('Heads up')).toBeInTheDocument();
  });
  test('a mark carries its tone', () => {
    for (const tone of MARK_TONES) {
      const { container, unmount } = render(<Mark tone={tone}>x</Mark>);
      expect(container.firstChild).toHaveAttribute('data-tone', tone);
      unmount();
    }
  });
});

describe('Quantity', () => {
  test('it says what the next tier gives, and the discount once a tier is reached', () => {
    const { rerender } = render(<Quantity value={50} onValueChange={() => {}} min={1} max={1000} unit="gold" tiers={TIERS} />);
    expect(screen.getByText(/Order 100 gold to save 5%/)).toBeInTheDocument();
    rerender(<Quantity value={500} onValueChange={() => {}} min={1} max={1000} unit="gold" tiers={TIERS} />);
    expect(screen.getByText('Best price: you save 10%')).toBeInTheDocument();
    expect(screen.getByText('−10%')).toBeInTheDocument();
  });
  test('a preset sets its amount and is pressed while it is the value', async () => {
    const seen = [];
    render(<Quantity value={100} onValueChange={(v) => seen.push(v)} min={1} max={1000} presets={[100, 500]} />);
    expect(screen.getByRole('button', { name: '100' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: '500' }));
    expect(seen).toEqual([500]);
  });
});

describe('Offer', () => {
  test('the seller shows its rating and sales, and the offer shows its price and action', () => {
    render(<OfferCard price="$1.80" per="per 1,000 gold" attributes={[{ title: 'Firemaw', description: 'EU' }]} seller={{ nick: 'GoldKnight', online: true, rating: 4.9, sales: 12480 }} action={<button type="button">Buy</button>} />);
    expect(screen.getByText('$1.80')).toBeInTheDocument();
    expect(screen.getByText('GoldKnight')).toBeInTheDocument();
    expect(screen.getByText(/12,480 sales/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Buy' })).toBeInTheDocument();
  });
  test('a lone seller block', () => {
    render(<SellerBlock seller={{ nick: 'Quiet', online: false, rating: 4.1, sales: 12 }} />);
    expect(screen.getByText('Quiet')).toBeInTheDocument();
  });
});
