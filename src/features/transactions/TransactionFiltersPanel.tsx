import type { Transaction } from '../../types/transaction';
import type { TransactionFilters } from './types';

type TransactionFiltersPanelProps = {
  transactions: Transaction[];
  filters: TransactionFilters;
  onChange: (filters: TransactionFilters) => void;
};

export function TransactionFiltersPanel({
  transactions,
  filters,
  onChange,
}: TransactionFiltersPanelProps) {
  const categories = Array.from(
    new Set(transactions.map((transaction) => transaction.category))
  );

  const currencies = Array.from(
    new Set(transactions.map((transaction) => transaction.currency))
  );

  return (
    <section className="filters-panel">
      <div className="filter-field">
        <label htmlFor="type">Тип</label>
        <select
          id="type"
          value={filters.type}
          onChange={(event) =>
            onChange({
              ...filters,
              type: event.target.value as TransactionFilters['type'],
            })
          }
        >
          <option value="all">Все</option>
          <option value="income">Доходы</option>
          <option value="expense">Расходы</option>
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="category">Категория</label>
        <select
          id="category"
          value={filters.category}
          onChange={(event) =>
            onChange({
              ...filters,
              category: event.target.value,
            })
          }
        >
          <option value="all">Все категории</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="currency">Валюта</label>
        <select
          id="currency"
          value={filters.currency}
          onChange={(event) =>
            onChange({
              ...filters,
              currency: event.target.value as TransactionFilters['currency'],
            })
          }
        >
          <option value="all">Все валюты</option>

          {currencies.map((currency) => (
            <option key={currency} value={currency}>
              {currency}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field filter-field-search">
        <label htmlFor="search">Поиск</label>
        <input
          id="search"
          type="text"
          value={filters.search}
          placeholder="Категория или описание"
          onChange={(event) =>
            onChange({
              ...filters,
              search: event.target.value,
            })
          }
        />
      </div>

      <button
        className="reset-filters-button"
        type="button"
        onClick={() =>
          onChange({
            type: 'all',
            category: 'all',
            currency: 'all',
            search: '',
          })
        }
      >
        Сбросить
      </button>
    </section>
  );
}