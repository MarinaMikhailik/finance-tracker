import type { BudgetPeriod } from './budgetPeriod';
import { isDateInPeriod } from './budgetPeriod';

type ItemWithDate = {
  date: string;
};

export function filterByPeriod<T extends ItemWithDate>(
  items: T[],
  period: BudgetPeriod
): T[] {
  return items.filter((item) => isDateInPeriod(item.date, period));
}