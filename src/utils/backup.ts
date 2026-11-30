import { isAppTab, loadDefaultTab } from './defaultTab';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { defaultTransactionCategories } from '../data/categories';
import {
  defaultExchangeRatesToBYN,
  type ExchangeRatesToBYN,
} from '../data/exchangeRates';
import {
  defaultInitialBudgetBalance,
  defaultInitialSavingsBalance,
} from '../data/initialBalances';
import type { FinanceTrackerBackup } from '../types/backup';
import type { InitialBalance } from '../types/initialBalance';
import type { SavingTransaction } from '../types/saving';
import type { Transaction } from '../types/transaction';
import { loadFromLocalStorage, saveToLocalStorage } from './localStorage';

export function createBackup(): FinanceTrackerBackup {
  const transactions = loadFromLocalStorage<Transaction[]>(
    STORAGE_KEYS.transactions,
    []
  );

  const savingTransactions = loadFromLocalStorage<SavingTransaction[]>(
    STORAGE_KEYS.savingTransactions,
    []
  );

  const exchangeRates = loadFromLocalStorage<ExchangeRatesToBYN>(
    STORAGE_KEYS.exchangeRates,
    defaultExchangeRatesToBYN
  );

  const exchangeRatesUpdatedAt = loadFromLocalStorage<string>(
    STORAGE_KEYS.exchangeRatesUpdatedAt,
    ''
  );

  const transactionCategories = loadFromLocalStorage<string[]>(
    STORAGE_KEYS.transactionCategories,
    defaultTransactionCategories
  );

  const initialBudgetBalance = loadFromLocalStorage<InitialBalance>(
    STORAGE_KEYS.initialBudgetBalance,
    defaultInitialBudgetBalance
  );

  const initialSavingsBalance = loadFromLocalStorage<InitialBalance>(
    STORAGE_KEYS.initialSavingsBalance,
    defaultInitialSavingsBalance
  );

  return {
    version: 1,
    defaultTab: loadDefaultTab(),
    exportedAt: new Date().toISOString(),

    transactions,
    savingTransactions,

    exchangeRates,
    exchangeRatesUpdatedAt,

    transactionCategories,

    initialBudgetBalance,
    initialSavingsBalance,
    plannedGoalExpense: loadFromLocalStorage<number>(STORAGE_KEYS.plannedGoalExpense, 0),
    plannedGoalExpenseName: loadFromLocalStorage<string>(STORAGE_KEYS.plannedGoalExpenseName, ''),
    financialGoal: loadFromLocalStorage<number | null>(STORAGE_KEYS.financialGoal, null),
  };
}

export function downloadBackupFile(): void {
  const backup = createBackup();

  const json = JSON.stringify(backup, null, 2);

  const blob = new Blob([json], {
    type: 'application/json',
  });

  const url = URL.createObjectURL(blob);

  const fileName = `finance-tracker-backup-${new Date()
    .toISOString()
    .slice(0, 10)}.json`;

  const link = document.createElement('a');

  link.href = url;
  link.download = fileName;
  link.click();

  URL.revokeObjectURL(url);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object';
}

function isValidExchangeRates(value: unknown): value is ExchangeRatesToBYN {
  if (!isObject(value)) {
    return false;
  }

  return (
    typeof value.BYN === 'number' &&
    typeof value.USD === 'number' &&
    typeof value.EUR === 'number' &&
    typeof value.RUB === 'number'
  );
}

function isValidInitialBalance(value: unknown): value is InitialBalance {
  if (!isObject(value)) {
    return false;
  }

  return (
    typeof value.amount === 'number' &&
    ['BYN', 'USD', 'EUR', 'RUB'].includes(String(value.currency))
  );
}

function isValidBackup(value: unknown): value is FinanceTrackerBackup {
  if (!isObject(value)) {
    return false;
  }

  return (
    value.version === 1 &&
    (value.defaultTab === undefined || isAppTab(value.defaultTab)) &&
    typeof value.exportedAt === 'string' &&

    Array.isArray(value.transactions) &&
    Array.isArray(value.savingTransactions) &&

    isValidExchangeRates(value.exchangeRates) &&
    typeof value.exchangeRatesUpdatedAt === 'string' &&

    Array.isArray(value.transactionCategories) &&
    value.transactionCategories.every(
      (category) => typeof category === 'string'
    ) &&

    isValidInitialBalance(value.initialBudgetBalance) &&
    isValidInitialBalance(value.initialSavingsBalance) &&
    (value.plannedGoalExpense === undefined || (typeof value.plannedGoalExpense === 'number' && Number.isFinite(value.plannedGoalExpense) && value.plannedGoalExpense >= 0)) &&
    (value.plannedGoalExpenseName === undefined || typeof value.plannedGoalExpenseName === 'string') &&
    (value.financialGoal === undefined || value.financialGoal === null ||
      (typeof value.financialGoal === 'number' && Number.isFinite(value.financialGoal) && value.financialGoal > 0))
  );
}

export function restoreBackup(backup: FinanceTrackerBackup): void {
  saveToLocalStorage(STORAGE_KEYS.defaultTab, backup.defaultTab ?? 'budget');
  saveToLocalStorage(STORAGE_KEYS.plannedGoalExpense, backup.plannedGoalExpense ?? 0);
  saveToLocalStorage(STORAGE_KEYS.plannedGoalExpenseName, backup.plannedGoalExpenseName ?? '');
  saveToLocalStorage(STORAGE_KEYS.financialGoal, backup.financialGoal ?? null);
  saveToLocalStorage(STORAGE_KEYS.transactions, backup.transactions);

  saveToLocalStorage(
    STORAGE_KEYS.savingTransactions,
    backup.savingTransactions
  );

  saveToLocalStorage(STORAGE_KEYS.exchangeRates, backup.exchangeRates);

  saveToLocalStorage(
    STORAGE_KEYS.exchangeRatesUpdatedAt,
    backup.exchangeRatesUpdatedAt
  );

  saveToLocalStorage(
    STORAGE_KEYS.transactionCategories,
    backup.transactionCategories
  );

  saveToLocalStorage(
    STORAGE_KEYS.initialBudgetBalance,
    backup.initialBudgetBalance
  );

  saveToLocalStorage(
    STORAGE_KEYS.initialSavingsBalance,
    backup.initialSavingsBalance
  );
}

export async function readBackupFile(file: File): Promise<FinanceTrackerBackup> {
  const text = await file.text();

  const parsedData = JSON.parse(text) as unknown;

  if (!isValidBackup(parsedData)) {
    throw new Error('Файл не похож на резервную копию Finance Tracker');
  }

  return parsedData;
}