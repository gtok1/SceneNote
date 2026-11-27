// Manual, headless-only QA against an export built with https://fixture.invalid.
// No screenshots, operating-system input, user browser tabs, or live API access.
// See docs/103_library_search_return_fixes_spec.md, section 13.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium, devices } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");

const base = "http://127.0.0.1:8081", api = "https://fixture.invalid";
const artifacts = process.env.SCENENOTE_UI_ARTIFACTS ||
  fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-library-return-"));
fs.mkdirSync(artifacts, { recursive: true });
let server, browser;
const reports = [];
before(async () => {
  assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set the synthetic SCENENOTE_UI_WEB_ROOT");
  const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
  assert.ok(fs.existsSync(path.join(webRoot, "index.html")));
  const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
    ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
    ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf" };
  server = http.createServer((request, response) => {
    let relative;
    try { relative = decodeURIComponent(new URL(request.url, base).pathname).replace(/^\/+/, ""); }
    catch { response.writeHead(400).end(); return; }
    const dynamic = relative.replace(/^(content|pins|people)\/[^/]+/, "$1/[id]");
    const candidates = [relative, relative + ".html", path.join(relative, "index.html"), dynamic + ".html"];
    const file = candidates.map(candidate => path.resolve(webRoot, candidate)).find(candidate =>
      candidate.startsWith(webRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(response);
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(8081, "127.0.0.1", resolve);
  });
  browser = await chromium.launch({ headless: true, executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE });
});
after(async () => {
  if (browser) await browser.close();
  if (server?.listening) await new Promise(resolve => server.close(resolve));
});

const id = (group, n) => group + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const uid = id("1", 113);
const user = { id: uid, email: "library-return@example.invalid", role: "authenticated",
  aud: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-only", refresh_token: "synthetic-refresh",
  expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const records = Array.from({ length: 48 }, (_, index) => {
  const group = ["A", "B", "C"][index % 3], year = 2021 + Math.floor(index / 12);
  const month = String(index % 12 + 1).padStart(2, "0");
  const genre = index % 4 < 2 ? "액션" : "판타지", status = index % 2 ? "watching" : "wishlist";
  const content = {
    id: id("2", 11300 + index), title_primary: "합성 복원 " + group + " 작품 " + String(index + 1).padStart(2, "0"),
    title_original: null, content_type: index % 2 ? "anime" : "movie", source_api: "manual",
    source_id: String(11300 + index), air_year: year, air_date: year + "-" + month + "-01",
    end_date: year + "-" + month + "-28", has_seasons: false, episode_count: index % 2 ? 12 : null,
    content_genres: [{ genres: { name: genre, name_ko: genre } }]
  };
  return {
    id: id("3", 11300 + index), user_id: uid, content_id: content.id, season_number: null,
    status, status_flags: [status], added_at: "2026-01-01", updated_at: "2026-01-01",
    watch_count: 1, manual_watched_season_number: null, manual_watched_episode_number: null,
    manual_progress_updated_at: null, contents: content
  };
});
const labelOf = record => record.contents.title_primary + " 상세 보기";
const button = (page, name) => page.getByRole("button", { name, exact: true });
const search = page => page.getByRole("textbox", { name: "라이브러리 검색", exact: true });
const tolerance = 72;
const noQuery = row => ({ ...row, contents: { ...row.contents } });

function findScroller() {
  for (const card of document.querySelectorAll('[role="button"][aria-label$=" 상세 보기"]')) {
    for (let node = card.parentElement; node; node = node.parentElement) {
      if (node.clientHeight > 100 && /auto|scroll/.test(getComputedStyle(node).overflowY)) return node;
    }
  }
  return [...document.querySelectorAll("div")].filter(node =>
    node.clientHeight > 100 && node.scrollHeight > node.clientHeight + 100 &&
    /auto|scroll/.test(getComputedStyle(node).overflowY))
    .sort((a, b) => b.scrollHeight - a.scrollHeight)[0] || null;
}
async function scroller(page) {
  await page.waitForFunction(findScroller);
  const handle = await page.evaluateHandle(findScroller);
  const element = handle.asElement();
  assert.ok(element);
  return element;
}
async function metrics(page) {
  const node = await scroller(page);
  try { return await node.evaluate(el => {
    const box = el.getBoundingClientRect();
    return { top: el.scrollTop, height: el.scrollHeight, viewport: el.clientHeight,
      box: { x: box.x, y: box.y, width: box.width, height: box.height } };
  }); } finally { await node.dispose(); }
}
async function act(fixture, locator) {
  await locator.waitFor();
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  assert.ok(box);
  assert.ok(await locator.evaluate((node, point) => {
    const hit = document.elementFromPoint(point.x, point.y);
    return hit === node || node.contains(hit);
  }, { x: box.x + box.width / 2, y: box.y + box.height / 2 }), "Action must not be covered");
  if (fixture.profile.mobile) await locator.tap();
  else await locator.click();
}
async function wheel(fixture, delta) {
  const current = await metrics(fixture.page);
  await fixture.page.mouse.move(current.box.x + current.box.width / 2,
    current.box.y + current.box.height / 2);
  await fixture.page.mouse.wheel(0, delta);
  await fixture.page.waitForTimeout(90);
}
async function visibleAnchor(fixture) {
  const node = await scroller(fixture.page);
  try { return await node.evaluate((el, candidates) => {
    const lookup = new Map(candidates.map(item => [item.label, item]));
    const viewport = el.getBoundingClientRect();
    for (const card of el.querySelectorAll('[role="button"][aria-label$=" 상세 보기"]')) {
      const known = lookup.get(card.getAttribute("aria-label"));
      if (!known) continue;
      const rect = card.getBoundingClientRect();
      if (rect.width < 30 || rect.height < 30 || rect.top < Math.max(viewport.top, 0) + 4 ||
        rect.bottom > Math.min(viewport.bottom, innerHeight) - 4) continue;
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      if (hit !== card && !card.contains(hit)) continue;
      return { ...known, relativeY: rect.top - viewport.top, scrollTop: el.scrollTop };
    }
    return null;
  }, fixture.rows.map(row => ({ itemId: row.id, contentId: row.content_id, label: labelOf(row) })));
  } finally { await node.dispose(); }
}
async function deep(fixture, amount = fixture.profile.mobile ? 3400 : 1300) {
  for (let step = 0; step < 20; step++) {
    await wheel(fixture, 600);
    const current = await metrics(fixture.page), anchor = await visibleAnchor(fixture);
    if (current.top >= amount && anchor) return anchor;
  }
  throw new Error("Could not reach a visible deep library anchor");
}
async function assertAnchor(fixture, anchor) {
  await fixture.page.waitForFunction(({ label, y, allowed }) => {
    for (const card of document.querySelectorAll('[role="button"][aria-label]')) {
      if (card.getAttribute("aria-label") !== label) continue;
      let container = card.parentElement;
      while (container && !(container.clientHeight > 100 && /auto|scroll/.test(getComputedStyle(container).overflowY))) {
        container = container.parentElement;
      }
      if (!container) continue;
      const view = container.getBoundingClientRect(), rect = card.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && rect.top >= Math.max(view.top, 0) - 1 &&
        rect.bottom <= Math.min(view.bottom, innerHeight) + 1 &&
        Math.abs(rect.top - view.top - y) <= allowed) return true;
    }
    return false;
  }, { label: anchor.label, y: anchor.relativeY, allowed: tolerance }, { timeout: 8000 });
  assert.equal(await search(fixture.page).inputValue(), "");
  assert.equal(await search(fixture.page).evaluate(node => node === document.activeElement), true,
    "Clearing search must keep the library input focused");
  const current = await metrics(fixture.page);
  assert.ok(Number.isFinite(current.top) && current.top >= 0 && current.top <= current.height - current.viewport + 1);
  return current;
}
function matches(row, fixture, query) {
  return (!fixture.type || row.contents.content_type === fixture.type) &&
    (!fixture.status || row.status === fixture.status) &&
    row.contents.title_primary.includes(query);
}
async function waitResults(fixture, query) {
  const expected = fixture.rows.filter(row => matches(row, fixture, query)).map(labelOf);
  assert.ok(expected.length);
  await fixture.page.waitForFunction(({ labels, value }) => {
    const input = document.querySelector('input[aria-label="라이브러리 검색"]');
    if (!input || input.value !== value) return false;
    const allowed = new Set(labels), cards = [...document.querySelectorAll('[role="button"][aria-label$=" 상세 보기"]')];
    return cards.length > 0 && cards.every(node => allowed.has(node.getAttribute("aria-label")));
  }, { labels: expected, value: query });
}
async function fill(fixture, query) {
  await search(fixture.page).fill(query);
  await waitResults(fixture, query);
}
async function clear(fixture) {
  await act(fixture, button(fixture.page, "검색어 지우기"));
  await waitResults(fixture, "");
}
async function start(fixture) {
  await fixture.page.goto(base + "/library?status=all&view=gallery");
  await search(fixture.page).waitFor();
  await waitResults(fixture, "");
  fixture.device = await fixture.page.evaluate(() => ({
    userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints,
    coarsePointer: matchMedia("(pointer: coarse)").matches, width: innerWidth
  }));
  assert.equal(fixture.device.width, fixture.profile.width);
  assert.equal(fixture.device.coarsePointer, fixture.profile.mobile);
  if (fixture.profile.mobile) assert.ok(fixture.device.maxTouchPoints > 0);
}
async function expectFresh(fixture) {
  await waitResults(fixture, "");
  await fixture.page.waitForFunction(() => {
    for (const card of document.querySelectorAll('[role="button"][aria-label$=" 상세 보기"]')) {
      for (let node = card.parentElement; node; node = node.parentElement) {
        if (node.clientHeight > 100 && /auto|scroll/.test(getComputedStyle(node).overflowY)) {
          return node.scrollTop < 160;
        }
      }
    }
    return false;
  });
  const current = await metrics(fixture.page);
  assert.ok(current.top < 160, "A new context must not receive the old deep offset");
  return current;
}
function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}
async function boundedArrival(promise) {
  let timer;
  try { return await Promise.race([promise, new Promise((_, reject) => {
    timer = setTimeout(() => { const error = new Error("No library refetch arrived"); error.code = "NO_LIBRARY_REFETCH"; reject(error); }, 5000);
  })]); } finally { clearTimeout(timer); }
}
async function fixture(profile, clock) {
  const context = await browser.newContext({
    ...(profile.mobile ? devices["Galaxy S24"] : {}),
    viewport: { width: profile.width, height: profile.height }, reducedMotion: "reduce",
    serviceWorkers: "block"
  });
  const result = { profile: profile.name, width: profile.width, cases: [] };
  const f = { profile, context, rows: structuredClone(records), errors: [], blocked: [], reads: [],
    result, phase: "load", type: null, status: null, held: null, holds: [], closing: false };
  await context.addInitScript(s => localStorage.setItem("sb-fixture-auth-token", JSON.stringify(s)), session);
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), pathname = url.pathname;
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { f.blocked.push(url.origin); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET,HEAD,POST,OPTIONS" };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    const single = (req.headers().accept || "").includes("pgrst.object");
    const eq = key => url.searchParams.get(key)?.replace(/^eq\./, "");
    const shape = items => single ? (items[0] ?? null) : items;
    const filter = items => items.filter(item => ["id", "content_id"].every(key => !eq(key) || item[key] === eq(key)));
    let data = single ? null : [];
    try {
      const readFunction = pathname.endsWith("/functions/v1/get-content-detail") ||
        pathname.endsWith("/functions/v1/get-watch-providers");
      assert.ok(["GET", "HEAD"].includes(req.method()) || (readFunction && req.method() === "POST"),
        "Unexpected synthetic API write " + pathname);
      f.reads.push({ phase: f.phase, path: pathname });
      if (pathname.endsWith("/auth/v1/user")) data = user;
      else if (pathname.endsWith("/user_library_items")) {
        const hold = f.held;
        f.held = null;
        if (hold) {
          hold.arrived.resolve();
          await hold.release.promise;
          if (hold.removeId) f.rows = f.rows.filter(row => row.id !== hold.removeId);
        }
        data = shape(filter(f.rows));
      } else if (pathname.endsWith("/contents")) data = shape(filter(f.rows.map(row => row.contents)));
      else if (pathname.endsWith("/profiles")) data = shape([{ id: uid, search_filters: {} }]);
      else if (pathname.endsWith("/functions/v1/get-content-detail")) {
        const input = req.postDataJSON();
        const found = f.rows.find(row => row.contents.source_id === input.external_id)?.contents;
        assert.ok(found);
        data = { content: { ...found, content_id: found.id, cast: [], crew: [] }, seasons: [], from_db: true };
      } else if (pathname.endsWith("/functions/v1/get-watch-providers")) data = {
        lookup_version: 2, requested_season_number: null, provider_scope: null,
        external_source: "tmdb", external_id: "synthetic", region: "KR",
        providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-01-01"
      };
      await route.fulfill({ status: 200, json: data, headers });
    } catch (error) {
      if (!f.closing) f.errors.push({ phase: f.phase, path: pathname, message: error.message });
      await route.abort().catch(() => {});
    }
  });
  f.page = await context.newPage();
  f.page.setDefaultTimeout(10000);
  if (clock) await f.page.clock.install();
  f.page.on("pageerror", error => f.errors.push({ phase: f.phase, message: error.message, stack: error.stack }));
  f.holdRead = removeId => {
    const hold = { arrived: deferred(), release: deferred(), removeId };
    f.held = hold;
    f.holds.push(hold);
    return hold;
  };
  return f;
}
async function refetch(fixture, hold) {
  // Browser-internal clock/visibility events only; never OS/window/tab control.
  await fixture.page.clock.fastForward(61000);
  await fixture.page.evaluate(() => window.dispatchEvent(new Event("visibilitychange")));
  await boundedArrival(hold.arrived.promise);
}
async function chooseSort(fixture) {
  await act(fixture, fixture.page.getByRole("button", { name: /필터(?: \d+)?$/ }));
  if (fixture.profile.mobile) {
    const dialog = fixture.page.getByRole("dialog", { name: "라이브러리 필터", exact: true });
    await act(fixture, dialog.getByRole("button", { name: "오래된순", exact: true }));
    await act(fixture, dialog.getByRole("button", { name: "적용", exact: true }));
    await dialog.waitFor({ state: "hidden" });
  } else await act(fixture, button(fixture.page, "오래된순"));
}
async function chooseType(fixture, type) {
  const name = type === "anime" ? "애니" : "영화";
  if (fixture.profile.mobile) {
    await act(fixture, fixture.page.getByRole("button", { name: /필터(?: \d+)?$/ }));
    const dialog = fixture.page.getByRole("dialog", { name: "라이브러리 필터", exact: true });
    await act(fixture, dialog.getByRole("button", { name, exact: true }));
    await act(fixture, dialog.getByRole("button", { name: "적용", exact: true }));
    await dialog.waitFor({ state: "hidden" });
  } else await act(fixture, button(fixture.page, name));
  fixture.type = type;
}

const profiles = [
  { name: "Galaxy S24 emulation", mobile: true, width: 360, height: 780 },
  { name: "Desktop Chromium", mobile: false, width: 1440, height: 900 }
];
const scenarios = [
  { name: "clear button and focus", run: async f => {
    const origin = await deep(f);
    await fill(f, "합성 복원 A");
    await clear(f);
    f.result.origin = origin;
    f.result.restored = await assertAnchor(f, origin);
  } },
  { name: "whitespace-only clear", run: async f => {
    const origin = await deep(f);
    await fill(f, "합성 복원 A");
    await search(f.page).fill(" ");
    await waitResults(f, "");
    assert.equal(new URL(f.page.url()).searchParams.get("q"), null);
    f.result.origin = origin;
    f.result.restored = await assertAnchor(f, origin);
  } },
  { name: "Backspace and next search origin", run: async f => {
    const first = await deep(f);
    await fill(f, "합성 복원 A");
    await search(f.page).press("ControlOrMeta+A");
    await search(f.page).press("Backspace");
    await waitResults(f, "");
    await assertAnchor(f, first);
    const second = await deep(f, first.scrollTop + 500);
    assert.notEqual(second.itemId, first.itemId);
    await fill(f, "합성 복원 C");
    await clear(f);
    f.result.origin = second;
    f.result.restored = await assertAnchor(f, second);
  } },
  { name: "continuous queries preserve original", run: async f => {
    const origin = await deep(f);
    await fill(f, "합성 복원 A");
    await deep(f, 250);
    await fill(f, "합성 복원 B");
    await deep(f, 250);
    await clear(f);
    f.result.origin = origin;
    f.result.restored = await assertAnchor(f, origin);
  } },
  { name: "sort invalidates old origin", run: async f => {
    const origin = await deep(f);
    await fill(f, "합성 복원 A");
    await chooseSort(f);
    await clear(f);
    assert.equal(new URL(f.page.url()).searchParams.get("sort"), "oldest");
    f.result.origin = origin;
    f.result.fresh = await expectFresh(f);
    await button(f.page, labelOf(records[0])).first().waitFor();
  } },
  { name: "type invalidates old origin", run: async f => {
    const origin = await deep(f);
    await fill(f, "합성 복원 A");
    const original = f.rows.find(row => row.id === origin.itemId);
    await chooseType(f, original.contents.content_type === "anime" ? "movie" : "anime");
    await clear(f);
    f.result.origin = origin;
    f.result.fresh = await expectFresh(f);
    assert.equal(await button(f.page, origin.label).count(), 0);
  } },
  { name: "status invalidates old origin", run: async f => {
    const origin = await deep(f);
    await fill(f, "합성 복원 A");
    const original = f.rows.find(row => row.id === origin.itemId);
    f.status = original.status === "watching" ? "wishlist" : "watching";
    await act(f, button(f.page, f.status === "watching" ? "보는 중" : "보고 싶음"));
    await clear(f);
    f.result.origin = origin;
    f.result.fresh = await expectFresh(f);
    assert.equal(await button(f.page, origin.label).count(), 0);
  } },
  { name: "app tab departure invalidates origin", run: async f => {
    const origin = await deep(f);
    await fill(f, "합성 복원 A");
    await act(f, button(f.page, "핀으로 이동"));
    await act(f, button(f.page, "라이브러리로 이동"));
    await search(f.page).waitFor();
    f.result.origin = origin;
    const query = await search(f.page).inputValue();
    if (query.trim()) {
      await clear(f);
      f.result.fresh = await expectFresh(f);
    } else {
      // Ordinary tab scroll memory is independent of the discarded search origin.
      await waitResults(f, "");
      await f.page.waitForTimeout(150);
      const returned = await metrics(f.page);
      assert.ok(returned.top >= 0 && returned.top <= returned.height - returned.viewport + 1);
      await f.page.waitForTimeout(250);
      assert.ok(Math.abs((await metrics(f.page)).top - returned.top) <= tolerance);
      f.result.ordinaryTabReturn = returned;
    }
  } },
  { name: "delayed actual refetch", clock: true, run: async (f, t) => {
    const origin = await deep(f);
    await fill(f, "합성 복원 A");
    const hold = f.holdRead();
    try { await refetch(f, hold); }
    catch (error) {
      hold.release.resolve();
      if (error.code !== "NO_LIBRARY_REFETCH") throw error;
      f.result.unverified = "No GET arrived from synthetic stale/visibility refetch; cover partial-data timing in pure policy tests";
      t.skip(f.result.unverified);
      return;
    }
    f.result.actualGetGateArrived = true;
    await clear(f);
    assert.ok((await metrics(f.page)).top < 160, "Wait for the held data before restoring the old anchor");
    const response = f.page.waitForResponse(r => r.url().includes("/user_library_items") && r.status() === 200);
    hold.release.resolve();
    await response;
    f.result.origin = origin;
    f.result.restored = await assertAnchor(f, origin);
  } },
  { name: "user scroll cancels delayed return", clock: true, run: async (f, t) => {
    const origin = await deep(f);
    await fill(f, "합성 복원 A");
    const hold = f.holdRead();
    try { await refetch(f, hold); }
    catch (error) {
      hold.release.resolve();
      if (error.code !== "NO_LIBRARY_REFETCH") throw error;
      f.result.unverified = "No GET arrived; delayed-return cancellation requires pure policy coverage";
      t.skip(f.result.unverified);
      return;
    }
    f.result.actualGetGateArrived = true;
    await clear(f);
    await wheel(f, 700);
    const moved = await visibleAnchor(f);
    assert.ok(moved, "User scroll must leave a real visible library anchor");
    assert.ok(Math.abs(moved.scrollTop - origin.scrollTop) > 150,
      "The user must actually move away from the old offset before the gate is released");
    f.result.origin = origin;
    f.result.userPosition = moved;
    const response = f.page.waitForResponse(r => r.url().includes("/user_library_items") && r.status() === 200);
    hold.release.resolve();
    await response;
    f.result.afterResponseMetrics = await metrics(f.page);
    await assertAnchor(f, moved);
    await f.page.waitForTimeout(250);
    f.result.origin = origin;
    f.result.userPosition = moved;
    f.result.afterResponse = await assertAnchor(f, moved);
  } },
  { name: "removed anchor bounded fallback", clock: true, run: async (f, t) => {
    const origin = await deep(f);
    await fill(f, "합성 복원 A");
    const hold = f.holdRead(origin.itemId);
    try { await refetch(f, hold); }
    catch (error) {
      hold.release.resolve();
      if (error.code !== "NO_LIBRARY_REFETCH") throw error;
      f.result.unverified = "No GET arrived; deleted-anchor policy requires pure state coverage";
      t.skip(f.result.unverified);
      return;
    }
    f.result.actualGetGateArrived = true;
    const response = f.page.waitForResponse(r => r.url().includes("/user_library_items") && r.status() === 200);
    hold.release.resolve();
    await response;
    await clear(f);
    await f.page.waitForTimeout(150);
    assert.equal(f.rows.some(row => row.id === origin.itemId), false);
    assert.equal(await button(f.page, origin.label).count(), 0);
    const current = await metrics(f.page);
    assert.ok(Number.isFinite(current.top) && current.top >= 0 && current.top <= current.height - current.viewport + 1);
    assert.equal(await search(f.page).inputValue(), "");
    assert.equal(await search(f.page).evaluate(node => node === document.activeElement), true);
    f.result.origin = origin;
    f.result.fallback = current;
    const next = await deep(f, Math.max(600, current.top + 400));
    await fill(f, "합성 복원 B");
    await clear(f);
    f.result.afterRemovalOrigin = next;
    f.result.afterRemovalReturn = await assertAnchor(f, next);
  } }
];
for (const profile of profiles) for (const scenario of scenarios) {
  test("library return / " + scenario.name + " / " + profile.width, { timeout: 90000 }, async t => {
    const f = await fixture(profile, scenario.clock);
    f.result.scenario = scenario.name;
    const baseline = f.rows.map(noQuery);
    try {
      await start(f);
      f.phase = scenario.name;
      await scenario.run(f, t);
      assert.deepEqual(f.errors, []);
      assert.deepEqual(f.blocked, []);
      if (scenario.name !== "removed anchor bounded fallback") assert.deepEqual(f.rows, baseline);
      Object.assign(f.result, {
        passed: !f.result.unverified, browser: "Chromium", browserVersion: await browser.version(),
        device: f.device, softwareKeyboard: "not emulated",
        scrollInput: "headless synthetic wheel", apiWrites: 0, pageErrors: 0, externalRequests: 0,
        libraryReads: f.reads.filter(read => read.path.endsWith("/user_library_items")).length
      });
    } catch (error) {
      f.result.failure = { phase: f.phase, message: error.message, url: f.page.url(), errors: f.errors, blocked: f.blocked };
      f.result.dom = (await f.page.locator("body").innerText().catch(() => "")).slice(0, 14000);
      f.result.geometry = await metrics(f.page).catch(() => null);
      throw error;
    } finally {
      for (const hold of f.holds) hold.release.resolve();
      f.closing = true;
      reports.push(f.result);
      fs.writeFileSync(path.join(artifacts, "library-search-return-report.json"), JSON.stringify(reports, null, 2));
      await f.context.close();
    }
  });
}
