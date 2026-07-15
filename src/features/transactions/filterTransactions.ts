import type { Transaction } from '../../types/transaction';
import type { TransactionFilters } from './types';

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters
): Transaction[] {
  return transactions.filter((transaction) => {
    const matchesType =
      filters.type === 'all' || transaction.type === filters.type;

    const matchesCategory =
      filters.category === 'all' || transaction.category === filters.category;

    const matchesCurrency =
      filters.currency === 'all' || transaction.currency === filters.currency;

    const searchValue = filters.search.trim().toLowerCase();

    const matchesSearch =
      searchValue === '' ||
      transaction.description?.toLowerCase().includes(searchValue) ||
      transaction.category.toLowerCase().includes(searchValue);

    return (
      matchesType &&
      matchesCategory &&
      matchesCurrency &&
      matchesSearch
    );
  });
}