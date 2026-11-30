import { STORAGE_KEYS } from '../constants/storageKeys';
import type { AppTab } from '../types/appTab';
import { loadFromLocalStorage } from './localStorage';

export function isAppTab(value: unknown): value is AppTab {
  return value === 'budget' || value === 'savings' || value === 'goal' || value === 'settings';
}

export function resolveDefaultTab(value: unknown): AppTab {
  return isAppTab(value) ? value : 'budget';
}

export function loadDefaultTab(): AppTab {
  return resolveDefaultTab(loadFromLocalStorage<unknown>(STORAGE_KEYS.defaultTab, 'budget'));
}
