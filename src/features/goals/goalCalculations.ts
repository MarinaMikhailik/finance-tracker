export function getGoalProgress(balance: number, target: number, monthly: number) {
  const remaining = Math.max(0, Math.round((target - balance) * 100) / 100);
  return {
    remaining,
    percent: target > 0 ? Math.max(0, balance / target * 100) : 0,
    months: remaining === 0 ? 0 : monthly > 0 ? Math.ceil(remaining / monthly) : null,
  };
}

export function projectSavings(balance: number, monthly: number, months: number) {
  return Math.round((balance + monthly * months) * 100) / 100;
}
