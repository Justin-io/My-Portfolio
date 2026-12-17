export const edition = '2026-12-17';
const calendar = new Intl.DateTimeFormat('en-US', {
  timeZone: 'UTC',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});
export const displayDate = (iso: string) => calendar.format(new Date(iso));
export const noteNumber = (id: number) => String(id).padStart(2, '0');
