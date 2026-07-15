import { SummaryCard } from '../../components/SummaryCard';
import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type { Currency } from '../../types/currency';
import { convertCurrency, formatMoney } from '../../utils/currency';

type BudgetBalanceCardProps = {
  balance: number;
  displayCurrency: Currency;
  exchangeRates: ExchangeRatesToBYN;
};

export function BudgetBalanceCard({
  balance,
  displayCurrency,
  exchangeRates,
}: BudgetBalanceCardProps) {
  return (
    <section className="balance-section">
      <div className="summary-grid balance-grid">
        <SummaryCard
          title="Общий баланс"
          value={formatMoney(
            convertCurrency(balance, 'BYN', displayCurrency, exchangeRates),
            displayCurrency
          )}
        />
      </div>
    </section>
  );
}