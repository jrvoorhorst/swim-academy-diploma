import ExcelJS from 'exceljs';
import { cellText } from '../utils/cellText.js';

/** Ruwe rij uit de Hoofdlijst; alleen rijen met een ingevulde kolom Onderdeel. */
export interface SheetRow {
  /** Rijnummer in het werkblad, voor foutmeldingen. */
  row: number;
  onderdeel: string;
  naam: string;
  geboortedatum: string;
  afzwemdatum: string;
}

// Kolommen van het eerste werkblad (Hoofdlijst): A Onderdeel, B Naam, C Geboortedatum, D Afzwemdatum.
const COL = { onderdeel: 1, naam: 2, geboortedatum: 3, afzwemdatum: 4 } as const;

export async function readSheetRows(filePath: string): Promise<SheetRow[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error(`Geen werkblad gevonden in ${filePath}`);

  const rows: SheetRow[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // koprij
    const onderdeel = cellText(row.getCell(COL.onderdeel).value);
    if (!onderdeel) return;
    rows.push({
      row: rowNumber,
      onderdeel,
      naam: cellText(row.getCell(COL.naam).value),
      geboortedatum: cellText(row.getCell(COL.geboortedatum).value),
      afzwemdatum: cellText(row.getCell(COL.afzwemdatum).value),
    });
  });
  return rows;
}
