export type Currency = 'BYN' | 'USD' | 'EUR' | 'RUB';

export const DEFAULT_BUDGET_CURRENCY: Currency = 'BYN';
export const DEFAULT_SAVINGS_CURRENCY: Currency = 'USD';

export const currencySymbols: Record<Currency, string> = {
  BYN: 'Br',
  USD: '$',
  EUR: '€',
  RUB: '₽',
};