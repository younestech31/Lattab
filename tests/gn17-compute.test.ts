import assert from 'node:assert/strict';
import test from 'node:test';
import { computeGN17 } from '../lib/forms/gn17/compute';

const base = {
  salePrice: 10_000_000,
  saleExpenses: 0,
  otherExpenses: 0,
  acquisitionPrice: 5_000_000,
  acquisitionExpenses: 0,
};

test('explicit detentionYears=0 is honored and not overridden by dates', () => {
  const result = computeGN17({
    ...base,
    detentionYears: 0,
    acquisitionDate: '2010-01-01',
    saleDate: '2020-01-01',
  });
  assert.equal(result.yearsHeld, 0);
  assert.equal(result.abattementRate, 0);
});

test('missing detentionYears (null/undefined) derives years from dates', () => {
  const fromNull = computeGN17({
    ...base,
    detentionYears: null,
    acquisitionDate: '2010-01-01',
    saleDate: '2020-01-01',
  });
  assert.equal(fromNull.yearsHeld, 10);
  assert.equal(fromNull.abattementRate, 40); // (10-2)*5

  const fromUndefined = computeGN17({
    ...base,
    acquisitionDate: '2010-01-01',
    saleDate: '2020-01-01',
  });
  assert.equal(fromUndefined.yearsHeld, 10);
});

test('explicit detentionYears wins over dates when both are present', () => {
  const result = computeGN17({
    ...base,
    detentionYears: 3,
    acquisitionDate: '2010-01-01',
    saleDate: '2020-01-01',
  });
  assert.equal(result.yearsHeld, 3);
  assert.equal(result.abattementRate, 5);
});

test('abattement caps at 50% and tax is 15% of the net plus-value', () => {
  const result = computeGN17({ ...base, detentionYears: 30 });
  assert.equal(result.abattementRate, 50);
  assert.equal(result.grossPlusValue, 5_000_000);
  assert.equal(result.netImposablePlusValue, 2_500_000);
  assert.equal(result.grossTax, 375_000);
});
