import type { Currency } from './currency';

export type SavingTransactionType = 'deposit' | 'withdrawal';

export type SavingTransaction = {
  id: string;
  type: SavingTransactionType;
  amount: number;
  currency: Currency;
  date: string;
  description?: string;
};