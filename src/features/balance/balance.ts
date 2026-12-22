import { isCurrencyCode } from '@/utils/currency';

export type Balance = {
  currency: string;
  accountBalance: number;
};

export function isBalance(value: unknown): value is Balance {
  const balance = value as Partial<Balance> | null | undefined;
  return isCurrencyCode(balance?.currency) && Number.isFinite(balance?.accountBalance);
}
