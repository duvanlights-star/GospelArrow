import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule, moduleUrl } from './load-module.mjs';

const paths = await moduleUrl('../lib/discipleship/paths.ts');
const studies = await moduleUrl('../lib/discipleship/sessions.ts');
const languages = await moduleUrl('../lib/gospel/languages.ts');
const { localeIds } = await import(languages);
const { sessionIds, sessions, passages } = await import(studies);
const { meetingKit, meetingText } = await loadModule('../lib/churches/meeting-kit.ts', {
  '@/lib/discipleship/paths': paths,
  '@/lib/discipleship/sessions': studies,
  '@/lib/gospel/languages': languages,
});
const site = 'https://example.org';

test('all 144 session and language pairings have matching guides and guest-language invitations', () => {
  const files = new Set();
  for (const session of sessionIds) {
    for (const host of localeIds) {
      for (const guest of localeIds) {
        const kit = meetingKit({ session, host, guest }, site);
        assert.equal(kit.invalid, false);
        assert.equal(kit.title, sessions.en[session].title);
        assert.equal(kit.passage, passages[session]);
        assert.equal(kit.url, site + '/churches?session=' + session + '&host=' + host + '&guest=' + guest + '#meeting-plan');
        const locales = [...new Set([host, guest])];
        assert.deepEqual(kit.readings.map(item => item.language), locales);
        const plan = meetingText(kit);
        assert.ok(plan.includes(kit.title) && plan.includes(kit.passage));
        for (const item of kit.readings) {
          assert.equal(item.dir, item.language === 'ar' ? 'rtl' : 'ltr');
          assert.equal(item.path, '/discipleship/' + item.language + '/' + session);
          assert.equal(item.url, site + item.path);
          const study = sessions[item.language][session];
          for (const text of [item.url, study.title, study.reference, study.question, study.practice, study.prayer]) {
            assert.ok(plan.includes(text), text);
          }
        }
        const guide = sessions[guest][session];
        assert.ok(kit.invitation.includes(guide.title) && kit.invitation.includes(guide.reference));
        assert.deepEqual(kit.invitation.match(/https?:\/\/\S+/g), [site + '/discipleship/' + guest + '/' + session, kit.url]);
        assert.equal(kit.filename, 'gospelarrow-meeting-' + session + '-' + host + '-' + guest + '.txt');
        files.add(kit.filename);
      }
    }
  }
  assert.equal(files.size, 144);
});

test('repeated or unknown choices fall back individually and never enter a public link or file', () => {
  const initial = meetingKit({}, site);
  assert.equal(initial.path, '/churches?session=follow&host=en&guest=es#meeting-plan');
  assert.equal(initial.invalid, false);
  for (const value of ['constructor', '__proto__', 'private', 'en&draft=private', ['ar', 'pt'], ['follow'], '']) {
    const kit = meetingKit({ session: value, host: value, guest: value }, site);
    assert.equal(kit.invalid, true);
    assert.equal(kit.path, initial.path);
    assert.equal(kit.invitation, initial.invitation);
    assert.equal(meetingText(kit), meetingText(initial));
  }
  const mixed = meetingKit({ session: 'serve', host: 'sw', guest: ['fr', 'es'], notes: 'private' },
    'https://private:secret@example.org/private?name=private#personal');
  assert.equal(mixed.invalid, true);
  assert.equal(mixed.url, site + '/churches?session=serve&host=sw&guest=es#meeting-plan');
  assert.doesNotMatch(mixed.invitation, /notes=|name=|#personal|secret|private/);
  assert.doesNotMatch(meetingText(mixed), /notes=|name=|#personal|secret|\/private/);
});

test('each 45-minute plan includes preparation, consent, discussion, action, prayer and follow-up', () => {
  const jointPractices = new Set();
  for (const session of sessionIds) {
    const kit = meetingKit({ session }, site);
    const plan = meetingText(kit);
    assert.match(plan, /safeguarding/);
    assert.match(plan, /listen or pass/);
    assert.ok(plan.includes(kit.followUp));
    let minutes = 0;
    for (const step of kit.agenda) {
      assert.equal(step.start, minutes);
      assert.ok(step.end > step.start && plan.includes(step.title) && plan.includes(step.task));
      minutes = step.end;
      if (step.prompt === 'practice') jointPractices.add(step.task);
    }
    assert.equal(minutes, 45);
    assert.deepEqual(kit.agenda.map(step => step.prompt).filter(Boolean), ['question', 'practice', 'prayer']);
    assert.ok(plan.includes(kit.invitation.replaceAll('\n', '\r\n')));
    assert.equal(decodeURIComponent(encodeURIComponent(plan)), plan);
  }
  assert.equal(jointPractices.size, 4);
});
