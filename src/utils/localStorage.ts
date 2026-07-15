export function loadFromLocalStorage<T>(key: string, fallbackValue: T): T {
  try {
    const savedValue = localStorage.getItem(key);

    if (!savedValue) {
      return fallbackValue;
    }

    return JSON.parse(savedValue) as T;
  } catch {
    return fallbackValue;
  }
}

export function saveToLocalStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.error(`Не удалось сохранить данные в localStorage по ключу ${key}`);
  }
}