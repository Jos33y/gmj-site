import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliseRefs } from './scripture';

test('flyer shorthand becomes full references', () => {
  assert.deepEqual(normaliseRefs('Pro23vs18'), ['Proverbs 23:18']);
  assert.deepEqual(normaliseRefs('Prov 23:18'), ['Proverbs 23:18']);
  assert.deepEqual(normaliseRefs('Ps 34:10'), ['Psalm 34:10']);
  assert.deepEqual(normaliseRefs('Joel 2:25; Ps 121:7-8'), ['Joel 2:25', 'Psalm 121:7-8']);
  assert.deepEqual(normaliseRefs('Heb 4:16; Gen 41:14, 41-46'), ['Hebrews 4:16', 'Genesis 41:14, 41-46']);
  assert.deepEqual(normaliseRefs('1 Sam 16:13; Gen 41:40-41'), ['1 Samuel 16:13', 'Genesis 41:40-41']);
  assert.deepEqual(normaliseRefs('Deut 28:3-6'), ['Deuteronomy 28:3-6']);
  assert.deepEqual(normaliseRefs('Rev 3:7-8; Isa 43:19'), ['Revelation 3:7-8', 'Isaiah 43:19']);
  assert.deepEqual(normaliseRefs('Luke 1:26-36'), ['Luke 1:26-36']);
  assert.deepEqual(normaliseRefs('Haggai 2:9'), ['Haggai 2:9']);
});

test('empty and unknown input is safe', () => {
  assert.deepEqual(normaliseRefs(''), []);
  assert.deepEqual(normaliseRefs(undefined), []);
  assert.deepEqual(normaliseRefs('Wisdom 3:1'), ['Wisdom 3:1']);
});
