import { useEffect, useMemo, useState } from "react";
import { STORAGE_KEYS } from "../constants/storageKeys";
import type { ExchangeRatesToBYN } from "../data/exchangeRates";
import { initialTransactions } from "../data/initialTransactions";
import { ExpensesByCategoryChart } from "../features/analytics/ExpensesByCategoryChart";
import { getExpensesByCategory } from "../features/analytics/categoryAnalytics";
import { BudgetPeriodSelector } from "../features/budget/BudgetPeriodSelector";
import { DashboardSummary } from "../features/dashboard/DashboardSummary";
import { filterTransactions } from "../features/transactions/filterTransactions";
import { TransactionFiltersPanel } from "../features/transactions/TransactionFiltersPanel";
import { TransactionForm } from "../features/transactions/TransactionForm";
import { TransactionTable } from "../features/transactions/TransactionTable";
import type { TransactionFilters } from "../features/transactions/types";
import type { Currency } from "../types/currency";
import type { Transaction } from "../types/transaction";
import {
  type BudgetPeriod,
  type BudgetPeriodMode,
  getCurrentCalendarMonthPeriod,
  getLastMonthPeriod,
  getPreviousCalendarMonthPeriod,
} from "../utils/budgetPeriod";
import { filterByPeriod } from "../utils/filterByPeriod";
import {
  getAverageDailyExpense,
  getBalanceWithInitialBalance,
  getTotalExpenses,
  getTotalIncome,
} from '../utils/financeCalculations';
import {
  loadFromLocalStorage,
  saveToLocalStorage,
} from "../utils/localStorage";

import type { InitialBalance } from '../types/initialBalance';

import { BudgetInsights } from "../features/insights/BudgetInsights.tsx";
import { getBudgetInsights } from "../features/insights/budgetInsights.ts";
import { BudgetBalanceCard } from "../features/dashboard/BudgetBalanceCard";

type BudgetPageProps = {
  displayCurrency: Currency;
  exchangeRates: ExchangeRatesToBYN;
  transactionCategories: string[];
  initialBudgetBalance: InitialBalance;
};

const defaultFilters: TransactionFilters = {
  type: "all",
  category: "all",
  currency: "all",
  search: "",
};

export function BudgetPage({
  displayCurrency,
  exchangeRates,
  transactionCategories,
  initialBudgetBalance,
}: BudgetPageProps) {
  const [isAnalyticsVisible, setIsAnalyticsVisible] = useState(false);

  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    loadFromLocalStorage<Transaction[]>(
      STORAGE_KEYS.transactions,
      initialTransactions,
    ),
  );

  const [filters, setFilters] = useState<TransactionFilters>(defaultFilters);

  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);

  const [periodMode, setPeriodMode] = useState<BudgetPeriodMode>(() =>
    loadFromLocalStorage<BudgetPeriodMode>(
      STORAGE_KEYS.budgetPeriodMode,
      "lastMonth",
    ),
  );

  const [customPeriod, setCustomPeriod] = useState<BudgetPeriod>(() =>
    loadFromLocalStorage<BudgetPeriod>(
      STORAGE_KEYS.budgetCustomPeriod,
      getLastMonthPeriod(),
    ),
  );

  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.transactions, transactions);
  }, [transactions]);

  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.budgetPeriodMode, periodMode);
  }, [periodMode]);

  useEffect(() => {
    saveToLocalStorage(STORAGE_KEYS.budgetCustomPeriod, customPeriod);
  }, [customPeriod]);

  const selectedPeriod = useMemo<BudgetPeriod | null>(() => {
    if (periodMode === "lastMonth") {
      return getLastMonthPeriod();
    }

    if (periodMode === "currentMonth") {
      return getCurrentCalendarMonthPeriod();
    }

    if (periodMode === "previousMonth") {
      return getPreviousCalendarMonthPeriod();
    }

    if (periodMode === "custom") {
      return customPeriod;
    }

    return null;
  }, [periodMode, customPeriod]);

  const periodTransactions = useMemo(() => {
    if (!selectedPeriod) {
      return transactions;
    }

    return filterByPeriod(transactions, selectedPeriod);
  }, [transactions, selectedPeriod]);

  const filteredTransactions = useMemo(
    () => filterTransactions(periodTransactions, filters),
    [periodTransactions, filters],
  );

const totalBalance = useMemo(
  () =>
    getBalanceWithInitialBalance(
      transactions,
      initialBudgetBalance,
      exchangeRates
    ),
  [transactions, initialBudgetBalance, exchangeRates]
);

  const dashboardSummaryData = useMemo(
    () => ({
      totalIncome: getTotalIncome(filteredTransactions, exchangeRates),
      totalExpenses: getTotalExpenses(filteredTransactions, exchangeRates),
      balance: totalBalance,
      averageDailyExpense: getAverageDailyExpense(
        filteredTransactions,
        exchangeRates,
      ),
    }),
    [filteredTransactions, exchangeRates, totalBalance],
  );

  const expensesByCategory = useMemo(
    () =>
      getExpensesByCategory(
        filteredTransactions,
        displayCurrency,
        exchangeRates,
      ),
    [filteredTransactions, displayCurrency, exchangeRates],
  );

  const budgetInsights = useMemo(
    () =>
      getBudgetInsights(filteredTransactions, displayCurrency, exchangeRates),
    [filteredTransactions, displayCurrency, exchangeRates],
  );

  function handleAddTransaction(transaction: Transaction) {
    setTransactions((currentTransactions) => [
      transaction,
      ...currentTransactions,
    ]);
  }

  function handleUpdateTransaction(updatedTransaction: Transaction) {
    setTransactions((currentTransactions) =>
      currentTransactions.map((transaction) =>
        transaction.id === updatedTransaction.id
          ? updatedTransaction
          : transaction,
      ),
    );

    setEditingTransaction(null);
  }

  function handleDeleteTransaction(transactionId: string) {
    const shouldDelete = window.confirm("Удалить эту операцию?");

    if (!shouldDelete) {
      return;
    }

    setTransactions((currentTransactions) =>
      currentTransactions.filter(
        (transaction) => transaction.id !== transactionId,
      ),
    );

    if (editingTransaction?.id === transactionId) {
      setEditingTransaction(null);
    }
  }

  function handleCancelEdit() {
    setEditingTransaction(null);
  }

  return (
    <>
      <section className="budget-top-panel">
        <BudgetPeriodSelector
          mode={periodMode}
          customPeriod={customPeriod}
          onChangeMode={setPeriodMode}
          onChangeCustomPeriod={setCustomPeriod}
        />

        <BudgetBalanceCard
          balance={totalBalance}
          displayCurrency={displayCurrency}
          exchangeRates={exchangeRates}
        />
      </section>

      <TransactionForm
        categories={transactionCategories}
        editingTransaction={editingTransaction}
        onAddTransaction={handleAddTransaction}
        onUpdateTransaction={handleUpdateTransaction}
        onCancelEdit={handleCancelEdit}
      />

      <TransactionFiltersPanel
        transactions={periodTransactions}
        filters={filters}
        onChange={setFilters}
      />

      <TransactionTable
        transactions={filteredTransactions}
        exchangeRates={exchangeRates}
        onEditTransaction={setEditingTransaction}
        onDeleteTransaction={handleDeleteTransaction}
      />

      <section className="analytics-toggle-section">
        <button
          className="analytics-toggle-button"
          type="button"
          onClick={() => setIsAnalyticsVisible((currentValue) => !currentValue)}
        >
          {isAnalyticsVisible ? "Скрыть аналитику" : "Показать аналитику"}
        </button>
      </section>

      {isAnalyticsVisible && (
        <>
          <DashboardSummary
            data={dashboardSummaryData}
            displayCurrency={displayCurrency}
            exchangeRates={exchangeRates}
            period={selectedPeriod}
            periodMode={periodMode}
          />
          <ExpensesByCategoryChart
            data={expensesByCategory}
            displayCurrency={displayCurrency}
          />

          <BudgetInsights insights={budgetInsights} />
        </>
      )}
    </>
  );
}
