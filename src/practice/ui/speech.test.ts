import assert from 'node:assert/strict';
import { test } from 'node:test';
import { praise, tryAgain } from './cheer';
import { voiceRank } from './speech';

const best = (voices: { name: string; lang: string }[]) => [...voices].sort((a, b) => voiceRank(a) - voiceRank(b))[0].name;

test('a warm voice wins over the robotic Windows voices', () => {
  // Chrome on Windows
  assert.equal(
    best([
      { name: 'Microsoft David - English (United States)', lang: 'en-US' },
      { name: 'Microsoft Zira - English (United States)', lang: 'en-US' },
      { name: 'Google US English', lang: 'en-US' },
      { name: 'Google Deutsch', lang: 'de-DE' },
    ]),
    'Google US English',
  );
  // Edge on Windows
  assert.equal(
    best([
      { name: 'Microsoft Zira - English (United States)', lang: 'en-US' },
      { name: 'Microsoft Jenny Online (Natural) - English (United States)', lang: 'en-US' },
      { name: 'Microsoft Ana Online (Natural) - English (United States)', lang: 'en-US' },
    ]),
    'Microsoft Ana Online (Natural) - English (United States)',
  );
  // iPad
  assert.equal(
    best([
      { name: 'Fred', lang: 'en-US' },
      { name: 'Samantha', lang: 'en-US' },
      { name: 'Daniel', lang: 'en-GB' },
    ]),
    'Samantha',
  );
});

test('only robotic voices: still picks an English one', () => {
  assert.equal(best([{ name: 'Microsoft Zira - English (United States)', lang: 'en-US' }, { name: 'Google français', lang: 'fr-FR' }]), 'Microsoft Zira - English (United States)');
});

test('praise and try-again change from one time to the next', () => {
  assert.notEqual(praise(0), praise(1));
  assert.notEqual(tryAgain(1), tryAgain(2));
  assert.ok(!/not yet/i.test(tryAgain(1)));
});
