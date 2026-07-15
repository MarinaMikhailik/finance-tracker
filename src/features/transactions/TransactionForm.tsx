import { useState } from 'react';

import type { Currency } from '../../types/currency';
import type {
  PaymentMethod,
  Transaction,
  TransactionType,
} from '../../types/transaction';

type TransactionFormProps = {
  categories: string[];
  editingTransaction: Transaction | null;
  onAddTransaction: (transaction: Transaction) => void;
  onUpdateTransaction: (transaction: Transaction) => void;
  onCancelEdit: () => void;
};

type TransactionFormState = {
  type: TransactionType;
  amount: string;
  currency: Currency;
  category: string;
  date: string;
  description: string;
  paymentMethod: PaymentMethod;
};

const today = new Date().toISOString().slice(0, 10);

function createInitialFormState(
  editingTransaction: Transaction | null
): TransactionFormState {
  if (editingTransaction) {
    return {
      type: editingTransaction.type,
      amount: String(editingTransaction.amount),
      currency: editingTransaction.currency,
      category: editingTransaction.category,
      date: editingTransaction.date,
      description: editingTransaction.description || '',
      paymentMethod: editingTransaction.paymentMethod,
    };
  }

  return {
    type: 'expense',
    amount: '',
    currency: 'BYN',
    category: '',
    date: today,
    description: '',
    paymentMethod: 'card',
  };
}

export function TransactionForm(props: TransactionFormProps) {
  return (
    <TransactionFormInner
      key={props.editingTransaction?.id || 'new-transaction'}
      {...props}
    />
  );
}

function TransactionFormInner({
  categories,
  editingTransaction,
  onAddTransaction,
  onUpdateTransaction,
  onCancelEdit,
}: TransactionFormProps) {
  const [formState, setFormState] = useState<TransactionFormState>(() =>
    createInitialFormState(editingTransaction)
  );

  const [error, setError] = useState('');

  const isEditMode = Boolean(editingTransaction);

  function resetForm() {
    setFormState(createInitialFormState(null));
    setError('');
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const amount = Number(formState.amount);

    if (!formState.amount.trim()) {
      setError('Введите сумму');
      return;
    }

    if (Number.isNaN(amount) || amount <= 0) {
      setError('Сумма должна быть больше 0');
      return;
    }

    if (!formState.category.trim()) {
      setError('Выберите категорию');
      return;
    }

    if (!formState.date) {
      setError('Выберите дату');
      return;
    }

    const transaction: Transaction = {
      id: editingTransaction?.id || crypto.randomUUID(),
      type: formState.type,
      amount,
      currency: formState.currency,
      category: formState.category,
      date: formState.date,
      description: formState.description.trim(),
      paymentMethod: formState.paymentMethod,
    };

    if (isEditMode) {
      onUpdateTransaction(transaction);
    } else {
      onAddTransaction(transaction);
      resetForm();
    }
  }

  function handleCancelEdit() {
    resetForm();
    onCancelEdit();
  }

  return (
    <section className="transaction-form-section">
      <h2>{isEditMode ? 'Редактировать операцию' : 'Добавить операцию'}</h2>

      <form className="transaction-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="transaction-type">Тип</label>

          <select
            id="transaction-type"
            value={formState.type}
            onChange={(event) =>
              setFormState({
                ...formState,
                type: event.target.value as TransactionType,
              })
            }
          >
            <option value="income">Доход</option>
            <option value="expense">Расход</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="transaction-amount">Сумма</label>

          <input
            id="transaction-amount"
            type="number"
            min="0"
            step="0.01"
            value={formState.amount}
            placeholder="Например: 120"
            onChange={(event) => {
              setFormState({
                ...formState,
                amount: event.target.value,
              });

              setError('');
            }}
          />
        </div>

        <div className="form-field">
          <label htmlFor="transaction-currency">Валюта</label>

          <select
            id="transaction-currency"
            value={formState.currency}
            onChange={(event) =>
              setFormState({
                ...formState,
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

        <div className="form-field">
          <label htmlFor="transaction-category">Категория</label>

          <select
            id="transaction-category"
            value={formState.category}
            onChange={(event) => {
              setFormState({
                ...formState,
                category: event.target.value,
              });

              setError('');
            }}
          >
            <option value="">Выберите категорию</option>

            {categories.map((category) => (
              <option value={category} key={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="transaction-date">Дата</label>

          <input
            id="transaction-date"
            type="date"
            value={formState.date}
            onChange={(event) =>
              setFormState({
                ...formState,
                date: event.target.value,
              })
            }
          />
        </div>

        <div className="form-field">
          <label htmlFor="transaction-payment-method">Способ оплаты</label>

          <select
            id="transaction-payment-method"
            value={formState.paymentMethod}
            onChange={(event) =>
              setFormState({
                ...formState,
                paymentMethod: event.target.value as PaymentMethod,
              })
            }
          >
            <option value="card">Карта</option>
            <option value="cash">Наличные</option>
            <option value="transfer">Перевод</option>
          </select>
        </div>

        <div className="form-field form-field-wide">
          <label htmlFor="transaction-description">Описание</label>

          <input
            id="transaction-description"
            type="text"
            value={formState.description}
            placeholder="Например: Покупка продуктов"
            onChange={(event) =>
              setFormState({
                ...formState,
                description: event.target.value,
              })
            }
          />
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button className="add-transaction-button" type="submit">
            {isEditMode ? 'Сохранить изменения' : 'Добавить операцию'}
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