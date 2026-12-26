import assert from "node:assert/strict";
import test from "node:test";
import { loadModule } from "./load-module.mjs";

const { recommend, planChoices, savedOutsidePaths } = await loadModule("../lib/learning/dashboard.ts");
const { devotions, readingPlans } = await loadModule("../lib/learn/devotions.ts");
const { createPreview } = await loadModule("../lib/learning/preview.ts");
const tracks = ["explore", "prayer", "hope", "service"].map(id => ({
  id, sessions: Array.from({ length: 6 }, (_, index) => ({ id: id + index })),
}));

test("dashboard suggests a saved unread reading in the selected focus across all completion combinations", () => {
  for (const track of tracks) for (let mask = 0; mask < 64; mask++) {
    const ids = track.sessions.map(item => item.id);
    const completed = ids.filter((_, n) => mask & (1 << n));
    const remaining = ids.filter(item => !completed.includes(item));
    for (const saved of [[], [ids[5]], [ids[3], "lesson:gospel"]]) {
      const result = recommend(tracks, { focus: track.id, completed, saved });
      assert.equal(result.finishedFocus, !remaining.length);
      if (remaining.length) {
        assert.equal(result.reading.id, remaining.find(item => saved.includes(item)) ?? remaining[0]);
        assert.equal(result.done, completed.length);
        assert.equal(result.track, track);
        assert.equal(result.saved, saved.includes(result.reading.id));
      } else {
        assert.notEqual(result.track, track);
        assert.ok(result.track.sessions.includes(result.reading));
      }
    }
  }
});

test("finished tracks suggest other saved readings, and a completed library never implies more unfinished work", () => {
  const state = { focus: "prayer", completed: tracks[1].sessions.map(x => x.id), saved: ["hope4"] };
  const result = recommend(tracks, state);
  assert.equal(result.reading.id, "hope4");
  assert.equal(result.track.id, "hope");
  assert.equal(result.finishedFocus, true);
  assert.equal(state.focus, "prayer");
  const completed = tracks.flatMap(t => t.sessions.map(s => s.id));
  assert.equal(recommend(tracks, { ...state, completed }).reading, undefined);
});

test("a session preview survives tool visits and pending changes without writing through to another visit", () => {
  const preview = createPreview();
  let changes = 0;
  const leave = preview.subscribe(() => changes++);
  preview.update({ focus: "hope", reading: "devotion:tears-for-a-friend" });
  leave();
  preview.update({ prefs: { minutes: 20, setting: "family" } });
  assert.equal(changes, 1);
  assert.deepEqual(preview.read(), { focus: "hope", reading: "devotion:tears-for-a-friend", prefs: { minutes: 20, setting: "family" } });
  assert.equal(createPreview().read(), null);
  preview.update({ focus: "service", reading: undefined });
  assert.equal(preview.read().reading, undefined);
  assert.equal(preview.read().prefs.minutes, 20);
  preview.clearReading();
  assert.deepEqual(preview.read(), { prefs: { minutes: 20, setting: "family" } });
  preview.reset();
  preview.update({ focus: "prayer" });
  preview.clearReading();
  assert.equal(preview.read(), null);
});

test("all devotional links preserve the plan and day without assigning an origin to a shared mark", () => {
  const plans = readingPlans.map(({ title, slug, days }) => ({ title, slug, ids: days.map(item => "devotion:" + item.slug) }));
  for (const [index, reading] of devotions.entries()) {
    const choices = planChoices("devotion:" + reading.slug, plans);
    assert.deepEqual(choices.map(choice => choice.title), index < 7 ? ["Meet Jesus", "Follow Jesus"] : ["Follow Jesus"]);
    for (const choice of choices) {
      const { searchParams } = new URL(choice.href, "https://example.test");
      assert.equal(searchParams.get("section"), "plans");
      const plan = readingPlans.find(item => item.slug === searchParams.get("plan"));
      assert.equal(plan.days[Number(searchParams.get("day")) - 1], reading);
      assert.equal(choice.day, index + 1);
    }
  }
  assert.deepEqual(planChoices("lesson:gospel", plans), []);
});

test("outside-path suggestions skip unknown entries and respect both undo and removal from saved", () => {
  const outside = [{ id: "devotion:one" }, { id: "devotion:two" }];
  const state = { saved: ["lesson:gospel", "devotion:old", "devotion:two", "devotion:one"], completed: ["devotion:two"] };
  assert.equal(savedOutsidePaths(outside, state), outside[0]);
  assert.equal(savedOutsidePaths(outside, { ...state, completed: [] }), outside[1]);
  assert.equal(savedOutsidePaths(outside, { ...state, saved: ["devotion:two"] }), undefined);
  assert.equal(savedOutsidePaths(outside, { ...state, saved: [] }), undefined);
});
