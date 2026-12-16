import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monthGrid } from './month';
import { lagos } from './engine';

test('five weeks from this Monday, with the regular rhythm on the right days', () => {
  const g = monthGrid(lagos('2026-12-16', '15:00'));
  assert.equal(g.length, 5);
  assert.equal(g[0]![0]!.date, '2026-12-14');
  const day = (d: string) => g.flat().find((x) => x.date === d)!;
  assert.ok(day('2026-12-21').tones.includes('prophetic-hour'));
  assert.ok(day('2026-12-24').tones.includes('thursday'));
  assert.ok(day('2026-12-17').tones.includes('three-day'));
  assert.ok(day('2026-12-31').tones.includes('cross-over'));
  assert.ok(day('2026-12-16').today);
  assert.ok(day('2026-12-15').past);
  assert.equal(day('2027-01-01').month, 'Jan');
});

test('the next session is marked, and a live day says so', () => {
  const g = monthGrid(lagos('2026-12-16', '15:00')).flat();
  assert.deepEqual(g.filter((x) => x.next).map((x) => x.date), ['2026-12-17']);
  const live = monthGrid(lagos('2026-12-21', '07:30')).flat();
  assert.ok(live.find((x) => x.date === '2026-12-21')!.live);
});
