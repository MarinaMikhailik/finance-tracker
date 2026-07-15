import { useEffect, useMemo, useState } from 'react';

import { STORAGE_KEYS } from '../constants/storageKeys';
import { initialSavingTransactions } from '../data/savings';
import { SavingTransactionForm } from '../features/savings/SavingTransactionForm';
import { SavingTransactionsTable } from '../features/savings/SavingTransactionsTable';
import { SavingsMonthlyTable } from '../features/savings/SavingsMonthlyTable';
import { SavingsSummary } from '../features/savings/SavingsSummary';
import { getMonthlySavingStats } from '../features/savings/savingsCalculations';
import type { Currency } from '../types/currency';
import type { ExchangeRatesToBYN } from '../data/exchangeRates';
import type { SavingTransaction } from '../types/saving';
import { getCurrentBudgetPeriod } from '../utils/budgetPeriod';
import { filterByPeriod } from '../utils/filterByPeriod';
import {
  loadFromLocalStorage,
  saveToLocalStorage,
} from '../utils/localStorage';

import { SavingsMonthlyChart } from '../features/savings/SavingsMonthlyChart';
import type { InitialBalance } from '../types/initialBalance';

type SavingsPageProps = {
  displayCurrency: Currency;
  exchangeRates: ExchangeRatesToBYN;
  initialSavingsBalance: InitialBalance;
};

export function SavingsPage({
  displayCurrency,
  exchangeRates,
  initialSavingsBalance,
}: SavingsPageProps) {
  const [savingTransactions, setSavingTransactions] = useState<
    SavingTransaction[]
  >(() =>
    loadFromLocalStorage<SavingTransaction[]>(
      STORAGE_KEYS.savingTransactions,
      initialSavingTransactions
    )
  );

  const [editingSavingTransaction, setEditingSavingTransaction] =
    useState<SavingTransaction | null>(null);

  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.savingTransactions, savingTransactions);
  }, [savingTransactions]);

  const currentBudgetPeriod = useMemo(() => getCurrentBudgetPeriod(), []);

  const periodSavingTransactions = useMemo(
    () => filterByPeriod(savingTransactions, currentBudgetPeriod),
    [savingTransactions, currentBudgetPeriod]
  );

  const monthlyStats = useMemo(
    () => getMonthlySavingStats(savingTransactions, displayCurrency, exchangeRates),
    [savingTransactions, displayCurrency, exchangeRates]
  );

  function handleAddSavingTransaction(transaction: SavingTransaction) {
    setSavingTransactions((currentTransactions) => [
      transaction,
      ...currentTransactions,
    ]);
  }

  function handleUpdateSavingTransaction(
    updatedTransaction: SavingTransaction
  ) {
    setSavingTransactions((currentTransactions) =>
      currentTransactions.map((transaction) =>
        transaction.id === updatedTransaction.id
          ? updatedTransaction
          : transaction
      )
    );

    setEditingSavingTransaction(null);
  }

  function handleDeleteSavingTransaction(transactionId: string) {
    const shouldDelete = window.confirm(
      'Удалить эту операцию по сбережениям?'
    );

    if (!shouldDelete) {
      return;
    }

    setSavingTransactions((currentTransactions) =>
      currentTransactions.filter(
        (transaction) => transaction.id !== transactionId
      )
    );

    if (editingSavingTransaction?.id === transactionId) {
      setEditingSavingTransaction(null);
    }
  }

  function handleCancelEdit() {
    setEditingSavingTransaction(null);
  }

  return (
    <>
<SavingsSummary
  transactions={savingTransactions}
  periodTransactions={periodSavingTransactions}
  monthlyStats={monthlyStats}
  displayCurrency={displayCurrency}
  exchangeRates={exchangeRates}
  initialSavingsBalance={initialSavingsBalance}
  period={currentBudgetPeriod}
/>

      <SavingTransactionForm
        editingSavingTransaction={editingSavingTransaction}
        onAddSavingTransaction={handleAddSavingTransaction}
        onUpdateSavingTransaction={handleUpdateSavingTransaction}
        onCancelEdit={handleCancelEdit}
      />

      <SavingTransactionsTable
        transactions={savingTransactions}
        onEditSavingTransaction={setEditingSavingTransaction}
        onDeleteSavingTransaction={handleDeleteSavingTransaction}
      />

      <SavingsMonthlyChart
  monthlyStats={monthlyStats}
  displayCurrency={displayCurrency}
/>

      <SavingsMonthlyTable
        monthlyStats={monthlyStats}
        displayCurrency={displayCurrency}
      />
    </>
  );
}