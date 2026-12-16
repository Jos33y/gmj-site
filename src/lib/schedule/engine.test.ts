import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lagos, lagosDate, nthWeekday, occurrences, nextUp } from './engine';

const at = (d: string, t: string) => lagos(d, t);

test('third Wednesday matches the programmes on file', () => {
  assert.equal(nthWeekday(2026, 1, 3, 3), '2026-01-21');
  assert.equal(nthWeekday(2026, 6, 3, 3), '2026-06-17');
  assert.equal(nthWeekday(2026, 11, 3, 3), '2026-11-18');
  assert.equal(nthWeekday(2026, 12, 3, 3), '2026-12-16');
  assert.equal(nthWeekday(2027, 1, 3, 3), '2027-01-20');
});

test('Lagos time is UTC+1', () => {
  assert.equal(lagos('2026-12-17', '06:00').toISOString(), '2026-12-17T05:00:00.000Z');
  assert.equal(lagosDate(new Date('2026-12-31T23:30:00Z')), '2027-01-01');
});

test('the programme week Thursday replaces the Thursday Service', () => {
  const occ = occurrences(at('2026-12-14', '00:00'), at('2026-12-20', '00:00'));
  const kinds = occ.map((o) => `${o.kind}@${lagosDate(o.start)}`);
  assert.ok(kinds.includes('three-day@2026-12-16'));
  assert.ok(!kinds.includes('thursday@2026-12-17'));
  assert.ok(kinds.includes('prophetic-hour@2026-12-14'));
});

test('ordinary Thursdays are generated', () => {
  const occ = occurrences(at('2026-12-01', '00:00'), at('2026-12-12', '00:00'));
  assert.deepEqual(occ.filter((o) => o.kind === 'thursday').map((o) => lagosDate(o.start)), ['2026-12-03', '2026-12-10']);
});

test('Friday vigil runs past midnight', () => {
  const p = occurrences(at('2026-12-16', '00:00'), at('2026-12-19', '12:00')).find((o) => o.kind === 'three-day')!;
  const vigil = p.sessions[2]!;
  assert.equal(vigil.start.toISOString(), at('2026-12-18', '21:00').toISOString());
  assert.equal(vigil.end.toISOString(), at('2026-12-19', '05:00').toISOString());
});

test('May programme is skipped for Covenant of His Mercy', () => {
  const occ = occurrences(at('2026-05-01', '00:00'), at('2026-05-31', '00:00'));
  assert.ok(!occ.some((o) => o.kind === 'three-day'));
  assert.ok(occ.some((o) => o.kind === 'covenant'));
});

test('themes come through from the programme sheet', () => {
  const p = occurrences(at('2026-06-15', '00:00'), at('2026-06-20', '00:00')).find((o) => o.kind === 'three-day')!;
  assert.equal(p.theme, 'It Ought Not To Be So');
  assert.equal(p.sessions.length, 3);
});

test('Next Up: Thursday morning live', () => {
  const n = nextUp(at('2026-12-03', '09:15'))!;
  assert.equal(n.state, 'live');
  assert.equal(n.occurrence.kind, 'thursday');
});

test('Next Up: from Monday of programme week, the programme wins over Prophetic Hour lead-in', () => {
  const n = nextUp(at('2026-12-14', '10:00'))!;
  assert.equal(n.occurrence.kind, 'three-day');
  assert.equal(n.state, 'upcoming');
});

test('Next Up: Prophetic Hour live on Monday at 7:30', () => {
  const n = nextUp(at('2026-12-14', '07:30'))!;
  assert.equal(n.state, 'live');
  assert.equal(n.occurrence.kind, 'prophetic-hour');
});

test('Next Up: Friday vigil live after midnight', () => {
  const n = nextUp(at('2026-12-19', '01:00'))!;
  assert.equal(n.state, 'live');
  assert.equal(n.occurrence.kind, 'three-day');
  assert.equal(n.session?.label, 'Friday vigil');
});

test('Next Up: 31 December 2026 is a Thursday, so the service is live in the morning', () => {
  const n = nextUp(at('2026-12-31', '08:00'))!;
  assert.equal(n.state, 'live');
  assert.equal(n.occurrence.kind, 'thursday');
});

test('Next Up: Cross Over Night owns 31 December once the Thursday Service ends', () => {
  const n = nextUp(at('2026-12-31', '14:00'))!;
  assert.equal(n.occurrence.kind, 'cross-over');
  assert.equal(n.occurrence.title, 'Cross Over Night');
});

test('Next Up: Shiloh season owns early January', () => {
  const n = nextUp(at('2027-01-05', '10:00'))!;
  assert.equal(n.occurrence.kind, 'shiloh');
});

test('Next Up: Shiloh midday session is live', () => {
  const n = nextUp(at('2027-01-05', '13:00'))!;
  assert.equal(n.state, 'live');
  assert.equal(n.occurrence.kind, 'shiloh');
});

test('Next Up: just ended shows replay when nothing is in its lead-in', () => {
  const n = nextUp(at('2026-12-03', '15:30'))!; // the service ends at 2pm
  assert.equal(n.state, 'just-ended');
  assert.equal(n.occurrence.kind, 'thursday');
});

test('the 3-Day Programme runs to 2pm on Wednesday and Thursday', () => {
  const live = nextUp(at('2026-12-16', '13:30'))!;
  assert.equal(live.state, 'live');
  assert.equal(live.occurrence.kind, 'three-day');
  const thu = nextUp(at('2026-12-17', '13:59'))!;
  assert.equal(thu.state, 'live');
  assert.notEqual(nextUp(at('2026-12-17', '14:01'))?.state, 'live');
});

test('named services: first Monday, first and last Thursday', () => {
  const os = occurrences(lagos('2027-01-01'), lagos('2027-02-01'));
  const title = (id: string) => os.find((o) => o.id === id)?.title;
  assert.equal(title('prophetic-hour-2027-01-04'), 'I Must Tell Jesus');
  assert.equal(title('prophetic-hour-2027-01-11'), 'Prophetic Hour');
  assert.equal(title('thursday-2027-01-07'), 'Anointing Service');
  assert.equal(title('thursday-2027-01-14'), 'Thursday Service');
  assert.equal(title('thursday-2027-01-28'), 'Let My People Go');
});

test('3-Day Programme sessions carry the live stream start', () => {
  const o = occurrences(lagos('2027-01-18'), lagos('2027-01-24')).find((x) => x.kind === 'three-day')!;
  assert.equal(o.sessions[0]!.stream?.toISOString(), lagos('2027-01-20', '08:00').toISOString());
  assert.equal(o.sessions[1]!.stream?.toISOString(), lagos('2027-01-21', '07:00').toISOString());
  assert.equal(o.sessions[2]!.stream, undefined);
});
