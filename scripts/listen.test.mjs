import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule } from './load-module.mjs';

const { connectSpeech, installedVoice, listenLabels, speechChunks } = await loadModule('../lib/gospel/listen.ts');
const english = { lang: 'en-GB', localService: true };
const spanish = { lang: 'es_MX', localService: true };
const online = { lang: 'en-US', default: true, localService: false };

// The fake engine lets a callback arrive after a cancellation or out of order.
// No real device voices, clocks, network requests or audio are used.
function device(voices = [english]) {
  const spoken = [];
  const timers = new Map();
  const synth = Object.assign(new EventTarget(), {
    voices,
    cancelled: 0,
    getVoices() { return this.voices; },
    speak(utterance) { spoken.push(utterance); },
    cancel() { this.cancelled++; },
  });
  const host = Object.assign(new EventTarget(), {
    speechSynthesis: synth,
    SpeechSynthesisUtterance: class {
      constructor(text) { this.text = text; }
    },
    setTimeout(fn, delay) { timers.set(fn, delay); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
  });
  function timer() {
    const [fn] = [...timers].sort((a, b) => a[1] - b[1])[0];
    timers.delete(fn);
    fn();
  }
  function connect(locale = 'en', text = 'First phrase. Second phrase.\nThird paragraph.') {
    const states = [];
    const player = connectSpeech(locale, text, state => states.push(state), host);
    return { player, states, state: () => states.at(-1) };
  }
  return { host, synth, spoken, timer, timers, connect };
}

test('all six languages have complete controls and a matching local voice is mandatory', () => {
  const languages = { en: 'Listen', es: 'Escuchar', pt: 'Ouvir', fr: 'Écouter', sw: 'Sikiliza', ar: 'استمع' };
  for (const [locale, label] of Object.entries(languages)) {
    const copy = listenLabels[locale];
    assert.equal(copy.listen, label);
    for (const key of ['pause', 'resume', 'stop', 'ready', 'checking', 'missing', 'unsupported', 'playing', 'paused', 'stopped', 'finished', 'failed']) {
      assert.ok(copy[key].trim());
    }
    const voice = { lang: locale.toUpperCase() + '-XX', localService: true };
    assert.equal(installedVoice(locale, [{ ...voice, localService: false }, voice]), voice);
  }
  assert.equal(installedVoice('en', [online, spanish, { lang: 'en' }, { ...english, lang: 'eng' }]), undefined);
  assert.equal(installedVoice('es', [english, spanish]), spanish);
  const preferred = { ...english, default: true };
  assert.equal(installedVoice('en', [english, preferred]), preferred);
});

test('short phrases retain paragraph boundaries, Arabic punctuation and Unicode words', () => {
  assert.deepEqual(speechChunks('  Take   heart.  \r\n\n  Second line\n«لماذا؟» ثم قال…'), ['Take heart.', 'Second line', '«لماذا؟»', 'ثم قال…']);
  assert.deepEqual(speechChunks(' \n  '), []);
  const long = 'a' + '🌿'.repeat(149);
  const pieces = speechChunks(long);
  assert.equal(pieces.join(''), long);
  assert.ok(pieces.every(part => part.length <= 120 && !part.includes('\ufffd') && !/[\uD800-\uDBFF]$/.test(part)));
  const words = 'abc '.repeat(130).trim();
  assert.equal(speechChunks(words).join(' '), words);
});

test('reading starts on request, advances exactly once per utterance and can restart', () => {
  const { connect, spoken, synth } = device([online, english]);
  const { player, state } = connect();
  assert.equal(state(), 'ready');
  assert.equal(spoken.length, 0);
  player.toggle();
  assert.equal(state(), 'playing');
  assert.equal(spoken.length, 1);
  const ended = spoken[0].onend;
  ended();
  ended();
  assert.equal(spoken.length, 2);
  spoken[1].onend();
  spoken[2].onend();
  assert.equal(state(), 'finished');
  assert.deepEqual(spoken.map(item => item.text), ['First phrase.', 'Second phrase.', 'Third paragraph.']);
  assert.ok(spoken.every(item => item.voice === english && item.lang === 'en-GB'));
  player.toggle();
  assert.equal(spoken[3].text, 'First phrase.');
  player.stop();
  player.dispose();
  assert.equal(synth.cancelled, 1);
});

test('pause replays only the current phrase and stale callbacks cannot restart stopped speech', () => {
  const { connect, spoken, synth } = device();
  const { player, state } = connect();
  player.toggle();
  spoken[0].onend();
  const lateEnd = spoken[1].onend;
  const lateError = spoken[1].onerror;
  player.toggle();
  assert.equal(state(), 'paused');
  assert.equal(synth.cancelled, 1);
  player.toggle();
  assert.equal(spoken[2].text, 'Second phrase.');
  lateEnd();
  lateError();
  assert.equal(state(), 'playing');
  assert.equal(spoken.length, 3);
  const end = spoken[2].onend;
  player.stop();
  end();
  assert.equal(state(), 'stopped');
  assert.equal(spoken.length, 3);
  player.toggle();
  assert.equal(spoken.at(-1).text, 'First phrase.');
  player.dispose();
});

test('late voice discovery never autoplays and losing the local voice stops playback', () => {
  const { connect, spoken, synth, timer } = device([]);
  const { player, state } = connect();
  assert.equal(state(), 'checking');
  timer();
  assert.equal(state(), 'missing');
  synth.voices = [online, spanish];
  synth.dispatchEvent(new Event('voiceschanged'));
  player.toggle();
  assert.equal(state(), 'missing');
  synth.voices.push(english);
  synth.dispatchEvent(new Event('voiceschanged'));
  assert.equal(state(), 'ready');
  assert.equal(spoken.length, 0);
  player.toggle();
  synth.voices = [online];
  synth.dispatchEvent(new Event('voiceschanged'));
  assert.equal(synth.cancelled, 1);
  assert.equal(state(), 'missing');
  assert.equal(spoken.length, 1);
  player.dispose();
});

test('the fallback check and focus discover a late voice without voiceschanged', () => {
  const { connect, spoken, synth, timer, host } = device([]);
  const { player, state } = connect();
  synth.voices.push(english);
  timer();
  assert.equal(state(), 'ready');
  synth.voices = [online];
  player.toggle();
  assert.equal(state(), 'missing');
  synth.voices = [english];
  host.dispatchEvent(new Event('focus'));
  assert.equal(state(), 'ready');
  assert.equal(spoken.length, 0);
  player.dispose();
  assert.equal(synth.cancelled, 0);
});

test('leaving the page and changing language release only active speech and all timers', () => {
  const { connect, spoken, synth, host, timers } = device([english, spanish]);
  const first = connect();
  first.player.toggle();
  const late = spoken[0].onend;
  first.player.dispose();
  assert.equal(timers.size, 0);
  const oldStates = [...first.states];
  const second = connect('es', 'Una frase.');
  second.player.toggle();
  late();
  assert.equal(spoken.length, 2);
  assert.equal(spoken[1].voice, spanish);
  assert.equal(spoken[1].lang, 'es-MX');
  assert.equal(spoken[1].text, 'Una frase.');
  host.dispatchEvent(new Event('pagehide'));
  assert.equal(second.state(), 'stopped');
  second.player.dispose();
  synth.voices = [];
  synth.dispatchEvent(new Event('voiceschanged'));
  first.player.toggle();
  assert.deepEqual(first.states, oldStates);
  assert.equal(synth.cancelled, 2);
  assert.equal(timers.size, 0);
});

test('unavailable or restricted speech APIs fail quietly and never start playback', () => {
  for (const host of [{}, { get speechSynthesis() { throw new Error('restricted'); } }]) {
    const updates = [];
    assert.equal(connectSpeech('en', 'Words', state => updates.push(state), host), null);
    assert.deepEqual(updates, ['unsupported']);
  }
  const { synth, timer, connect, spoken } = device();
  synth.getVoices = () => { throw new Error('denied'); };
  const { state, player } = connect();
  timer();
  player.toggle();
  assert.equal(state(), 'missing');
  assert.equal(spoken.length, 0);
  player.dispose();
});

test('a browser ignoring the selected local voice cannot fall back to a remote one', () => {
  const { host, connect, spoken } = device();
  host.SpeechSynthesisUtterance = class {
    set voice(value) { assert.equal(value, english); }
    get voice() { return online; }
  };
  const { player, state } = connect();
  player.toggle();
  assert.equal(state(), 'failed');
  assert.equal(spoken.length, 0);
  player.dispose();
});

test('a failed or stalled engine can be retried without advancing the reading', () => {
  const { synth, timer, spoken, connect } = device();
  const { player, state } = connect();
  timer();
  player.toggle();
  const staleEnd = spoken[0].onend;
  spoken[0].onerror();
  staleEnd();
  assert.equal(state(), 'failed');
  assert.equal(spoken.length, 1);
  player.toggle();
  timer();
  assert.equal(state(), 'failed');
  assert.equal(synth.cancelled, 1);
  const speak = synth.speak;
  synth.speak = () => { throw new Error('blocked'); };
  player.toggle();
  assert.equal(state(), 'failed');
  synth.speak = speak;
  player.toggle();
  assert.equal(state(), 'playing');
  assert.equal(spoken.at(-1).text, 'First phrase.');
  player.dispose();
});
