import type { Currency } from '../types/currency';

export type ExchangeRatesToBYN = Record<Currency, number>;

export const defaultExchangeRatesToBYN: ExchangeRatesToBYN = {
  BYN: 1,
  USD: 2.86,
  EUR: 3.33,
  RUB: 0.0366,
};