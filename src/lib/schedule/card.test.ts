import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextCard, countdown } from './card';
import { lagos } from './engine';

test('the evening after Day 1 of the 3-Day Programme points to Day 2', () => {
  const c = nextCard(lagos('2026-12-16', '20:00'))!;
  assert.equal(c.title, '3-Day Monthly Programme');
  assert.equal(c.label, 'Next up');
  assert.equal(c.when, 'Day 2, Thursday 17 December');
  assert.equal(c.time, '6:00am');
  assert.deepEqual(c.dots.map((d) => d.state), ['done', 'next', 'later']);
  assert.equal(c.counting, 'starts');
});

test('during the Friday vigil the card is live and counts to the end', () => {
  const c = nextCard(lagos('2026-12-18', '23:00'))!;
  assert.equal(c.label, 'Live now');
  assert.equal(c.dots[2]!.state, 'live');
  assert.equal(c.counting, 'ends');
  assert.match(c.time, /^9:00pm to /);
});

test('countdown reads as a clock under two days', () => {
  assert.equal(countdown((7 * 3600 + 42 * 60 + 10) * 1000), '07:42:10');
  assert.equal(countdown(3 * 86400e3), '3 days');
  assert.equal(countdown((86400 + 21 * 3600 + 59) * 1000), '1 day 21 hours');
  assert.equal(countdown(-5), '00:00:00');
});
