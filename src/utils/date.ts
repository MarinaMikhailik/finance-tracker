export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('ru-BY').format(new Date(date));
}

export function formatDateRange(startDate: string, endDate: string): string {
  return `${formatDate(startDate)} — ${formatDate(endDate)}`;
}

export function formatDateTime(date: string): string {
  return new Intl.DateTimeFormat('ru-BY', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(date));
}