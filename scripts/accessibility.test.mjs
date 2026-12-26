import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './load-module.mjs';

const {
  accessibilityKey, accessibilityLabels, applyAccessibility, defaultAccessibility,
  effectiveAccessibility, readAccessibility, saveAccessibility,
} = await loadModule('../lib/accessibility.ts');
const { localeIds } = await loadModule('../lib/gospel/languages.ts');

function browser() {
  const data = new Map();
  return {
    localStorage: {
      getItem: key => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
      removeItem: key => data.delete(key),
    },
  };
}

test('only explicit accessibility preferences persist and reset leaves the library untouched', () => {
  const host = browser();
  const choices = { largeText: true, highContrast: false, reduceMotion: true };
  host.localStorage.setItem('gospelarrow-reading-library-v1', 'unchanged');
  assert.deepEqual(readAccessibility(host), { choices: defaultAccessibility, temporary: false });
  saveAccessibility(host, { ...choices, unrelated: 'discard' });
  assert.deepEqual(JSON.parse(host.localStorage.getItem(accessibilityKey)), choices);
  assert.deepEqual(readAccessibility(host), { choices, temporary: false });
  saveAccessibility(host, defaultAccessibility);
  assert.equal(host.localStorage.getItem(accessibilityKey), null);
  assert.equal(host.localStorage.getItem('gospelarrow-reading-library-v1'), 'unchanged');
});

test('corrupt values and truthy strings cannot turn a preference on', () => {
  const host = browser();
  for (const raw of ['{', 'null', 'true', '[]', '{"largeText":"true","highContrast":1,"reduceMotion":{}}']) {
    host.localStorage.setItem(accessibilityKey, raw);
    assert.deepEqual(readAccessibility(host), { choices: defaultAccessibility, temporary: false });
  }
});

test('blocked storage access and unsuccessful writes keep changes in memory', () => {
  const deny = () => { throw new Error('Storage unavailable'); };
  for (const host of [
    { get localStorage() { return deny(); } },
    { localStorage: { getItem: deny, setItem: deny, removeItem: deny } },
  ]) {
    const choices = { ...defaultAccessibility, highContrast: true };
    assert.deepEqual(readAccessibility(host), { choices: defaultAccessibility, temporary: true });
    assert.deepEqual(saveAccessibility(host, choices), { choices, temporary: true });
    assert.deepEqual(saveAccessibility(host, defaultAccessibility), { choices: defaultAccessibility, temporary: true });
  }
});

test('device settings survive a reset without becoming permanent browser choices', () => {
  const host = browser();
  const device = { ...defaultAccessibility, highContrast: true, reduceMotion: true };
  const choices = { ...defaultAccessibility, largeText: true };
  const attributes = new Set();
  const root = { toggleAttribute(name, on) { if (on) attributes.add(name); else attributes.delete(name); } };
  saveAccessibility(host, choices);
  applyAccessibility(root, effectiveAccessibility(readAccessibility(host).choices, device));
  assert.deepEqual([...attributes], ['data-ga-large', 'data-ga-contrast', 'data-ga-motion']);
  assert.deepEqual(readAccessibility(host).choices, choices);
  saveAccessibility(host, defaultAccessibility);
  applyAccessibility(root, effectiveAccessibility(readAccessibility(host).choices, device));
  assert.deepEqual([...attributes], ['data-ga-contrast', 'data-ga-motion']);
  applyAccessibility(root, effectiveAccessibility(readAccessibility(host).choices, defaultAccessibility));
  assert.equal(attributes.size, 0);
});

test('all guide languages have labels, hints, reset and blocked-storage messages', () => {
  assert.deepEqual(Object.keys(accessibilityLabels).sort(), [...localeIds].sort());
  for (const locale of localeIds) {
    const labels = accessibilityLabels[locale];
    for (const field of ['title', 'close', 'on', 'off', 'device', 'temporary', 'applied', 'cleared', 'reset', 'done']) {
      assert.ok(labels[field].trim(), locale + ' ' + field);
    }
    for (const key of Object.keys(defaultAccessibility)) {
      assert.equal(labels[key].length, 2);
      assert.ok(labels[key].every(value => value.trim()));
    }
  }
});
