import type { ReactNode } from 'react';

export interface ProductTileProps {
  name: string;
  /** In rubles */
  price?: number | null;
  /** Writes "from" before the price */
  from?: boolean;
  image?: string;
  /** The text of the mark over the picture */
  badge?: string;
  /** The color of a colored card */
  hero?: string;
  onClick?: () => void;
}
export function ProductTile(props: ProductTileProps): ReactNode;

export interface OptionPickerProps {
  label: string;
  options: Array<{ value: string; label: string }>;
  value?: string;
  onValueChange?: (value: string) => void;
}
export function OptionPicker(props: OptionPickerProps): ReactNode;

/** `1 495 ₽` */
export function money(n: number | null | undefined): string;
