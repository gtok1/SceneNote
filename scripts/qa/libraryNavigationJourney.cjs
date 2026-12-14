// Isolated QA only. Prefix source SHA256 53bf2436d506ecc3d5de3bdee73933bc920b699cb4500593a11629a3f797b4a6
// Manual, headless-only QA against an export built with https://fixture.invalid.
// No screenshots, operating-system input, user browser tabs, or live API access.
// See docs/103_library_search_return_fixes_spec.md, section 13.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { Buffer } = require("node:buffer");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium, devices } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");

const base = "http://127.0.0.1:8081", api = "https://fixture.invalid";
const artifacts = process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-navigation104-"));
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
const button = (page, name) => page.getByRole("button", { name, exact: true }).first();
const search = page => page.getByRole("textbox", { name: "라이브러리 검색", exact: true });
const tolerance = 72;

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
async function fixture(profile, clock) {
  const context = await browser.newContext({
    ...(profile.mobile ? devices["Galaxy S24"] : {}),
    viewport: { width: profile.width, height: profile.height }, reducedMotion: "reduce",
    serviceWorkers: "block"
  });
  const result = { profile: profile.name, width: profile.width, cases: [] };
  const f = { profile, context, rows: structuredClone(records), errors: [], blocked: [], reads: [],
    result, phase: "load", type: null, status: null, held: null, holds: [], closing: false };
  await context.addInitScript(s => { if (!localStorage.getItem("sb-fixture-auth-token")) localStorage.setItem("sb-fixture-auth-token", JSON.stringify(s)); }, session);
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), pathname = url.pathname;
    const isB104 = req.headers().authorization === "Bearer synthetic-account-b";
    const requestUser104 = isB104 ? accountB104.user : user;
    const requestRows104 = isB104 ? accountRowsB104 : f.rows;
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
        pathname.endsWith("/functions/v1/get-watch-providers") || pathname.endsWith("/rest/v1/rpc/get_genre_stats");
      assert.ok(["GET", "HEAD"].includes(req.method()) || (readFunction && req.method() === "POST"),
        "Unexpected synthetic API write " + pathname);
      f.reads.push({ phase: f.phase, path: pathname, userId: requestUser104.id, method: req.method() });
      if (pathname.endsWith("/auth/v1/user")) data = requestUser104;
      else if (pathname.endsWith("/user_library_items")) {
        const hold = f.held;
        f.held = null;
        if (hold) {
          hold.arrived.resolve();
          await hold.release.promise;
          if (hold.removeId) f.rows = f.rows.filter(row => row.id !== hold.removeId);
        }
        data = shape(filter(requestRows104));
      } else if (pathname.endsWith("/contents")) data = shape(filter([...f.rows, ...accountRowsB104].map(row => row.contents)));
      else if (pathname.endsWith("/profiles")) data = shape([{ id: requestUser104.id, search_filters: {} }]);
      else if (pathname.endsWith("/functions/v1/get-content-detail")) {
        const input = req.postDataJSON();
        const found = [...f.rows, ...accountRowsB104].find(row => row.contents.source_id === input.external_id)?.contents;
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
async function chooseSort(fixture) {
  await act(fixture, fixture.page.getByRole("button", { name: /필터(?: \d+)?$/ }));
  if (fixture.profile.mobile) {
    const dialog = fixture.page.getByRole("dialog", { name: "라이브러리 필터", exact: true });
    await act(fixture, dialog.getByRole("button", { name: "오래된순", exact: true }));
    await act(fixture, dialog.getByRole("button", { name: "적용", exact: true }));
    await dialog.waitFor({ state: "hidden" });
  } else await act(fixture, button(fixture.page, "오래된순"));
}


const accountB104 = { ...session, access_token: "synthetic-account-b", refresh_token: "synthetic-refresh-b",
  user: { ...user, id: id("1", 114), email: "account-b@example.invalid" } };
const accountRowsB104 = records.slice(0, 12).map((row, i) => ({ ...structuredClone(row),
  id: id("3", 11400 + i), user_id: accountB104.user.id, content_id: id("2", 11400 + i),
  contents: { ...structuredClone(row.contents), id: id("2", 11400 + i),
    source_id: String(11400 + i), title_primary: "합성 B계정 전용 작품 " + (i + 1) } }));
const profiles104 = [
  { name: "mobile 320", mobile: true, width: 320, height: 640 },
  { name: "mobile 390", mobile: true, width: 390, height: 844 },
  { name: "desktop 1440", mobile: false, width: 1440, height: 900 }
];
function active104() {
  const n = document.activeElement;
  return n ? { tag: n.tagName, role: n.getAttribute("role"), label: n.getAttribute("aria-label"),
    text: (n.textContent || "").trim().slice(0, 100), value: "value" in n ? n.value : null } : null;
}
async function shot104(f, name) {
  const onLibrary = new URL(f.page.url()).pathname === "/library";
  const row = { name, url: f.page.url(), params: Object.fromEntries(new URL(f.page.url()).searchParams),
    query: onLibrary ? await search(f.page).inputValue().catch(() => null) : null,
    active: await f.page.evaluate(active104),
    galleryPressed: onLibrary ? await f.page.getByRole("button", { name: /갤러리(?: 보기)?$/ }).first().getAttribute("aria-pressed").catch(() => null) : null,
    scroll: onLibrary ? await metrics(f.page).catch(() => null) : null,
    anchor: onLibrary ? await visibleAnchor(f).catch(() => null) : null,
    storageKeys: await f.page.evaluate(() => Object.keys(sessionStorage)),
    cards: onLibrary ? await f.page.locator('[role="button"][aria-label$=" 상세 보기"]').evaluateAll(nodes =>
      [...new Set(nodes.map(n => n.getAttribute("aria-label")))]) : [],
    layout: await f.page.evaluate(() => ({ width: innerWidth, height: innerHeight,
      documentWidth: document.documentElement.scrollWidth, overflowX: document.documentElement.scrollWidth > innerWidth + 1 })) };
  f.result.observations.push(row); return row;
}
function check104(f, name, ok, actual, expected) { f.result.checks.push({ name, passed: !!ok, actual, expected }); }
async function observeCheck104(f, name, action, expected) {
  try { const actual = await action(); check104(f, name, true, actual ?? true, expected); }
  catch (e) { check104(f, name, false, e.message, expected); }
}
async function readyDetail104(f, contentId) {
  await f.page.waitForURL(url => url.pathname === "/content/" + contentId);
  await button(f.page, "뒤로").waitFor();
  await f.page.waitForFunction(() => document.body.textContent.includes("목록으로"));
}
async function openAnchor104(f, anchor) {
  const matches = f.page.getByRole("button", { name: anchor.label, exact: true });
  const index = await matches.evaluateAll((nodes, expectedY) => {
    const candidates = nodes.map((node, index) => {
      let el = node.parentElement;
      while (el && !(el.clientHeight > 100 && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement;
      if (!el) return null;
      const r = node.getBoundingClientRect(), v = el.getBoundingClientRect();
      if (r.width < 30 || r.height < 30 || r.top < Math.max(v.top, 0) || r.bottom > Math.min(v.bottom, innerHeight)) return null;
      return { index, distance: Math.abs(r.top - v.top - expectedY) };
    }).filter(Boolean).sort((a, b) => a.distance - b.distance);
    return candidates[0]?.index ?? -1;
  }, anchor.relativeY);
  assert.ok(index >= 0, "Choose the genuinely visible control captured as the departure anchor");
  const target = matches.nth(index), before = await metrics(f.page);
  await target.scrollIntoViewIfNeeded();
  const after = await metrics(f.page);
  (f.result.clickAnchors ??= []).push({ anchor, index, before, after,
    control: await target.evaluate(n => ({ text: (n.textContent || "").trim().slice(0, 80), box: { top: n.getBoundingClientRect().top, height: n.getBoundingClientRect().height } })) });
  await act(f, target); await readyDetail104(f, anchor.contentId);
}

// A tall gallery poster can fill the viewport before its sole named detail button.
async function revealDetailAction(f) {
  const firstDetail = f.page.getByRole("button", { name: / 상세 보기$/ }).first();
  let previous;
  let stableSamples = 0;
  for (let attempt = 0; attempt < 40; attempt++) {
    const anchor = await visibleAnchor(f);
    if (anchor && anchor.itemId === previous?.itemId && anchor.relativeY === previous.relativeY) {
      if (++stableSamples === 3) return anchor;
    } else {
      stableSamples = 0;
    }
    if (!anchor) await firstDetail.evaluate(node => node.scrollIntoView({ block: "center" }));
    previous = anchor;
    await f.page.waitForTimeout(50);
  }
  assert.fail("No visible library detail button settled before departure");
}
async function readyLibrary104(f, query) {
  await f.page.waitForURL(url => url.pathname === "/library");
  await search(f.page).waitFor();
  await f.page.waitForTimeout(350);
  if (query === "") await waitResults(f, "");
}
async function position104(f, anchor) {
  await f.page.waitForFunction(({ label, expectedY, allowed }) => {
    for (const card of document.querySelectorAll('[role="button"][aria-label]')) {
      if (card.getAttribute("aria-label") !== label) continue;
      let el = card.parentElement;
      while (el && !(el.clientHeight > 100 && /auto|scroll/.test(getComputedStyle(el).overflowY))) el = el.parentElement;
      if (!el) continue;
      const v = el.getBoundingClientRect(), r = card.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.top >= Math.max(v.top, 0) - 1 &&
        r.bottom <= Math.min(v.bottom, innerHeight) + 1 && Math.abs(r.top - v.top - expectedY) <= allowed) return true;
    }
    return false;
  }, { label: anchor.label, expectedY: anchor.relativeY, allowed: tolerance }, { timeout: 8000 });
  return { scroll: await metrics(f.page), anchor: await visibleAnchor(f) };
}
function default104(f, state, name) {
  check104(f, name + " local library", new URL(state.url).origin === base && new URL(state.url).pathname === "/library", state.url, base + "/library");
  check104(f, name + " no inherited query", state.query === "", state.query, "");
  const defaults = { status: "all", libraryType: "all", genre: "all", rating: "all", sort: "latest", view: "gallery" };
  for (const [key, fallback] of Object.entries(defaults)) check104(f, name + " " + key,
    (state.params[key] ?? fallback) === fallback, state.params[key] ?? fallback, fallback);
  check104(f, name + " no inherited year", !state.params.year, state.params.year, "absent");
  check104(f, name + " gallery selected in UI", state.galleryPressed === "true", state.galleryPressed, "true");
  for (const key of ["returnTo", "external", "state", "libraryReturn"]) check104(f, name + " unknown key " + key,
    !(key in state.params), state.params[key], "absent");
}
async function sameTabReload104(f) {
  await start(f); await chooseSort(f); await waitResults(f, "");
  f.result.preSearch = await deep(f, f.profile.mobile ? 1400 : 350);
  await fill(f, "합성 복원");
  const departure = await deep(f, f.profile.mobile ? 2500 : 650);
  f.result.departure = departure;
  await shot104(f, "search and filter deep departure");
  await openAnchor104(f, departure);
  f.result.departureURL = f.page.url();
  await f.page.reload({ waitUntil: "domcontentloaded" }); await readyDetail104(f, departure.contentId);
  await shot104(f, "same tab detail reload");
  await act(f, button(f.page, "뒤로")); await readyLibrary104(f);
  const returned = await shot104(f, "header back after reload");
  check104(f, "reload search query", returned.query === "합성 복원", returned.query, "합성 복원");
  check104(f, "reload sort filter", returned.params.sort === "oldest", returned.params.sort, "oldest");
  check104(f, "reload gallery", returned.params.view === "gallery", returned.params.view, "gallery");
  await observeCheck104(f, "reload restores departure item and relative Y", () => position104(f, departure), departure);
  if ((await search(f.page).inputValue()).trim()) {
    await clear(f);
    await observeCheck104(f, "reload preserves distinct pre-search origin for clear", () => assertAnchor(f, f.result.preSearch), f.result.preSearch);
  } else check104(f, "reload clear origin available", false, "query lost before clear", "query retained");
}
async function coldAndInvalid104(f) {
  const cases = [
    { name: "queryless direct", params: {} },
    { name: "address conditions without departure", params: { q: "합성 복원 A", status: "watching", libraryType: "anime", genre: "판타지", rating: "8", year: "2026", sort: "oldest", view: "detail" } },
    { name: "external and malformed state", params: { q: "한글 100% | & +", status: "broken", libraryType: "external", year: "oops", sort: "sideways", view: "broken", returnTo: "https://external.invalid/steal", external: "https://external.invalid/x", state: '{"routes":[{"name":"external"}]}', libraryReturn: "r-not-a-real-token" } }
  ];
  for (const scenario of cases) for (const control of ["header", "content list"]) {
    const cold = await fixture(f.profile, false);
    cold.result.observations = []; cold.result.checks = [];
    try {
      const url = new URL(base + "/content/" + records[0].content_id);
      for (const [key, value] of Object.entries(scenario.params)) url.searchParams.set(key, value);
      await cold.page.goto(url.href); await readyDetail104(cold, records[0].content_id);
      await cold.page.reload({ waitUntil: "domcontentloaded" }); await readyDetail104(cold, records[0].content_id);
      await act(cold, control === "header" ? button(cold.page, "뒤로") : cold.page.getByRole("button", { name: /목록으로$/ }).first());
      await readyLibrary104(cold);
      const label = scenario.name + " / " + control;
      default104(cold, await shot104(cold, label), label);
      check104(cold, label + " fixture errors", cold.errors.length === 0, cold.errors, []);
      check104(cold, label + " unexpected request attempts", cold.blocked.length === 0, cold.blocked, []);
      f.result.coldCases.push({ name: label, observations: cold.result.observations, checks: cold.result.checks });
      f.result.checks.push(...cold.result.checks);
    } finally { cold.closing = true; await cold.context.close(); }
  }
}
async function tokenSafety104(f) {
  const mutations = ["forged token", "different content", "malformed session state", "wrong owner state", "replay without state", "retired URL after unrelated screen"];
  for (const mutation of mutations) {
    const c = await fixture(f.profile, false); c.result.observations = []; c.result.checks = [];
    let replay;
    try {
      await start(c); await chooseSort(c); await waitResults(c, ""); await fill(c, "합성 복원 A");
      const anchor = await revealDetailAction(c); assert.ok(anchor); await openAnchor104(c, anchor);
      const realURL = new URL(c.page.url()), token = realURL.searchParams.get("libraryReturn");
      check104(c, mutation + " actual UI departure token", typeof token === "string" && token.startsWith("r-"), token, "opaque r- token from actual library card");
      assert.ok(token, "Candidate must expose a departure token before exercising its safety boundary");
      if (mutation === "retired URL after unrelated screen") {
        await act(c, button(c.page, "뒤로")); await readyLibrary104(c);
        await act(c, button(c.page, "프로필로 이동"));
        await c.page.waitForURL(url => url.pathname === "/profile");
      }
      if (mutation === "forged token") realURL.searchParams.set("libraryReturn", "r-forged-does-not-exist");
      if (mutation === "different content") realURL.pathname = "/content/" + records.find(row => row.content_id !== anchor.contentId).content_id;
      if (mutation === "malformed session state") await c.page.evaluate(() => sessionStorage.setItem("scenenote-library-navigation-v1", "{not-json"));
      if (mutation === "wrong owner state") await c.page.evaluate(owner => {
        const key = "scenenote-library-navigation-v1", raw = sessionStorage.getItem(key);
        const state = JSON.parse(raw); state.owner = owner; sessionStorage.setItem(key, JSON.stringify(state));
      }, accountB104.user.id);
      const active = mutation === "replay without state" ? (replay = await fixture(f.profile, false)) : c;
      if (active === replay) { active.result.observations = []; active.result.checks = []; }
      if (["replay without state", "retired URL after unrelated screen"].includes(mutation)) {
        await active.page.goto(realURL.href);
      } else {
        // Preserve this tab's real saved departure state while testing corrupted reload inputs.
        await active.page.evaluate(href => history.replaceState(history.state, "", href), realURL.href);
        await active.page.reload({ waitUntil: "domcontentloaded" });
      }
      await readyDetail104(active, realURL.pathname.split("/").at(-1));
      await act(active, button(active.page, "뒤로")); await readyLibrary104(active);
      default104(active, await shot104(active, mutation), mutation);
      check104(active, mutation + " no fixture/page errors", active.errors.length === 0, active.errors, []);
      check104(active, mutation + " no external attempts", active.blocked.length === 0, active.blocked, []);
      f.result.coldCases.push({ name: mutation, realDepartureURL: realURL.href,
        observations: active.result.observations, checks: active === c ? c.result.checks : [...c.result.checks, ...active.result.checks] });
      f.result.checks.push(...(active === c ? c.result.checks : [...c.result.checks, ...active.result.checks]));
    } finally { c.closing = true; await c.context.close(); if (replay) { replay.closing = true; await replay.context.close(); } }
  }
}
async function forwardReload104(f) {
  await start(f); await chooseSort(f); await waitResults(f, "");
  await fill(f, "합성 복원");
  const departure = await deep(f, f.profile.mobile ? 2200 : 500); f.result.departure = departure;
  await openAnchor104(f, departure);
  f.result.departureURL = f.page.url();
  await f.page.goBack({ waitUntil: "domcontentloaded" }); await readyLibrary104(f);
  await shot104(f, "library after actual browser back before forward");
  await f.page.goForward({ waitUntil: "domcontentloaded" }); await readyDetail104(f, departure.contentId);
  await f.page.reload({ waitUntil: "domcontentloaded" }); await readyDetail104(f, departure.contentId);
  await shot104(f, "actual browser forward detail then reload");
  await act(f, button(f.page, "뒤로")); await readyLibrary104(f);
  const returned = await shot104(f, "header return after actual forward and reload");
  check104(f, "forward reload retains query", returned.query === "합성 복원", returned.query, "합성 복원");
  check104(f, "forward reload retains oldest", returned.params.sort === "oldest", returned.params.sort, "oldest");
  await observeCheck104(f, "forward reload restores departure item and relative Y", () => position104(f, departure), departure);
}
async function compoundHistory104(f) {
  await start(f); await chooseSort(f); await waitResults(f, "");
  const origin = await deep(f, f.profile.mobile ? 2200 : 500); f.result.origin = origin;
  await fill(f, "합성 복원 A");
  const selected = await revealDetailAction(f); assert.ok(selected);
  await openAnchor104(f, selected); await act(f, button(f.page, "뒤로")); await readyLibrary104(f);
  await openAnchor104(f, selected); await f.page.goBack({ waitUntil: "domcontentloaded" }); await readyLibrary104(f);
  await f.page.goForward({ waitUntil: "domcontentloaded" }); await readyDetail104(f, selected.contentId);
  await f.page.goBack({ waitUntil: "domcontentloaded" }); await readyLibrary104(f);
  await shot104(f, "compound history before clear"); await clear(f);
  await observeCheck104(f, "compound history clear restores original item and input focus", () => assertAnchor(f, origin), origin);
  await shot104(f, "compound history after clear");
}
async function accountOwner104(f) {
  await start(f); await chooseSort(f); await waitResults(f, "");
  await deep(f, f.profile.mobile ? 1800 : 400); await fill(f, "합성 복원 A");
  const selected = await revealDetailAction(f); assert.ok(selected); await openAnchor104(f, selected);
  await shot104(f, "account A departure detail");
  f.phase = "synthetic SDK visibility recovery to B";
  const bRead = f.page.waitForResponse(response => response.url().includes("/user_library_items") &&
    response.request().headers().authorization === "Bearer synthetic-account-b");
  f.result.accountSwitch = await f.page.evaluate(s => {
    const visibility = document.visibilityState;
    localStorage.setItem("sb-fixture-auth-token", JSON.stringify(s));
    window.dispatchEvent(new Event("visibilitychange"));
    return { visibility, method: "synthetic visibility event through installed SDK recovery, same page; not login UI or OS input" };
  }, accountB104);
  await bRead;
  f.result.accountSwitch.bLibraryReadObserved = true;
  await f.page.reload({ waitUntil: "domcontentloaded" }); await readyDetail104(f, selected.contentId);
  await act(f, button(f.page, "뒤로")); await readyLibrary104(f);
  await f.page.waitForFunction(() => document.body.textContent.includes("합성 B계정 전용 작품"));
  const returned = await shot104(f, "B owner fallback after A departure and reload");
  default104(f, returned, "account B");
  check104(f, "account B no stale owner marker", !returned.params.libraryOwner || returned.params.libraryOwner === accountB104.user.id, returned.params.libraryOwner, "absent or B owner");
  check104(f, "account B cards only", returned.cards.length > 0 && returned.cards.every(label => label.startsWith("합성 B계정 전용 작품")), returned.cards, "only synthetic B account rows");
  const bReads = f.reads.filter(read => read.userId === accountB104.user.id && read.path.endsWith("/user_library_items"));
  check104(f, "account B authenticated library GET", bReads.length > 0, bReads, "at least one B-token GET");
}
async function tabDiscard104(f) {
  await start(f); await chooseSort(f); await waitResults(f, "");
  const origin = await deep(f, f.profile.mobile ? 1800 : 400); f.result.origin = origin;
  await fill(f, "합성 복원 B"); await shot104(f, "before actual global tab departure");
  await act(f, button(f.page, "핀으로 이동")); await act(f, button(f.page, "라이브러리로 이동")); await search(f.page).waitFor();
  if ((await search(f.page).inputValue()).trim()) {
    await clear(f); await observeCheck104(f, "global tab clears stale search origin", () => expectFresh(f), "top <160");
  } else {
    await waitResults(f, ""); await f.page.waitForTimeout(150); const a = await metrics(f.page);
    await f.page.waitForTimeout(250); const b = await metrics(f.page);
    check104(f, "global tab ordinary offset bounded", Number.isFinite(a.top) && a.top >= 0 && a.top <= a.height - a.viewport + 1, a, "finite scroll range");
    check104(f, "global tab no delayed stale jump", Math.abs(a.top - b.top) <= tolerance, b.top - a.top, "abs delta <=72");
  }
  await shot104(f, "actual global tab return");
}
const scenarios104 = [
  { name: "same-tab reload restores context and departure anchor", run: sameTabReload104 },
  { name: "cold/default/external/malformed addresses are safe", run: coldAndInvalid104 },
  { name: "compound browser history preserves search origin", run: compoundHistory104 },
  { name: "account replacement cannot inherit departure context", run: accountOwner104 },
  { name: "global tab departure discards search origin", run: tabDiscard104 },
  ...(process.env.SCENENOTE_QA_REQUIRE_DEPARTURE !== "0" ? [{ name: "opaque departure context safety", run: tokenSafety104 }, { name: "actual browser forward then reload retains context", run: forwardReload104 }] : [])
];
function write104() { fs.writeFileSync(path.join(artifacts, "expanded-navigation104.json"), JSON.stringify({
  kind: "Approved expanded spec104 QA", runLabel: process.env.SCENENOTE_QA_LABEL || "unlabelled", generatedAt: new Date().toISOString(),
  environment: { browser: "headless Chromium", version: browser?.version ? undefined : null,
    OSInput: false, screenshot: false, nativeKeyboard: false, realDevice: false,
    syntheticAPI: api, viewportUnits: "CSS px", reducedMotion: "reduce" }, reports
}, null, 2)); }
for (const profile of profiles104) for (const scenario of scenarios104) test("expanded104 / " + scenario.name + " / " + profile.width,
  { timeout: 120000 }, async () => {
    const f = await fixture(profile, false); f.phase = scenario.name;
    Object.assign(f.result, { height: profile.height, observations: [], checks: [], coldCases: [],
      scenario: scenario.name, browserVersion: await browser.version(), syntheticWrites: 0 });
    const baseline = JSON.stringify(f.rows);
    try {
      await scenario.run(f);
      check104(f, "no page/fixture errors", !f.errors.length, f.errors, []);
      check104(f, "no unexpected external request attempts", !f.blocked.length, f.blocked, []);
      check104(f, "A fixture records unchanged", JSON.stringify(f.rows) === baseline, f.rows.length, records.length);
      f.result.reads = f.reads;
      const failed = f.result.checks.filter(row => !row.passed); f.result.passed = failed.length === 0;
      assert.deepEqual(failed, []);
    } catch (error) {
      f.result.passed = false; f.result.failure = { phase: f.phase, message: error.message, url: f.page.url() };
      f.result.errors = f.errors; f.result.blocked = f.blocked; f.result.reads = f.reads;
      f.result.lastObservation = await shot104(f, "failure observation").catch(() => null); throw error;
    } finally { f.closing = true; reports.push(f.result); write104(); await f.context.close(); }
  });

const foldPortrait = { name: "fold portrait", mobile: true, width: 768, height: 960 };
const posterProfiles = [...profiles104, foldPortrait];
const posterUrl = "https://image.tmdb.org/t/p/w500/scenenote-qa.png";
const thumbnailPng = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4L2AAAANRAUAX5QvAAAAAAElFTkSuQmCC", "base64");
const posterPng = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAADCAIAAAA2iEnWAAAAEklEQVR4nGP4L2AgkHCBAYUCAE7eB34woDMYAAAAAElFTkSuQmCC", "base64");

async function openPoster(f, trigger) {
  await act(f, trigger);
  const dialog = f.page.getByRole("dialog", { name: "포스터 확대", exact: true });
  await dialog.waitFor();
  const image = dialog.locator("img");
  await image.evaluate(img => img.decode());
  assert.deepEqual(await image.evaluate(img => [img.naturalWidth, img.naturalHeight]), [2, 3]);
  const box = await dialog.boundingBox();
  assert.ok(box && box.width >= f.profile.width - 1 && box.height >= f.profile.height - 1,
    "The viewer must use the full viewport");
  assert.equal(await image.evaluate(img => getComputedStyle(img).objectFit), "contain");
  return dialog;
}

async function verifyPosterFileActions(f, dialog) {
  const downloadEvent = f.page.waitForEvent("download");
  await act(f, dialog.getByRole("button", { name: "이미지 다운로드", exact: true }));
  const download = await downloadEvent;
  assert.match(download.suggestedFilename(), /\.png$/i);
  assert.deepEqual(fs.readFileSync(await download.path()), posterPng);
  await act(f, dialog.getByRole("button", { name: "이미지만 공유", exact: true }));
  await f.page.waitForFunction(() => window.sharedPoster !== undefined);
  const payload = await f.page.evaluate(() => window.sharedPoster);
  assert.equal(payload.count, 1);
  assert.equal(payload.type, "image/png");
  assert.deepEqual(Buffer.from(payload.bytes), posterPng);
  assert.equal(payload.text, undefined);
  assert.equal(payload.url, undefined);
}

for (const profile of posterProfiles) for (const view of ["갤러리", "자세히"]) test("158 card-single-detail-name / poster viewer / " + profile.width + " / " + view, async () => {
  const f = await fixture(profile, false);
  const consoleErrors = [];
  f.page.on("console", message => {
    if (message.type() === "error" || /hydration (failed|mismatch)/i.test(message.text())) consoleErrors.push(message.text());
  });
  // Keep one series with a continue action ahead of two movies in latest-release order.
  f.rows = [1, 2, 0].map((index, order) => {
    const row = structuredClone(records[index]);
    row.contents.air_year = 2026 - order;
    row.contents.air_date = row.contents.air_year + "-01-01";
    row.contents.poster_url = order === 0 ? posterUrl : null;
    row.watch_count = order === 0 ? 1 : 0;
    return row;
  });
  try {
    await f.context.route("https://image.tmdb.org/t/p/*/scenenote-qa.png", route => route.fulfill({
      // The file request can be mislabeled by a CDN. Downloads and shares still contain a PNG.
      contentType: route.request().resourceType() === "fetch" ? "image/jpeg" : "image/png",
      headers: { "access-control-allow-origin": "*" },
      body: route.request().url() === posterUrl ? thumbnailPng : posterPng
    }));
    const canShareFile = view === "갤러리";
    await f.context.addInitScript(canShareFile => {
      Object.defineProperty(navigator, "canShare", { configurable: true,
        value: data => canShareFile && data.files?.length === 1 && data.files[0] instanceof File });
      Object.defineProperty(navigator, "share", { configurable: true, value: async data => {
        const file = data.files[0];
        window.sharedPoster = { count: data.files.length, type: file.type,
          bytes: Array.from(new Uint8Array(await file.arrayBuffer())), text: data.text, url: data.url };
      } });
    }, canShareFile);
    await start(f);
    await act(f, button(f.page, new RegExp(view + "(?: 보기)?$")));
    const details = f.page.getByRole("button", { name: / 상세 보기$/ });
    await details.first().waitFor();
    assert.deepEqual(await details.evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-label"))),
      f.rows.map(labelOf), view + " must expose one named detail action per card");
    const first = details.nth(0);
    const continueAction = button(f.page, f.rows[0].contents.title_primary + " 시청 위치가 설정되지 않았어요. 시청 위치를 설정해 주세요.");
    assert.ok(await continueAction.isVisible());
    const posterName = f.rows[0].contents.title_primary + " 포스터 확대";
    const poster = f.page.getByRole("button", { name: posterName, exact: true }).filter({ visible: true });
    assert.equal(await f.page.getByRole("button", { name: / 포스터 확대$/ }).count(), 1,
      "Only cards with images expose a poster button");
    await poster.focus();
    for (const next of [first, continueAction, details.nth(1), details.nth(2)]) {
      await f.page.keyboard.press("Tab");
      assert.ok(await next.evaluate(node => node === document.activeElement), view + " Tab order");
    }
    assert.match(await first.innerText(), /시청 1회/);
    assert.doesNotMatch(await f.page.locator("body").innerText(), /시청 0회/);

    const libraryUrl = f.page.url();
    const dialog = await openPoster(f, poster);
    if (profile.width === 390 && view === "갤러리") await verifyPosterFileActions(f, dialog);
    if (profile.width === 390 && !canShareFile) {
      const fallbackDownload = f.page.waitForEvent("download");
      await act(f, dialog.getByRole("button", { name: "이미지만 공유", exact: true }));
      assert.deepEqual(fs.readFileSync(await (await fallbackDownload).path()), posterPng);
      assert.equal(await f.page.evaluate(() => window.sharedPoster), undefined);
    }
    await f.page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(f.page.url(), libraryUrl);
    if (!profile.mobile) assert.ok(await poster.evaluate(node => node === document.activeElement));

    await act(f, first);
    await readyDetail104(f, f.rows[0].content_id);
    const heroPoster = f.page.getByRole("button", { name: posterName, exact: true }).filter({ visible: true });
    const detailDialog = await openPoster(f, heroPoster);
    await act(f, detailDialog.getByRole("button", { name: "닫기", exact: true }));
    await detailDialog.waitFor({ state: "hidden" });
    assert.equal(new URL(f.page.url()).pathname, "/content/" + f.rows[0].content_id);
    await act(f, button(f.page, "뒤로"));
    await readyLibrary104(f);
    assert.deepEqual(consoleErrors, []);
    assert.deepEqual(f.errors, []);
    assert.deepEqual(f.blocked, []);
  } finally {
    f.closing = true;
    await f.context.close();
  }
});

const aniMedium160 = "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1-CXtrrkMpJ8Zq.png";
const aniLarge160 = aniMedium160.replace("/medium/", "/large/");
const kitsu160 = "https://media.kitsu.app/poster.png";
const tvmaze160 = "https://static.tvmaze.com/qa-poster.png";
const tmdb160 = posterUrl.replace("/w500/", "/original/");
for (const profile of profiles104.filter(profile => profile.width !== 320)) {
  for (const variant of ["anilist", "anilist404", "kitsu", "kitsuImageRetry", "tmdb503", "tvmaze", "image404", "closeDuringFile"]) {
    test(`160 poster-hosts ${variant} ${profile.width}`, async () => {
      const f = await fixture(profile, false);
      const errorMessages = [];
      f.page.on("console", message => { if (message.type() === "error") errorMessages.push(message.text()); });
      const isKitsu = variant === "kitsu" || variant === "kitsuImageRetry";
      const input = isKitsu ? kitsu160
        : variant === "tmdb503" ? posterUrl
        : ["tvmaze", "image404", "closeDuringFile"].includes(variant) ? tvmaze160 : aniMedium160;
      const target = variant === "tmdb503" ? tmdb160 : variant === "anilist" ? aniLarge160 : input;
      f.rows = [structuredClone(records[1])];
      f.rows[0].contents.poster_url = input;
      const imageReads = [];
      let fileReads = 0;
      let rejectImage = variant === "image404" || variant === "kitsuImageRetry";
      const releaseFile = deferred();
      try {
        await f.context.addInitScript(hosts => {
          window.posterFetches160 = [];
          window.posterAbort160 = false;
          const fetchImage = window.fetch.bind(window);
          window.fetch = (url, init) => {
            if (hosts.includes(String(url))) {
              init?.signal?.addEventListener("abort", () => { window.posterAbort160 = true; });
              window.posterFetches160.push({
                url: String(url), cache: init?.cache ?? null,
                loaded: Array.from(document.querySelectorAll('[role="dialog"] img')).some(img =>
                  img.src === url && img.complete && img.naturalWidth > 0)
              });
            }
            return fetchImage(url, init);
          };
        }, [aniMedium160, aniLarge160, kitsu160, posterUrl, tmdb160, tvmaze160]);
        await f.context.route(/https:\/\/(s4\.anilist\.co|media\.kitsu\.app|image\.tmdb\.org|static\.tvmaze\.com)\//, async route => {
          const request = route.request(), uri = request.url();
          if (request.resourceType() === "image") {
            imageReads.push(uri);
            if ((variant === "anilist404" && uri === aniLarge160) || rejectImage) {
              return route.fulfill({ status: 404, headers: { "cache-control": "no-store" } });
            }
            return route.fulfill({ contentType: "image/png", body: uri === input ? thumbnailPng : posterPng });
          }
          fileReads++;
          if (variant === "closeDuringFile") {
            await releaseFile.promise;
            await route.abort().catch(() => {});
            return;
          }
          if (variant === "tmdb503") {
            if (fileReads === 5) await releaseFile.promise;
            return route.fulfill({ status: 503, headers: { "access-control-allow-origin": "*" } });
          }
          const allowCors = !(variant === "anilist" && fileReads === 1) && !isKitsu;
          return route.fulfill({ contentType: "image/png", body: uri === input ? thumbnailPng : posterPng,
            // Playwright fills in a missing CORS header, so use a different origin to reproduce the rejection.
            headers: { "access-control-allow-origin": allowCors ? "*" : "https://other.invalid" } });
        });
        await start(f);
        await act(f, button(f.page, f.rows[0].contents.title_primary + " 포스터 확대"));
        const dialog = f.page.getByRole("dialog", { name: "포스터 확대" });
        const image = dialog.locator("img");
        const fetches = () => f.page.evaluate(() => window.posterFetches160);
        const downloadButton = dialog.getByRole("button", { name: "이미지 다운로드" });
        const retry = dialog.getByRole("button", { name: "다시 불러오기" });
        if (variant === "closeDuringFile") {
          await f.page.waitForFunction(() => window.posterFetches160.length === 1);
          await dialog.getByRole("button", { name: "닫기" }).click();
          await dialog.waitFor({ state: "hidden" });
          await f.page.waitForFunction(() => window.posterAbort160);
          assert.equal(fileReads, 1);
        } else if (variant === "image404") {
          await dialog.getByText("포스터를 불러오지 못했어요.").waitFor();
          assert.equal(await retry.count(), 1);
          assert.equal(await dialog.getByRole("link", { name: "원본 이미지 열기" }).getAttribute("href"), tvmaze160);
          assert.equal(fileReads, 0);
          rejectImage = false;
          await retry.focus();
          await f.page.keyboard.press("Enter");
          await dialog.locator('[aria-label="이미지 다운로드"]:not([aria-disabled="true"])').waitFor();
          assert.ok(await downloadButton.evaluate(node => node === document.activeElement),
            "A recovered image gives keyboard focus to download");
          assert.equal(await image.getAttribute("src"), tvmaze160);
          assert.deepEqual(await fetches(), [{ url: tvmaze160, cache: null, loaded: true }]);
        } else if (isKitsu) {
          if (variant === "kitsuImageRetry") {
            await retry.waitFor();
            rejectImage = false;
            await retry.focus();
            await f.page.keyboard.press("Enter");
            await retry.waitFor({ state: "hidden" });
            await f.page.waitForFunction(() => document.activeElement?.textContent === "원본 이미지 열기");
          }
          await dialog.getByText("이 포스터는 브라우저에서 바로 저장·공유할 수 없어요. 원본 이미지를 열어 저장해 주세요.").waitFor();
          assert.equal(await dialog.getByRole("link", { name: "원본 이미지 열기" }).getAttribute("href"), kitsu160);
          assert.equal(await downloadButton.count(), 0);
          assert.equal(await dialog.getByRole("button", { name: "이미지만 공유" }).count(), 0);
          assert.equal(await retry.count(), 0);
          assert.equal(fileReads, 0);
        } else if (variant === "tmdb503") {
          await dialog.getByText("저장·공유할 이미지 파일을 불러오지 못했어요.").waitFor();
          assert.equal(await image.getAttribute("src"), target);
          const count = imageReads.length;
          await retry.focus();
          await f.page.keyboard.press("Enter");
          await f.page.waitForFunction(() => window.posterFetches160.length === 4);
          await dialog.getByText("저장·공유할 이미지 파일을 불러오지 못했어요.").waitFor();
          assert.ok(await retry.evaluate(node => node === document.activeElement),
            "A failed retry remains ready for another keyboard retry");
          assert.equal(imageReads.length, count);
          assert.deepEqual((await fetches()).map(entry => entry.cache), [null, "no-store", null, "no-store"]);
          await f.page.keyboard.press("Enter");
          await f.page.waitForFunction(() => window.posterFetches160.length === 5);
          const closeButton = dialog.getByRole("button", { name: "닫기" });
          await closeButton.focus();
          releaseFile.resolve();
          await retry.waitFor();
          assert.ok(await closeButton.evaluate(node => node === document.activeElement),
            "Completing a retry preserves a new focus choice");
        } else {
          const [download] = await Promise.all([
            f.page.waitForEvent("download"),
            profile.mobile ? downloadButton.tap() : downloadButton.click()
          ]);
          assert.deepEqual(fs.readFileSync(await download.path()), target === input ? thumbnailPng : posterPng);
          assert.deepEqual(await fetches(), (variant === "anilist" ? [null, "no-store"] : [null])
            .map(cache => ({ url: target, cache, loaded: true })));
        }
        if (!["image404", "closeDuringFile"].includes(variant)) assert.equal(await image.getAttribute("src"), target);
        assert.deepEqual(f.errors, []);
        assert.deepEqual(f.blocked, []);
        assert.deepEqual(errorMessages.filter(message => !(variant === "anilist" && /CORS|ERR_FAILED/.test(message)) &&
          !((variant === "anilist404" || variant === "image404" || variant === "kitsuImageRetry") && /404/.test(message)) &&
          !(variant === "tmdb503" && /503/.test(message))), []);
      } finally { f.closing = true; releaseFile.resolve(); await f.context.close(); }
    });
  }
  for (const variant of ["browser", "button", "escape", "card", "return"]) {
    test(`160 poster-back ${variant} ${profile.width}`, async () => {
      const f = await fixture(profile, false);
      const errors = [];
      f.page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
      f.rows = [structuredClone(records[1])];
      f.rows[0].contents.poster_url = posterUrl;
      f.rows[0].status = "watching";
      f.rows[0].status_flags = ["watching"];
      try {
        await f.context.route(/https:\/\/image\.tmdb\.org\/t\/p\//, route => route.fulfill({
          contentType: "image/png", body: route.request().url() === posterUrl ? thumbnailPng : posterPng,
          headers: { "access-control-allow-origin": "*" }
        }));
        await start(f);
        const poster = button(f.page, f.rows[0].contents.title_primary + " 포스터 확대");
        const card = button(f.page, labelOf(f.rows[0]));
        const detail = "/content/" + f.rows[0].content_id;
        if (variant === "return") await act(f, f.page.getByText("보는 중", { exact: true }).first());
        if (variant !== "card") {
          await act(f, card);
          await readyDetail104(f, f.rows[0].content_id);
        }
        if (variant === "return") {
          await act(f, button(f.page, /목록으로$/));
          await readyLibrary104(f);
          assert.ok(new URL(f.page.url()).searchParams.has("libraryReturn"));
        }
        const beforeUrl = f.page.url();
        await poster.scrollIntoViewIfNeeded();
        const beforeTop = (await poster.boundingBox()).y;
        const dialog = await openPoster(f, poster);
        if (variant === "button") await act(f, dialog.getByRole("button", { name: "닫기" }));
        else if (variant === "escape") await f.page.keyboard.press("Escape");
        else await f.page.goBack();
        await dialog.waitFor({ state: "hidden" });
        if (["browser", "card", "return"].includes(variant)) assert.equal(f.page.url(), beforeUrl);
        if (["card", "return"].includes(variant)) {
          assert.ok(Math.abs((await poster.boundingBox()).y - beforeTop) <= 1);
          if (variant === "return") assert.equal(new URL(f.page.url()).searchParams.get("status"), "watching");
        } else {
          assert.equal(new URL(f.page.url()).pathname, detail);
          await f.page.goBack();
          await readyLibrary104(f);
        }
        assert.deepEqual(errors, []);
        assert.deepEqual(f.errors, []);
        assert.deepEqual(f.blocked, []);
      } finally { f.closing = true; await f.context.close(); }
    });
  }
}

for (const profile of [...profiles104.filter(profile => profile.width !== 320), foldPortrait]) {
  test("library selected genre after status change / " + profile.width, async () => {
    const f = await fixture(profile, false);
    const [documentary, drama] = setGenreFixtureRows(f);
    const query = "합성 복원";
    const page = f.page;
    const dialog = page.getByRole("dialog", { name: "라이브러리 필터" });
    const usesSheet = profile.width < 768;
    const scope = usesSheet ? dialog : page;
    try {
      const params = new URLSearchParams({ genre: "다큐멘터리|드라마", q: query, view: "gallery" });
      await page.goto(base + "/library?" + params);
      const documentaryCard = page.getByTestId("library-card-" + documentary.id);
      const dramaCard = page.getByTestId("library-card-" + drama.id);
      await documentaryCard.waitFor();
      await dramaCard.waitFor();
      await act(f, button(page, "보는 중"));
      await documentaryCard.waitFor({ state: "hidden" });
      await dramaCard.waitFor();

      await act(f, button(page, /필터 2$/));
      const selected = scope.getByRole("button", { name: "다큐멘터리", pressed: true, exact: true });
      await scope.getByRole("button", { name: "드라마", pressed: true, exact: true }).waitFor();
      assert.equal(await selected.count(), 1, "An active genre remains individually removable when its last work is excluded");
      await act(f, selected);
      if (usesSheet) {
        await act(f, button(dialog, "적용"));
        await dialog.waitFor({ state: "hidden" });
      }
      await page.waitForURL(url => url.searchParams.get("genre") === "드라마");
      assert.equal(await search(page).inputValue(), query);
      assert.equal(new URL(page.url()).searchParams.get("status"), "watching");
      assert.ok(await dramaCard.isVisible());
      assert.deepEqual(f.blocked, []);
      assert.deepEqual(f.errors, []);
    } finally {
      f.closing = true;
      await f.context.close();
    }
  });
}

function setGenreFixtureRows(f) {
  const [documentary, drama] = f.rows;
  documentary.contents.content_genres = [{ genres: { name: "Documentary" } }];
  drama.contents.content_genres = [{ genres: { name: "Drama" } }];
  f.rows = [documentary, drama];
  return f.rows;
}

test("library draft genre after background refresh / 390", async () => {
  const f = await fixture(profiles104.find(profile => profile.width === 390), true);
  const [documentary, drama] = setGenreFixtureRows(f);
  const page = f.page;
  const dialog = page.getByRole("dialog", { name: "라이브러리 필터" });
  try {
    await start(f);
    const appliedGenre = new URL(page.url()).searchParams.get("genre");
    await act(f, button(page, /필터$/));
    await act(f, button(dialog, "다큐멘터리"));
    await act(f, button(dialog, "드라마"));
    assert.equal(new URL(page.url()).searchParams.get("genre"), appliedGenre);

    // Refresh the available genres while both selections are still local to the sheet.
    documentary.contents.content_genres = [{ genres: { name: "History" } }];
    await page.clock.fastForward(61_000);
    await page.evaluate(() => window.dispatchEvent(new Event("visibilitychange")));
    await button(dialog, "역사").waitFor();
    const selected = dialog.getByRole("button", { name: "다큐멘터리", pressed: true, exact: true });
    assert.equal(await selected.count(), 1, "An unapplied selection stays available after a library refresh");
    await act(f, selected);
    await act(f, button(dialog, "적용"));
    await page.waitForURL(url => url.searchParams.get("genre") === "드라마");
    await page.getByTestId("library-card-" + drama.id).waitFor();
    assert.deepEqual(f.blocked, []);
    assert.deepEqual(f.errors, []);
  } finally {
    f.closing = true;
    await f.context.close();
  }
});
