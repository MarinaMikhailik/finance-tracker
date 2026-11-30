import { useEffect, useState } from 'react';

import { fetchExchangeRatesFromNbrb } from '../api/exchangeRatesApi';
import { AppTabs } from '../components/AppTabs';
import { CurrencySwitcher } from '../components/CurrencySwitcher';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { defaultTransactionCategories } from '../data/categories';
import {
  defaultExchangeRatesToBYN,
  type ExchangeRatesToBYN,
} from '../data/exchangeRates';
import type { AppTab } from '../types/appTab';
import { loadDefaultTab } from '../utils/defaultTab';
import type { Currency } from '../types/currency';
import { formatDateTime } from '../utils/date';
import {
  loadFromLocalStorage,
  saveToLocalStorage,
} from '../utils/localStorage';
import { BudgetPage } from './BudgetPage';
import { FinancialGoalPage } from './FinancialGoalPage';
import { SavingsPage } from './SavingsPage';
import { SettingsPage } from './SettingsPage';

import {
  defaultInitialBudgetBalance,
  defaultInitialSavingsBalance,
} from '../data/initialBalances';
import type { InitialBalance } from '../types/initialBalance';

export function DashboardPage() {
  const [activeTab, setActiveTab] = useState<AppTab>(loadDefaultTab);

  const [budgetDisplayCurrency, setBudgetDisplayCurrency] =
    useState<Currency>('BYN');

  const [savingsDisplayCurrency, setSavingsDisplayCurrency] =
    useState<Currency>('USD');

  const [exchangeRates, setExchangeRates] = useState<ExchangeRatesToBYN>(() =>
    loadFromLocalStorage<ExchangeRatesToBYN>(
      STORAGE_KEYS.exchangeRates,
      defaultExchangeRatesToBYN
    )
  );

  const [exchangeRatesUpdatedAt, setExchangeRatesUpdatedAt] = useState<string>(
    () =>
      loadFromLocalStorage<string>(
        STORAGE_KEYS.exchangeRatesUpdatedAt,
        ''
      )
  );

  const [isRatesLoading, setIsRatesLoading] = useState(true);
  const [ratesError, setRatesError] = useState('');

  const [transactionCategories, setTransactionCategories] = useState<string[]>(
    () =>
      loadFromLocalStorage<string[]>(
        STORAGE_KEYS.transactionCategories,
        defaultTransactionCategories
      )
  );

  const displayCurrency =
    activeTab === 'budget' ? budgetDisplayCurrency : savingsDisplayCurrency;

  useEffect(() => {
    saveToLocalStorage(
      STORAGE_KEYS.transactionCategories,
      transactionCategories
    );
  }, [transactionCategories]);

  useEffect(() => {
    let isCancelled = false;

    fetchExchangeRatesFromNbrb()
      .then((loadedRates) => {
        if (isCancelled) {
          return;
        }

        const updatedAt = new Date().toISOString();

        setExchangeRates(loadedRates);
        setExchangeRatesUpdatedAt(updatedAt);

        saveToLocalStorage(STORAGE_KEYS.exchangeRates, loadedRates);
        saveToLocalStorage(STORAGE_KEYS.exchangeRatesUpdatedAt, updatedAt);

        setRatesError('');
      })
      .catch(() => {
        if (isCancelled) {
          return;
        }

        setRatesError(
          'Не удалось загрузить курсы. Используем сохранённые значения.'
        );
      })
      .finally(() => {
        if (isCancelled) {
          return;
        }

        setIsRatesLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, []);


  const [initialBudgetBalance, setInitialBudgetBalance] =
  useState<InitialBalance>(() =>
    loadFromLocalStorage<InitialBalance>(
      STORAGE_KEYS.initialBudgetBalance,
      defaultInitialBudgetBalance
    )
  );

const [initialSavingsBalance, setInitialSavingsBalance] =
  useState<InitialBalance>(() =>
    loadFromLocalStorage<InitialBalance>(
      STORAGE_KEYS.initialSavingsBalance,
      defaultInitialSavingsBalance
    )
  );


  useEffect(() => {
  saveToLocalStorage(
    STORAGE_KEYS.initialBudgetBalance,
    initialBudgetBalance
  );
}, [initialBudgetBalance]);

useEffect(() => {
  saveToLocalStorage(
    STORAGE_KEYS.initialSavingsBalance,
    initialSavingsBalance
  );
}, [initialSavingsBalance]);

  function handleChangeDisplayCurrency(currency: Currency) {
    if (activeTab === 'budget') {
      setBudgetDisplayCurrency(currency);
      return;
    }

    setSavingsDisplayCurrency(currency);
  }

  async function handleLoadExchangeRates() {
    try {
      setIsRatesLoading(true);
      setRatesError('');

      const loadedRates = await fetchExchangeRatesFromNbrb();
      const updatedAt = new Date().toISOString();

      setExchangeRates(loadedRates);
      setExchangeRatesUpdatedAt(updatedAt);

      saveToLocalStorage(STORAGE_KEYS.exchangeRates, loadedRates);
      saveToLocalStorage(STORAGE_KEYS.exchangeRatesUpdatedAt, updatedAt);
    } catch {
      setRatesError(
        'Не удалось загрузить курсы. Используем сохранённые значения.'
      );
    } finally {
      setIsRatesLoading(false);
    }
  }

  function handleAddTransactionCategory(category: string) {
    setTransactionCategories((currentCategories) => [
      ...currentCategories,
      category,
    ]);
  }

  function handleDeleteTransactionCategory(category: string) {
    const shouldDelete = window.confirm(
      `Удалить категорию “${category}”? Уже созданные операции останутся без изменений.`
    );

    if (!shouldDelete) {
      return;
    }

    setTransactionCategories((currentCategories) =>
      currentCategories.filter(
        (currentCategory) => currentCategory !== category
      )
    );
  }

  return (
    <main>
      <header className="page-header">
        <div className="page-header-left">
          <div>
            <h1>Финансовый dashboard</h1>

            <p className="page-subtitle">
              Текущий бюджет, сбережения и аналитика по валютам
            </p>
          </div>

          <div className="tabs-wrapper">
            <AppTabs activeTab={activeTab} onChangeTab={setActiveTab} />
          </div>
        </div>

        {activeTab !== 'settings' && activeTab !== 'goal' && (
          <CurrencySwitcher
            value={displayCurrency}
            isLoading={isRatesLoading}
            error={ratesError}
            updatedAt={
              exchangeRatesUpdatedAt
                ? formatDateTime(exchangeRatesUpdatedAt)
                : ''
            }
            onChange={handleChangeDisplayCurrency}
            onRefreshRates={handleLoadExchangeRates}
          />
        )}
      </header>

      {activeTab === 'budget' && (
<BudgetPage
  displayCurrency={budgetDisplayCurrency}
  exchangeRates={exchangeRates}
  transactionCategories={transactionCategories}
  initialBudgetBalance={initialBudgetBalance}
/>
      )}

      {activeTab === 'savings' && (
<SavingsPage
  displayCurrency={savingsDisplayCurrency}
  exchangeRates={exchangeRates}
  initialSavingsBalance={initialSavingsBalance}
/>
      )}

      {activeTab === 'goal' && (
        <FinancialGoalPage
          initialSavingsBalance={initialSavingsBalance}
          exchangeRates={exchangeRates}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsPage
  exchangeRates={exchangeRates}
  transactionCategories={transactionCategories}
  initialBudgetBalance={initialBudgetBalance}
  initialSavingsBalance={initialSavingsBalance}
  onChangeInitialBudgetBalance={setInitialBudgetBalance}
  onChangeInitialSavingsBalance={setInitialSavingsBalance}
  onAddTransactionCategory={handleAddTransactionCategory}
  onDeleteTransactionCategory={handleDeleteTransactionCategory}
  onRefreshRates={handleLoadExchangeRates}
  isRatesLoading={isRatesLoading}
  ratesError={ratesError}
  exchangeRatesUpdatedAt={
    exchangeRatesUpdatedAt ? formatDateTime(exchangeRatesUpdatedAt) : ''
  }
/>
      )}
    </main>
  );
}