import type { FinanceTrackerBackup } from '../types/backup';
import { defaultTransactionCategories } from './categories';
import { defaultExchangeRatesToBYN } from './exchangeRates';
import {
  defaultInitialBudgetBalance,
  defaultInitialSavingsBalance,
} from './initialBalances';
import { initialSavingTransactions } from './savings';
import { initialTransactions } from './initialTransactions';

export const demoBackup: FinanceTrackerBackup = {
  version: 1,
  exportedAt: new Date().toISOString(),

  transactions: initialTransactions,
  savingTransactions: initialSavingTransactions,

  exchangeRates: defaultExchangeRatesToBYN,
  exchangeRatesUpdatedAt: '',

  transactionCategories: defaultTransactionCategories,

  initialBudgetBalance: defaultInitialBudgetBalance,
  initialSavingsBalance: defaultInitialSavingsBalance,
};