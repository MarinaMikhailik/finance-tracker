import type { Currency } from './currency';

export type TransactionType = 'income' | 'expense';

export type PaymentMethod = 'cash' | 'card' | 'transfer';

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  currency: Currency;
  category: string;
  date: string;
  description?: string;
  paymentMethod: PaymentMethod;
};