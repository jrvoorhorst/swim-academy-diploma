import { access, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fillCertificate } from './anvil/anvilClient.js';
import { FIRST_ONLY_FLAG, getAnvilApiKey, INPUT_PATH, mergedFileName, OUTPUT_ROOT } from './config.js';
import { readSheetRows } from './excel/readSheetRows.js';
import { createRunFolder } from './output/runFolder.js';
import { mergePdfs } from './pdf/mergePdfs.js';
import { isoDate } from './utils/dutchDate.js';
import { sanitizeFileName, uniqueFileName } from './utils/fileName.js';
import { validateRows } from './validation/validateRows.js';

async function main(): Promise<number> {
  const apiKey = getAnvilApiKey();
  await access(INPUT_PATH).catch(() => {
    throw new Error(`Invoerbestand niet gevonden: ${INPUT_PATH}`);
  });

  const { participants: all, errors, warnings, afzwemdatum } = validateRows(await readSheetRows(INPUT_PATH));
  for (const w of warnings) console.warn(`Let op: ${w}`);
  if (errors.length > 0 || !afzwemdatum) {
    console.error(`Validatie mislukt, er is niets gegenereerd:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
    return 1;
  }

  // Testmodus (--first): alleen de eerste rij in de Excel met een geldig onderdeel.
  const participants = process.argv.includes(FIRST_ONLY_FLAG)
    ? all.length > 0
      ? [all.reduce((first, p) => (p.row < first.row ? p : first))]
      : []
    : all;
  if (participants.length < all.length) console.log(`Testmodus: alleen rij ${participants[0]?.row} wordt verwerkt.`);

  const runFolder = await createRunFolder(OUTPUT_ROOT, INPUT_PATH);
  console.log(`Output: ${runFolder}`);
  console.log(`${participants.length} diploma's genereren...`);

  const usedNames = new Set<string>();
  const generated: Buffer[] = [];
  const failures: string[] = [];

  for (const [i, p] of participants.entries()) {
    const label = `${p.onderdeel} - ${p.naam}`;
    try {
      const pdf = await fillCertificate(p, apiKey);
      const fileName = uniqueFileName(sanitizeFileName(label), '.pdf', usedNames);
      await writeFile(path.join(runFolder, fileName), pdf);
      generated.push(pdf);
      console.log(`[${i + 1}/${participants.length}] ${fileName}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push(`${label} (rij ${p.row}): ${message}`);
      console.error(`[${i + 1}/${participants.length}] MISLUKT ${label}: ${message}`);
    }
  }

  if (generated.length > 0) {
    await writeFile(path.join(runFolder, mergedFileName(isoDate(afzwemdatum))), await mergePdfs(generated));
  }

  console.log(`\nKlaar: ${generated.length} gelukt, ${failures.length} mislukt. Map: ${runFolder}`);
  if (failures.length > 0) {
    console.error('Mislukt:\n' + failures.map((f) => `  - ${f}`).join('\n'));
    return 1;
  }
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
