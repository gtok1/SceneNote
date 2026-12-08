// SCN125 cached detail read-failure diagnosis; existing records only.
// Real browser Query stale/focus path: Playwright Clock + document visibilitychange.
// No Query cache injection, forced hook call, GUI/OS focus, capture, real services or data.
/* global __dirname */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const featureSource = fs.readFileSync(path.join(__dirname, "../../src/constants/features.ts"), "utf8");
const manualFeature = featureSource.match(/^export const MANUAL_CONTENT_ENABLED = (true|false);/m);
assert.ok(manualFeature, "MANUAL_CONTENT_ENABLED must be an explicit boolean");
const manualDisabled = manualFeature[1] === "false";
const manualSkipReason = "117 결정으로 직접 등록이 꺼져 있어요";
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set an immutable synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const configPath = path.resolve(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.join(__dirname, "../../vercel.json"));
const routeConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
const manualRewrite = routeConfig.rewrites.find(rule => rule.source.startsWith("/library/manual/:id("));
assert.ok(manualRewrite && manualRewrite.destination === "/library/manual/[id]");
const pattern = manualRewrite.source.match(/^\/library\/manual\/:id\(([^()]+)\)$/); assert.ok(pattern);
const manualRoute = new RegExp("^library/manual/(?:" + pattern[1] + ")$"); assert.equal(manualRoute.test("library/manual/new"), false);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-manual125-ui-")));
const reports = [], api = "https://fixture.invalid";
const mode = process.env.SCENENOTE_MANUAL_CACHED_READ_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode), "Choose baseline or candidate explicitly");
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
let server, browser, base;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
  if (manualDisabled) return;
  fs.mkdirSync(artifacts, { recursive: true }); assert.ok(fs.existsSync(path.join(webRoot, "index.html")));
  server = http.createServer((request, response) => {
    if (!["GET", "HEAD"].includes(request.method)) { response.writeHead(405).end(); return; }
    let relative;
    try { relative = decodeURIComponent(new URL(request.url, base).pathname).replace(/^\/+/, ""); }
    catch { response.writeHead(400).end(); return; }
    const dynamic = manualRoute.test(relative) ? manualRewrite.destination.slice(1) : relative;
    const file = [relative, relative + ".html", path.join(relative, "index.html"), dynamic + ".html"]
      .map(name => path.resolve(webRoot, name)).find(candidate => candidate.startsWith(webRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    if (request.method === "HEAD") response.end(); else fs.createReadStream(file).pipe(response);
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); }); base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, ...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE } : {}) });
});
after(async () => {
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "manual-cached125-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const uid = "10000000-0000-4000-8000-000000125001", rowId = "70000000-0000-4000-8000-000000125001";
const user = { id: uid, email: "manual125@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-manual125", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const seed = { id: rowId, user_id: uid, title: "125 캐시 조회 합성 작품", category: "anime", edition: "", status: "watching", watched_episode_count: 3, created_at: "2026-11-27T12:00:00.000Z", updated_at: "2026-11-27T12:00:00.000Z" };
const button = (page, name) => page.getByRole("button", { name, exact: true });
const countInput = page => page.getByRole("textbox", { name: "누적 시청 회차 수", exact: true });
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message, timeoutMs = 8000) { const until = Date.now() + timeoutMs; while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); } assert.fail(message); }

function gate() { let release; const promise = new Promise(resolve => { release = resolve; }); return { promise, release }; }
async function fixture(profile, options = {}) {
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500, isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const row = structuredClone(seed), reads = [], detailReplies = [], writes = [], externalUpdates = [], focusEvidence = [], cancellations = [], fixtureErrors = [], blocked = [], pageErrors = [], hydration = [], dialogs = [];
  const entries = new Map(), activeGates = new Set();
  let phase = "initial", detailMode = options.detailMode || "normal", detailGate = null, patchGate = null, closing = false;
  await context.addInitScript(value => { localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); }, session);
  context.on("requestfailed", request => {
    const entry = entries.get(request); if (!entry || closing) return;
    entry.aborted = request.failure()?.errorText || "unknown transport failure";
    cancellations.push({ id: entry.id, phase, errorText: entry.aborted, expected: entry.expectedAbort === true });
    if (!entry.expectedAbort) fixtureErrors.push({ phase, message: "Unexpected private detail transport failure", errorText: entry.aborted });
  });
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname, method = request.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,PATCH,HEAD,OPTIONS", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const fulfill = (data, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(data) });
    const single = (request.headers().accept || "").includes("pgrst.object"), shape = data => single ? data[0] ?? null : data;
    const equal = key => url.searchParams.get(key)?.replace(/^eq\./, "");
    let entry;
    try {
      reads.push({ phase, pathname, method, query: url.search });
      if (!["GET", "HEAD"].includes(method)) {
        const body = request.postDataJSON(), write = { phase, pathname, method, body, before: structuredClone(row), fulfilled: false }; writes.push(write);
        assert.equal(options.allowSave, true, "Only explicitly scoped save regressions may write"); assert.equal(pathname, "/rest/v1/user_manual_contents"); assert.equal(method, "PATCH"); assert.equal(equal("user_id"), uid); assert.equal(equal("id"), rowId);
        assert.deepEqual(Object.keys(body).sort(), ["status", "watched_episode_count"]); assert.ok(["wishlist", "watching", "completed", "dropped"].includes(body.status)); assert.ok(body.watched_episode_count === null || Number.isInteger(body.watched_episode_count) && body.watched_episode_count >= 0 && body.watched_episode_count <= 9999);
        const wait = patchGate; patchGate = null; if (wait) { wait.entry = write; await wait.promise; activeGates.delete(wait); }
        Object.assign(row, body, { updated_at: "2026-11-27T12:02:00.000Z" }); write.after = structuredClone(row); write.status = 200; await fulfill(shape([structuredClone(row)])); write.fulfilled = true; return;
      }
      if (pathname === "/rest/v1/user_manual_contents") {
        assert.equal(equal("user_id"), uid, "Every private read must use the owner scope");
        const id = equal("id"), scoped = !id || id === row.id ? [structuredClone(row)] : [];
        if (!id) return fulfill(shape(scoped));
        assert.equal(id, row.id);
        const currentMode = detailMode;
        entry = { phase, sequence: reads.length, id, status: currentMode === "fail503" ? 503 : 200, serverSnapshot: structuredClone(row), response: currentMode === "normal" ? structuredClone(scoped[0] ?? null) : null, fulfilled: false }; detailReplies.push(entry); entries.set(request, entry);
        const wait = detailGate; detailGate = null;
        if (wait) { wait.entry = entry; entry.held = true; entry.expectedAbort = wait.expectedAbort; await wait.promise; activeGates.delete(wait); entry.releaseAttempted = true; }
        if (entry.status === 503) await fulfill({ code: "SCN125", message: "합성 작품 조회 실패입니다. 다시 시도해 주세요." }, 503);
        else await fulfill(shape(currentMode === "missing" ? [] : scoped));
        entry.fulfillCompleted = true; entry.fulfilled = !entry.aborted; return;
      }
      if (pathname === "/auth/v1/user") return fulfill(user);
      if (pathname === "/rest/v1/profiles") return fulfill(shape([{ id: uid, search_filters: {}, subscribed_ott_ids: [] }]));
      assert.ok(!pathname.includes("/functions/") && !pathname.includes("/rpc/")); return fulfill(single ? null : []);
    } catch (error) {
      if (closing || entry?.expectedAbort && (entry.aborted || request.failure())) { if (entry) entry.fulfillAfterExpectedAbort = error.message; return; }
      fixtureErrors.push({ phase, pathname, method, message: error.message }); await route.abort().catch(() => {});
    }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000); await page.clock.install({ time: Date.now() });
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (["warning", "error"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  page.on("dialog", async dialog => { dialogs.push({ type: dialog.type(), message: dialog.message() }); fixtureErrors.push({ phase, message: "Unexpected browser dialog" }); await dialog.dismiss(); });
  return { context, page, row, reads, detailReplies, writes, externalUpdates, focusEvidence, cancellations, fixtureErrors, blocked, pageErrors, hydration, dialogs,
    setDetailMode(value) { assert.ok(["normal", "fail503", "missing"].includes(value)); detailMode = value; },
    setPhase(value) { phase = value; },
    holdNextDetail(expectedAbort = false) { assert.equal(detailGate, null); const wait = gate(); wait.expectedAbort = expectedAbort; detailGate = wait; activeGates.add(wait); return wait; },
    holdNextPatch() { assert.equal(patchGate, null); const wait = gate(); patchGate = wait; activeGates.add(wait); return wait; },
    externalUpdate(values) { phase = "external-update"; const before = structuredClone(row); Object.assign(row, values, { updated_at: "2026-11-27T12:01:00.000Z" }); externalUpdates.push({ kind: "Synthetic other local client update, not a remote write", before, after: structuredClone(row) }); },
    externalCount(value) { phase = "external-update"; const before = structuredClone(row); row.watched_episode_count = value; row.updated_at = "2026-11-27T12:01:00.000Z"; externalUpdates.push({ kind: "Synthetic other local client update, not a remote write", before, after: structuredClone(row) }); },
    async staleAndFocusRefetch() {
      const before = detailReplies.length, start = await page.evaluate(() => ({ now: Date.now(), visibility: document.visibilityState })); focusEvidence.push({ phase: "before", ...start });
      await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" }); document.dispatchEvent(new Event("visibilitychange", { bubbles: true })); });
      await page.clock.fastForward(31_000); phase = "stale-focus-refetch";
      await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" }); document.dispatchEvent(new Event("visibilitychange", { bubbles: true })); });
      const end = await page.evaluate(() => ({ now: Date.now(), visibility: document.visibilityState })); focusEvidence.push({ phase: "visible after virtual31s", ...end }); assert.ok(end.now - start.now >= 31_000);
      await eventually(() => detailReplies.length > before && detailReplies.at(-1).fulfilled, "Actual stale/focus must make and finish a new detail GET"); await settle(page);
    },
    async close() { closing = true; for (const wait of activeGates) wait.release(); await context.close(); }
  };
}
function runCase(name, run, options = {}) {
  const profile = profiles.find(item => item.width === (options.width || 390));
  test("125 " + mode + " " + name + " " + profile.width, { timeout: 45000, skip: manualDisabled ? manualSkipReason : false }, async () => {
    const report = { name, ...profile, mode, passed: false, guiOrCaptureUsed: false, operatingRequests: 0, realDatabaseRlsProof: false, clockAndFocus: "Public Playwright Clock and synthetic document visibilitychange, not OS focus or direct Query/hook injection" }; let f;
    try { f = await fixture(profile, options); await run(f, report); if (!options.allowSave) assert.deepEqual(f.writes, []); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); assert.deepEqual(f.dialogs, []); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3000) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, detailReplies: f.detailReplies, writes: f.writes, externalUpdates: f.externalUpdates, focusEvidence: f.focusEvidence, cancellations: f.cancellations, finalStoredRow: f.row, fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "manual-cached125-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}
async function openCachedRecord(f) {
  const p = f.page; await p.goto(base + "/library/manual"); const open = button(p, seed.title + " 기록 열기"); await open.waitFor(); await tap(open);
  await p.waitForURL(url => url.pathname === "/library/manual/" + rowId); await countInput(p).waitFor(); await eventually(() => countInput(p).inputValue().then(value => value === "3"), "Initial record3 must finish before refetch failure"); await settle(p); assert.equal(await button(p, "기록 저장").isDisabled(), true);
}
async function observeNoCachedFailureFeedback(f, report) {
  const p = f.page; report.visibleBodyAfter503 = await p.locator("body").innerText();
  report.visibleRetryButtons = await p.getByRole("button", { name: /다시.*시도|재시도/ }).count();
  report.latestReadFailureFeedbackPresent = /최신.*(?:못|실패)|작품을 불러오지 못했|합성 작품 조회 실패|저장된 (?:기록|값).*표시/.test(report.visibleBodyAfter503);
  assert.equal(report.visibleRetryButtons, 0); assert.equal(report.latestReadFailureFeedbackPresent, false);
  assert.equal(f.detailReplies.length, 2); assert.equal(f.detailReplies[0].status, 200); assert.equal(f.detailReplies[1].status, 503); assert.equal(f.detailReplies[1].response, null); assert.equal(f.detailReplies[1].serverSnapshot.watched_episode_count, 7);
}

if (mode === "baseline") {
runCase("cached clean record silently remains three after its actual focus GET fails", async (f, report) => {
  const p = f.page; await openCachedRecord(f); f.externalCount(7); f.setDetailMode("fail503"); await f.staleAndFocusRefetch();
  await observeNoCachedFailureFeedback(f, report); report.formCountAfter503 = await countInput(p).inputValue(); assert.equal(report.formCountAfter503, "3"); assert.equal(await button(p, "기록 저장").isDisabled(), true); report.staleCachedRecordHasNoFailureNoticeOrManualRetry = true;
});
runCase("cached dirty raw005 survives failed refetch but no failure notice or manual retry is offered", async (f, report) => {
  const p = f.page; await openCachedRecord(f); await countInput(p).fill("005"); await countInput(p).focus(); f.externalCount(7); f.setDetailMode("fail503"); await f.staleAndFocusRefetch();
  await observeNoCachedFailureFeedback(f, report); report.formCountAfter503 = await countInput(p).inputValue(); assert.equal(report.formCountAfter503, "005"); assert.equal(await button(p, "기록 저장").isEnabled(), true); assert.equal(await countInput(p).evaluate(node => node === document.activeElement), true); report.dirtyRawAndFocusPreservedWithoutWrites = true;
});
runCase("a first uncached failure already offers ErrorState retry and loads the record after success", async (f, report) => {
  const p = f.page; await p.goto(base + "/library/manual/" + rowId); await p.getByText("작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor(); await button(p, "다시 시도").waitFor();
  assert.equal(await countInput(p).count(), 0); assert.equal(f.detailReplies.length, 1); assert.equal(f.detailReplies[0].status, 503); report.initialUncachedFailureHasExpectedErrorStateAndRetry = true;
  f.setDetailMode("normal"); await tap(button(p, "다시 시도")); await countInput(p).waitFor(); await eventually(() => countInput(p).inputValue().then(value => value === "3"), "Explicit retry must load the initial existing record"); await settle(p);
  assert.equal(f.detailReplies.length, 2); assert.equal(f.detailReplies[1].status, 200); assert.equal(await button(p, "기록 저장").isDisabled(), true); report.explicitRetryRestoresRecordWithoutWrites = true;
}, { detailMode: "fail503" });
}

const cachedWarning = "최신 기록을 불러오지 못했어요. 이전에 불러온 값과 작성 중인 입력을 유지하고 있어요.";
const retryName = "최신 기록 다시 불러오기", loadingName = "최신 기록 불러오는 중";
async function formCount(f, value) { await eventually(() => countInput(f.page).inputValue().then(actual => actual === value), "Expected draft count " + JSON.stringify(value)); }
async function cachedFailure(f, { dirty = false } = {}) {
  await openCachedRecord(f); if (dirty) { await countInput(f.page).fill("005"); await countInput(f.page).focus(); }
  f.externalCount(7); f.setDetailMode("fail503"); await f.staleAndFocusRefetch();
  await f.page.getByText(cachedWarning, { exact: true }).waitFor(); await formCount(f, dirty ? "005" : "3"); assert.equal(f.detailReplies.at(-1).status, 503);
}
async function assertReadTargetAndLayout(page) {
  const action = button(page, retryName); await action.scrollIntoViewIfNeeded(); const box = await action.boundingBox();
  assert.ok(box && box.width >= 44 && box.height >= 44, "The retry action needs a 44px visible target");
  const size = await page.evaluate(() => ({ viewport: innerWidth, page: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) }));
  assert.ok(size.page <= size.viewport + 1, JSON.stringify(size)); return { target: { width: box.width, height: box.height }, ...size };
}
async function focusSnapshot(page, label) {
  return { phase: label, ...await page.evaluate(() => { const node = document.activeElement; return { tag: node?.tagName, role: node?.getAttribute("role"), name: node?.getAttribute("aria-label"), tabIndex: node?.tabIndex, disabled: node?.getAttribute("aria-disabled"), text: node?.textContent?.slice(0, 130) }; }) };
}
async function explicitSave(f, payload, expectedCount) {
  await tap(button(f.page, "기록 저장")); await eventually(() => f.writes.length === expectedCount && f.writes.at(-1).fulfilled, "The intended explicit PATCH must complete");
  assert.deepEqual(f.writes.at(-1).body, payload); assert.equal(f.writes.at(-1).status, 200); await formCount(f, String(payload.watched_episode_count)); await settle(f.page);
  await eventually(() => button(f.page, "기록 저장").isDisabled(), "The successful ACK must establish a clean baseline");
}

if (mode === "candidate") {
  for (const width of [320, 390, 1440]) runCase("cached dirty failure notice and keyboard retry preserve draft and focus", async (f, report) => {
    const p = f.page; await cachedFailure(f, { dirty: true }); const warning = p.getByText(cachedWarning, { exact: true });
    assert.equal(await warning.getAttribute("aria-live"), "polite"); assert.equal(await countInput(p).evaluate(node => node === document.activeElement), true, "Showing the warning must not steal draft focus");
    report.layout = await assertReadTargetAndLayout(p); f.setDetailMode("normal");
    f.externalUpdate({ status: "completed" });
    const hold = f.holdNextDetail(), before = f.detailReplies.length, retry = button(p, retryName), original = await retry.elementHandle();
    await p.evaluate(() => { window.__scn125FocusEvents = []; const describe = node => ({ tag: node?.tagName, name: node?.getAttribute?.("aria-label"), role: node?.getAttribute?.("role") }); document.addEventListener("focusin", event => window.__scn125FocusEvents.push({ type: "focusin", target: describe(event.target), related: describe(event.relatedTarget) })); document.addEventListener("focusout", event => window.__scn125FocusEvents.push({ type: "focusout", target: describe(event.target), related: describe(event.relatedTarget) })); });
    await retry.focus(); report.focusStages = [await focusSnapshot(p, "before Enter")]; await p.keyboard.press("Enter"); await eventually(() => hold.entry, "Keyboard retry must start the held detail GET"); await button(p, loadingName).waitFor(); report.focusStages.push(await focusSnapshot(p, "held GET loading"));
    assert.equal(f.detailReplies.length, before + 1); assert.equal(await button(p, loadingName).isDisabled(), false, "Reading keeps its native button focusable");
    assert.equal(await button(p, loadingName).getAttribute("aria-busy"), "true");
    await p.keyboard.press("Enter"); await settle(p); assert.equal(f.detailReplies.length, before + 1, "Enter again during the same read must not start another GET");
    assert.equal(await countInput(p).isEditable(), true, "A read must not disable form editing");
    if (width === 390) { await countInput(p).focus(); report.userMovedFocusDuringRead = true; }
    hold.release(); await eventually(() => f.detailReplies.at(-1).fulfilled, "Held successful manual read must finish"); await eventually(() => warning.count().then(value => value === 0), "Success must remove only the read failure warning");
    await button(p, retryName).waitFor(); await settle(p); await formCount(f, "005"); assert.equal(await button(p, "완료").getAttribute("aria-pressed"), "true");
    report.focusStages.push(await focusSnapshot(p, "after success")); report.focusEvents = await p.evaluate(() => window.__scn125FocusEvents);
    assert.equal(await button(p, retryName).evaluate((node, previous) => node === previous, original), true, "Retry must keep the same DOM control after success");
    assert.equal(await (width === 390 ? countInput(p) : button(p, retryName)).evaluate(node => node === document.activeElement), true, "Successful read must preserve the user's current focus");
    assert.equal(f.detailReplies.length, 3); assert.deepEqual(f.writes, []); report.singleManualReadAndNoAutomaticSave = true;
  }, { width });

  runCase("repeated read failure deduplicates same-turn clicks and works with a synthetic offline flag", async (f, report) => {
    const p = f.page; await cachedFailure(f); const hold = f.holdNextDetail();
    await p.evaluate(() => { Object.defineProperty(navigator, "onLine", { configurable: true, get: () => false }); dispatchEvent(new Event("offline")); });
    const before = f.detailReplies.length;
    await button(p, retryName).evaluate(node => { node.click(); node.click(); node.click(); });
    await eventually(() => hold.entry, "Explicit read must run even with synthetic offline state"); await button(p, loadingName).waitFor(); await settle(p);
    assert.equal(f.detailReplies.length, before + 1, "Three same-turn clicks must share one active GET"); assert.equal(await button(p, loadingName).isDisabled(), false); assert.equal(await button(p, loadingName).getAttribute("aria-busy"), "true");
    await button(p, loadingName).evaluate(node => { node.click(); node.click(); }); await settle(p); assert.equal(f.detailReplies.length, before + 1, "Loading guard must reject further pointer clicks without native disabling"); hold.release();
    await eventually(() => f.detailReplies.at(-1).fulfilled, "The second503 must return"); await button(p, retryName).waitFor(); await p.getByText(cachedWarning, { exact: true }).waitFor(); await formCount(f, "3");
    await p.evaluate(() => { Object.defineProperty(navigator, "onLine", { configurable: true, get: () => true }); dispatchEvent(new Event("online")); });
    // No clock advance: the failed query is manually retried, not a new stale focus refetch.
    f.setDetailMode("normal"); await tap(button(p, retryName)); await formCount(f, "7"); await eventually(() => p.getByText(cachedWarning, { exact: true }).count().then(n => n === 0), "Final explicit success removes warning");
    assert.equal(f.detailReplies.length, 4); assert.deepEqual(f.detailReplies.map(v => v.status), [200, 503, 503, 200]); assert.deepEqual(f.writes, []);
    report.sameTurnClickCount = 3; report.oneGetWhileHeld = true; report.offlineScope = "Synthetic navigator.onLine flag and browser event only; no physical radio or OS network changes";
  });

  runCase("uncached first failure still uses its existing ErrorState retry", async (f, report) => {
    const p = f.page; await p.goto(base + "/library/manual/" + rowId); await p.getByText("작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor();
    assert.equal(await countInput(p).count(), 0); assert.equal(await button(p, retryName).count(), 0); f.setDetailMode("normal"); await tap(button(p, "다시 시도")); await formCount(f, "3");
    await button(p, retryName).waitFor(); assert.deepEqual(f.detailReplies.map(v => v.status), [503, 200]); assert.deepEqual(f.writes, []); report.initialFailureContractPreserved = true;
  }, { detailMode: "fail503" });

  runCase("clean cached failure retries to seven then status-only PATCH preserves seven", async (f, report) => {
    const p = f.page; await cachedFailure(f); f.setDetailMode("normal"); await tap(button(p, retryName)); await formCount(f, "7"); await settle(p); assert.equal(await button(p, "기록 저장").isDisabled(), true);
    await tap(button(p, "완료")); await explicitSave(f, { status: "completed", watched_episode_count: 7 }, 1); await p.reload(); await formCount(f, "7");
    assert.equal(await button(p, "완료").getAttribute("aria-pressed"), "true"); assert.equal(f.writes.length, 1); report.manualReadReuses124CleanFieldContract = true;
  }, { allowSave: true });

  runCase("busy save blocks manual read and a later held read cannot undo a new ACK", async (f, report) => {
    const p = f.page; await openCachedRecord(f); await countInput(p).fill("9"); const saveHold = f.holdNextPatch();
    const readCount = f.detailReplies.length;
    // Invoke actual rendered click handlers in one browser task to exercise the synchronous save lock.
    await p.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('[role="button"]'));
      buttons.find(node => node.getAttribute("aria-label") === "기록 저장").click();
      const retry = buttons.find(node => node.getAttribute("aria-label") === "최신 기록 다시 불러오기"); retry.click(); retry.click();
    });
    await eventually(() => saveHold.entry, "The explicit save must be held"); await button(p, "저장 중").waitFor(); assert.equal(await button(p, retryName).isDisabled(), true); await settle(p);
    assert.equal(f.detailReplies.length, readCount, "The sync save lock and busy UI must both prevent manual reads"); saveHold.release();
    await eventually(() => f.writes.length === 1 && f.writes[0].fulfilled, "First ACK9 must finish"); await formCount(f, "9"); await settle(p);
    f.externalCount(7); const oldGet = f.holdNextDetail(true); await tap(button(p, retryName)); await eventually(() => oldGet.entry, "The old read snapshot7 must be held"); assert.equal(oldGet.entry.response.watched_episode_count, 7);
    await countInput(p).fill("11"); await explicitSave(f, { status: "watching", watched_episode_count: 11 }, 2);
    await eventually(() => f.cancellations.some(item => item.expected && item.errorText === "net::ERR_ABORTED"), "The prior exact detail GET must be canceled before publishing ACK11");
    oldGet.release(); await settle(p); await formCount(f, "11"); assert.equal(f.row.watched_episode_count, 11); assert.equal(f.writes.length, 2); await p.reload(); await formCount(f, "11");
    report.synchronousBusyReadGuard = true; report.sameDetailAbortAndACKPreserved = true; report.otherQueryCancellation = "The unchanged exact owner:id hook restriction uses source and prior124 evidence, not an independent concurrent-key UI claim";
  }, { allowSave: true });

  runCase("a successful null read keeps the existing not-found state separate from read failure", async (f, report) => {
    const p = f.page; await cachedFailure(f); f.setDetailMode("missing"); await tap(button(p, retryName)); await p.getByText("작품을 찾을 수 없어요", { exact: true }).waitFor();
    assert.equal(f.detailReplies.at(-1).status, 200); assert.equal(f.detailReplies.at(-1).response, null); assert.equal(await countInput(p).count(), 0); assert.equal(await p.getByText(cachedWarning, { exact: true }).count(), 0);
    assert.equal(await button(p, "다시 시도").count(), 0); assert.deepEqual(f.writes, []); report.successfulNullIsNotANetworkError = true;
  });
}
