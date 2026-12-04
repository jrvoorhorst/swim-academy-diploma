import { describe, expect, it } from 'vitest';
import { sanitizeFileName, uniqueFileName } from '../src/utils/fileName.js';
import { folderTimestamp } from '../src/utils/timestamp.js';

describe('sanitizeFileName', () => {
  it('verwijdert ongeldige tekens en afsluitende punten', () => {
    expect(sanitizeFileName('Schoolslag - A/B: "Test"?.')).toBe('Schoolslag - AB Test');
  });
});

describe('uniqueFileName', () => {
  it('maakt dubbele namen uniek', () => {
    const used = new Set<string>();
    expect(uniqueFileName('A', '.pdf', used)).toBe('A.pdf');
    expect(uniqueFileName('a', '.pdf', used)).toBe('a (2).pdf');
    expect(uniqueFileName('A', '.pdf', used)).toBe('A (3).pdf');
  });
});

describe('folderTimestamp', () => {
  it('formatteert datum en tijd als mapnaam', () => {
    expect(folderTimestamp(new Date(2026, 11, 3, 9, 5, 7))).toBe('2026-12-03_09-05-07');
  });
});
