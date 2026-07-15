import type { Currency } from '../types/currency';

type CurrencySwitcherProps = {
  value: Currency;
  isLoading?: boolean;
  error?: string;
  updatedAt?: string;
  onChange: (currency: Currency) => void;
  onRefreshRates: () => void;
};

export function CurrencySwitcher({
  value,
  isLoading = false,
  error = '',
  updatedAt = '',
  onChange,
  onRefreshRates,
}: CurrencySwitcherProps) {
  return (
    <div className="currency-switcher">
      <label htmlFor="display-currency">Валюта отображения</label>

      <select
        id="display-currency"
        value={value}
        onChange={(event) => onChange(event.target.value as Currency)}
      >
        <option value="BYN">BYN</option>
        <option value="USD">USD</option>
        <option value="EUR">EUR</option>
        <option value="RUB">RUB</option>
      </select>

      <button
        className="refresh-rates-button"
        type="button"
        disabled={isLoading}
        onClick={onRefreshRates}
      >
        {isLoading ? 'Загрузка...' : 'Обновить курсы'}
      </button>

      {updatedAt && !error && (
        <p className="rates-status">Курсы обновлены: {updatedAt}</p>
      )}

      {error && <p className="rates-error">{error}</p>}
    </div>
  );
}