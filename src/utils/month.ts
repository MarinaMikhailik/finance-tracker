export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split('-');

  return new Intl.DateTimeFormat('ru-BY', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(Number(year), Number(monthNumber) - 1));
}