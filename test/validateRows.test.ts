import { describe, expect, it } from 'vitest';
import type { SheetRow } from '../src/excel/readSheetRows.js';
import { validateRows } from '../src/validation/validateRows.js';

const NOW = new Date(2026, 11, 3, 10, 0, 0); // do 3 dec 2026
const MONDAY = '14-12-2026';

const row = (over: Partial<SheetRow> = {}): SheetRow => ({
  row: 7,
  onderdeel: 'Schoolslag',
  naam: 'Imme Visserman',
  geboortedatum: '22-02-2017',
  afzwemdatum: MONDAY,
  ...over,
});

describe('validateRows', () => {
  it('accepteert een geldige lijst, negeert Kader en sorteert per onderdeel', () => {
    const r = validateRows(
      [row({ row: 2, onderdeel: 'Kader', naam: 'Edwin', geboortedatum: '', afzwemdatum: '' }), row({ row: 3, onderdeel: 'Waterpolo' }), row({ row: 4 })],
      NOW,
    );
    expect(r.errors).toEqual([]);
    expect(r.participants.map((p) => p.onderdeel)).toEqual(['Schoolslag', 'Waterpolo']);
    expect(r.afzwemdatum).toEqual(new Date(2026, 11, 14));
  });

  it('negeert een notitierij (alleen kolom A gevuld) met een waarschuwing', () => {
    const r = validateRows([row(), row({ row: 30, onderdeel: 'LET OP: iets', naam: '', geboortedatum: '', afzwemdatum: '' })], NOW);
    expect(r.errors).toEqual([]);
    expect(r.warnings).toHaveLength(1);
  });

  it('geeft een fout bij een onbekend onderdeel met gegevens', () => {
    expect(validateRows([row({ onderdeel: 'Schoolslg' })], NOW).errors[0]).toContain('onbekend onderdeel');
  });

  it('eist gevulde naam, geboortedatum en afzwemdatum', () => {
    const r = validateRows([row({ naam: '', geboortedatum: '', afzwemdatum: '' })], NOW);
    expect(r.errors.join('|')).toMatch(/naam ontbreekt.*geboortedatum ontbreekt.*afzwemdatum ontbreekt/);
  });

  it.each(['Imme', 'Imme  Visserman', ' Imme Visserman', 'Imme Visserman '])('wijst naam "%s" af', (naam) => {
    expect(validateRows([row({ naam })], NOW).errors.join()).toContain('naam');
  });

  it('accepteert een naam met meer dan twee delen', () => {
    expect(validateRows([row({ naam: 'Jan van Dijk' })], NOW).errors).toEqual([]);
  });

  it('eist dezelfde afzwemdatum voor alle rijen', () => {
    const r = validateRows([row(), row({ row: 8, afzwemdatum: '21-12-2026' })], NOW);
    expect(r.errors[0]).toContain('gelijk');
  });

  it('eist een maandag', () => {
    expect(validateRows([row({ afzwemdatum: '15-12-2026' })], NOW).errors.join()).toContain('geen maandag');
  });

  it('eist een datum in de toekomst, binnen 4 weken', () => {
    expect(validateRows([row({ afzwemdatum: '30-11-2026' })], NOW).errors.join()).toContain('niet in de toekomst');
    expect(validateRows([row({ afzwemdatum: '04-01-2027' })], NOW).errors.join()).toContain('4 weken');
    expect(validateRows([row({ afzwemdatum: '28-12-2026' })], NOW).errors).toEqual([]); // precies 25 dagen
  });

  it('eist een leeftijd onder 15 jaar op de afzwemdatum', () => {
    expect(validateRows([row({ geboortedatum: '14-12-2011' })], NOW).errors.join()).toContain('leeftijd 15');
    expect(validateRows([row({ geboortedatum: '15-12-2011' })], NOW).errors).toEqual([]); // nog 14
  });

  it('wijst ongeldige datums af', () => {
    expect(validateRows([row({ geboortedatum: '31-02-2017' })], NOW).errors.join()).toContain('geen geldige datum');
  });

  it('geeft een fout als er geen deelnemers zijn', () => {
    expect(validateRows([], NOW).errors).toEqual(['Geen deelnemers met een geldig onderdeel gevonden']);
  });
});
