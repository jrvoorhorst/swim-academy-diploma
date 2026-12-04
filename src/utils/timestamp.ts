function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Lokale tijd als jjjj-MM-dd_HH-mm-ss, geschikt als mapnaam. */
export function folderTimestamp(date: Date = new Date()): string {
  const d = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const t = `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
  return `${d}_${t}`;
}
