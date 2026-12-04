/** Haalt tekens weg die Windows niet in bestandsnamen toestaat. */
export function sanitizeFileName(name: string): string {
  return name
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[. ]+$/g, '')
    .trim();
}

/** Geeft een unieke naam terug binnen `used` (voegt ` (2)`, ` (3)` toe bij dubbelen). */
export function uniqueFileName(base: string, ext: string, used: Set<string>): string {
  let candidate = `${base}${ext}`;
  let n = 2;
  while (used.has(candidate.toLowerCase())) {
    candidate = `${base} (${n})${ext}`;
    n += 1;
  }
  used.add(candidate.toLowerCase());
  return candidate;
}
