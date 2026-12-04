const DUTCH_DATE = /^(\d{1,2})-(\d{1,2})-(\d{4})$/;

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Parset strikt dd-MM-jjjj naar een lokale datum (00:00); undefined bij ongeldige of niet-bestaande datum. */
export function parseDutchDate(text: string): Date | undefined {
  const m = DUTCH_DATE.exec(text.trim());
  if (!m) return undefined;
  const [day, month, year] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(year, month - 1, day);
  const valid = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return valid ? date : undefined;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function isMonday(date: Date): boolean {
  return date.getDay() === 1;
}

/** Leeftijd in hele jaren op de peildatum. */
export function ageOn(birth: Date, reference: Date): number {
  let age = reference.getFullYear() - birth.getFullYear();
  const birthdayPassed =
    reference.getMonth() > birth.getMonth() ||
    (reference.getMonth() === birth.getMonth() && reference.getDate() >= birth.getDate());
  if (!birthdayPassed) age -= 1;
  return age;
}

/** jjjj-MM-dd, geschikt voor bestandsnamen. */
export function isoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
