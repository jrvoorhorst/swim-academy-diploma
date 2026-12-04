import 'dotenv/config';
import path from 'node:path';

export const INPUT_FILE_NAME = 'Deelnemers SwimAcademy Actueel.xlsx';
export const INPUT_PATH = path.resolve(process.cwd(), INPUT_FILE_NAME);
export const OUTPUT_ROOT = path.resolve(process.cwd(), 'output');
/** Samengestelde PDF, met de afzwemdatum (jjjj-MM-dd) in de naam. */
export const mergedFileName = (afzwemdatumIso: string): string => `Diploma's samengesteld ${afzwemdatumIso}.pdf`;

/** Validatieregels voor de lijst. */
export const MAX_AGE_YEARS_EXCLUSIVE = 15;
export const MAX_DAYS_AHEAD = 28;

/** CLI-vlag voor testruns: verwerk alleen de eerste deelnemer met een geldig onderdeel. */
export const FIRST_ONLY_FLAG = '--first';

export const ANVIL_FILL_URL = 'https://app.useanvil.com/api/v1/fill';

export function getAnvilApiKey(): string {
  const key = process.env.ANVIL_API_KEY?.trim();
  if (!key) {
    throw new Error('ANVIL_API_KEY ontbreekt. Kopieer .env.example naar .env en vul de Anvil API-key in.');
  }
  return key;
}
