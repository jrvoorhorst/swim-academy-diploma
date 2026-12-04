import type { CellValue } from 'exceljs';

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Maakt van een Excel-celwaarde een nette tekst; datums worden dd-MM-jjjj (gelijk aan de tekstdatums in de lijst). */
export function cellText(value: CellValue | undefined): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    return `${pad(value.getUTCDate())}-${pad(value.getUTCMonth() + 1)}-${value.getUTCFullYear()}`;
  }
  if (typeof value === 'object') {
    if ('richText' in value) return value.richText.map((p) => p.text).join('').trim();
    if ('result' in value) return cellText(value.result as CellValue);
    if ('text' in value) return String(value.text).trim();
    return '';
  }
  return String(value).trim();
}
