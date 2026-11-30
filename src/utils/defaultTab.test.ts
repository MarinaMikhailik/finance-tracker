import { describe, expect, it } from 'vitest';
import { resolveDefaultTab } from './defaultTab';

describe('default tab', () => {
  it.each(['budget', 'savings', 'goal', 'settings'])('preserves valid tab %s', (tab) => {
    expect(resolveDefaultTab(tab)).toBe(tab);
  });
  it.each([undefined, null, '', 'unknown', 1, {}])('falls back to budget for invalid value %s', (value) => {
    expect(resolveDefaultTab(value)).toBe('budget');
  });
});
