import { useState } from 'react';

type TransactionCategoriesSettingsProps = {
  categories: string[];
  onAddCategory: (category: string) => void;
  onDeleteCategory: (category: string) => void;
};

export function TransactionCategoriesSettings({
  categories,
  onAddCategory,
  onDeleteCategory,
}: TransactionCategoriesSettingsProps) {
  const [categoryName, setCategoryName] = useState('');
  const [error, setError] = useState('');

  function handleAddCategory() {
    const trimmedCategoryName = categoryName.trim();

    if (!trimmedCategoryName) {
      setError('Введите название категории');
      return;
    }

    const categoryExists = categories.some(
      (category) =>
        category.toLowerCase() === trimmedCategoryName.toLowerCase()
    );

    if (categoryExists) {
      setError('Такая категория уже есть');
      return;
    }

    onAddCategory(trimmedCategoryName);

    setCategoryName('');
    setError('');
  }

  return (
    <section className="settings-card categories-settings-card">
      <div>
        <h3>Категории операций</h3>
        <p>Эти категории используются при добавлении доходов и расходов.</p>
      </div>

      <div className="categories-settings-content">
        <div className="category-add-form">
          <input
            type="text"
            value={categoryName}
            placeholder="Например: Аптека"
            onChange={(event) => {
              setCategoryName(event.target.value);
              setError('');
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                handleAddCategory();
              }
            }}
          />

          <button
            className="settings-button"
            type="button"
            onClick={handleAddCategory}
          >
            Добавить
          </button>
        </div>

        {error && <p className="settings-error">{error}</p>}

        <div className="categories-list">
          {categories.map((category) => (
            <div className="category-settings-row" key={category}>
              <span>{category}</span>

              <button
                className="category-delete-button"
                type="button"
                onClick={() => onDeleteCategory(category)}
              >
                Удалить
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}