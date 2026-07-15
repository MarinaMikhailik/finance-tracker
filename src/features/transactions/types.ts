import type { Currency } from '../../types/currency';
import type { TransactionType } from '../../types/transaction';

export type TransactionTypeFilter = TransactionType | 'all';
export type CurrencyFilter = Currency | 'all';

export type TransactionFilters = {
  type: TransactionTypeFilter;
  category: string;
  currency: CurrencyFilter;
  search: string;
};