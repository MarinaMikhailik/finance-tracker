import { useState } from 'react';
import { loadDefaultTab, isAppTab } from '../utils/defaultTab';
import { saveToLocalStorage } from '../utils/localStorage';
import { BackupPanel } from '../components/BackupPanel';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { ExchangeRatesCard } from '../components/ExchangeRatesCard';
import type { ExchangeRatesToBYN } from '../data/exchangeRates';
//import { demoBackup } from '../data/demoBackup';
//import { restoreBackup } from '../utils/backup';
import { TransactionCategoriesSettings } from '../components/TransactionCategoriesSettings'
import { InitialBalancesSettings } from '../components/InitialBalancesSettings';
import type { InitialBalance } from '../types/initialBalance';

type SettingsPageProps = {
  exchangeRates: ExchangeRatesToBYN;
  onRefreshRates: () => void;
  isRatesLoading: boolean;
  ratesError: string;
  exchangeRatesUpdatedAt: string;
  transactionCategories: string[];
  initialBudgetBalance: InitialBalance;
initialSavingsBalance: InitialBalance;
onChangeInitialBudgetBalance: (balance: InitialBalance) => void;
onChangeInitialSavingsBalance: (balance: InitialBalance) => void;
  onAddTransactionCategory: (category: string) => void;
  onDeleteTransactionCategory: (category: string) => void;
};

export function SettingsPage({
  exchangeRates,
  transactionCategories,
  onAddTransactionCategory,
  onDeleteTransactionCategory,
  onRefreshRates,
  isRatesLoading,
  ratesError,
  exchangeRatesUpdatedAt,
  initialBudgetBalance,
initialSavingsBalance,
onChangeInitialBudgetBalance,
onChangeInitialSavingsBalance,
}: SettingsPageProps) {
  const [defaultTab, setDefaultTab] = useState(loadDefaultTab);

function handleClearData() {
  const shouldClear = window.confirm(
    'Очистить все данные приложения? Это действие нельзя отменить.'
  );

  if (!shouldClear) {
    return;
  }

  localStorage.removeItem(STORAGE_KEYS.transactions);
  localStorage.removeItem(STORAGE_KEYS.savingTransactions);

  localStorage.removeItem(STORAGE_KEYS.exchangeRates);
  localStorage.removeItem(STORAGE_KEYS.exchangeRatesUpdatedAt);

  localStorage.removeItem(STORAGE_KEYS.budgetPeriodMode);
  localStorage.removeItem(STORAGE_KEYS.budgetCustomPeriod);

  localStorage.removeItem(STORAGE_KEYS.transactionCategories);

  localStorage.removeItem(STORAGE_KEYS.initialBudgetBalance);
  localStorage.removeItem(STORAGE_KEYS.initialSavingsBalance);

  localStorage.removeItem(STORAGE_KEYS.defaultTab);
  localStorage.removeItem(STORAGE_KEYS.financialGoal);
  localStorage.removeItem(STORAGE_KEYS.plannedGoalExpense);
  localStorage.removeItem(STORAGE_KEYS.plannedGoalExpenseName);

  window.location.reload();
}


  return (
    <div className="settings-page">
      <section className="settings-section">
        <div className="section-header">
          <div>
            <h2>Настройки</h2>
            <p className="section-subtitle">
              Управление данными, курсами валют и резервными копиями
            </p>
          </div>
        </div>
      </section>

      <section className="settings-card">
        <div>
          <h3>Стартовая вкладка</h3>
          <p>Выбранный раздел будет открываться при запуске или обновлении приложения.</p>
        </div>
        <select
          className="default-tab-select"
          aria-label="Вкладка по умолчанию"
          value={defaultTab}
          onChange={(event) => {
            const value = event.target.value;
            if (!isAppTab(value)) return;
            setDefaultTab(value);
            saveToLocalStorage(STORAGE_KEYS.defaultTab, value);
          }}
        >
          <option value="budget">Текущий бюджет</option>
          <option value="savings">Сбережения</option>
          <option value="goal">Моя финансовая цель</option>
          <option value="settings">Настройки</option>
        </select>
      </section>

      <ExchangeRatesCard
  exchangeRates={exchangeRates}
  updatedAt={exchangeRatesUpdatedAt}
  isLoading={isRatesLoading}
  error={ratesError}
  onRefreshRates={onRefreshRates}
/>
<InitialBalancesSettings
  initialBudgetBalance={initialBudgetBalance}
  initialSavingsBalance={initialSavingsBalance}
  onChangeInitialBudgetBalance={onChangeInitialBudgetBalance}
  onChangeInitialSavingsBalance={onChangeInitialSavingsBalance}
/>

      <TransactionCategoriesSettings
  categories={transactionCategories}
  onAddCategory={onAddTransactionCategory}
  onDeleteCategory={onDeleteTransactionCategory}
/>

      <BackupPanel />

      <section className="settings-card settings-card-danger">
        <div>
          <h3>Данные приложения</h3>
          <p>
            Можно очистить все сохранённые данные или заново загрузить
            демонстрационные операции.
          </p>
        </div>

  
          <button
            className="settings-button settings-button-danger"
            type="button"
            onClick={handleClearData}
          >
            Очистить всё
          </button>
  
      </section>
    </div>
  );
}