export type BudgetPeriod = {
  startDate: string;
  endDate: string;
};

export type BudgetPeriodMode =
  | 'lastMonth'
  | 'currentMonth'
  | 'previousMonth'
  | 'allTime'
  | 'custom';

function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getLastDayOfMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function subtractOneMonthClamped(date: Date): Date {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  const previousMonth = month - 1;
  const lastDayOfPreviousMonth = getLastDayOfMonth(year, previousMonth);

  const safeDay = Math.min(day, lastDayOfPreviousMonth);

   return new Date(Date.UTC(year, previousMonth, safeDay));
}

export function getLastMonthPeriod(today: Date = new Date()): BudgetPeriod {
   const previousMonthSameDate = subtractOneMonthClamped(today);

  // Снова используем UTC методы и Date.UTC
  const startDate = new Date(Date.UTC(
    previousMonthSameDate.getUTCFullYear(),
    previousMonthSameDate.getUTCMonth(),
    previousMonthSameDate.getUTCDate() + 1 
  ));

  return {
    startDate: toDateInputValue(startDate),
    endDate: toDateInputValue(today),
  };
}

export function getCurrentCalendarMonthPeriod(
  today: Date = new Date()
): BudgetPeriod {
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();

 const startDate = new Date(Date.UTC(year, month, 1));

  return {
    startDate: toDateInputValue(startDate),
    endDate: toDateInputValue(today),
  };
}

export function getPreviousCalendarMonthPeriod(
  today: Date = new Date()
): BudgetPeriod {
  // Получаем год и месяц в UTC
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();

  // Создаем первый и последний дни предыдущего месяца строго в UTC
  const previousMonthStart = new Date(Date.UTC(year, month - 1, 1));
  const previousMonthEnd = new Date(Date.UTC(year, month, 0));

  return {
    startDate: toDateInputValue(previousMonthStart),
    endDate: toDateInputValue(previousMonthEnd),
  };
}

export function getCurrentBudgetPeriod(today: Date = new Date()): BudgetPeriod {
  return getLastMonthPeriod(today);
}

export function isDateInPeriod(date: string, period: BudgetPeriod): boolean {
  return date >= period.startDate && date <= period.endDate;
}