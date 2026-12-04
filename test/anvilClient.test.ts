import { describe, expect, it } from 'vitest';
import { basicAuthHeader, buildFillPayload } from '../src/anvil/anvilClient.js';
import type { Participant } from '../src/validation/validateRows.js';

const participant: Participant = {
  onderdeel: 'Schoolslag',
  templateId: 'XzOgdKcXShBpqHRGyXEd',
  order: 0,
  naam: 'Imme Visserman',
  geboortedatum: '22-02-2017',
  afzwemdatum: '14-12-2026',
  row: 7,
};

describe('buildFillPayload', () => {
  it('vult de Anvil-velden met de deelnemergegevens', () => {
    expect(buildFillPayload(participant)).toEqual({
      title: 'DEK Certificaat Schoolslag',
      fontSize: 10,
      textColor: '#092f3c',
      data: { swimDate: '14-12-2026', name: 'Imme Visserman', birthDate: '22-02-2017' },
    });
  });
});

describe('basicAuthHeader', () => {
  it('codeert de key met een leeg wachtwoord', () => {
    expect(basicAuthHeader('abc')).toBe(`Basic ${Buffer.from('abc:').toString('base64')}`);
  });
});
