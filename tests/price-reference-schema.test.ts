import assert from 'node:assert/strict';
import test from 'node:test';
import { SUPPORTED_WILAYA_CODES } from '../lib/data/wilayas';
import { parsePriceRefData } from '../lib/types/price-reference-schema';

const validDataset = [
  {
    commune: 'TEST',
    individuels: [
      {
        label: 'Standing',
        unit: 'DA/m²',
        centreVille: { min: 100, max: 200 },
        // Legacy transposed bounds: normalized, not rejected.
        zonePeripherique: { min: 250, max: 180 },
      },
    ],
  },
];

test('parsePriceRefData accepts a valid dataset and normalizes transposed bounds', () => {
  const parsed = parsePriceRefData(validDataset, 'test');
  assert.deepEqual(parsed[0].individuels?.[0].centreVille, { min: 100, max: 200 });
  assert.deepEqual(parsed[0].individuels?.[0].zonePeripherique, { min: 180, max: 250 });
});

test('parsePriceRefData rejects corrupt values with a source-named error', () => {
  const cases: Array<[string, unknown]> = [
    ['non-array', { commune: 'X' }],
    ['missing commune', [{ individuels: [] }]],
    ['empty commune', [{ commune: '' }]],
    ['missing label', [{ commune: 'X', individuels: [{ unit: 'DA' }] }]],
    ['NaN price', [{ commune: 'X', individuels: [{ label: 'A', centreVille: { min: Number.NaN, max: 1 } }] }]],
    ['infinite price', [{ commune: 'X', individuels: [{ label: 'A', centreVille: { min: 0, max: Infinity } }] }]],
    ['negative price', [{ commune: 'X', individuels: [{ label: 'A', centreVille: { min: -5, max: 1 } }] }]],
    ['string price', [{ commune: 'X', individuels: [{ label: 'A', centreVille: { min: '5', max: 1 } }] }]],
  ];
  for (const [name, data] of cases) {
    assert.throws(() => parsePriceRefData(data, `bad-${name}`), new RegExp(`bad-${name}`), name);
  }
});

test('every bundled wilaya dataset (58 × sale/rent) passes runtime validation', async () => {
  let checked = 0;
  for (const wilaya of SUPPORTED_WILAYA_CODES) {
    for (const suffix of ['transactions', 'locations'] as const) {
      const mod = (await import(`../lib/data/${wilaya}-price-reference-${suffix}`)) as Record<string, unknown>;
      const camelWilaya = wilaya.replace(/-([a-z])/g, (_match, ch: string) => ch.toUpperCase());
      const named = mod[`${camelWilaya}PriceReference${suffix === 'transactions' ? 'Transactions' : 'Locations'}`];
      assert.ok(Array.isArray(named), `${wilaya}-price-reference-${suffix} must export its dataset array`);
      const parsed = parsePriceRefData(named, `${wilaya}-price-reference-${suffix}`);
      assert.ok(parsed.length > 0, `${wilaya}-price-reference-${suffix} must not be empty`);
      for (const commune of parsed) {
        for (const entries of Object.values(commune)) {
          if (!Array.isArray(entries)) continue;
          for (const entry of entries) {
            for (const zone of [entry.zoneResidentielle, entry.centreVille, entry.zonePeripherique, entry.zoneEloignement]) {
              if (zone) assert.ok(zone.max >= zone.min, `${wilaya}/${suffix}/${commune.commune}: inverted zone survived normalization`);
            }
          }
        }
      }
      checked += 1;
    }
  }
  assert.equal(checked, SUPPORTED_WILAYA_CODES.length * 2);
});
