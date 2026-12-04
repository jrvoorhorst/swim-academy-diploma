import { MAX_AGE_YEARS_EXCLUSIVE, MAX_DAYS_AHEAD } from '../config.js';
import type { SheetRow } from '../excel/readSheetRows.js';
import { findTemplate, isIgnoredOnderdeel } from '../templates.js';
import { addDays, ageOn, isMonday, parseDutchDate, startOfDay } from '../utils/dutchDate.js';

export interface Participant {
  onderdeel: string;
  templateId: string;
  /** Sorteervolgorde van het onderdeel (positie in TEMPLATES). */
  order: number;
  naam: string;
  geboortedatum: string;
  afzwemdatum: string;
  row: number;
}

export interface ValidationResult {
  /** Gesorteerd per onderdeel; binnen een onderdeel in lijstvolgorde. */
  participants: Participant[];
  errors: string[];
  warnings: string[];
  /** De (gelijke) afzwemdatum van alle deelnemers; alleen gezet als die eenduidig en geldig is. */
  afzwemdatum?: Date;
}

/** Minimaal twee delen, gescheiden door precies één spatie, zonder spatie aan begin of eind. */
const NAME_PATTERN = /^\S+( \S+)+$/;

export function validateRows(rows: SheetRow[], now: Date = new Date()): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const participants: Participant[] = [];

  for (const r of rows) {
    const template = findTemplate(r.onderdeel);
    if (!template) {
      if (isIgnoredOnderdeel(r.onderdeel)) continue;
      if (!r.naam && !r.geboortedatum && !r.afzwemdatum) {
        warnings.push(`Rij ${r.row}: "${r.onderdeel}" genegeerd (geen deelnemer, waarschijnlijk een notitie)`);
      } else {
        errors.push(`Rij ${r.row}: onbekend onderdeel "${r.onderdeel}"`);
      }
      continue;
    }

    const rowErrors: string[] = [];
    if (!r.naam) rowErrors.push('naam ontbreekt');
    else if (!NAME_PATTERN.test(r.naam)) rowErrors.push(`naam "${r.naam}" moet uit minimaal 2 delen bestaan, gescheiden door 1 spatie`);
    if (!r.geboortedatum) rowErrors.push('geboortedatum ontbreekt');
    else if (!parseDutchDate(r.geboortedatum)) rowErrors.push(`geboortedatum "${r.geboortedatum}" is geen geldige datum (dd-mm-jjjj)`);
    if (!r.afzwemdatum) rowErrors.push('afzwemdatum ontbreekt');
    else if (!parseDutchDate(r.afzwemdatum)) rowErrors.push(`afzwemdatum "${r.afzwemdatum}" is geen geldige datum (dd-mm-jjjj)`);
    errors.push(...rowErrors.map((e) => `Rij ${r.row} (${r.onderdeel} - ${r.naam || '?'}): ${e}`));

    participants.push({ ...r, onderdeel: template.onderdeel, templateId: template.templateId, order: template.order });
  }

  const afzwemdatum = validateAfzwemdatum(participants, now, errors);
  validateAges(participants, errors);

  if (participants.length === 0 && errors.length === 0) errors.push('Geen deelnemers met een geldig onderdeel gevonden');

  participants.sort((a, b) => a.order - b.order); // stabiel: lijstvolgorde blijft binnen een onderdeel
  return { participants, errors, warnings, afzwemdatum };
}

/** Alle afzwemdata gelijk, op een maandag, in de toekomst en binnen MAX_DAYS_AHEAD dagen. */
function validateAfzwemdatum(participants: Participant[], now: Date, errors: string[]): Date | undefined {
  const distinct = [...new Set(participants.map((p) => p.afzwemdatum).filter((d) => parseDutchDate(d)))];
  if (distinct.length > 1) {
    errors.push(`Afzwemdatum moet voor alle rijen gelijk zijn, gevonden: ${distinct.join(', ')}`);
    return undefined;
  }
  const first = distinct[0];
  const date = first ? parseDutchDate(first) : undefined;
  if (!first || !date) return undefined;

  const today = startOfDay(now);
  const latest = addDays(today, MAX_DAYS_AHEAD);
  if (!isMonday(date)) errors.push(`Afzwemdatum ${first} is geen maandag`);
  if (date <= today) errors.push(`Afzwemdatum ${first} ligt niet in de toekomst`);
  else if (date > latest) errors.push(`Afzwemdatum ${first} ligt meer dan ${MAX_DAYS_AHEAD / 7} weken vooruit`);
  return date;
}

/** Leeftijd op de afzwemdatum van de rij moet onder MAX_AGE_YEARS_EXCLUSIVE liggen. */
function validateAges(participants: Participant[], errors: string[]): void {
  for (const p of participants) {
    const birth = parseDutchDate(p.geboortedatum);
    const swim = parseDutchDate(p.afzwemdatum);
    if (!birth || !swim) continue;
    const age = ageOn(birth, swim);
    if (age < 0) errors.push(`Rij ${p.row} (${p.onderdeel} - ${p.naam}): geboortedatum ${p.geboortedatum} ligt na de afzwemdatum`);
    else if (age >= MAX_AGE_YEARS_EXCLUSIVE) {
      errors.push(`Rij ${p.row} (${p.onderdeel} - ${p.naam}): leeftijd ${age} jaar, moet jonger dan ${MAX_AGE_YEARS_EXCLUSIVE} zijn`);
    }
  }
}
