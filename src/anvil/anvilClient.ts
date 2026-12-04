import { ANVIL_FILL_URL } from '../config.js';
import type { Participant } from '../validation/validateRows.js';

export interface AnvilFillPayload {
  title: string;
  fontSize: number;
  textColor: string;
  data: { swimDate: string; name: string; birthDate: string };
}

export function buildFillPayload(p: Participant): AnvilFillPayload {
  return {
    title: `DEK Certificaat ${p.onderdeel}`,
    fontSize: 10,
    textColor: '#092f3c',
    data: { swimDate: p.afzwemdatum, name: p.naam, birthDate: p.geboortedatum },
  };
}

/** Anvil gebruikt HTTP Basic auth met de API-key als gebruikersnaam en een leeg wachtwoord. */
export function basicAuthHeader(apiKey: string): string {
  return `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`;
}

const MAX_ATTEMPTS = 4;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fillCertificate(p: Participant, apiKey: string): Promise<Buffer> {
  const url = `${ANVIL_FILL_URL}/${p.templateId}.pdf`;
  let lastError = '';

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: basicAuthHeader(apiKey), 'Content-Type': 'application/json' },
      body: JSON.stringify(buildFillPayload(p)),
    });

    if (response.ok) return Buffer.from(await response.arrayBuffer());

    lastError = `HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`;
    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt === MAX_ATTEMPTS) break;
    await sleep(1000 * attempt); // rate limit / storing: even wachten en opnieuw
  }
  throw new Error(lastError);
}
