import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateIncomeTax as c, parseAmount } from './income-tax-calc.ts';

const cases: [number, number][] = [[0, 0], [1_800_000, 0], [2_800_000, 60_000], [3_300_000, 150_000], [3_800_000, 270_000], [4_300_000, 420_000], [5_300_000, 780_000]];
for (const [inc, tax] of cases) test(`annual ${inc.toLocaleString()} → ${tax.toLocaleString()}`, () => assert.equal(c(inc, 'annual').annualTax, tax));

test('monthly 300,000 ≡ 3.6M yearly', () => {
  const m = c(300_000, 'monthly'), y = c(3_600_000, 'annual');
  assert.deepEqual(m, y); assert.equal(m.annualGross, 3_600_000); assert.equal(m.annualTax, 222_000); assert.equal(m.monthlyTax, 18_500);
});
test('taxable, relief, effective rate and slab rows', () => {
  const r = c(5_300_000);
  assert.equal(r.relief, 1_800_000); assert.equal(r.taxable, 3_500_000);
  assert.ok(Math.abs(r.effectiveRate - 780_000 / 5_300_000) < 1e-12);
  assert.deepEqual(r.slabs.map((s) => [s.amount, s.tax]), [[1e6, 60_000], [5e5, 90_000], [5e5, 120_000], [5e5, 150_000], [1e6, 360_000]]);
  assert.equal(r.slabs.reduce((a, s) => a + s.tax, 0), r.annualTax);
});
test('below relief: zero tax, zero effective rate only when gross is 0', () => {
  assert.equal(c(0).effectiveRate, 0); assert.equal(c(1_000_000).taxable, 0); assert.equal(c(1_000_000).effectiveRate, 0);
});
test('negative / NaN / Infinity treated as 0', () => {
  for (const v of [-5, NaN, Infinity]) assert.equal(c(v).annualTax, 0);
});
test('parseAmount', () => {
  assert.equal(parseAmount('3,300,000'), 3_300_000); assert.equal(parseAmount(' 1 200 000.5 '), 1_200_000.5); assert.equal(parseAmount('Rs. 5,000'), 5000);
  for (const v of ['', 'abc', '-500', '1e5x', null, undefined, '12..3']) assert.equal(parseAmount(v as string), 0);
});
