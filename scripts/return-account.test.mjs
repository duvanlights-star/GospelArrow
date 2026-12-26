import assert from "node:assert/strict";
import test from "node:test";
import { loadModule, moduleUrl } from "./load-module.mjs";

const library = await moduleUrl("../lib/learn/library.ts");
const { readAccountLibrary, changeAccountLibrary, initialVersion } = await loadModule("../lib/learn/account-library.ts", {
  "@/lib/learn/library": library,
});
const { changeGuestLibrary, loadGuestLibrary, emptyLibrary } = await import(library);
const mark = id => ({ kind: "completed", id, enabled: true });

// Model revision-checked writes and the unique owner constraint in memory.
function mockDatabase() {
  const rows = new Map();
  const database = {
    offline: false,
    from(table) {
      assert.equal(table, "reading_library");
      const filters = {};
      let fields;
      return {
        select() { return this; },
        maybeSingle() { return this; },
        update(values) { fields = values; return this; },
        insert(values) { fields = values; return this; },
        eq(key, value) { filters[key] = value; return this; },
        async retry(value) {
          assert.equal(value, false);
          if (database.offline) return { error: { code: "unavailable" } };
          const owner = filters.user_id ?? fields?.user_id;
          assert.ok(owner);
          const previous = rows.get(owner);
          if (!fields) return { data: previous ?? null };
          if (fields.user_id && previous) return { error: { code: "23505" } };
          if (!fields.user_id && filters.revision !== previous?.revision) return { data: null };
          rows.set(owner, fields);
          return { data: { revision: fields.revision } };
        },
      };
    },
  };
  return database;
}

test("stale inserts, updates and resets cannot overwrite a later account revision", async () => {
  const client = mockDatabase();
  const first = await changeAccountLibrary(client, "a", initialVersion, mark("lesson:gospel"));
  assert.equal(await changeAccountLibrary(client, "a", initialVersion, mark("lesson:spirit")), null);
  const second = await changeAccountLibrary(client, "a", first, mark("lesson:kingdom"));
  assert.equal(await changeAccountLibrary(client, "a", first, { kind: "reset" }), null);
  assert.deepEqual(await readAccountLibrary(client, "a"), second);
  const cleared = await changeAccountLibrary(client, "a", second, { kind: "reset" });
  assert.ok(cleared.revision > second.revision);
  assert.equal(await changeAccountLibrary(client, "a", second, mark("lesson:spirit")), null);
  assert.deepEqual((await readAccountLibrary(client, "a")).state, emptyLibrary);
});

test("account failures are explicit and retry reads the correct owner without mixing the guest library", async () => {
  const client = mockDatabase();
  let raw = null;
  const storage = { getItem: () => raw, setItem: (_, value) => { raw = value; } };
  const guest = changeGuestLibrary(storage, mark("lesson:neighbour"));
  const a = await changeAccountLibrary(client, "a", initialVersion, mark("lesson:prayer"));
  const b = await changeAccountLibrary(client, "b", initialVersion, mark("lesson:kingdom"));
  client.offline = true;
  await assert.rejects(readAccountLibrary(client, "b"), /unavailable/);
  await assert.rejects(changeAccountLibrary(client, "a", a, mark("lesson:spirit")), /change failed/);
  client.offline = false;
  assert.deepEqual(await readAccountLibrary(client, "b"), b);
  assert.deepEqual(await readAccountLibrary(client, "a"), a);
  assert.deepEqual(loadGuestLibrary(storage), guest);
  assert.deepEqual((await readAccountLibrary(client, "c")).state, emptyLibrary);
});
