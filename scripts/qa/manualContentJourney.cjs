// SCN117 private manual registration. Run against a synthetic static export only.
// UI/API fixtures do not prove database RLS. Real SQL privilege tests are separate.
// Headless Chromium, isolated ephemeral loopback port, no GUI/capture/real services.
/* global __dirname */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");

assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set a synthetic SCENENOTE_UI_WEB_ROOT");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const routeConfig = JSON.parse(fs.readFileSync(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.resolve(__dirname, "../../vercel.json"), "utf8"));
const manualRewrite = routeConfig.rewrites.find(rule => rule.source.startsWith("/library/manual/:id("));
assert.ok(manualRewrite, "The repository must route private detail refreshes, not just the QA server");
assert.equal(routeConfig.cleanUrls, true);
assert.equal(manualRewrite.destination, "/library/manual/[id]");
const manualPattern = manualRewrite.source.match(/^\/library\/manual\/:id\(([^()]+)\)$/);
assert.ok(manualPattern, "Only the bounded private UUID route is modeled here");
const manualRoute = new RegExp("^library/manual/(?:" + manualPattern[1] + ")$");
assert.equal(manualRoute.test("library/manual/new"), false);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-manual117-ui-")));
const api = "https://fixture.invalid";
let base, server, browser;
const reports = [];
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }];
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };

before(async () => {
  assert.ok(fs.existsSync(path.join(webRoot, "index.html")), "A synthetic static export is required");
  fs.mkdirSync(artifacts, { recursive: true });
  server = http.createServer((request, response) => {
    if (!["GET", "HEAD"].includes(request.method)) { response.writeHead(405).end(); return; }
    let relative;
    try { relative = decodeURIComponent(new URL(request.url, base).pathname).replace(/^\/+/, ""); }
    catch { response.writeHead(400).end(); return; }
    const dynamic = manualRoute.test(relative) ? manualRewrite.destination.slice(1)
      : relative.replace(/^(content|pins|people)\/[^/]+/, "$1/[id]");
    // Exact files win, so /new must never be served from the [id] page.
    const file = [relative, relative + ".html", path.join(relative, "index.html"), dynamic + ".html"]
      .map(name => path.resolve(webRoot, name))
      .find(candidate => candidate.startsWith(webRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    if (request.method === "HEAD") response.end(); else fs.createReadStream(file).pipe(response);
  });
  // Never inspect, stop, or bind the user's existing 8081 listener.
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, ...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE } : {}) });
});
after(async () => {
  fs.mkdirSync(artifacts, { recursive: true });
  fs.writeFileSync(path.join(artifacts, "manual-content117-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close();
  if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const uuid = n => "70000000-0000-4000-8000-" + String(n).padStart(12, "0");
const userA = { id: uuid(117001), email: "manual117-a@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const userB = { ...userA, id: uuid(117002), email: "manual117-b@example.invalid" };
const session = user => ({ access_token: user.id === userB.id ? "synthetic-manual117-b" : "synthetic-manual117-a", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user });
const button = (page, name) => page.getByRole("button", { name, exact: true });
const input = (page, name) => page.getByRole("textbox", { name, exact: true });
const normalize = value => String(value).trim().replace(/\s+/g, " ").toLowerCase();
const now = "2026-11-27T12:00:00.000Z";
const seededRow = (id, title, category = "anime", edition = "", owner = userA.id) => ({ id: uuid(id), user_id: owner, title, category, edition, status: "wishlist", watched_episode_count: null, created_at: now, updated_at: now });
const unrelated = [1, 2].map(n => ({ external_source: "tmdb", external_id: String(991170 + n), content_type: "anime", title_primary: "무관한 합성 결과 " + n, title_original: "Unrelated synthetic work " + n, poster_url: null, overview: null, air_year: 2020, has_seasons: true, episode_count: 12, genres: [], cast: [], crew: [] }));

async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message, timeoutMs = 10000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); }
  assert.fail(message);
}
async function assertNoOverflow(page) { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "The page must not overflow horizontally"); }
async function assertTarget(locator) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  assert.ok(box && box.width >= 44 && box.height >= 44, "The control needs a visible 44px target");
}

async function fixture(profile, options = {}) {
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500, isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const rows = structuredClone(options.rows || []), reads = [], creates = [], patches = [], deletes = [], deleteResults = [], errors = [], blocked = [], pageErrors = [], hydration = [], dialogs = [];
  const createGates = [], patchGates = [];
  let createMode = options.createMode || "normal", patchMode = options.patchMode || "normal", deleteMode = options.deleteMode || "normal", readMode = options.readMode || "normal", searchMode = options.searchMode || "two", dialogDecision = "dismiss", allowedDialogs = 0;
  await context.addInitScript(value => {
    const key = "qa117-selected-auth";
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
    localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(key));
  }, session(userA));
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname, method = request.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PATCH,DELETE,HEAD,OPTIONS", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const actor = request.headers().authorization === "Bearer synthetic-manual117-b" ? userB : userA;
    const single = (request.headers().accept || "").includes("pgrst.object");
    const equal = key => url.searchParams.get(key)?.replace(/^eq\./, "");
    const fulfill = (data, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(data) });
    const shape = data => {
      let result = data;
      const offset = Number(url.searchParams.get("offset") || 0), limit = url.searchParams.get("limit");
      const range = request.headers().range?.match(/^(\d+)-(\d+)$/);
      if (range) result = result.slice(Number(range[1]), Number(range[2]) + 1);
      else result = result.slice(offset, limit === null ? undefined : offset + Number(limit));
      return single ? result[0] ?? null : result;
    };
    try {
      const body = ["POST", "PATCH"].includes(method) && request.postData() ? request.postDataJSON() : undefined;
      reads.push({ actor: actor.id, path: pathname, method, query: url.search, ...(body === undefined ? {} : { body }) });
      if (pathname === "/auth/v1/user") return fulfill(actor);
      if (pathname.endsWith("/profiles")) { assert.ok(["GET", "HEAD"].includes(method)); return fulfill(shape([{ id: actor.id, search_filters: {}, subscribed_ott_ids: [] }])); }
      if (pathname === "/rest/v1/rpc/create_user_manual_content") {
        assert.equal(method, "POST");
        assert.deepEqual(Object.keys(body).sort(), ["p_category", "p_edition", "p_expected_owner", "p_title"]);
        assert.ok(["anime", "drama"].includes(body.p_category));
        assert.ok(typeof body.p_title === "string" && body.p_title.trim());
        const mode = createMode, entry = { actor: actor.id, body, status: body.p_expected_owner !== actor.id ? 403 : mode.endsWith("503") ? 503 : 200 }; creates.push(entry);
        if (entry.status === 403) return fulfill({ message: "synthetic expected-owner mismatch" }, 403);
        if (mode.startsWith("hold")) await new Promise(resolve => createGates.push(resolve));
        if (entry.status !== 200) return fulfill({ message: "synthetic creation failure" }, entry.status);
        let row = rows.find(item => item.user_id === actor.id && item.category === body.p_category && normalize(item.title) === normalize(body.p_title) && normalize(item.edition) === normalize(body.p_edition));
        if (!row) { row = seededRow(117100 + rows.length, body.p_title.trim(), body.p_category, body.p_edition.trim(), actor.id); rows.push(row); }
        entry.id = row.id;
        return fulfill(row.id);
      }
      if (pathname === "/rest/v1/user_manual_contents") {
        // Fixture ownership is deliberately not represented as real RLS proof.
        assert.equal(equal("user_id"), actor.id, "Every private data request must explicitly stay in its account");
        const scoped = rows.filter(row => row.user_id === actor.id && (!equal("id") || row.id === equal("id")));
        if (["GET", "HEAD"].includes(method)) {
          if (readMode === "503") return fulfill({ message: "synthetic private read failure" }, 503);
          return fulfill(shape([...scoped].sort((a, b) => b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id))));
        }
        assert.ok(equal("id"), "A write must target one private record");
        if (method === "PATCH") {
          assert.deepEqual(Object.keys(body).sort(), ["status", "watched_episode_count"]);
          assert.ok(["wishlist", "watching", "completed", "dropped"].includes(body.status));
          assert.ok(body.watched_episode_count === null || Number.isInteger(body.watched_episode_count) && body.watched_episode_count >= 0 && body.watched_episode_count <= 9999);
          const mode = patchMode, entry = { actor: actor.id, id: equal("id"), body, status: mode.endsWith("503") ? 503 : 200 }; patches.push(entry);
          if (mode.startsWith("hold")) await new Promise(resolve => patchGates.push(resolve));
          if (entry.status !== 200) return fulfill({ message: "synthetic progress failure" }, entry.status);
          for (const row of scoped) Object.assign(row, body, { updated_at: "2026-11-27T12:01:00.000Z" });
          return fulfill(shape(scoped));
        }
        if (method === "DELETE") {
          deletes.push({ actor: actor.id, id: equal("id") });
          const mode = deleteMode;
          assert.ok(["normal", "commit503", "fail503"].includes(mode));
          if (mode !== "fail503") for (const row of scoped) rows.splice(rows.indexOf(row), 1);
          deleteResults.push({ actor: actor.id, id: equal("id"), mode, status: mode === "normal" ? 200 : 503, deletedCount: mode === "fail503" ? 0 : scoped.length });
          if (mode !== "normal") return fulfill({ message: "synthetic deletion response failure" }, 503);
          return fulfill(shape(scoped.map(row => ({ id: row.id }))));
        }
        assert.fail("Unexpected private method: " + method);
      }
      if (pathname === "/functions/v1/get-content-detail") {
        assert.equal(method, "POST");
        assert.deepEqual(Object.keys(body).sort(), ["api_source", "external_id", "media_type"]);
        const found = unrelated.find(item => item.external_source === body.api_source && item.external_id === body.external_id);
        assert.ok(found && body.media_type === "tv", "Only the two synthetic unrelated TV result prefetches are supported");
        return fulfill({ content: { ...found, cast: [], crew: [] }, seasons: [], from_db: false });
      }
      if (pathname.endsWith("/functions/v1/search-content")) {
        assert.equal(method, "POST");
        return fulfill({ results: searchMode === "empty" ? [] : unrelated, sources: ["tmdb"], failedSources: [], partial: false, page: 1, hasNextPage: false, total: searchMode === "empty" ? 0 : 2, query: body.query, normalizedQuery: body.query });
      }
      if (["search-people", "search-person-content", "personalized-recommendations", "popular-recommendations", "similar-content"].some(name => pathname.endsWith("/functions/v1/" + name))) {
        assert.equal(method, "POST"); return fulfill({ results: [], items: [], recommendations: [], total: 0, failedSources: [], failed_sources: [], has_more: false, hasNextPage: false });
      }
      assert.ok(!pathname.includes("/functions/") && !pathname.includes("/rpc/"), "Unexpected function: " + pathname);
      assert.ok(["GET", "HEAD"].includes(method), "Unexpected write: " + pathname);
      return fulfill(single ? null : []);
    } catch (error) { errors.push({ pathname, method, message: error.message }); return route.abort(); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (["warning", "error"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  page.on("dialog", async dialog => { dialogs.push({ type: dialog.type(), message: dialog.message(), decision: dialogDecision }); if (dialogDecision === "accept") await dialog.accept(); else await dialog.dismiss(); });
  return { context, page, rows, reads, creates, patches, deletes, deleteResults, errors, blocked, pageErrors, hydration, dialogs,
    setCreateMode(value) { createMode = value; }, setPatchMode(value) { patchMode = value; }, setSearchMode(value) { searchMode = value; },
    setDeleteMode(value) { assert.ok(["normal", "commit503", "fail503"].includes(value)); deleteMode = value; },
    setReadMode(value) { assert.ok(["normal", "503"].includes(value)); readMode = value; },
    releaseCreate() { for (const resolve of createGates.splice(0)) resolve(); }, releasePatch() { for (const resolve of patchGates.splice(0)) resolve(); },
    expectDialog(decision) { dialogDecision = decision; allowedDialogs++; }, allowedDialogCount() { return allowedDialogs; },
    async switchAccount(user = userB) { await page.evaluate(value => { localStorage.setItem("qa117-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, session(user)); },
    async close() { for (const resolve of [...createGates.splice(0), ...patchGates.splice(0)]) resolve(); await context.close(); }
  };
}

function runCase(name, width, run, options = {}) {
  test("117 " + name + " " + width, { timeout: 60000 }, async () => {
    const profile = profiles.find(item => item.width === width), report = { name, ...profile, passed: false, mockedOrigin: api, guiOrCaptureUsed: false, operatingRequests: 0, realDatabaseRlsProof: false }; let f;
    try {
      f = await fixture(profile, options); await run(f, report);
      assert.deepEqual(f.errors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []);
      assert.equal(f.dialogs.length, f.allowedDialogCount(), "Only explicitly tested confirmation dialogs are allowed"); report.passed = true;
    } catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3000) : "" }; throw error; }
    finally {
      if (f) Object.assign(report, { reads: f.reads, creates: f.creates, patches: f.patches, deletes: f.deletes, deleteResults: f.deleteResults, rows: f.rows, fixtureErrors: f.errors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs });
      reports.push(report); fs.writeFileSync(path.join(artifacts, "manual-content117-report.json"), JSON.stringify(reports, null, 2)); await f?.close();
    }
  });
}
async function search(f, query = "아직 제공처에 없는 합성 신작") {
  const p = f.page; await p.goto(base + "/search");
  const field = input(p, "콘텐츠 검색어"); await field.waitFor();
  await p.waitForFunction(() => { const el = document.querySelector('input[aria-label="콘텐츠 검색어"]'); return el && !el.readOnly; });
  await field.fill(query); await field.press("Enter");
  await eventually(() => f.reads.some(read => read.path.endsWith("/search-content") && read.body?.query === query), "Use the actual keyword search entry point");
}
async function enterManual(f) { await tap(button(f.page, "직접 등록")); await f.page.waitForURL(url => url.pathname === "/library/manual/new"); await input(f.page, "작품 제목").waitFor(); }
async function fillNew(f, title = "공급자 미등록 합성 애니", category = "애니", edition = "") {
  await input(f.page, "작품 제목").fill(title); await tap(button(f.page, category)); await input(f.page, "구분 정보 (선택)").fill(edition);
}
async function register(f, title, category = "애니", edition = "") {
  await fillNew(f, title, category, edition); await tap(button(f.page, "등록"));
  await f.page.waitForURL(url => /^\/library\/manual\/[0-9a-f-]{36}$/.test(url.pathname));
  await input(f.page, "누적 시청 회차 수").waitFor();
  return f.rows.find(row => row.id === f.page.url().split("/").pop());
}
async function openLibraryList(f) {
  await f.page.goto(base + "/library"); await tap(button(f.page, "직접 등록 작품"));
  await f.page.waitForURL(url => url.pathname === "/library/manual"); await input(f.page, "직접 등록 작품 검색").waitFor();
}
const rowLink = (page, title) => page.getByRole("button", { name: new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) });

for (const width of [320, 390, 768, 1440]) {
  runCase("search manual registration library search progress and refresh", width, async (f, report) => {
    const title = "외부 주소 없는 아주 긴 한국어 합성 신작 " + width, p = f.page;
    await search(f); await assertTarget(button(p, "직접 등록")); await enterManual(f);
    await assertNoOverflow(p); await assertTarget(button(p, "등록"));
    const row = await register(f, title, width === 768 ? "드라마" : "애니", "2026년판");
    assert.ok(row); assert.equal(row.user_id, userA.id); assert.equal(row.watched_episode_count, null); assert.equal(row.category, width === 768 ? "drama" : "anime");
    assert.equal(f.creates.length, 1); assert.deepEqual(Object.keys(f.creates[0].body).sort(), ["p_category", "p_edition", "p_expected_owner", "p_title"]); assert.equal(f.creates[0].body.p_expected_owner, userA.id);
    await p.reload(); await input(p, "누적 시청 회차 수").waitFor(); assert.equal(await input(p, "누적 시청 회차 수").inputValue(), "");
    await tap(button(p, "보는 중")); await input(p, "누적 시청 회차 수").fill("3");
    await button(p, "기록 저장").focus(); await p.keyboard.press("Enter");
    await eventually(() => f.patches.length === 1 && row.watched_episode_count === 3, "One explicit progress save must finish");
    assert.equal(row.status, "watching"); assert.equal(f.patches[0].id, row.id);
    await p.reload(); await input(p, "누적 시청 회차 수").waitFor();
    await eventually(() => input(p, "누적 시청 회차 수").inputValue().then(value => value === "3"), "The saved value must reload");
    await openLibraryList(f); await input(p, "직접 등록 작품 검색").fill(title); await tap(rowLink(p, title));
    await p.waitForURL(url => url.pathname === "/library/manual/" + row.id); await input(p, "누적 시청 회차 수").waitFor();
    assert.equal(await input(p, "누적 시청 회차 수").inputValue(), "3"); assert.equal(f.creates.length, 1); assert.equal(f.patches.length, 1);
    await assertNoOverflow(p); report.manualWorkFoundAndProgressRestored = true;
  }, { searchMode: width === 320 ? "empty" : "two" });
}

runCase("zero search and pristine cancel do not write", 390, async f => {
  await search(f); await enterManual(f); await tap(button(f.page, "취소"));
  await eventually(() => Promise.resolve(new URL(f.page.url()).pathname !== "/library/manual/new"), "Cancel must leave the empty form");
  assert.deepEqual(f.creates, []); assert.deepEqual(f.patches, []); assert.deepEqual(f.rows, []);
}, { searchMode: "empty" });

runCase("dirty cancel keeps draft unless explicitly discarded", 390, async f => {
  await search(f); await enterManual(f); await fillNew(f, "취소 확인할 합성 신작", "드라마", "별도 구분");
  f.expectDialog("dismiss"); await tap(button(f.page, "취소")); await settle(f.page);
  assert.equal(await input(f.page, "작품 제목").inputValue(), "취소 확인할 합성 신작"); assert.equal(await input(f.page, "구분 정보 (선택)").inputValue(), "별도 구분");
  f.expectDialog("accept"); await tap(button(f.page, "취소"));
  await eventually(() => Promise.resolve(new URL(f.page.url()).pathname !== "/library/manual/new"), "Confirmed discard must leave");
  assert.deepEqual(f.creates, []); assert.deepEqual(f.rows, []);
});

runCase("browser Back cancellation keeps the unsaved new work", 390, async f => {
  await search(f); await enterManual(f); await fillNew(f, "뒤로가기에서 보존할 제목", "애니", "초안");
  f.expectDialog("dismiss"); await f.page.evaluate(() => history.back());
  await eventually(() => Promise.resolve(f.dialogs.length === 1), "Browser Back must offer a discard choice"); await settle(f.page);
  assert.equal(new URL(f.page.url()).pathname, "/library/manual/new"); assert.equal(await input(f.page, "작품 제목").inputValue(), "뒤로가기에서 보존할 제목");
  assert.deepEqual(f.creates, []); assert.deepEqual(f.rows, []);
});

runCase("creation double click and failure preserve one retryable draft", 390, async f => {
  const p = f.page; await search(f); await enterManual(f); await fillNew(f, "실패 뒤 유지할 드라마", "드라마", "2027 예정");
  await button(p, "등록").dblclick(); await eventually(() => f.creates.length === 1, "The first request must start once");
  assert.equal(f.rows.length, 0); f.releaseCreate();
  await eventually(() => button(p, "등록").isEnabled(), "Failure must permit deliberate retry");
  assert.equal(await input(p, "작품 제목").inputValue(), "실패 뒤 유지할 드라마"); assert.equal(await input(p, "구분 정보 (선택)").inputValue(), "2027 예정");
  assert.equal(f.rows.length, 0); f.setCreateMode("normal"); await tap(button(p, "등록"));
  await p.waitForURL(url => /^\/library\/manual\/[0-9a-f-]{36}$/.test(url.pathname));
  assert.equal(f.creates.length, 2); assert.equal(f.rows.length, 1); assert.equal(f.rows[0].category, "drama");
}, { createMode: "hold503" });

runCase("same title distinct editions survive duplicate submission without overwrite", 390, async f => {
  const p = f.page, title = "동명 합성 애니";
  await p.goto(base + "/library/manual/new"); await input(p, "작품 제목").waitFor();
  const old = await register(f, title, "애니", "1994년판");
  await tap(button(p, "보는 중")); await input(p, "누적 시청 회차 수").fill("8"); await tap(button(p, "기록 저장"));
  await eventually(() => old.watched_episode_count === 8, "The old work needs a pre-existing progress record");
  await p.goto(base + "/library/manual/new"); await input(p, "작품 제목").waitFor();
  const fresh = await register(f, title, "애니", "2026년판"); assert.notEqual(fresh.id, old.id); assert.equal(f.rows.length, 2);
  await p.goto(base + "/library/manual/new"); await input(p, "작품 제목").waitFor();
  const repeated = await register(f, title, "애니", "1994년판");
  assert.equal(repeated.id, old.id); assert.equal(old.watched_episode_count, 8); assert.equal(old.status, "watching"); assert.equal(f.rows.length, 2);
});

runCase("progress failure retains input and null differs from zero", 390, async f => {
  const p = f.page, row = f.rows[0]; await p.goto(base + "/library/manual/" + row.id); await input(p, "누적 시청 회차 수").waitFor();
  await tap(button(p, "보는 중")); await input(p, "누적 시청 회차 수").fill("4"); await tap(button(p, "기록 저장"));
  await eventually(() => f.patches.length === 1, "The failed save must be recorded");
  await eventually(() => button(p, "기록 저장").isEnabled(), "The failed save must unlock retry"); assert.equal(await input(p, "누적 시청 회차 수").inputValue(), "4"); assert.equal(row.watched_episode_count, null);
  f.setPatchMode("normal"); await tap(button(p, "기록 저장")); await eventually(() => row.watched_episode_count === 4, "Retry must save the retained draft");
  await input(p, "누적 시청 회차 수").fill("0"); await tap(button(p, "기록 저장")); await eventually(() => row.watched_episode_count === 0, "Explicit zero is a real user value");
  await input(p, "누적 시청 회차 수").fill(""); await tap(button(p, "기록 저장")); await eventually(() => row.watched_episode_count === null, "Clearing unknown progress must remain null");
  assert.equal(f.patches.length, 4);
}, { rows: [seededRow(117050, "진도 실패 합성")], patchMode: "503" });

runCase("invalid progress does not write and explicit deletion removes only its work", 390, async f => {
  const p = f.page, id = f.rows[0].id, survivor = f.rows[1].id;
  await p.goto(base + "/library/manual/" + id); await input(p, "누적 시청 회차 수").waitFor();
  for (const value of ["-1", "1.5", "10000"]) { await input(p, "누적 시청 회차 수").fill(value); if (await button(p, "기록 저장").isEnabled()) await tap(button(p, "기록 저장")); await settle(p); }
  assert.deepEqual(f.patches, []); await input(p, "누적 시청 회차 수").fill("");
  f.expectDialog("dismiss"); await tap(button(p, "작품 삭제")); assert.equal(f.rows.length, 2);
  f.expectDialog("accept"); await tap(button(p, "작품 삭제")); await eventually(() => f.rows.length === 1, "Confirmed deletion must remove its record");
  assert.equal(f.rows[0].id, survivor); assert.deepEqual(f.deletes, [{ actor: userA.id, id }]);
}, { rows: [seededRow(117051, "삭제 대상 합성"), seededRow(117052, "보존 대상 합성")] });

runCase("known foreign ID is not shown after account change or reload", 390, async f => {
  const p = f.page, foreign = f.rows[0]; await p.goto(base + "/library/manual/" + foreign.id); await input(p, "누적 시청 회차 수").waitFor();
  await f.switchAccount(); await eventually(() => f.reads.some(read => read.actor === userB.id && read.path.endsWith("/user_manual_contents")), "B must query its own private scope");
  await eventually(() => p.getByText(foreign.title, { exact: true }).count().then(count => count === 0), "A title must disappear after account switch");
  assert.equal(await input(p, "누적 시청 회차 수").count(), 0); await p.reload();
  await eventually(() => f.reads.filter(read => read.actor === userB.id && read.path.endsWith("/user_manual_contents")).length >= 2, "Reload must re-check B ownership");
  assert.equal(await p.getByText(foreign.title, { exact: true }).count(), 0); assert.deepEqual(f.patches, []); assert.deepEqual(f.creates, []);
}, { rows: [seededRow(117053, "A에게만 보이는 비공개 합성 제목")] });

runCase("committed delete response failure can be safely retried", 390, async (f, report) => {
  const p = f.page, id = f.rows[0].id;
  await p.goto(base + "/library/manual/" + id); await input(p, "누적 시청 회차 수").waitFor();
  f.expectDialog("accept"); await tap(button(p, "작품 삭제"));
  await eventually(() => f.deletes.length === 1 && f.rows.length === 0, "The first delete must commit before its synthetic 503 response", 7000);
  await p.getByText("작품을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor({ timeout: 7000 });
  await eventually(() => button(p, "작품 삭제").isEnabled(), "The first failure must leave an explicit retry available", 7000);
  assert.equal(await input(p, "누적 시청 회차 수").count(), 1, "The editor must remain available after an uncertain response");
  f.setDeleteMode("normal"); f.expectDialog("accept"); await tap(button(p, "작품 삭제"));
  await eventually(() => f.deletes.length === 2, "One deliberate retry must issue the second delete", 7000);
  await eventually(() => Promise.resolve(new URL(p.url()).pathname === "/library/manual"), "A successful zero-row delete retry must leave for the manual library", 7000);
  await input(p, "직접 등록 작품 검색").waitFor({ timeout: 7000 });
  assert.deepEqual(f.deletes, [{ actor: userA.id, id }, { actor: userA.id, id }]);
  assert.deepEqual(f.deleteResults.map(item => ({ mode: item.mode, status: item.status, deletedCount: item.deletedCount })), [{ mode: "commit503", status: 503, deletedCount: 1 }, { mode: "normal", status: 200, deletedCount: 0 }]);
  assert.deepEqual(f.creates, []); assert.deepEqual(f.patches, []); assert.deepEqual(f.rows, []);
  report.committedDeleteFirstResponseFailure = true;
}, { rows: [seededRow(117054, "삭제 응답 유실 재시도 합성")], deleteMode: "commit503" });

runCase("offline first list failure shows retry instead of an empty library", 390, async (f, report) => {
  const p = f.page, row = f.rows[0];
  const listReads = () => f.reads.filter(read => read.path === "/rest/v1/user_manual_contents" && read.method === "GET" && !new URLSearchParams(read.query).has("id"));
  await p.goto(base + "/library/manual/" + row.id); await input(p, "누적 시청 회차 수").waitFor();
  assert.equal(listReads().length, 0, "This must be the first uncached private list visit");
  f.setReadMode("503");
  // Only this synthetic document changes; no browser/OS network settings are touched.
  await p.evaluate(() => { Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false }); window.dispatchEvent(new Event("offline")); });
  await tap(button(p, "직접 등록 작품 목록")); await input(p, "직접 등록 작품 검색").waitFor(); await settle(p);
  report.initialOfflineListRequestCount = listReads().length;
  report.initialOfflineEmptyVisible = await p.getByText("직접 등록한 작품이 없어요", { exact: true }).isVisible().catch(() => false);
  assert.equal(report.initialOfflineEmptyVisible, false, "A paused offline read must not claim the private library is empty");
  await eventually(() => listReads().length > 0, "Even when offline is reported, the first read must settle into a retryable error", 7000);
  await p.getByText("직접 등록 작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor({ timeout: 7000 });
  assert.equal(await p.getByText("직접 등록한 작품이 없어요", { exact: true }).count(), 0);
  f.setReadMode("normal"); await tap(button(p, "다시 시도")); await rowLink(p, row.title).waitFor({ timeout: 7000 });
  assert.ok(listReads().length >= 2, "Explicit retry must read again");
  assert.deepEqual(f.creates, []); assert.deepEqual(f.patches, []); assert.deepEqual(f.deletes, []);
  report.retryRestoredOwnList = true;
}, { rows: [seededRow(117055, "오프라인 조회 재시도 합성")] });

runCase("late A creation cannot navigate or disclose its result to B", 390, async f => {
  const p = f.page, title = "A의 늦은 등록 비공개 합성"; await search(f); await enterManual(f); await fillNew(f, title);
  await tap(button(p, "등록")); await eventually(() => f.creates.length === 1, "A creation must be pending");
  assert.equal(f.creates[0].actor, userA.id); await f.switchAccount();
  await eventually(() => f.reads.some(read => read.actor === userB.id), "B auth transition must finish");
  f.releaseCreate(); await eventually(() => f.rows.length === 1, "The original A request may complete for A"); await settle(p);
  assert.equal(f.rows[0].user_id, userA.id); assert.equal(await p.getByText(title, { exact: true }).count(), 0);
  if (await input(p, "작품 제목").count()) assert.notEqual(await input(p, "작품 제목").inputValue(), title, "B's form must not retain A's private input");
  assert.ok(!p.url().endsWith("/" + f.rows[0].id), "A completion must not send B to A detail");
  await openLibraryList(f); assert.equal(await p.getByText(title, { exact: true }).count(), 0); assert.equal(f.rows.filter(row => row.user_id === userB.id).length, 0);
}, { createMode: "hold200" });
