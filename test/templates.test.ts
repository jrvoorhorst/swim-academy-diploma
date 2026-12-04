import { describe, expect, it } from 'vitest';
import { findTemplate, TEMPLATES } from '../src/templates.js';

describe('findTemplate', () => {
  it('vindt een onderdeel hoofdletterongevoelig', () => {
    expect(findTemplate('Reddend Zwemmen')?.templateId).toBe('PsYEJxRXojbLemK2vajK');
    expect(findTemplate(' borstcrawl ')?.templateId).toBe('AZQQ70hzdaWZqktTgDcP');
  });

  it('geeft undefined voor onbekende onderdelen', () => {
    expect(findTemplate('Kader')).toBeUndefined();
  });

  it('heeft voor elk onderdeel een uniek template', () => {
    expect(new Set(TEMPLATES.map((t) => t.templateId)).size).toBe(TEMPLATES.length);
  });
});
