export type Balance = {
  currency: string;
  accountBalance: number;
};

export function isBalance(value: unknown): value is Balance {
  const balance = value as Partial<Balance> | null | undefined;
  return (
    typeof balance?.currency === 'string' &&
    // Intl lanza una excepción con códigos de moneda mal formados.
    /^[A-Z]{3}$/.test(balance.currency) &&
    Number.isFinite(balance.accountBalance)
  );
}
