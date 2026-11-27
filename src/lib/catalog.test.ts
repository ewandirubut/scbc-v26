import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalog, divisions, servicesIn, clientGroups, byCode, guideCodes, journeySteps } from '../content/services-catalog.ts';

test('35 unique job codes in 3 divisions (13 / 14 / 8)', () => {
  assert.equal(catalog.length, 35);
  assert.equal(new Set(catalog.map((c) => c.code)).size, 35);
  assert.deepEqual(divisions.map((d) => servicesIn(d.id).length), [13, 14, 8]);
});
test('every Find Your Service and guide code exists', () => {
  for (const g of clientGroups) for (const c of g.codes) assert.ok(byCode(c), `${g.id}: ${c}`);
  for (const [k, list] of Object.entries(guideCodes)) for (const c of list) assert.ok(byCode(c), `${k}: ${c}`);
  assert.deepEqual(clientGroups.map((g) => g.codes.length), [9, 5, 18, 4]);
});
test('six-step journey', () => { assert.equal(journeySteps.length, 6); });

test('Project Reports is retired (no guide, no code mapping)', () => {
  assert.equal('project-reports' in guideCodes, false);
});
