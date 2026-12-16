import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weekRows } from './week';
import { lagos } from './engine';

const row = (d: string, t: string, kind: string) => weekRows(lagos(d, t)).find((r) => r.kind === kind)!;

test('the 3-Day Programme shows the session in progress, then the next one', () => {
  assert.equal(row('2026-12-16', '10:00', 'three-day').status, 'Live now, until 2:00pm');
  assert.equal(row('2026-12-16', '15:00', 'three-day').status, 'Continues Thu 17 Dec, 6:00am');
  assert.equal(row('2026-12-17', '15:00', 'three-day').status, 'Continues Fri 18 Dec, 9:00pm vigil');
  assert.equal(row('2026-12-19', '02:00', 'three-day').status, 'Live now, until 5:00am');
  assert.match(row('2026-12-19', '06:00', 'three-day').status, /^Next: Wed 20 Jan/);
});

test('Thursday in programme week says it is part of the programme', () => {
  const r = row('2026-12-16', '15:00', 'thursday');
  assert.equal(r.status, 'Next: Thu 24 Dec');
  assert.equal(r.note, 'Thu 17 Dec is part of the 3-Day Programme, from 6:00am.');
  assert.equal(row('2026-12-18', '10:00', 'thursday').note, null);
});

test('rows outside programme week', () => {
  assert.equal(row('2026-12-21', '07:30', 'prophetic-hour').status, 'Live now, until 8:30am');
  assert.equal(row('2026-12-22', '09:00', 'cross-over').status, 'Next: Thu 31 Dec');
});

test('the Thursday Service runs to 2pm', () => {
  assert.equal(row('2026-12-24', '13:00', 'thursday').status, 'Live now, until 2:00pm');
});
