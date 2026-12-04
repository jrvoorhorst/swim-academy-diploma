import { PDFDocument } from 'pdf-lib';

/** Voegt PDF's samen in de gegeven volgorde tot één document. */
export async function mergePdfs(pdfs: Buffer[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create();
  for (const bytes of pdfs) {
    const source = await PDFDocument.load(bytes);
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }
  return merged.save();
}
