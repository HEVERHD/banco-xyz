import { formatCurrency } from '@/utils/currency';

import { TextField } from './TextField';

// Mantiene los centavos muy por debajo del límite de precisión de un number.
const MAX_DIGITS = 11;

type Props = {
  label: string;
  /** En centavos, para que el valor digitado sea siempre un entero exacto. */
  cents: number;
  currency: string;
  onChange: (cents: number) => void;
  error?: string;
};

export function AmountField({ label, cents, currency, onChange, error }: Props) {
  return (
    <TextField
      label={label}
      value={cents === 0 ? '' : formatCurrency(cents / 100, currency)}
      onChangeText={(text) => onChange(parseCents(text))}
      error={error}
      placeholder={formatCurrency(0, currency)}
      keyboardType="number-pad"
    />
  );
}

/** Los dígitos entran por la derecha: "5" es R$ 0,05 y "500" es R$ 5,00. */
export function parseCents(text: string): number {
  return Number(text.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_DIGITS));
}
