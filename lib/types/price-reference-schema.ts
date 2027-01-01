import { z } from 'zod';
import type { PriceRefCommune, PriceZone } from './price-reference';

/**
 * Runtime validation for bundled wilaya price datasets. The TypeScript
 * types alone cannot catch a corrupt hand-edited data file (NaN, negative
 * prices, missing labels) — this schema fails loudly at request time
 * instead of serving wrong prices.
 *
 * One deliberate exception: a handful of legacy zones in the bundled files
 * have `min > max` (transposed bounds from manual entry, ~84 zones across
 * 16 files). Rejecting the whole wilaya over one transposed zone would be
 * worse than the error, so `parsePriceRefData` normalizes those by swapping
 * the bounds; genuinely corrupt values (non-finite, negative, wrong types)
 * still throw.
 */
const PriceZoneSchema = z.object({
  min: z.number().finite().min(0),
  max: z.number().finite().min(0),
});

const TypeEntrySchema = z.object({
  label: z.string().min(1),
  unit: z.string().optional(),
  zoneResidentielle: PriceZoneSchema.optional(),
  centreVille: PriceZoneSchema.optional(),
  zonePeripherique: PriceZoneSchema.optional(),
  zoneEloignement: PriceZoneSchema.optional(),
});

const CategorySchema = z.array(TypeEntrySchema);

export const PriceRefCommuneSchema = z.object({
  commune: z.string().min(1),
  region: z.string().optional(),
  individuels: CategorySchema.optional(),
  collectifsSemiCollectifs: CategorySchema.optional(),
  locauxCommerciaux: CategorySchema.optional(),
  locauxUsageProfessionnels: CategorySchema.optional(),
  hangars: CategorySchema.optional(),
  terrainsNus: CategorySchema.optional(),
  terrainsAgricolesPlaine: CategorySchema.optional(),
  terrainsAgricolesPente: CategorySchema.optional(),
});

export const PriceRefCommuneArraySchema = z.array(PriceRefCommuneSchema);

const ZONE_KEYS = ['zoneResidentielle', 'centreVille', 'zonePeripherique', 'zoneEloignement'] as const;

/** Swap transposed bounds (`min > max`) so legacy inverted zones stay usable. */
function normalizeZone(zone: PriceZone | undefined): PriceZone | undefined {
  if (!zone || zone.max >= zone.min) return zone;
  return { min: zone.max, max: zone.min };
}

/** Validate an unknown wilaya dataset; throws with a file-named error. */
export function parsePriceRefData(data: unknown, source: string): PriceRefCommune[] {
  const parsed = PriceRefCommuneArraySchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Invalid price-reference data in ${source}: ${parsed.error.message}`);
  }
  const communes = parsed.data as PriceRefCommune[];
  for (const commune of communes) {
    for (const key of Object.keys(commune) as (keyof PriceRefCommune)[]) {
      const entries = commune[key];
      if (!Array.isArray(entries)) continue;
      for (const entry of entries) {
        for (const zoneKey of ZONE_KEYS) {
          entry[zoneKey] = normalizeZone(entry[zoneKey]);
        }
      }
    }
  }
  return communes;
}
