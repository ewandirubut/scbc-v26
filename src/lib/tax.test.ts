import { test } from 'node:test';
import assert from 'node:assert/strict';
import { incomeTax, apitMonthly, vat, vatRegistrationDue, ratesStale, monthlySlabs } from './tax.ts';
import rates from '../content/rates/2025-26.json' with { type: 'json' };

const it = rates.incomeTax; const relief = it.personalRelief.annual;
// TODO(verify): replace hand-computed expectations with the official IRD worked examples once Matrix supplies the references.
test('income tax: at or below relief is zero', () => { assert.equal(incomeTax(1_800_000, relief, it.slabs).tax, 0); });
test('income tax: Rs 4.3M (taxable 2.5M) = 60k+90k+120k+150k', () => { assert.equal(incomeTax(4_300_000, relief, it.slabs).tax, 420_000); });
test('income tax: Rs 6M (taxable 4.2M) adds 36% on 1.7M', () => { assert.equal(incomeTax(6_000_000, relief, it.slabs).tax, 420_000 + 612_000); });
test('income tax: export income capped at 15%', () => {
  // ordinary 4.3M → 420k; export 1M sits in the 36% band → capped at 15% = 150k
  assert.equal(incomeTax(5_300_000, relief, it.slabs, { exportIncome: 1_000_000, cap: it.foreignServiceExportCap }).tax, 570_000);
  // all export, small: 6% band stays 6% (cap is a maximum)
  assert.equal(incomeTax(2_800_000, relief, it.slabs, { exportIncome: 2_800_000, cap: it.foreignServiceExportCap }).tax, 60_000);
});
test('APIT: monthly bands are annual ÷ 12', () => {
  assert.equal(monthlySlabs(it.slabs)[0].band!.toFixed(2), '83333.33');
  assert.equal(apitMonthly(150_000, rates.apit.relief, it.slabs).tax, 0);
  assert.equal(apitMonthly(400_000, rates.apit.relief, it.slabs).tax, 50_000);
  assert.equal(apitMonthly(250_000, rates.apit.relief, it.slabs).tax, 8_000); // 5,000 + 16,666.67×18%
});
test('APIT × 12 equals annual tax on 12× salary', () => {
  assert.equal(Math.round(apitMonthly(358_333.33, rates.apit.relief, it.slabs).tax * 12), Math.round(incomeTax(4_299_999.96, relief, it.slabs).tax));
});
test('VAT add/extract at 18%', () => {
  assert.equal(vat(100_000, rates.vat.standardRate, 'add').gross, 118_000);
  assert.ok(Math.abs(vat(118_000, rates.vat.standardRate, 'extract').vat - 18_000) < 1e-6);
});
test('VAT registration threshold', () => {
  const t = rates.vat.registrationThreshold;
  assert.equal(vatRegistrationDue(60_000_000, 'annual', t), true);
  assert.equal(vatRegistrationDue(59_999_999, 'annual', t), false);
  assert.equal(vatRegistrationDue(15_000_000, 'quarterly', t), true);
});
test('stale rates', () => {
  assert.equal(ratesStale({ verifiedOn: null, reviewBy: '2026-03-31' }), true);
  assert.equal(ratesStale({ verifiedOn: '2025-04-02', reviewBy: '2026-03-31' }, new Date('2025-06-01')), false);
  assert.equal(ratesStale({ verifiedOn: '2025-04-02', reviewBy: '2026-03-31' }, new Date('2026-04-01')), true);
});
