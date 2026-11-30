import { useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { STORAGE_KEYS } from '../constants/storageKeys';
import type { ExchangeRatesToBYN } from '../data/exchangeRates';
import { initialSavingTransactions } from '../data/savings';
import type { InitialBalance } from '../types/initialBalance';
import type { SavingTransaction } from '../types/saving';
import { convertCurrency, formatMoney } from '../utils/currency';
import { loadFromLocalStorage, saveToLocalStorage } from '../utils/localStorage';
import { formatMonth } from '../utils/month';
import { getSavingsBalanceWithInitialBalance } from '../features/savings/savingsCalculations';
import { getGoalProgress, getSixMonthAverage, projectSavings } from '../features/goals/goalCalculations';

type Props = {
  initialSavingsBalance: InitialBalance;
  exchangeRates: ExchangeRatesToBYN;
};

const money = (amount: number) => formatMoney(amount, 'USD');

export function FinancialGoalPage({ initialSavingsBalance, exchangeRates }: Props) {
  const [target, setTarget] = useState(() => loadFromLocalStorage<number | null>(STORAGE_KEYS.financialGoal, null));
  const [draft, setDraft] = useState(target === null ? '' : String(target));
  const [plannedExpense, setPlannedExpense] = useState(() => loadFromLocalStorage<number>(STORAGE_KEYS.plannedGoalExpense, 0));
  const [expenseDraft, setExpenseDraft] = useState(String(plannedExpense));
  const [expenseName, setExpenseName] = useState(() => loadFromLocalStorage<string>(STORAGE_KEYS.plannedGoalExpenseName, ''));
  const [nameDraft, setNameDraft] = useState(expenseName);
  const [months, setMonths] = useState(12);
  const transactions = loadFromLocalStorage<SavingTransaction[]>(STORAGE_KEYS.savingTransactions, initialSavingTransactions);
  const balance = getSavingsBalanceWithInitialBalance(transactions, initialSavingsBalance, 'USD', exchangeRates);
  const monthly = getSixMonthAverage(transactions, exchangeRates);
  const progress = target !== null && target > 0 ? getGoalProgress(balance, target, monthly, plannedExpense) : null;
  const initial = convertCurrency(initialSavingsBalance.amount, initialSavingsBalance.currency, 'USD', exchangeRates);
  const byMonth = new Map<string, number>();
  for (const t of transactions) {
    const month = t.date.slice(0, 7);
    const amount = convertCurrency(t.amount, t.currency, 'USD', exchangeRates);
    byMonth.set(month, (byMonth.get(month) ?? 0) + (t.type === 'deposit' ? amount : -amount));
  }
  let cumulative = initial;
  const chartData = [{ month: 'Старт', balance: initial }, ...Array.from(byMonth).sort(([a], [b]) => a.localeCompare(b)).map(([month, net]) => {
    cumulative += net;
    return { month: formatMonth(month), balance: Math.round(cumulative * 100) / 100 };
  })];

  return (
    <section className="financial-goal">
      <h2>Моя финансовая цель</h2>
      <div className="goal-card">
        <form onSubmit={(event) => {
          event.preventDefault();
          const value = Number(draft);
          if (!Number.isFinite(value) || value <= 0) return;
          const expense = Number(expenseDraft);
          if (!Number.isFinite(expense) || expense < 0) return;
          const roundedExpense = Math.round(expense * 100) / 100;
          const rounded = Math.round(value * 100) / 100;
          if (rounded <= 0) return;
          setTarget(rounded);
          setPlannedExpense(roundedExpense);
          setExpenseName(nameDraft.trim());
          saveToLocalStorage(STORAGE_KEYS.plannedGoalExpense, roundedExpense);
          saveToLocalStorage(STORAGE_KEYS.plannedGoalExpenseName, nameDraft.trim());
          saveToLocalStorage(STORAGE_KEYS.financialGoal, rounded);
        }}>
          <div className="goal-form-columns">
            <div className="goal-form-field">
              <label htmlFor="goal-target">Цель накоплений, USD</label>
              <input id="goal-target" type="number" min="0.01" step="0.01" required value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Например, 20000" />
            </div>
            <div className="goal-form-field">
              <label htmlFor="goal-expense-name">Планируемый расход</label>
              <input id="goal-expense-name" type="text" value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} placeholder="Например, отпуск" />
              <label htmlFor="goal-expense">Сумма расхода, USD</label>
              <input id="goal-expense" type="number" min="0" step="0.01" value={expenseDraft} onChange={(e) => setExpenseDraft(e.target.value)} />
            </div>
          </div>
          <div><button type="submit" className="add-transaction-button">Сохранить цель и расход</button></div>
        </form>
        <p>Текущие сбережения</p>
        <strong className="goal-amount">{money(balance)}</strong>
        {plannedExpense > 0 && <>
          <p>{expenseName || 'Планируемый расход'}: {money(plannedExpense)}</p>
          <p>Капитал после расхода: <strong>{money(balance - plannedExpense)}</strong></p>
        </>}
        {progress && <>
          <p>{progress.percent.toFixed(1)}% от общей суммы · {money((target ?? 0) + plannedExpense)}</p>
          <progress aria-label="Прогресс финансовой цели" max={100} value={Math.min(100, progress.percent)} />
          <div className="goal-result-row">
            <p>{progress.remaining === 0 ? '🎉 Цель достигнута!' : 'Осталось накопить: ' + money(progress.remaining)}</p>
            {progress.remaining > 0 && <p>При среднем темпе: {progress.months === null ? 'срок не определён' : progress.months + ' мес.'}</p>}
          </div>
        </>}
      </div>
      <div className="goal-card">
        <h3>Калькулятор накоплений</h3>
        <p>Средний чистый прирост за последние 6 завершённых календарных месяцев</p>
        <strong className="goal-amount">{money(monthly)} / мес.</strong>
        <p>Пополнения минус снятия, включая месяцы без операций.</p>
        <label htmlFor="goal-months">Период: {months} мес.</label>
        <input id="goal-months" type="range" min="1" max="60" value={months} onChange={(e) => setMonths(Number(e.target.value))} />
        <p>Прогноз капитала после планируемого расхода, без процентов</p>
        <strong className="goal-amount">{money(projectSavings(balance, monthly, months, plannedExpense))}</strong>
      </div>
      <div className="goal-card">
        <h3>Динамика капитала</h3>
        <p>Стартовый остаток и итог каждого месяца с операциями, в USD по текущим курсам.</p>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData} margin={{ top: 16, right: 24, bottom: 8, left: 12 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis width={72} />
            <Tooltip formatter={(value: unknown) => typeof value === 'number' ? money(value) : ''} />
            <Line type="monotone" dataKey="balance" name="Капитал" stroke="#16a34a" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
