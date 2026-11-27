import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNic, toInitials, makeReference, formatDate, buildItrMessage, PROVINCES, type ItrData } from './itr-application.ts';

test('parseNic decodes old and new formats', () => {
  assert.deepEqual(parseNic('905121234V'), { format: 'old', dob: '1990-01-12', gender: 'Female' });
  assert.deepEqual(parseNic(' 851601234v '), { format: 'old', dob: '1985-06-08', gender: 'Male' });
  assert.deepEqual(parseNic('199051201234'), { format: 'new', dob: '1990-01-12', gender: 'Female' });
  assert.deepEqual(parseNic('200336601234'), { format: 'new', dob: '2003-12-31', gender: 'Male' });
});

test('parseNic uses a 29-day February every year', () => {
  assert.equal(parseNic('200006001234')?.dob, '2000-02-29');
  assert.equal(parseNic('199006001234')?.dob, null); // 29 Feb 1990 does not exist: ask, do not guess
  assert.equal(parseNic('199006101234')?.dob, '1990-03-01');
});

test('parseNic rejects impossible numbers', () => {
  for (const bad of ['', '12345', '900001234V', '903671234V', '908671234V', '18905121234', '199051201234X']) {
    assert.equal(parseNic(bad), null, bad);
  }
});

test('toInitials keeps the surname', () => {
  assert.equal(toInitials('mohamed rizwan  ahamed'), 'M. R. AHAMED');
  assert.equal(toInitials('Perera'), 'PERERA');
  assert.equal(toInitials(''), '');
});

test('makeReference is dated and unambiguous', () => {
  const ref = makeReference(new Date(2026, 10, 23), () => 0);
  assert.equal(ref, 'TIN-261123-AAAA');
  assert.match(makeReference(), /^TIN-\d{6}-[A-HJ-NP-Z2-9]{4}$/);
});

test('PROVINCES lists all 25 districts once', () => {
  const all = Object.values(PROVINCES).flat();
  assert.equal(Object.keys(PROVINCES).length, 9);
  assert.equal(all.length, 25);
  assert.equal(new Set(all).size, 25);
});

const base: ItrData = {
  nic: '905121234v', salutation: 'Ms.', fullName: 'Fathima Rizna Ahamed', nameWithInitials: 'F. R. AHAMED', dob: '1990-01-12',
  countryOfBirth: 'Sri Lanka', gender: 'Female', language: 'Tamil', alertMode: 'SMS', incomeSources: ['Employment'],
  address: '12 Main Street, Kalmunai', province: 'Eastern', district: 'Ampara', dsDivision: 'Kalmunai', gnDivision: 'Kalmunai 1',
  mobile: '+94771234567', email: 'Rizna@Example.com', civilStatus: 'Single', spouseName: 'should not appear',
  businessName: 'should not appear either',
  authName: 'Fathima Rizna Ahamed', authDesignation: 'Applicant', authDate: '2026-11-23', signature: 'Fathima Rizna Ahamed',
};

test('buildItrMessage formats parts, block letters and dates', () => {
  const msg = buildItrMessage(base, 'TIN-261123-AAAA', 'Deo Matrix');
  assert.match(msg, /^\*APPLICATION FOR TAXPAYER REGISTRATION\*/);
  assert.match(msg, /Ref: TIN-261123-AAAA/);
  assert.match(msg, /NIC: 905121234V/);
  assert.match(msg, /Full name: FATHIMA RIZNA AHAMED/);
  assert.match(msg, /Date of birth: 12\/01\/1990/);
  assert.match(msg, /Email: rizna@example\.com/);
  assert.doesNotMatch(msg, /should not appear/); // spouse hidden when single, business hidden without business income
  assert.doesNotMatch(msg, /\*D\. BANK\*/); // empty sections are dropped
  assert.match(msg, /Sent from the Deo Matrix website$/);
});

test('buildItrMessage includes spouse, children and business when relevant', () => {
  const msg = buildItrMessage({
    ...base, civilStatus: 'Married', spouseName: 'Ahamed Rizwan', spouseNic: '881234567V',
    incomeSources: ['Employment', 'Business'], businessName: 'Rizna Tailors', businessRegNo: 'A/1234', businessStartDate: '2020-05-01',
    children: [{ name: 'Aysha', dob: '2015-03-04', gender: 'Female' }, { name: '  ' }],
  }, 'R', 'X');
  assert.match(msg, /Spouse name: AHAMED RIZWAN/);
  assert.match(msg, /\*F\. CHILDREN\*\n1\. AYSHA \| DOB 04\/03\/2015 \| Female\n/);
  assert.doesNotMatch(msg, /^2\./m);
  assert.match(msg, /Business name: RIZNA TAILORS/);
  assert.match(msg, /Commenced: 01\/05\/2020/);
});

test('formatDate passes through non-ISO input', () => {
  assert.equal(formatDate('2026-11-23'), '23/11/2026');
  assert.equal(formatDate(''), '');
});
