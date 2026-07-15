import { useState } from 'react';

import type { Currency } from '../../types/currency';
import type {
  SavingTransaction,
  SavingTransactionType,
} from '../../types/saving';

type SavingTransactionFormProps = {
  editingSavingTransaction: SavingTransaction | null;
  onAddSavingTransaction: (transaction: SavingTransaction) => void;
  onUpdateSavingTransaction: (transaction: SavingTransaction) => void;
  onCancelEdit: () => void;
};

type SavingTransactionFormState = {
  type: SavingTransactionType;
  amount: string;
  currency: Currency;
  date: string;
  description: string;
};

function createInitialFormState(
  editingSavingTransaction: SavingTransaction | null
): SavingTransactionFormState {
  if (!editingSavingTransaction) {
    return {
      type: 'deposit',
      amount: '',
      currency: 'USD',
      date: new Date().toISOString().slice(0, 10),
      description: '',
    };
  }

  return {
    type: editingSavingTransaction.type,
    amount: String(editingSavingTransaction.amount),
    currency: editingSavingTransaction.currency,
    date: editingSavingTransaction.date,
    description: editingSavingTransaction.description || '',
  };
}

export function SavingTransactionForm(props: SavingTransactionFormProps) {
  return (
    <SavingTransactionFormInner
      key={props.editingSavingTransaction?.id || 'new-saving-transaction'}
      {...props}
    />
  );
}

function SavingTransactionFormInner({
  editingSavingTransaction,
  onAddSavingTransaction,
  onUpdateSavingTransaction,
  onCancelEdit,
}: SavingTransactionFormProps) {
  const [form, setForm] = useState<SavingTransactionFormState>(() =>
    createInitialFormState(editingSavingTransaction)
  );

  const [error, setError] = useState('');

  const isEditMode = Boolean(editingSavingTransaction);

  function updateField<FieldName extends keyof SavingTransactionFormState>(
    fieldName: FieldName,
    value: SavingTransactionFormState[FieldName]
  ) {
    setForm((currentForm) => ({
      ...currentForm,
      [fieldName]: value,
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const amount = Number(form.amount);

    if (!form.amount.trim()) {
      setError('Укажите сумму');
      return;
    }

    if (Number.isNaN(amount) || amount <= 0) {
      setError('Сумма должна быть больше 0');
      return;
    }

    if (!form.date) {
      setError('Укажите дату');
      return;
    }

    const transactionData: SavingTransaction = {
      id: editingSavingTransaction?.id || crypto.randomUUID(),
      type: form.type,
      amount,
      currency: form.currency,
      date: form.date,
      description: form.description.trim(),
    };

    if (isEditMode) {
      onUpdateSavingTransaction(transactionData);
    } else {
      onAddSavingTransaction(transactionData);
    }

    setForm(createInitialFormState(null));
    setError('');
  }

  function handleCancelEdit() {
    setForm(createInitialFormState(null));
    setError('');
    onCancelEdit();
  }

  return (
    <section className="transaction-form-section">
      <h2>
        {isEditMode
          ? 'Редактировать операцию по сбережениям'
          : 'Добавить операцию по сбережениям'}
      </h2>

      <form className="transaction-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="saving-type">Операция</label>
          <select
            id="saving-type"
            value={form.type}
            onChange={(event) =>
              updateField('type', event.target.value as SavingTransactionType)
            }
          >
            <option value="deposit">+ Отложили</option>
            <option value="withdrawal">- Забрали</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="saving-amount">Сумма</label>
          <input
            id="saving-amount"
            type="number"
            min="0"
            step="0.01"
            value={form.amount}
            placeholder="Например, 100"
            onChange={(event) => updateField('amount', event.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="saving-currency">Валюта</label>
          <select
            id="saving-currency"
            value={form.currency}
            onChange={(event) =>
              updateField('currency', event.target.value as Currency)
            }
          >
            <option value="USD">USD</option>
            <option value="BYN">BYN</option>
            <option value="EUR">EUR</option>
            <option value="RUB">RUB</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="saving-date">Дата</label>
          <input
            id="saving-date"
            type="date"
            value={form.date}
            onChange={(event) => updateField('date', event.target.value)}
          />
        </div>

        <div className="form-field form-field-wide">
          <label htmlFor="saving-description">Комментарий</label>
          <input
            id="saving-description"
            type="text"
            value={form.description}
            placeholder="Например, отложили с зарплаты"
            onChange={(event) =>
              updateField('description', event.target.value)
            }
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button className="add-transaction-button" type="submit">
            {isEditMode ? 'Сохранить изменения' : 'Добавить'}
          </button>

          {isEditMode && (
            <button
              className="cancel-edit-button"
              type="button"
              onClick={handleCancelEdit}
            >
              Отменить
            </button>
          )}
        </div>
      </form>
    </section>
  );
}