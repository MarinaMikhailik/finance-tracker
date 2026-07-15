import { SummaryCard } from '../../components/SummaryCard';
import type { Currency } from '../../types/currency';
import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type { SavingTransaction } from '../../types/saving';
import type { BudgetPeriod } from '../../utils/budgetPeriod';
import { formatMoney } from '../../utils/currency';
import { formatDateRange } from '../../utils/date';
import { formatMonth } from '../../utils/month';

import {
  getBestSavingMonth,
  getSavingsBalanceWithInitialBalance,
  getTotalDeposited,
  getTotalWithdrawn,
  getWorstSavingMonth,
  type MonthlySavingStat,
} from './savingsCalculations'
import type { InitialBalance } from '../../types/initialBalance';

type SavingsSummaryProps = {
  transactions: SavingTransaction[];
  periodTransactions: SavingTransaction[];
  monthlyStats: MonthlySavingStat[];
  displayCurrency: Currency;
  exchangeRates: ExchangeRatesToBYN;
  initialSavingsBalance: InitialBalance;
  period: BudgetPeriod;
};

export function SavingsSummary({
  transactions,
  periodTransactions,
  monthlyStats,
  displayCurrency,
  exchangeRates,
  initialSavingsBalance,
  period,
}: SavingsSummaryProps) {
const balance = getSavingsBalanceWithInitialBalance(
  transactions,
  initialSavingsBalance,
  displayCurrency,
  exchangeRates
);

const depositedForPeriod = getTotalDeposited(
  periodTransactions,
  displayCurrency,
  exchangeRates
);

const withdrawnForPeriod = getTotalWithdrawn(
  periodTransactions,
  displayCurrency,
  exchangeRates
);

  const bestMonth = getBestSavingMonth(monthlyStats);
  const worstMonth = getWorstSavingMonth(monthlyStats);

  return (
    <section className="savings-section">
      <div className="section-header section-header-centered">
        <div>
          <h2>Сбережения</h2>
          <p className="section-subtitle">
            Последний месяц: {formatDateRange(period.startDate, period.endDate)}
          </p>
        </div>
      </div>

      <div className="summary-grid savings-summary-grid">
        <SummaryCard
          title="Остаток"
          value={formatMoney(balance, displayCurrency)}
        />

        <SummaryCard
          title="Отложили за месяц"
          value={formatMoney(depositedForPeriod, displayCurrency)}
        />

        <SummaryCard
          title="Забрали за месяц"
          value={formatMoney(withdrawnForPeriod, displayCurrency)}
        />
      </div>

      <div className="summary-grid savings-months-grid">
        <SummaryCard
          title="Лучший месяц"
          value={
            bestMonth
              ? `${formatMonth(bestMonth.month)}: ${formatMoney(
                  bestMonth.net,
                  displayCurrency
                )}`
              : 'Нет данных'
          }
        />

        <SummaryCard
          title="Худший месяц"
          value={
            worstMonth
              ? `${formatMonth(worstMonth.month)}: ${formatMoney(
                  worstMonth.net,
                  displayCurrency
                )}`
              : 'Нет данных'
          }
        />
      </div>
    </section>
  );
}