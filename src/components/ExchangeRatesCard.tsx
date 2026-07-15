import type { ExchangeRatesToBYN } from '../data/exchangeRates';
import { formatMoney } from '../utils/currency';

type ExchangeRatesCardProps = {
  exchangeRates: ExchangeRatesToBYN;
  updatedAt: string;
  isLoading: boolean;
  error: string;
  onRefreshRates: () => void;
};

export function ExchangeRatesCard({
  exchangeRates,
  updatedAt,
  isLoading,
  error,
  onRefreshRates,
}: ExchangeRatesCardProps) {
  return (
    <section className="settings-card exchange-rates-card">
      <div>
        <h3>Текущие курсы валют</h3>

        <p>
          Курсы используются для пересчёта операций и сбережений между валютами.
        </p>

        {updatedAt && (
          <p className="settings-muted">
            Последнее обновление: {updatedAt}
          </p>
        )}

        {error && <p className="settings-error">{error}</p>}
      </div>

      <div className="exchange-rates-content">
        <div className="exchange-rates-list">
          <div className="exchange-rate-row">
            <span>1 USD</span>
            <strong>{formatMoney(exchangeRates.USD, 'BYN')}</strong>
          </div>

          <div className="exchange-rate-row">
            <span>1 EUR</span>
            <strong>{formatMoney(exchangeRates.EUR, 'BYN')}</strong>
          </div>

          <div className="exchange-rate-row">
            <span>100 RUB</span>
            <strong>{formatMoney(exchangeRates.RUB * 100, 'BYN')}</strong>
          </div>
        </div>

        <button
          className="settings-button"
          type="button"
          disabled={isLoading}
          onClick={onRefreshRates}
        >
          {isLoading ? 'Загрузка...' : 'Обновить курсы'}
        </button>
      </div>
    </section>
  );
}