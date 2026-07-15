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