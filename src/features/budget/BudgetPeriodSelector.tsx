import type {
  BudgetPeriod,
  BudgetPeriodMode,
} from '../../utils/budgetPeriod';

type BudgetPeriodSelectorProps = {
  mode: BudgetPeriodMode;
  customPeriod: BudgetPeriod;
  onChangeMode: (mode: BudgetPeriodMode) => void;
  onChangeCustomPeriod: (period: BudgetPeriod) => void;
};

export function BudgetPeriodSelector({
  mode,
  customPeriod,
  onChangeMode,
  onChangeCustomPeriod,
}: BudgetPeriodSelectorProps) {
  return (
    <section className="period-selector">
      <div className="filter-field">
        <label htmlFor="budget-period-mode">Период</label>

        <select
          id="budget-period-mode"
          value={mode}
          onChange={(event) =>
            onChangeMode(event.target.value as BudgetPeriodMode)
          }
        >
          <option value="lastMonth">Последний месяц</option>
          <option value="currentMonth">Текущий месяц</option>
          <option value="previousMonth">Прошлый месяц</option>
          <option value="allTime">Все время</option>
          <option value="custom">Свой период</option>
        </select>
      </div>

      {mode === 'custom' && (
        <>
          <div className="filter-field">
            <label htmlFor="custom-start-date">С даты</label>

            <input
              id="custom-start-date"
              type="date"
              value={customPeriod.startDate}
              onChange={(event) =>
                onChangeCustomPeriod({
                  ...customPeriod,
                  startDate: event.target.value,
                })
              }
            />
          </div>

          <div className="filter-field">
            <label htmlFor="custom-end-date">По дату</label>

            <input
              id="custom-end-date"
              type="date"
              value={customPeriod.endDate}
              onChange={(event) =>
                onChangeCustomPeriod({
                  ...customPeriod,
                  endDate: event.target.value,
                })
              }
            />
          </div>
        </>
      )}
    </section>
  );
}