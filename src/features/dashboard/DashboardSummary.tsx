import { SummaryCard } from '../../components/SummaryCard';
import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type { Currency } from '../../types/currency';
import type {
  BudgetPeriod,
  BudgetPeriodMode,
} from '../../utils/budgetPeriod';
import { convertCurrency, formatMoney } from '../../utils/currency';
import { formatDateRange } from '../../utils/date';
import type { DashboardSummaryData } from './types';

type DashboardSummaryProps = {
  data: DashboardSummaryData;
  displayCurrency: Currency;
  exchangeRates: ExchangeRatesToBYN;
  period: BudgetPeriod | null;
  periodMode: BudgetPeriodMode;
};

function getPeriodLabel(
  period: BudgetPeriod | null,
  periodMode: BudgetPeriodMode
): string {
  if (periodMode === 'allTime') {
    return 'Все время';
  }

  if (!period) {
    return '';
  }

  if (periodMode === 'lastMonth') {
    return `Последний месяц: ${formatDateRange(
      period.startDate,
      period.endDate
    )}`;
  }

  if (periodMode === 'currentMonth') {
    return `Текущий месяц: ${formatDateRange(
      period.startDate,
      period.endDate
    )}`;
  }

  if (periodMode === 'previousMonth') {
    return `Прошлый месяц: ${formatDateRange(
      period.startDate,
      period.endDate
    )}`;
  }

  return `Период: ${formatDateRange(period.startDate, period.endDate)}`;
}

export function DashboardSummary({
  data,
  displayCurrency,
  exchangeRates,
  period,
  periodMode,
}: DashboardSummaryProps) {
  return (
    <section>
      <div className="section-header">
        <div>
          <h2>Текущий бюджет</h2>
          <p className="section-subtitle">
            {getPeriodLabel(period, periodMode)}
          </p>
        </div>
      </div>

      <div className="summary-grid">
        <SummaryCard
          title="Баланс"
          value={formatMoney(
            convertCurrency(data.balance, 'BYN', displayCurrency, exchangeRates),
            displayCurrency
          )}
        />

        <SummaryCard
          title="Доходы"
          value={formatMoney(
            convertCurrency(
              data.totalIncome,
              'BYN',
              displayCurrency,
              exchangeRates
            ),
            displayCurrency
          )}
        />

        <SummaryCard
          title="Расходы"
          value={formatMoney(
            convertCurrency(
              data.totalExpenses,
              'BYN',
              displayCurrency,
              exchangeRates
            ),
            displayCurrency
          )}
        />

        <SummaryCard
          title="Средний расход в день"
          value={formatMoney(
            convertCurrency(
              data.averageDailyExpense,
              'BYN',
              displayCurrency,
              exchangeRates
            ),
            displayCurrency
          )}
        />
      </div>
    </section>
  );
}