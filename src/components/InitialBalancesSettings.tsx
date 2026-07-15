import { useState } from 'react';

import type { Currency } from '../types/currency';
import type { InitialBalance } from '../types/initialBalance';

type InitialBalancesSettingsProps = {
  initialBudgetBalance: InitialBalance;
  initialSavingsBalance: InitialBalance;
  onChangeInitialBudgetBalance: (balance: InitialBalance) => void;
  onChangeInitialSavingsBalance: (balance: InitialBalance) => void;
};

export function InitialBalancesSettings({
  initialBudgetBalance,
  initialSavingsBalance,
  onChangeInitialBudgetBalance,
  onChangeInitialSavingsBalance,
}: InitialBalancesSettingsProps) {
  const [budgetAmount, setBudgetAmount] = useState(
    String(initialBudgetBalance.amount)
  );

  const [savingsAmount, setSavingsAmount] = useState(
    String(initialSavingsBalance.amount)
  );

  function handleBudgetAmountBlur() {
    const amount = Number(budgetAmount);

    onChangeInitialBudgetBalance({
      ...initialBudgetBalance,
      amount: Number.isNaN(amount) ? 0 : amount,
    });
  }

  function handleSavingsAmountBlur() {
    const amount = Number(savingsAmount);

    onChangeInitialSavingsBalance({
      ...initialSavingsBalance,
      amount: Number.isNaN(amount) ? 0 : amount,
    });
  }

  return (
    <section className="settings-card initial-balances-card">
      <div>
        <h3>Стартовые остатки</h3>
        <p>
          Эти суммы были на старте ведения учёта. Они не влияют на аналитику,
          но учитываются в общем балансе и остатке сбережений.
        </p>
      </div>

      <div className="initial-balances-content">
        <div className="initial-balance-row">
          <div>
            <strong>Текущий бюджет</strong>
            <span>Влияет на общий баланс</span>
          </div>

          <input
            type="number"
            step="0.01"
            value={budgetAmount}
            onChange={(event) => setBudgetAmount(event.target.value)}
            onBlur={handleBudgetAmountBlur}
          />

          <select
            value={initialBudgetBalance.currency}
            onChange={(event) =>
              onChangeInitialBudgetBalance({
                ...initialBudgetBalance,
                currency: event.target.value as Currency,
              })
            }
          >
            <option value="BYN">BYN</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="RUB">RUB</option>
          </select>
        </div>

        <div className="initial-balance-row">
          <div>
            <strong>Сбережения</strong>
            <span>Влияет на остаток сбережений</span>
          </div>

          <input
            type="number"
            step="0.01"
            value={savingsAmount}
            onChange={(event) => setSavingsAmount(event.target.value)}
            onBlur={handleSavingsAmountBlur}
          />

          <select
            value={initialSavingsBalance.currency}
            onChange={(event) =>
              onChangeInitialSavingsBalance({
                ...initialSavingsBalance,
                currency: event.target.value as Currency,
              })
            }
          >
            <option value="BYN">BYN</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="RUB">RUB</option>
          </select>
        </div>
      </div>
    </section>
  );
}