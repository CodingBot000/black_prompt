export function formatStartDateISO(baseDate: Date): string {
  const startYear = baseDate.getFullYear() + 3;
  return `${startYear}-01-01`;
}

export function addDaysISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatKoreanDate(dateISO: string): string {
  const [y, m, d] = dateISO.split("-");
  return `${y}.${m}.${d}`;
}
