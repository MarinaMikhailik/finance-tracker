import { describe, expect, it } from 'vitest';

import {
  getCurrentBudgetPeriod,
  getCurrentCalendarMonthPeriod,
  getLastMonthPeriod,
  getPreviousCalendarMonthPeriod,
  isDateInPeriod,
} from './budgetPeriod';

describe('budgetPeriod utils', () => {
  describe('getLastMonthPeriod', () => {
    it('возвращает период за последний месяц для 10 июля', () => {
      const today = new Date('2026-07-10T00:00:00Z');
      expect(getLastMonthPeriod(today)).toEqual({
        startDate: '2026-06-11',
        endDate: '2026-07-10',
      });
    });

    it('возвращает период за последний месяц для 11 июля', () => {
      const today = new Date('2026-07-11T00:00:00Z');

      expect(getLastMonthPeriod(today)).toEqual({
        startDate: '2026-06-12',
        endDate: '2026-07-11',
      });
    });

    it('корректно обрабатывает переход через конец короткого месяца', () => {
      const today = new Date('2026-03-31T00:00:00Z');

      expect(getLastMonthPeriod(today)).toEqual({
        startDate: '2026-03-01',
        endDate: '2026-03-31',
      });
    });

    it('корректно обрабатывает переход через январь', () => {
   
      const today = new Date('2026-01-15T00:00:00Z');
      expect(getLastMonthPeriod(today)).toEqual({
        startDate: '2025-12-16',
        endDate: '2026-01-15',
      });
    });
  });

  describe('getCurrentCalendarMonthPeriod', () => {
    it('возвращает период с первого дня текущего месяца по сегодня', () => {
      const today = new Date('2026-07-10T00:00:00Z');
      expect(getCurrentCalendarMonthPeriod(today)).toEqual({
        startDate: '2026-07-01',
        endDate: '2026-07-10',
      });
    });

    it('корректно работает для первого дня месяца', () => {
      const today = new Date('2026-07-01T00:00:00Z');
      expect(getCurrentCalendarMonthPeriod(today)).toEqual({
        startDate: '2026-07-01',
        endDate: '2026-07-01',
      });
    });
  });

  describe('getPreviousCalendarMonthPeriod', () => {
    it('возвращает полный предыдущий календарный месяц', () => {
      const today = new Date('2026-07-10T00:00:00Z');

      expect(getPreviousCalendarMonthPeriod(today)).toEqual({
        startDate: '2026-06-01',
        endDate: '2026-06-30',
      });
    });

    it('корректно работает для января', () => {
      
      const today = new Date('2026-01-10T00:00:00Z');
      expect(getPreviousCalendarMonthPeriod(today)).toEqual({
        startDate: '2025-12-01',
        endDate: '2025-12-31',
      });
    });

    it('корректно работает для марта после февраля', () => {
      const today = new Date('2026-03-15T00:00:00Z');
      expect(getPreviousCalendarMonthPeriod(today)).toEqual({
        startDate: '2026-02-01',
        endDate: '2026-02-28',
      });
    });
  });

  describe('getCurrentBudgetPeriod', () => {
    it('возвращает тот же период, что и getLastMonthPeriod', () => {
      const today = new Date('2026-05-10T00:00:00Z');
      expect(getCurrentBudgetPeriod(today)).toEqual(
        getLastMonthPeriod(today)
      );
    });
  });

  describe('isDateInPeriod', () => {
    const period = {
      startDate: '2026-06-11',
      endDate: '2026-07-10',
    };

    it('возвращает true для даты внутри периода', () => {
      expect(isDateInPeriod('2026-06-20', period)).toBe(true);
    });

    it('возвращает true для даты начала периода', () => {
      expect(isDateInPeriod('2026-06-11', period)).toBe(true);
    });

    it('возвращает true для даты конца периода', () => {
      expect(isDateInPeriod('2026-07-10', period)).toBe(true);
    });

    it('возвращает false для даты до начала периода', () => {
      expect(isDateInPeriod('2026-06-10', period)).toBe(false);
    });

    it('возвращает false для даты после конца периода', () => {
      expect(isDateInPeriod('2026-07-11', period)).toBe(false);
    });
  });
});

