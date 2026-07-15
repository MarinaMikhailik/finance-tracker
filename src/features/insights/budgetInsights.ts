import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type { Currency } from '../../types/currency';
import type { Transaction } from '../../types/transaction';
import { convertCurrency, formatMoney } from '../../utils/currency';

export type BudgetInsight = {
  id: string;
  title: string;
  description: string;
};

function getAmountInDisplayCurrency(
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

export function getBudgetInsights(
  transactions: Transaction[],
  displayCurrency: Currency,
  exchangeRates: ExchangeRatesToBYN
): BudgetInsight[] {
  const insights: BudgetInsight[] = [];

  const incomeTransactions = transactions.filter(
    (transaction) => transaction.type === 'income'
  );

  const expenseTransactions = transactions.filter(
    (transaction) => transaction.type === 'expense'
  );

  const totalIncome = incomeTransactions.reduce(
    (sum, transaction) =>
      sum + getAmountInDisplayCurrency(transaction, displayCurrency, exchangeRates),
    0
  );

  const totalExpenses = expenseTransactions.reduce(
    (sum, transaction) =>
      sum + getAmountInDisplayCurrency(transaction, displayCurrency, exchangeRates),
    0
  );

  if (transactions.length === 0) {
    return [
      {
        id: 'empty',
        title: 'Пока нет данных',
        description:
          'Добавьте доходы и расходы за выбранный период, чтобы увидеть инсайты.',
      },
    ];
  }

  if (expenseTransactions.length === 0) {
    insights.push({
      id: 'no-expenses',
      title: 'Расходов нет',
      description:
        'За выбранный период пока нет расходов. Это хороший знак для бюджета.',
    });
  }

  if (incomeTransactions.length === 0) {
    insights.push({
      id: 'no-income',
      title: 'Доходов нет',
      description:
        'За выбранный период нет доходов. Баланс может быть отрицательным, если есть расходы.',
    });
  }

  if (totalIncome > 0 && totalExpenses > 0) {
    const expenseShare = (totalExpenses / totalIncome) * 100;

    insights.push({
      id: 'expense-share',
      title: 'Доля расходов',
      description: `Расходы составляют ${expenseShare.toFixed(
        0
      )}% от доходов за выбранный период.`,
    });
  }

  if (totalExpenses > totalIncome && totalIncome > 0) {
    insights.push({
      id: 'negative-balance-warning',
      title: 'Расходы выше доходов',
      description: `Расходы превышают доходы на ${formatMoney(
        totalExpenses - totalIncome,
        displayCurrency
      )}.`,
    });
  }

  if (expenseTransactions.length > 0) {
    const expensesByCategory: Record<string, number> = {};

    expenseTransactions.forEach((transaction) => {
      const amount = getAmountInDisplayCurrency(
        transaction,
        displayCurrency,
        exchangeRates
      );

      expensesByCategory[transaction.category] =
        (expensesByCategory[transaction.category] || 0) + amount;
    });

    const topCategory = Object.entries(expensesByCategory).sort(
      (a, b) => b[1] - a[1]
    )[0];

    if (topCategory) {
      const [category, amount] = topCategory;
      const share = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;

      insights.push({
        id: 'top-category',
        title: 'Самая затратная категория',
        description: `Больше всего потрачено на категорию “${category}” — ${formatMoney(
          amount,
          displayCurrency
        )}, это ${share.toFixed(0)}% всех расходов.`,
      });
    }

    const biggestExpense = expenseTransactions.reduce((biggest, current) => {
      const biggestAmount = getAmountInDisplayCurrency(
        biggest,
        displayCurrency,
        exchangeRates
      );

      const currentAmount = getAmountInDisplayCurrency(
        current,
        displayCurrency,
        exchangeRates
      );

      return currentAmount > biggestAmount ? current : biggest;
    });

    const biggestExpenseAmount = getAmountInDisplayCurrency(
      biggestExpense,
      displayCurrency,
      exchangeRates
    );

    insights.push({
      id: 'biggest-expense',
      title: 'Самая крупная трата',
      description: `Самая крупная трата — ${formatMoney(
        biggestExpenseAmount,
        displayCurrency
      )}, категория “${biggestExpense.category}”.`,
    });

    const uniqueExpenseDays = new Set(
      expenseTransactions.map((transaction) => transaction.date)
    );

    if (uniqueExpenseDays.size > 0) {
      const averageDailyExpense = totalExpenses / uniqueExpenseDays.size;

      insights.push({
        id: 'average-daily-expense',
        title: 'Средний расход в день',
        description: `В среднем вы тратили ${formatMoney(
          averageDailyExpense,
          displayCurrency
        )} в день, когда были расходы.`,
      });
    }
  }

  return insights.slice(0, 5);
}