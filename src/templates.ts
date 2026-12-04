/**
 * Eén bron van waarheid: Onderdeel (zoals in de Excel, hoofdletterongevoelig)
 * naar het Anvil PDF-template. De volgorde hier bepaalt ook de volgorde in de samengestelde PDF.
 */
export const TEMPLATES: ReadonlyArray<{ onderdeel: string; templateId: string }> = [
  { onderdeel: 'Schoolslag', templateId: 'XzOgdKcXShBpqHRGyXEd' },
  { onderdeel: 'Survival', templateId: 'W8VkHS2cTIWNK0Kl9vWB' },
  { onderdeel: 'Snorkelen', templateId: 'j4gNSUXU6Vek8j3qHmi3' },
  { onderdeel: 'Vlinderslag', templateId: 'W8x6ZnkyQeVbDb9CFgPu' },
  { onderdeel: 'Reddend zwemmen', templateId: 'PsYEJxRXojbLemK2vajK' },
  { onderdeel: 'Rugslag', templateId: 'bsJGl0IzFizIVc4jAPtJ' },
  { onderdeel: 'Waterpolo', templateId: 'UYVewMtPwA80M5YS2KNa' },
  { onderdeel: 'Borstcrawl', templateId: 'AZQQ70hzdaWZqktTgDcP' },
];

export interface TemplateMatch {
  /** Positie in TEMPLATES, gebruikt voor sortering. */
  order: number;
  onderdeel: string;
  templateId: string;
}

export function findTemplate(onderdeel: string): TemplateMatch | undefined {
  const wanted = onderdeel.trim().toLowerCase();
  const order = TEMPLATES.findIndex((t) => t.onderdeel.toLowerCase() === wanted);
  const found = TEMPLATES[order];
  return found ? { order, ...found } : undefined;
}

/** Onderdelen die in de lijst mogen staan maar waarvoor geen diploma wordt gemaakt. */
export const IGNORED_ONDERDELEN: readonly string[] = ['Kader'];

export function isIgnoredOnderdeel(onderdeel: string): boolean {
  const wanted = onderdeel.trim().toLowerCase();
  return IGNORED_ONDERDELEN.some((o) => o.toLowerCase() === wanted);
}
