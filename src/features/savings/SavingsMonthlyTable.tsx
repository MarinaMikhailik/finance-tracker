import type { Currency } from '../../types/currency';
import { formatMoney } from '../../utils/currency';
import { formatMonth } from '../../utils/month';
import type { MonthlySavingStat } from './savingsCalculations';

type SavingsMonthlyTableProps = {
  monthlyStats: MonthlySavingStat[];
  displayCurrency: Currency;
};

export function SavingsMonthlyTable({
  monthlyStats,
  displayCurrency,
}: SavingsMonthlyTableProps) {
  if (monthlyStats.length === 0) {
    return (
      <section className="transactions-section">
        <h2>По месяцам</h2>
        <div className="empty-state">Данных по сбережениям пока нет</div>
      </section>
    );
  }

  return (
    <section className="transactions-section">
      <h2>По месяцам</h2>

      <div className="table-wrapper">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Месяц</th>
              <th>Отложили</th>
              <th>Забрали</th>
              <th>Итог месяца</th>
            </tr>
          </thead>

          <tbody>
            {monthlyStats.map((stat) => (
              <tr key={stat.month}>
                <td>{formatMonth(stat.month)}</td>
                <td>{formatMoney(stat.deposited, displayCurrency)}</td>
                <td>{formatMoney(stat.withdrawn, displayCurrency)}</td>
                <td>{formatMoney(stat.net, displayCurrency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}