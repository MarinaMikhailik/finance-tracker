import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type { SavingTransaction } from '../../types/saving';
import { convertCurrency } from '../../utils/currency';

export function getSixMonthAverage(
  transactions: SavingTransaction[],
  exchangeRates: ExchangeRatesToBYN,
  today = new Date()
): number {
  const monthKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  const start = monthKey(new Date(today.getFullYear(), today.getMonth() - 6, 1));
  const end = monthKey(today);
  const net = transactions.reduce((sum, transaction) => {
    const month = transaction.date.slice(0, 7);
    if (month < start || month >= end) return sum;
    const amount = convertCurrency(transaction.amount, transaction.currency, 'USD', exchangeRates);
    return sum + (transaction.type === 'deposit' ? amount : -amount);
  }, 0);
  return net / 6;
}

export function getGoalProgress(balance: number, target: number, monthly: number, plannedExpense = 0) {
  const required = target + plannedExpense;
  const remaining = Math.max(0, Math.round((required - balance) * 100) / 100);
  return {
    remaining,
    percent: required > 0 ? Math.max(0, balance / required * 100) : 0,
    months: remaining === 0 ? 0 : monthly > 0 ? Math.ceil(remaining / monthly) : null,
  };
}

export function projectSavings(balance: number, monthly: number, months: number, plannedExpense = 0) {
  return Math.round((balance + monthly * months - plannedExpense) * 100) / 100;
}
