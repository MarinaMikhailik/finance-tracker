import type { ExchangeRatesToBYN } from '../data/exchangeRates';
import { defaultExchangeRatesToBYN } from '../data/exchangeRates';
import type { Currency } from '../types/currency';

export function convertToBYN(
  amount: number,
  currency: Currency,
  exchangeRates: ExchangeRatesToBYN = defaultExchangeRatesToBYN
): number {
  return amount * exchangeRates[currency];
}

export function convertFromBYN(
  amountInBYN: number,
  targetCurrency: Currency,
  exchangeRates: ExchangeRatesToBYN = defaultExchangeRatesToBYN
): number {
  return amountInBYN / exchangeRates[targetCurrency];
}

export function convertCurrency(
  amount: number,
  fromCurrency: Currency,
  toCurrency: Currency,
  exchangeRates: ExchangeRatesToBYN = defaultExchangeRatesToBYN
): number {
  if (fromCurrency === toCurrency) {
    return amount;
  }

  const amountInBYN = convertToBYN(amount, fromCurrency, exchangeRates);

  return convertFromBYN(amountInBYN, toCurrency, exchangeRates);
}

export function formatMoney(amount: number, currency: Currency = 'BYN'): string {
  return new Intl.NumberFormat('ru-BY', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}