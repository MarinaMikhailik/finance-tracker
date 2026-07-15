import type { Currency } from '../types/currency';
import type { ExchangeRatesToBYN } from '../data/exchangeRates';
import { defaultExchangeRatesToBYN } from '../data/exchangeRates';

type NbrbRate = {
  Cur_ID: number;
  Cur_Abbreviation: string;
  Cur_Scale: number;
  Cur_Name: string;
  Cur_OfficialRate: number;
};

const NBRB_RATES_URL = 'https://www.nbrb.by/api/exrates/rates?periodicity=0';

const supportedCurrencies: Currency[] = ['USD', 'EUR', 'RUB'];

export async function fetchExchangeRatesFromNbrb(): Promise<ExchangeRatesToBYN> {
  const response = await fetch(NBRB_RATES_URL);

  if (!response.ok) {
    throw new Error('Не удалось загрузить курсы валют');
  }

  const rates = (await response.json()) as NbrbRate[];

  const result: ExchangeRatesToBYN = {
    ...defaultExchangeRatesToBYN,
    BYN: 1,
  };

  supportedCurrencies.forEach((currency) => {
    const rate = rates.find((item) => item.Cur_Abbreviation === currency);

    if (!rate) {
      return;
    }

    result[currency] = rate.Cur_OfficialRate / rate.Cur_Scale;
  });

  return result;
}