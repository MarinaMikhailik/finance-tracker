import type { ExchangeRatesToBYN } from '../data/exchangeRates';
import type { InitialBalance } from '../types/initialBalance';
import type { Currency } from '../types/currency';
import type { Transaction } from '../types/transaction';
import { convertCurrency, convertToBYN } from './currency';

export function getTransactionAmountInBYN(
  transaction: Transaction,
  exchangeRates: ExchangeRatesToBYN
): number {
  return convertToBYN(
    transaction.amount,
    transaction.currency,
    exchangeRates
  );
}

export function getTransactionAmountInCurrency(
  transaction: Transaction,
  displayCurrency: Currency,
  exchangeRates: ExchangeRatesToBYN
): number {
  return convertCurrency(
    transaction.amount,
    transaction.currency,
    displayCurrency,
    exchangeRates
  );
}

export function getTotalIncome(
  transactions: Transaction[],
  exchangeRates: ExchangeRatesToBYN
): number {
  return transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce(
      (sum, transaction) =>
        sum + getTransactionAmountInBYN(transaction, exchangeRates),
      0
    );
}

export function getTotalExpenses(
  transactions: Transaction[],
  exchangeRates: ExchangeRatesToBYN
): number {
  return transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce(
      (sum, transaction) =>
        sum + getTransactionAmountInBYN(transaction, exchangeRates),
      0
    );
}

export function getBalance(
  transactions: Transaction[],
  exchangeRates: ExchangeRatesToBYN
): number {
  return (
    getTotalIncome(transactions, exchangeRates) -
    getTotalExpenses(transactions, exchangeRates)
  );
}

export function getBalanceWithInitialBalance(
  transactions: Transaction[],
  initialBalance: InitialBalance,
  exchangeRates: ExchangeRatesToBYN
): number {
  const initialBalanceInBYN = convertToBYN(
    initialBalance.amount,
    initialBalance.currency,
    exchangeRates
  );

  return initialBalanceInBYN + getBalance(transactions, exchangeRates);
}

export function getAverageDailyExpense(
  transactions: Transaction[],
  exchangeRates: ExchangeRatesToBYN
): number {
  const expenses = transactions.filter(
    (transaction) => transaction.type === 'expense'
  );

  if (expenses.length === 0) {
    return 0;
  }

  const totalExpenses = expenses.reduce(
    (sum, transaction) =>
      sum + getTransactionAmountInBYN(transaction, exchangeRates),
    0
  );

  const uniqueExpenseDays = new Set(
    expenses.map((transaction) => transaction.date)
  );

  return totalExpenses / uniqueExpenseDays.size;
}