import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickTier, stepDown, FpsMonitor, scrollToRotation, scrollProgress, hoverTilt, damp } from './scene3d.ts';

const base = { reducedMotion: false, saveData: false, webgl: true };
test('tier selection', () => {
  assert.equal(pickTier(base), 'high');
  assert.equal(pickTier({ ...base, cores: 4 }), 'medium');
  assert.equal(pickTier({ ...base, memoryGB: 2 }), 'low');
  assert.equal(pickTier({ ...base, reducedMotion: true }), 'off');
  assert.equal(pickTier({ ...base, saveData: true }), 'off');
  assert.equal(pickTier({ ...base, webgl: false }), 'off');
  assert.equal(pickTier({ ...base, lowPower: true }), 'off');
});
test('step down and fps monitor', () => {
  assert.equal(stepDown('high'), 'medium'); assert.equal(stepDown('low'), 'off'); assert.equal(stepDown('off'), 'off');
  const m = new FpsMonitor('high', 50, 10);
  for (let i = 0; i < 10; i++) m.push(1 / 60);
  assert.equal(m.tier, 'high');
  for (let i = 0; i < 10; i++) m.push(1 / 30);
  assert.equal(m.tier, 'medium');
  for (let i = 0; i < 20; i++) m.push(1 / 20);
  assert.equal(m.tier, 'off');
  assert.equal(m.push(1), 'off');
});
test('scroll to rotation mapping', () => {
  assert.equal(scrollToRotation(0.5), 0);
  assert.ok(Math.abs(scrollToRotation(0) + Math.PI / 4) < 1e-9);
  assert.ok(Math.abs(scrollToRotation(1) - Math.PI / 4) < 1e-9);
  assert.equal(scrollToRotation(-3), scrollToRotation(0));
  assert.ok(scrollToRotation(0.3) < scrollToRotation(0.6));
  assert.equal(scrollProgress(800, 400, 800), 0);
  assert.equal(scrollProgress(-400, 400, 800), 1);
  assert.equal(scrollProgress(200, 400, 800), 0.5);
});
test('hover tilt clamps; damp converges', () => {
  assert.deepEqual(hoverTilt(5, -5, 0.1), [0.1, 0.1]);
  assert.deepEqual(hoverTilt(NaN, 0), [-0, 0]);
  let v = 0; for (let i = 0; i < 200; i++) v = damp(v, 1, 4, 1 / 60);
  assert.ok(Math.abs(v - 1) < 1e-3);
});
