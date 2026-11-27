import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromQuery, toQuery } from './calc-state.ts';
test('reads PRD example links', () => {
  const a = fromQuery('?income=250000&period=monthly', 'apit'); assert.equal(a.tool, 'apit'); assert.equal(a.income, '250000');
  const v = fromQuery('?amount=100000&mode=add', 'vat'); assert.equal(v.amount, '100000'); assert.equal(v.mode, 'add');
});
test('round-trips and rejects junk', () => {
  assert.equal(toQuery(fromQuery('?income=250000&period=monthly', 'apit'), false), 'income=250000&period=monthly');
  assert.equal(toQuery(fromQuery('?amount=100000&mode=extract', 'vat'), false), 'amount=100000&mode=extract');
  assert.equal(fromQuery('?income=<script>', 'income').income, '');
  assert.equal(fromQuery('?tool=vat&amount=1,000', 'income').amount, '1000');
});
