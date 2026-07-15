import { useMemo, useState } from 'react';

import { Pagination } from '../../components/Pagination';
import type { ExchangeRatesToBYN } from '../../data/exchangeRates';
import type {
  PaymentMethod,
  Transaction,
  TransactionType,
} from '../../types/transaction';
import { formatMoney } from '../../utils/currency';
import { formatDate } from '../../utils/date';
import { getTransactionAmountInBYN } from '../../utils/financeCalculations';

type TransactionTableProps = {
  transactions: Transaction[];
  exchangeRates: ExchangeRatesToBYN;
  onEditTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (transactionId: string) => void;
};

type SortField = 'date' | 'type' | 'category' | 'amount' | 'paymentMethod';

type SortDirection = 'asc' | 'desc';

type SortConfig = {
  field: SortField;
  direction: SortDirection;
};

const transactionTypeLabels: Record<TransactionType, string> = {
  income: 'Доход',
  expense: 'Расход',
};

const paymentMethodLabels: Record<PaymentMethod, string> = {
  cash: 'Наличные',
  card: 'Карта',
  transfer: 'Перевод',
};

function getSortIcon(field: SortField, sortConfig: SortConfig): string {
  if (sortConfig.field !== field) {
    return '↕';
  }

  return sortConfig.direction === 'asc' ? '↑' : '↓';
}

export function TransactionTable({
  transactions,
  exchangeRates,
  onEditTransaction,
  onDeleteTransaction,
}: TransactionTableProps) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: 'date',
    direction: 'desc',
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  function handleSort(field: SortField) {
    setCurrentPage(1);

    setSortConfig((currentSortConfig) => {
      if (currentSortConfig.field !== field) {
        return {
          field,
          direction: 'asc',
        };
      }

      return {
        field,
        direction: currentSortConfig.direction === 'asc' ? 'desc' : 'asc',
      };
    });
  }

  function handleChangePageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setCurrentPage(1);
  }

  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => {
      let firstValue: string | number;
      let secondValue: string | number;

      if (sortConfig.field === 'amount') {
        firstValue = getTransactionAmountInBYN(a, exchangeRates);
        secondValue = getTransactionAmountInBYN(b, exchangeRates);
      } else {
        firstValue = a[sortConfig.field];
        secondValue = b[sortConfig.field];
      }

      if (firstValue < secondValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }

      if (firstValue > secondValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }

      return 0;
    });
  }, [transactions, sortConfig, exchangeRates]);

  const totalPages = Math.max(1, Math.ceil(sortedTransactions.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedTransactions = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;

    return sortedTransactions.slice(startIndex, endIndex);
  }, [sortedTransactions, safeCurrentPage, pageSize]);

  if (transactions.length === 0) {
    return (
      <section className="transactions-section">
        <h2>Операции</h2>

        <div className="empty-state">
          <strong>Операции не найдены</strong>
          <p>
            Попробуйте изменить фильтры, выбрать другой период или добавить новую
            операцию.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="transactions-section">
      <div className="table-section-header">
        <div>
          <h2>Операции</h2>
          <p>
            Найдено операций: <strong>{transactions.length}</strong>
          </p>
        </div>
      </div>

      <div className="table-wrapper">
        <table className="transactions-table">
          <thead>
            <tr>
              <th>
                <button
                  className="table-sort-button"
                  type="button"
                  onClick={() => handleSort('date')}
                >
                  Дата {getSortIcon('date', sortConfig)}
                </button>
              </th>

              <th>
                <button
                  className="table-sort-button"
                  type="button"
                  onClick={() => handleSort('type')}
                >
                  Тип {getSortIcon('type', sortConfig)}
                </button>
              </th>

              <th>
                <button
                  className="table-sort-button"
                  type="button"
                  onClick={() => handleSort('category')}
                >
                  Категория {getSortIcon('category', sortConfig)}
                </button>
              </th>

              <th>Описание</th>

              <th className="amount-cell">
                <button
                  className="table-sort-button table-sort-button-right"
                  type="button"
                  onClick={() => handleSort('amount')}
                >
                  Сумма {getSortIcon('amount', sortConfig)}
                </button>
              </th>

              <th className="amount-cell">В BYN</th>

              <th>
                <button
                  className="table-sort-button"
                  type="button"
                  onClick={() => handleSort('paymentMethod')}
                >
                  Оплата {getSortIcon('paymentMethod', sortConfig)}
                </button>
              </th>

              <th className="actions-cell">Действия</th>
            </tr>
          </thead>

          <tbody>
            {paginatedTransactions.map((transaction) => {
              const amountInBYN = getTransactionAmountInBYN(
                transaction,
                exchangeRates
              );

              return (
                <tr key={transaction.id}>
                  <td>{formatDate(transaction.date)}</td>

                  <td>
                    <span
                      className={
                        transaction.type === 'income'
                          ? 'type-badge type-badge-income'
                          : 'type-badge type-badge-expense'
                      }
                    >
                      {transactionTypeLabels[transaction.type]}
                    </span>
                  </td>

                  <td>
                    <span className="category-pill">
                      {transaction.category}
                    </span>
                  </td>

                  <td className="description-cell">
                    {transaction.description || '—'}
                  </td>

                  <td className="amount-cell">
                    {formatMoney(transaction.amount, transaction.currency)}
                  </td>

                  <td className="amount-cell">
                    {formatMoney(amountInBYN, 'BYN')}
                  </td>

                  <td>{paymentMethodLabels[transaction.paymentMethod]}</td>

                  <td className="actions-cell">
                    <div className="table-actions">
                      <button
                        className="table-action-button edit-button"
                        type="button"
                        onClick={() => onEditTransaction(transaction)}
                      >
                        ✏️
                        <span>Редактировать</span>
                      </button>

                      <button
                        className="table-action-button delete-button"
                        type="button"
                        onClick={() => onDeleteTransaction(transaction.id)}
                      >
                        🗑️
                        <span>Удалить</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Pagination
        totalItems={sortedTransactions.length}
        currentPage={safeCurrentPage}
        pageSize={pageSize}
        onChangePage={setCurrentPage}
        onChangePageSize={handleChangePageSize}
      />
    </section>
  );
}