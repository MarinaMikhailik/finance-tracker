import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { Currency } from '../../types/currency';
import { formatMoney } from '../../utils/currency';
import { formatMonth } from '../../utils/month';
import type { MonthlySavingStat } from './savingsCalculations';

type SavingsMonthlyChartProps = {
  monthlyStats: MonthlySavingStat[];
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

export function SavingsMonthlyChart({
  monthlyStats,
  displayCurrency,
}: SavingsMonthlyChartProps) {
  const chartData = monthlyStats.map((stat) => ({
    month: formatMonth(stat.month),
    deposited: Number(stat.deposited.toFixed(2)),
    withdrawn: Number(stat.withdrawn.toFixed(2)),
    net: Number(stat.net.toFixed(2)),
  }));

  function formatTooltipValue(value: unknown) {
    if (typeof value !== 'number' && typeof value !== 'string') {
      return '';
    }

    return formatMoney(Number(value), displayCurrency);
  }

  if (chartData.length === 0) {
    return (
      <section className="chart-section">
        <h2>График сбережений по месяцам</h2>
        <div className="empty-state">Данных по сбережениям пока нет</div>
      </section>
    );
  }

  return (
    <section className="chart-section">
      <h2>График сбережений по месяцам</h2>

      <div className="chart-card">
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={chartData}
            margin={{
              top: 16,
              right: 24,
              bottom: 8,
              left: 8,
            }}
            barGap={8}
            barCategoryGap="24%"
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="month" />

            <YAxis width={48} tickFormatter={formatAxisValue} />

            <Tooltip formatter={formatTooltipValue} />

            <Legend />

            <Bar
              dataKey="deposited"
              name="Отложили"
              radius={[8, 8, 0, 0]}
            />

            <Bar
              dataKey="withdrawn"
              name="Забрали"
              radius={[8, 8, 0, 0]}
            />

            <Bar
              dataKey="net"
              name="Итог месяца"
              radius={[8, 8, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}