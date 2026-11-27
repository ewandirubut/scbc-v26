import { test } from 'node:test';
import assert from 'node:assert/strict';
import { linkEvent } from './events.ts';
test('whatsapp click with service', () => {
  assert.deepEqual(linkEvent({ href: 'https://wa.me/94762100777?text=hi', path: '/services/taxation' }), { name: 'whatsapp_click', props: { location: 'service', service: 'taxation' } });
  assert.deepEqual(linkEvent({ href: 'https://wa.me/1', path: '/', inSticky: true }), { name: 'whatsapp_click', props: { location: 'sticky' } });
});
test('phone click office mapping and explicit attributes', () => {
  assert.deepEqual(linkEvent({ href: 'tel:+94762100757', path: '/', inFooter: true }), { name: 'phone_click', props: { location: 'footer', office: 'trinco' } });
  assert.deepEqual(linkEvent({ href: 'tel:+94117780838', path: '/', loc: 'hero', office: 'colombo' })!.props, { location: 'hero', office: 'colombo' });
});
test('other links ignored', () => { assert.equal(linkEvent({ href: '/contact', path: '/' }), null); });
