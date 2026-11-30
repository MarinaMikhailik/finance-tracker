import type { ExchangeRatesToBYN } from '../data/exchangeRates';
import type { AppTab } from './appTab';
import type { InitialBalance } from './initialBalance';
import type { SavingTransaction } from './saving';
import type { Transaction } from './transaction';

export type FinanceTrackerBackup = {
  version: 1;
  defaultTab?: AppTab;
  exportedAt: string;

  transactions: Transaction[];
  savingTransactions: SavingTransaction[];

  exchangeRates: ExchangeRatesToBYN;
  exchangeRatesUpdatedAt: string;

  transactionCategories: string[];

  initialBudgetBalance: InitialBalance;
  initialSavingsBalance: InitialBalance;
  plannedGoalExpense?: number;
  plannedGoalExpenseName?: string;
  financialGoal?: number | null;
};