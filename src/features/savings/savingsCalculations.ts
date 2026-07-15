import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type { Currency } from '../../types/currency';
import type { SavingTransaction } from '../../types/saving';
import { convertCurrency } from '../../utils/currency';
import type { InitialBalance } from '../../types/initialBalance';

export type MonthlySavingStat = {
  month: string;
  deposited: number;
  withdrawn: number;
  net: number;
};

function getSavingAmountInCurrency(
  transaction: SavingTransaction,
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

export function getTotalDeposited(
  transactions: SavingTransaction[],
  displayCurrency: Currency,
  exchangeRates: ExchangeRatesToBYN
): number {
  return transactions
    .filter((transaction) => transaction.type === 'deposit')
    .reduce(
      (sum, transaction) =>
        sum +
        getSavingAmountInCurrency(
          transaction,
          displayCurrency,
          exchangeRates
        ),
      0
    );
}

export function getTotalWithdrawn(
  transactions: SavingTransaction[],
  displayCurrency: Currency,
  exchangeRates: ExchangeRatesToBYN
): number {
  return transactions
    .filter((transaction) => transaction.type === 'withdrawal')
    .reduce(
      (sum, transaction) =>
        sum +
        getSavingAmountInCurrency(
          transaction,
          displayCurrency,
          exchangeRates
        ),
      0
    );
}

export function getSavingsBalance(
  transactions: SavingTransaction[],
  displayCurrency: Currency,
  exchangeRates: ExchangeRatesToBYN
): number {
  return (
    getTotalDeposited(transactions, displayCurrency, exchangeRates) -
    getTotalWithdrawn(transactions, displayCurrency, exchangeRates)
  );
}

export function getMonthlySavingStats(
  transactions: SavingTransaction[],
  displayCurrency: Currency,
  exchangeRates: ExchangeRatesToBYN
): MonthlySavingStat[] {
  const statsByMonth: Record<string, MonthlySavingStat> = {};

  transactions.forEach((transaction) => {
    const month = transaction.date.slice(0, 7);

    const amount = getSavingAmountInCurrency(
      transaction,
      displayCurrency,
      exchangeRates
    );

    if (!statsByMonth[month]) {
      statsByMonth[month] = {
        month,
        deposited: 0,
        withdrawn: 0,
        net: 0,
      };
    }

    if (transaction.type === 'deposit') {
      statsByMonth[month].deposited += amount;
      statsByMonth[month].net += amount;
    } else {
      statsByMonth[month].withdrawn += amount;
      statsByMonth[month].net -= amount;
    }
  });

  return Object.values(statsByMonth)
    .map((stat) => ({
      ...stat,
      deposited: Number(stat.deposited.toFixed(2)),
      withdrawn: Number(stat.withdrawn.toFixed(2)),
      net: Number(stat.net.toFixed(2)),
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
}

export function getBestSavingMonth(
  monthlyStats: MonthlySavingStat[]
): MonthlySavingStat | null {
  if (monthlyStats.length === 0) {
    return null;
  }

  return monthlyStats.reduce((bestMonth, currentMonth) =>
    currentMonth.net > bestMonth.net ? currentMonth : bestMonth
  );
}

export function getWorstSavingMonth(
  monthlyStats: MonthlySavingStat[]
): MonthlySavingStat | null {
  if (monthlyStats.length === 0) {
    return null;
  }

  return monthlyStats.reduce((worstMonth, currentMonth) =>
    currentMonth.net < worstMonth.net ? currentMonth : worstMonth
  );
}


export function getSavingsBalanceWithInitialBalance(
  transactions: SavingTransaction[],
  initialBalance: InitialBalance,
  displayCurrency: Currency,
  exchangeRates: ExchangeRatesToBYN
): number {
  const initialBalanceInDisplayCurrency = convertCurrency(
    initialBalance.amount,
    initialBalance.currency,
    displayCurrency,
    exchangeRates
  );

  return (
    initialBalanceInDisplayCurrency +
    getSavingsBalance(transactions, displayCurrency, exchangeRates)
  );
}