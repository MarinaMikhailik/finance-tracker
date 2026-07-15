import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { Currency } from '../../types/currency';
import { formatMoney } from '../../utils/currency';
import type { CategoryExpenseStat } from './categoryAnalytics';

type ExpensesByCategoryChartProps = {
  data: CategoryExpenseStat[];
  displayCurrency: Currency;
};

function formatAxisValue(value: number | string): string {
  const numericValue = Number(value);

  if (Number.isNaN(numericValue)) {
    return '';
  }

  if (Math.abs(numericValue) >= 1000) {
    return `${Math.round(numericValue / 1000)}k`;
  }

  return String(Math.round(numericValue));
}

export function ExpensesByCategoryChart({
  data,
  displayCurrency,
}: ExpensesByCategoryChartProps) {
  function formatTooltipValue(value: unknown) {
    if (typeof value !== 'number' && typeof value !== 'string') {
      return '';
    }

    return formatMoney(Number(value), displayCurrency);
  }

  if (data.length === 0) {
    return (
      <section className="chart-section">
        <h2>Расходы по категориям</h2>
        <div className="empty-state">За выбранный период расходов пока нет</div>
      </section>
    );
  }

  return (
    <section className="chart-section">
      <h2>Расходы по категориям</h2>

      <div className="chart-card">
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={data}
            margin={{
              top: 16,
              right: 24,
              bottom: 8,
              left: 8,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="category" />

            <YAxis
              width={48}
              tickFormatter={formatAxisValue}
            />

            <Tooltip formatter={formatTooltipValue} />

            <Bar
              dataKey="amount"
              name="Расходы"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}