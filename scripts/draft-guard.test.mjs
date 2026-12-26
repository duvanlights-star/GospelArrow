import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

// Exercise the real components, DOM listeners and action callbacks without
// creating a browser session, a router, an account or a network connection.
function compile(file) {
  const { outputText } = ts.transpileModule(readFileSync(new URL("../" + file, import.meta.url), "utf8"), {
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  });
  return new Function("exports", "require", "document", "window", "location", "Element", "HTMLAnchorElement",
    "HTMLButtonElement", "Node", "HTMLElement", outputText);
}
const guard = compile("components/learning/DraftGuard.tsx");
const focus = compile("lib/use-dialog-focus.ts");
const account = compile("components/auth/AuthControls.tsx");
const notifications = compile("components/ui/NotificationBell.tsx");

function buttons(tree) {
  if (Array.isArray(tree)) return tree.flatMap(buttons);
  if (!tree?.props) return [];
  return tree.type === "button" ? [tree.props] : buttons(tree.props.children);
}

function fire(target, type, fields = {}) {
  const event = new Event(type, { cancelable: true });
  for (const [key, value] of Object.entries(fields)) Object.defineProperty(event, key, { value });
  let stopped = false;
  event.stopPropagation = () => { stopped = true; Event.prototype.stopPropagation.call(event); };
  const allowed = target.dispatchEvent(event);
  // preventDefault alone still lets a React button's own handler run.
  if (type === "click" && !allowed) assert.ok(stopped, "guarded click must not reach the application");
  return allowed;
}

function fixture() {
  const calls = [], effects = [];
  const location = new URL("https://example.invalid/learn/review");
  const dialog = { open: false, close() { this.open = false; }, showModal() { this.open = true; } };
  class Document extends EventTarget {
    addEventListener(type, fn, options) {
      if (type === "click") assert.ok(options === true || options?.capture, "guard must precede React handlers");
      super.addEventListener(type, fn, options);
    }
  }
  const document = Object.assign(new Document(), {
    body: { style: { overflow: "" } },
    querySelector: selector => selector === "dialog[data-draft-guard][open]" && dialog.open ? dialog : null,
  });
  const window = Object.assign(new EventTarget(), { navigation: new EventTarget() });
  class Element {
    isConnected = true;
    focus() { document.activeElement = this; }
    closest() { return null; }
    click(modifiers) {
      const child = Object.assign(new Element(), { closest: selector => this.closest(selector) });
      if (fire(document, "click", { target: child, button: 0, ...modifiers })) this.onClick();
    }
  }
  class Link extends Element {
    href = location.href + "?period=month";
    closest(selector) { return selector.includes("a[href]") ? this : null; }
    hasAttribute(name) { return name === "download" && !!this.download; }
    onClick() { calls.push(this.href); }
  }
  class Button extends Element {
    constructor(props) { super(); Object.assign(this, props); }
    closest(selector) { return selector.includes("button[data-leaves-page]") && this["data-leaves-page"] ? this : null; }
  }
  const jsx = (type, props) => ({ type, props });
  const states = [];
  const react = {
    useState(initial) {
      const state = states.length ? states.shift() : typeof initial === "function" ? initial() : initial;
      return [state, value => { if (state === true && value === false) calls.push("closedMenu"); }];
    },
    useRef: current => ({ current }), useEffect: fn => effects.push(fn), useId: () => "id", useCallback: fn => fn,
  };
  const client = {
    auth: { async signOut() { calls.push("signOut"); return {}; } },
    from: () => ({ update() { calls.push("markRead"); return { eq: () => ({ eq: async () => ({}) }) }; } }),
  };
  const modules = {
    react, "react/jsx-runtime": { jsx, jsxs: jsx }, "next/link": { default: "a" },
    "next/navigation": { useRouter: () => ({ push: href => calls.push(href), refresh() {} }), usePathname: () => location.pathname },
    "@/lib/supabase/client": { createClient: () => client },
    "@/components/ui/Icons": {}, "@/components/ui/Spinner": {}, "@/components/ui/NotificationBell": {},
  };
  function load(factory) {
    const exports = {};
    factory(exports, name => modules[name], document, window, location, Element, Link, Button, Element, Element);
    return exports;
  }
  modules["@/lib/use-dialog-focus"] = load(focus);
  const { useDialogFocus: renderDialog } = modules["@/lib/use-dialog-focus"];
  const tree = load(guard).DraftGuard({ clear: () => calls.push("clear"), download: () => calls.push("download") });
  tree.props.ref.current = dialog;
  const cleanup = effects.shift()();
  const press = name => buttons(tree).find(button => button.children === name).onClick();
  const cancel = () => tree.props.onCancel({ preventDefault() {} });
  const leave = () => press("Leave and clear notes");
  function drawer() {
    const ref = renderDialog(true, () => calls.push("closeDrawer"));
    ref.current = { querySelectorAll: () => [], focus: () => calls.push("focusDrawer"), contains: () => false };
    effects.shift()();
    calls.length = 0;
  }
  function menu(type) {
    const item = { id: "example", message: "Message", href: "/testimonies/example", created_at: new Date().toISOString() };
    if (type === account) states.push(true);
    else states.push([item], true);
    const root = type === account ? load(account).AuthControls({ account: { user: { id: "user" } } })
      : load(notifications).NotificationBell({ userId: "user" });
    effects[1](); // Open menu dismissal listeners only. Do not mount the realtime subscription.
    const controls = buttons(root).filter(button => button["data-leaves-page"]);
    assert.equal(controls.length, 1);
    return new Button(controls[0]);
  }
  return { calls, dialog, document, window, Element, Link, Button, menu, drawer, press, cancel, leave, cleanup };
}

for (const [source, action, destination] of [[account, "signOut", "/"], [notifications, "markRead", "/testimonies/example"]]) {
  test(action + " waits for confirmation, stays mounted through Escape and runs only once", async () => {
    const f = fixture();
    const control = f.menu(source);
    control.click({ ctrlKey: true });
    assert.equal(f.dialog.open, true);
    fire(f.document, "focusin", { target: new f.Element() });
    fire(f.document, "pointerdown", { target: new f.Element() });
    fire(f.window, "blur");
    assert.ok(fire(f.document, "keydown", { key: "Escape" }));
    f.cancel();
    assert.equal(f.document.activeElement, control);
    assert.equal(f.dialog.open, false);
    assert.deepEqual(f.calls, []);
    control.click();
    await f.leave();
    await f.leave();
    assert.deepEqual(f.calls.filter(item => [action, destination, "clear"].includes(item)), [action, "clear", destination]);
  });
}

test("the topmost warning owns focus, Tab and Escape above a mobile drawer", () => {
  const f = fixture();
  f.drawer();
  const link = new f.Link();
  link.click();
  assert.equal(f.dialog.open, true);
  fire(f.document, "focusin", { target: new f.Element() });
  assert.ok(fire(f.document, "keydown", { key: "Tab" }));
  assert.ok(fire(f.document, "keydown", { key: "Escape" }));
  f.press("Download a copy (TXT)");
  assert.equal(f.dialog.open, true);
  f.cancel();
  assert.equal(f.document.activeElement, link);
  assert.deepEqual(f.calls, ["download"]);
  assert.equal(fire(f.document, "keydown", { key: "Escape" }), false);
  assert.equal(f.calls.at(-1), "closeDrawer");
});

test("ordinary controls, downloads, fragments and other tabs stay usable; changing the review needs consent", async () => {
  const f = fixture();
  new f.Button({ onClick: () => f.calls.push("toggle") }).click();
  const link = new f.Link();
  Object.assign(new f.Link(), { href: "https://example.invalid/learn/review#questions" }).click();
  Object.assign(new f.Link(), { target: "_blank" }).click();
  Object.assign(new f.Link(), { download: "file.txt" }).click();
  link.click({ metaKey: true });
  assert.equal(f.calls.length, 5);
  assert.equal(f.dialog.open, false);
  link.click();
  f.press("Keep writing");
  assert.equal(f.dialog.open, false);
  assert.equal(f.document.activeElement, link);
  assert.equal(fire(f.window, "beforeunload"), false);
  link.click();
  await f.leave();
  assert.deepEqual(f.calls.slice(5), [link.href, "clear"]);
  assert.ok(fire(f.window, "beforeunload"));
});

test("clearing a draft removes navigation and unload handlers", () => {
  const f = fixture();
  f.cleanup();
  const link = new f.Link();
  link.click();
  assert.equal(f.calls.at(-1), link.href);
  assert.ok(fire(f.window, "beforeunload"));
  assert.ok(fire(f.window.navigation, "navigate", { navigationType: "traverse", destination: { sameDocument: true, key: "reading" } }));
  assert.equal(f.dialog.open, false);
});

test("removed or changed targets leave the draft and manual download available", async () => {
  for (const change of [{ isConnected: false }, { href: "https://example.invalid/another" }]) {
    const f = fixture();
    const link = new f.Link();
    link.click();
    Object.assign(link, change);
    await f.leave();
    assert.equal(f.dialog.open, true);
    f.press("Download a copy (TXT)");
    f.press("Keep writing");
    assert.deepEqual(f.calls, ["download"]);
    assert.equal(fire(f.window, "beforeunload"), false);
  }
  const f = fixture();
  const button = f.menu(account);
  button.click();
  button.disabled = true;
  await f.leave();
  assert.equal(f.dialog.open, true);
  assert.deepEqual(f.calls, []);
});

test("history needs a confirmed, successful same-document traversal before the draft is cleared", async () => {
  const f = fixture();
  const history = { navigationType: "traverse", destination: { sameDocument: true, key: "reading" } };
  const go = options => fire(f.window.navigation, "navigate", { ...history, ...options });
  for (const options of [{ hashChange: true }, { navigationType: "push" }, { destination: { sameDocument: false } }]) assert.ok(go(options));
  assert.equal(go(), false);
  f.window.navigation.traverseTo = () => ({ committed: Promise.reject(new Error("Unavailable")), finished: Promise.resolve() });
  await f.leave();
  assert.equal(f.dialog.open, true);
  assert.ok(!f.calls.includes("clear"));
  f.cancel();
  f.window.navigation.traverseTo = key => { f.calls.push(key); return { committed: Promise.resolve(), finished: Promise.resolve() }; };
  assert.equal(go(), false);
  await f.leave();
  assert.deepEqual(f.calls, ["reading", "clear"]);
});
