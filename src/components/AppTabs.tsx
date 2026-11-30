import type { AppTab } from '../types/appTab';

type AppTabsProps = {
  activeTab: AppTab;
  onChangeTab: (tab: AppTab) => void;
};

export function AppTabs({ activeTab, onChangeTab }: AppTabsProps) {
  return (
    <nav className="app-tabs" aria-label="Разделы приложения">
      <button
        className={
          activeTab === 'budget' ? 'app-tab app-tab-active' : 'app-tab'
        }
        type="button"
        onClick={() => onChangeTab('budget')}
      >
        Текущий бюджет
      </button>

      <button
        className={
          activeTab === 'savings' ? 'app-tab app-tab-active' : 'app-tab'
        }
        type="button"
        onClick={() => onChangeTab('savings')}
      >
        Сбережения
      </button>

      <button
        className={activeTab === 'goal' ? 'app-tab app-tab-active' : 'app-tab'}
        type="button"
        onClick={() => onChangeTab('goal')}
      >
        Моя финансовая цель
      </button>

      <button
        className={
          activeTab === 'settings' ? 'app-tab app-tab-active' : 'app-tab'
        }
        type="button"
        onClick={() => onChangeTab('settings')}
      >
        Настройки
      </button>
    </nav>
  );
}