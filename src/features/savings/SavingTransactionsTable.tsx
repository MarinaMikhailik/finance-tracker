import { useMemo, useState } from 'react';

import { Pagination } from '../../components/Pagination';
import type {
  SavingTransaction,
  SavingTransactionType,
} from '../../types/saving';
import { formatMoney } from '../../utils/currency';
import { formatDate } from '../../utils/date';

type SavingTransactionsTableProps = {
  transactions: SavingTransaction[];
  onEditSavingTransaction: (transaction: SavingTransaction) => void;
  onDeleteSavingTransaction: (transactionId: string) => void;
};

type SortField = 'date' | 'type' | 'amount' | 'currency';

type SortDirection = 'asc' | 'desc';

type SortConfig = {
  field: SortField;
  direction: SortDirection;
};

const savingTransactionTypeLabels: Record<SavingTransactionType, string> = {
  deposit: '+ Отложили',
  withdrawal: '- Забрали',
};

function getSortIcon(field: SortField, sortConfig: SortConfig): string {
  if (sortConfig.field !== field) {
    return '↕';
  }

  return sortConfig.direction === 'asc' ? '↑' : '↓';
}

export function SavingTransactionsTable({
  transactions,
  onEditSavingTransaction,
  onDeleteSavingTransaction,
}: SavingTransactionsTableProps) {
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
        firstValue = a.amount;
        secondValue = b.amount;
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
  }, [transactions, sortConfig]);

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
        <h2>Операции по сбережениям</h2>

        <div className="empty-state">
          <strong>Операций по сбережениям пока нет</strong>
          <p>
            Добавьте операцию “+ Отложили” или “- Забрали”, чтобы увидеть
            историю сбережений.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="transactions-section">
      <div className="table-section-header">
        <div>
          <h2>Операции по сбережениям</h2>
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
                  Операция {getSortIcon('type', sortConfig)}
                </button>
              </th>

              <th className="amount-cell">
                <button
                  className="table-sort-button table-sort-button-right"
                  type="button"
                  onClick={() => handleSort('amount')}
                >
                  Сумма {getSortIcon('amount', sortConfig)}
                </button>
              </th>

              <th>
                <button
                  className="table-sort-button"
                  type="button"
                  onClick={() => handleSort('currency')}
                >
                  Валюта {getSortIcon('currency', sortConfig)}
                </button>
              </th>

              <th>Комментарий</th>

              <th className="actions-cell">Действия</th>
            </tr>
          </thead>

          <tbody>
            {paginatedTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>{formatDate(transaction.date)}</td>

                <td>
                  <span
                    className={
                      transaction.type === 'deposit'
                        ? 'type-badge type-badge-income'
                        : 'type-badge type-badge-expense'
                    }
                  >
                    {savingTransactionTypeLabels[transaction.type]}
                  </span>
                </td>

                <td className="amount-cell">
                  {formatMoney(transaction.amount, transaction.currency)}
                </td>

                <td>
                  <span className="category-pill">
                    {transaction.currency}
                  </span>
                </td>

                <td className="description-cell">
                  {transaction.description || '—'}
                </td>

                <td className="actions-cell">
                  <div className="table-actions">
                    <button
                      className="table-action-button edit-button"
                      type="button"
                      onClick={() => onEditSavingTransaction(transaction)}
                    >
                      ✏️
                      <span>Редактировать</span>
                    </button>

                    <button
                      className="table-action-button delete-button"
                      type="button"
                      onClick={() =>
                        onDeleteSavingTransaction(transaction.id)
                      }
                    >
                      🗑️
                      <span>Удалить</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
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