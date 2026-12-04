import assert from 'node:assert/strict';
import { test } from 'node:test';
import { praise, tryAgain } from './cheer';
import { voiceLabel, voiceRank } from './speech';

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
  // Edge on Windows (names as Edge lists them): a warm, grown-up teacher voice
  assert.equal(
    best([
      { name: 'Microsoft Zira - English (United States)', lang: 'en-US' },
      { name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB' },
      { name: 'Microsoft Ana Online (Natural) - English (United States)', lang: 'en-US' },
      { name: 'Microsoft Ava Multilingual Online (Natural) - English (United States)', lang: 'en-US' },
      { name: 'Microsoft Jenny Online (Natural) - English (United States)', lang: 'en-US' },
      { name: 'Microsoft Ava Online (Natural) - English (United States)', lang: 'en-US' },
    ]),
    'Microsoft Ava Online (Natural) - English (United States)',
  );
  // A child's voice and other accents come after the US teacher voices
  assert.ok(
    voiceRank({ name: 'Microsoft Ana Online (Natural) - English (United States)', lang: 'en-US' }) >
      voiceRank({ name: 'Microsoft Michelle Online (Natural) - English (United States)', lang: 'en-US' }),
  );
  assert.ok(
    voiceRank({ name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB' }) >
      voiceRank({ name: 'Microsoft Guy Online (Natural) - English (United States)', lang: 'en-US' }),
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

test('voice names are short in the picker', () => {
  assert.equal(voiceLabel({ name: 'Microsoft Ava Online (Natural) - English (United States)', lang: 'en-US' }), 'Ava');
  assert.equal(voiceLabel({ name: 'Microsoft Ava Multilingual Online (Natural) - English (United States)', lang: 'en-US' }), 'Ava');
  assert.equal(voiceLabel({ name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB' }), 'Sonia (British)');
  assert.equal(voiceLabel({ name: 'Microsoft Zira - English (United States)', lang: 'en-US' }), 'Zira');
  assert.equal(voiceLabel({ name: 'Samantha (Enhanced)', lang: 'en-US' }), 'Samantha');
});

test('only robotic voices: still picks an English one', () => {
  assert.equal(best([{ name: 'Microsoft Zira - English (United States)', lang: 'en-US' }, { name: 'Google français', lang: 'fr-FR' }]), 'Microsoft Zira - English (United States)');
});

test('praise and try-again change from one time to the next', () => {
  assert.notEqual(praise(0), praise(1));
  assert.notEqual(tryAgain(1), tryAgain(2));
  assert.ok(!/not yet/i.test(tryAgain(1)));
});
