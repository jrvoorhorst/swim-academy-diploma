import ExcelJS from 'exceljs';
import { mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { readSheetRows } from '../src/excel/readSheetRows.js';
import { createRunFolder } from '../src/output/runFolder.js';
import { mergePdfs } from '../src/pdf/mergePdfs.js';

async function onePagePdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  doc.addPage();
  return Buffer.from(await doc.save());
}

describe('readSheetRows', () => {
  it('leest rijen met een onderdeel en zet datums om naar tekst', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'swim-'));
    const file = path.join(dir, 'in.xlsx');
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Hoofdlijst');
    ws.addRow(['Onderdeel', 'Naam', 'Geboortedatum', 'Afzwemdatum']);
    ws.addRow(['Kader', 'Edwin Kanis', null, null]);
    ws.addRow([null, 'Leeg', null, null]);
    ws.addRow(['schoolslag', 'Imme Visserman', new Date(Date.UTC(2017, 1, 22)), '14-12-2026']);
    await wb.xlsx.writeFile(file);

    expect(await readSheetRows(file)).toEqual([
      { row: 2, onderdeel: 'Kader', naam: 'Edwin Kanis', geboortedatum: '', afzwemdatum: '' },
      { row: 4, onderdeel: 'schoolslag', naam: 'Imme Visserman', geboortedatum: '22-02-2017', afzwemdatum: '14-12-2026' },
    ]);
  });
});

describe('mergePdfs', () => {
  it('voegt alle pagina’s samen', async () => {
    const merged = await PDFDocument.load(await mergePdfs([await onePagePdf(), await onePagePdf(), await onePagePdf()]));
    expect(merged.getPageCount()).toBe(3);
  });
});

describe('createRunFolder', () => {
  it('maakt een datummap en kopieert het invoerbestand mee', async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'swim-'));
    const input = path.join(dir, 'Deelnemers.xlsx');
    await writeFile(input, 'data');

    const folder = await createRunFolder(path.join(dir, 'output'), input, new Date(2026, 11, 3, 9, 5, 7));

    expect(path.basename(folder)).toBe('2026-12-03_09-05-07');
    expect(await readdir(folder)).toEqual(['Deelnemers.xlsx']);
    expect(await readFile(path.join(folder, 'Deelnemers.xlsx'), 'utf8')).toBe('data');
  });
});
