import { describe, expect, it } from 'vitest';

import type { ExchangeRatesToBYN } from '../data/exchangeRates';
import {
  convertCurrency,
  convertFromBYN,
  convertToBYN,
  formatMoney,
} from './currency';

const testExchangeRates: ExchangeRatesToBYN = {
  BYN: 1,
  USD: 3,
  EUR: 4,
  RUB: 0.03,
};

describe('currency utils', () => {
  describe('convertToBYN', () => {
    it('конвертирует BYN в BYN без изменений', () => {
      expect(convertToBYN(100, 'BYN', testExchangeRates)).toBe(100);
    });

    it('конвертирует USD в BYN', () => {
      expect(convertToBYN(100, 'USD', testExchangeRates)).toBe(300);
    });

    it('конвертирует EUR в BYN', () => {
      expect(convertToBYN(50, 'EUR', testExchangeRates)).toBe(200);
    });

    it('конвертирует RUB в BYN', () => {
      expect(convertToBYN(1000, 'RUB', testExchangeRates)).toBe(30);
    });
  });

  describe('convertFromBYN', () => {
    it('конвертирует BYN в BYN без изменений', () => {
      expect(convertFromBYN(100, 'BYN', testExchangeRates)).toBe(100);
    });

    it('конвертирует BYN в USD', () => {
      expect(convertFromBYN(300, 'USD', testExchangeRates)).toBe(100);
    });

    it('конвертирует BYN в EUR', () => {
      expect(convertFromBYN(200, 'EUR', testExchangeRates)).toBe(50);
    });

    it('конвертирует BYN в RUB', () => {
      expect(convertFromBYN(30, 'RUB', testExchangeRates)).toBe(1000);
    });
  });

  describe('convertCurrency', () => {
    it('возвращает ту же сумму, если валюта не меняется', () => {
      expect(convertCurrency(100, 'USD', 'USD', testExchangeRates)).toBe(100);
    });

    it('конвертирует USD в BYN', () => {
      expect(convertCurrency(100, 'USD', 'BYN', testExchangeRates)).toBe(300);
    });

    it('конвертирует BYN в USD', () => {
      expect(convertCurrency(300, 'BYN', 'USD', testExchangeRates)).toBe(100);
    });

    it('конвертирует USD в EUR через BYN', () => {
      expect(convertCurrency(100, 'USD', 'EUR', testExchangeRates)).toBe(75);
    });

    it('конвертирует EUR в USD через BYN', () => {
      expect(convertCurrency(100, 'EUR', 'USD', testExchangeRates)).toBeCloseTo(
        133.3333,
        4
      );
    });

    it('конвертирует RUB в USD через BYN', () => {
      expect(convertCurrency(1000, 'RUB', 'USD', testExchangeRates)).toBe(10);
    });
  });

  describe('formatMoney', () => {
    it('форматирует BYN как денежное значение', () => {
      const result = formatMoney(123.45, 'BYN');

      expect(result).toContain('123');
      expect(result).toContain('45');
    });

    it('форматирует USD как денежное значение', () => {
      const result = formatMoney(100, 'USD');

      expect(result).toContain('100');
    });

    it('форматирует EUR как денежное значение', () => {
      const result = formatMoney(100, 'EUR');

      expect(result).toContain('100');
    });

    it('по умолчанию форматирует в BYN', () => {
      const result = formatMoney(50);

      expect(result).toContain('50');
    });
  });
});