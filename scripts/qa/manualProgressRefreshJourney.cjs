// SCN124 existing private progress refresh diagnosis, not registration/search/deletion QA.
// Real browser Query stale/focus path: Playwright Clock + document visibilitychange.
// No Query cache injection, forced hook call, GUI/OS focus, capture, real services or data.
/* global __dirname */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set an immutable synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const configPath = path.resolve(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.join(__dirname, "../../vercel.json"));
const routeConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
const manualRewrite = routeConfig.rewrites.find(rule => rule.source.startsWith("/library/manual/:id("));
assert.ok(manualRewrite && manualRewrite.destination === "/library/manual/[id]");
const pattern = manualRewrite.source.match(/^\/library\/manual\/:id\(([^()]+)\)$/); assert.ok(pattern);
const manualRoute = new RegExp("^library/manual/(?:" + pattern[1] + ")$"); assert.equal(manualRoute.test("library/manual/new"), false);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-manual124-ui-")));
const reports = [], api = "https://fixture.invalid";
const mode = process.env.SCENENOTE_MANUAL_REFRESH_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode), "Choose baseline or candidate mode explicitly");
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
let server, browser, base;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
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
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "manual-refresh124-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const uid = "10000000-0000-4000-8000-000000124001", rowId = "70000000-0000-4000-8000-000000124001";
const user = { id: uid, email: "manual124@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-manual124", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const seed = { id: rowId, user_id: uid, title: "124 다른 로컬 갱신 합성 작품", category: "anime", edition: "", status: "watching", watched_episode_count: 3, created_at: "2026-11-27T12:00:00.000Z", updated_at: "2026-11-27T12:00:00.000Z" };
const button = (page, name) => page.getByRole("button", { name, exact: true });
const countInput = page => page.getByRole("textbox", { name: "누적 시청 회차 수", exact: true });
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message, timeoutMs = 8000) { const until = Date.now() + timeoutMs; while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); } assert.fail(message); }

const rowAction = item => item.title + (item.edition ? " (" + item.edition + ")" : "") + " 기록 열기";
const statusLabels = { wishlist: "보고 싶음", watching: "보는 중", completed: "완료", dropped: "보류" };
const rawCount = value => value === null ? "" : String(value);
function gate() { let release; const promise = new Promise(resolve => { release = resolve; }); return { promise, release }; }

async function fixture(profile, options = {}) {
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500, isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const rows = structuredClone(options.rows || [{ ...seed, ...options.seed }]), row = rows[0];
  const reads = [], detailReplies = [], listReplies = [], patches = [], externalUpdates = [], focusEvidence = [], cancellations = [], fixtureErrors = [], blocked = [], pageErrors = [], hydration = [], dialogs = [];
  const entries = new Map(), activeGates = new Set(), getGates = new Map();
  let phase = "initial", closing = false, patchGate = null, patchMode = "normal", plannedDialog = null, allowedDialogs = 0;
  await context.addInitScript(value => { localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); }, session);
  context.on("requestfailed", request => {
    const entry = entries.get(request); if (!entry || closing) return;
    entry.aborted = request.failure()?.errorText || "unknown failure";
    cancellations.push({ phase, kind: entry.kind, id: entry.id, expected: entry.expectedAbort === true, errorText: entry.aborted });
    if (!entry.expectedAbort) fixtureErrors.push({ phase, message: "Unexpected private GET transport failure", id: entry.id, errorText: entry.aborted });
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
      const body = method === "PATCH" ? request.postDataJSON() : undefined;
      reads.push({ phase, pathname, method, query: url.search, ...(body ? { body } : {}) });
      if (pathname === "/rest/v1/user_manual_contents") {
        assert.equal(equal("user_id"), uid, "Every private request must use its owner scope");
        const id = equal("id"), scoped = rows.filter(item => !id || item.id === id).map(item => structuredClone(item));
        if (["GET", "HEAD"].includes(method)) {
          entry = { phase, sequence: reads.length, kind: id ? "detail" : "list", id: id || null, returnedCount: id ? scoped[0]?.watched_episode_count ?? null : undefined, returnedStatus: id ? scoped[0]?.status ?? null : undefined, response: structuredClone(id ? scoped[0] ?? null : scoped), delivered: false };
          (id ? detailReplies : listReplies).push(entry); entries.set(request, entry);
          const queued = getGates.get(entry.kind);
          if (queued) {
            getGates.delete(entry.kind); entry.held = true; entry.expectedAbort = queued.expectedAbort; queued.entry = entry; queued.request = request;
            await queued.promise; activeGates.delete(queued); entry.releaseAttempted = true;
          }
          await fulfill(shape(scoped)); entry.delivered = true; return;
        }
        assert.equal(method, "PATCH", "No registration, deletion or other method is allowed");
        const target = rows.find(item => item.id === id); assert.ok(target, "Only a preexisting owned row can be updated");
        assert.deepEqual(Object.keys(body).sort(), ["status", "watched_episode_count"]);
        assert.ok(["wishlist", "watching", "completed", "dropped"].includes(body.status));
        assert.ok(body.watched_episode_count === null || Number.isInteger(body.watched_episode_count) && body.watched_episode_count >= 0 && body.watched_episode_count <= 9999);
        const before = structuredClone(target), thisMode = patchMode, wait = patchGate;
        patchGate = null;
        const patch = { phase, id, user_id: uid, payload: body, before, mode: thisMode, delivered: false }; patches.push(patch);
        if (wait) { wait.entry = patch; await wait.promise; activeGates.delete(wait); }
        if (thisMode === "fail503") { patch.status = 503; await fulfill({ code: "SCN124", message: "합성 기록 저장 실패입니다. 다시 시도해 주세요." }, 503); patch.delivered = true; return; }
        Object.assign(target, body, { updated_at: "2026-11-27T12:02:00.000Z" }); patch.after = structuredClone(target); patch.status = 200;
        await fulfill(shape([structuredClone(target)])); patch.delivered = true; return;
      }
      assert.ok(["GET", "HEAD"].includes(method), "No registration/deletion/pin or unrelated write is expected: " + pathname);
      if (pathname === "/auth/v1/user") return fulfill(user);
      if (pathname === "/rest/v1/profiles") return fulfill(shape([{ id: uid, search_filters: {}, subscribed_ott_ids: [] }]));
      assert.ok(!pathname.includes("/functions/") && !pathname.includes("/rpc/")); return fulfill(single ? null : []);
    } catch (error) {
      if (closing || entry?.expectedAbort && (entry.aborted || request.failure())) { if (entry) entry.fulfillAfterExpectedAbort = error.message; return; }
      fixtureErrors.push({ phase, pathname, method, message: error.message }); await route.abort().catch(() => {});
    }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  assert.ok(page.clock && typeof page.clock.install === "function", "The installed Playwright must support its public Clock API");
  await page.clock.install({ time: Date.now() });
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (["warning", "error"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  page.on("dialog", async dialog => {
    const decision = plannedDialog; plannedDialog = null;
    dialogs.push({ type: dialog.type(), message: dialog.message(), decision });
    if (!decision) fixtureErrors.push({ phase, pathname: new URL(page.url()).pathname, message: "Unexpected browser dialog" });
    if (decision === "accept") await dialog.accept(); else await dialog.dismiss();
  });
  const recordFocus = async label => focusEvidence.push({ phase: label, ...(await page.evaluate(() => ({ now: Date.now(), visibility: document.visibilityState }))) });
  const f = { context, page, row, rows, reads, detailReplies, listReplies, patches, externalUpdates, focusEvidence, cancellations, fixtureErrors, blocked, pageErrors, hydration, dialogs,
    externalUpdate(values, target = row) { phase = "external-update"; const before = structuredClone(target); Object.assign(target, values, { updated_at: "2026-11-27T12:01:00.000Z" }); externalUpdates.push({ kind: "Synthetic other local client update, not a remote write", before, after: structuredClone(target) }); },
    externalCount(value) { f.externalUpdate({ watched_episode_count: value }); },
    async prepareStaleHidden() {
      const start = await page.evaluate(() => Date.now()); await recordFocus("before");
      await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" }); document.dispatchEvent(new Event("visibilitychange", { bubbles: true })); });
      await recordFocus("hidden"); await page.clock.fastForward(31_000); await recordFocus("after virtual 31 seconds");
      assert.ok(await page.evaluate(() => Date.now()) - start >= 31_000);
    },
    async revealAndRefetch({ held = false } = {}) {
      const beforeReplies = detailReplies.length; phase = "stale-focus-refetch";
      await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" }); document.dispatchEvent(new Event("visibilitychange", { bubbles: true })); }); await recordFocus("visible");
      await eventually(() => detailReplies.slice(beforeReplies).some(reply => held ? reply.held : reply.delivered), "Actual stale/focus must start a new detail GET" + (held ? " held by the fixture" : " and deliver its response"));
      if (!held) await settle(page);
    },
    async staleAndFocusRefetch(options) { await f.prepareStaleHidden(); await f.revealAndRefetch(options); },
    holdNextGet(kind, expectedAbort = false) { assert.ok(["list", "detail"].includes(kind)); const value = gate(); value.expectedAbort = expectedAbort; activeGates.add(value); getGates.set(kind, value); return value; },
    holdNextPatch(value = "normal") { patchMode = value; const wait = gate(); activeGates.add(wait); patchGate = wait; return wait; },
    setPatchMode(value) { assert.ok(["normal", "fail503"].includes(value)); patchMode = value; },
    setPhase(value) { phase = value; },
    async confirmNavigation(locator, decision) { plannedDialog = decision; allowedDialogs++; const before = dialogs.length; await tap(locator); await eventually(() => dialogs.length > before, "Explicit dirty-form navigation needs a confirmation"); },
    allowedDialogs() { return allowedDialogs; },
    async close() { closing = true; for (const wait of activeGates) wait.release(); await context.close(); }
  };
  return f;
}

function runCase(name, width, run, options = {}) {
  test("124 " + mode + " " + name + " " + width, { timeout: 60000 }, async () => {
    const profile = profiles.find(item => item.width === width);
    const report = { name, ...profile, mode, kind: mode === "baseline" ? "Existing behavior diagnosis" : "Changed boundary acceptance", passed: false, guiOrCaptureUsed: false, operatingRequests: 0, realDatabaseRlsProof: false, serverCompareAndSwap: false, clockAndFocus: "Public Playwright Clock and synthetic document visibilitychange; no OS window focus or direct Query cache/hook access" }; let f;
    try { f = await fixture(profile, options); await run(f, report); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); assert.equal(f.dialogs.length, f.allowedDialogs()); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3000) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, detailReplies: f.detailReplies, listReplies: f.listReplies, patches: f.patches, externalUpdates: f.externalUpdates, focusEvidence: f.focusEvidence, cancellations: f.cancellations, finalStoredRows: f.rows, fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "manual-refresh124-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}

async function formValue(f, value) { await eventually(() => countInput(f.page).inputValue().then(actual => actual === value), "Expected current form count " + JSON.stringify(value)); }
async function selectedStatus(f, status) { await eventually(() => button(f.page, statusLabels[status]).getAttribute("aria-pressed").then(value => value === "true"), "Expected status " + status); }
async function cleanForm(f) { await eventually(() => button(f.page, "기록 저장").isDisabled(), "A confirmed source/ACK with no draft edits must be clean"); }
async function openExistingRecord(f, item = f.row) {
  const p = f.page; await p.goto(base + "/library/manual"); const open = button(p, rowAction(item)); await open.waitFor(); await tap(open);
  await p.waitForURL(url => url.pathname === "/library/manual/" + item.id); await countInput(p).waitFor(); await formValue(f, rawCount(item.watched_episode_count)); await selectedStatus(f, item.status); await settle(p); await cleanForm(f);
}
async function explicitSave(f, expected, requestCount) {
  const p = f.page; await tap(button(p, "기록 저장"));
  await eventually(() => f.patches.length === requestCount && f.patches.at(-1).delivered, "Exactly one intended PATCH must receive its response");
  assert.deepEqual(f.patches.at(-1).payload, expected); assert.equal(f.patches.at(-1).status, 200);
  await formValue(f, rawCount(expected.watched_episode_count)); await selectedStatus(f, expected.status); await cleanForm(f);
}
async function noOverflow(page) { const sizes = await page.evaluate(() => ({ viewport: innerWidth, page: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) })); assert.ok(sizes.page <= sizes.viewport + 1, JSON.stringify(sizes)); return sizes; }

if (mode === "baseline") {
  runCase("a clean form keeps stale count after a real focus GET and status-only save overwrites the newer count", 390, async (f, report) => {
    const p = f.page; await openExistingRecord(f); f.externalCount(7); await f.staleAndFocusRefetch();
    assert.equal(f.detailReplies.at(-1).returnedCount, 7); report.formCountAfterGetSeven = await countInput(p).inputValue(); assert.equal(report.formCountAfterGetSeven, "3"); assert.equal(await button(p, "기록 저장").isDisabled(), true); assert.deepEqual(f.patches, []);
    await tap(button(p, "완료")); f.setPhase("explicit status-only save"); await tap(button(p, "기록 저장")); await eventually(() => f.patches.length === 1 && f.row.status === "completed", "One explicit status change must finish");
    assert.deepEqual(f.patches[0].payload, { status: "completed", watched_episode_count: 3 }); assert.equal(f.patches[0].before.watched_episode_count, 7); assert.equal(f.row.watched_episode_count, 3); report.cleanRefetchWasNotRebased = true; report.newerServerCountWasOverwrittenByStatusOnlySave = true;
  });
  runCase("a dirty count draft survives the same actual stale-focus refetch without an automatic write", 390, async (f, report) => {
    const p = f.page; await openExistingRecord(f); await countInput(p).fill("5"); assert.equal(await button(p, "기록 저장").isEnabled(), true); f.externalCount(7); await f.staleAndFocusRefetch();
    assert.equal(f.detailReplies.at(-1).returnedCount, 7); report.formCountAfterGetSeven = await countInput(p).inputValue(); assert.equal(report.formCountAfterGetSeven, "5"); assert.equal(f.row.watched_episode_count, 7); assert.deepEqual(f.patches, []); report.dirtyCountDraftWasPreserved = true; report.editAndRefetchDidNotWrite = true;
  });
} else {
  for (const width of [320, 390, 1440]) runCase("clean refetch updates the form before status-only save and list reload", width, async (f, report) => {
    const p = f.page; await openExistingRecord(f); await countInput(p).focus(); f.externalCount(7); await f.staleAndFocusRefetch();
    assert.equal(f.detailReplies.at(-1).returnedCount, 7); await formValue(f, "7"); await cleanForm(f); assert.deepEqual(f.patches, []);
    assert.equal(await countInput(p).evaluate(node => node === document.activeElement), true, "Refetch must preserve the active input");
    await tap(button(p, "완료")); f.setPhase("explicit status-only save"); await explicitSave(f, { status: "completed", watched_episode_count: 7 }, 1); report.layout = await noOverflow(p);
    await tap(button(p, "직접 등록 작품 목록")); await p.waitForURL(url => url.pathname === "/library/manual");
    const search = p.getByRole("textbox", { name: "직접 등록 작품 검색", exact: true }); await search.waitFor();
    await search.fill(f.row.title); await button(p, rowAction(f.row)).waitFor(); await search.fill(f.row.edition); await button(p, rowAction(f.row)).waitFor();
    await button(p, rowAction(f.row)).locator("..").getByText("누적 7회차 시청", { exact: true }).waitFor(); await tap(button(p, rowAction(f.row))); await formValue(f, "7"); await selectedStatus(f, "completed"); await cleanForm(f);
    await p.reload(); await formValue(f, "7"); await selectedStatus(f, "completed"); await cleanForm(f); assert.equal(f.patches.length, 1); assert.deepEqual(f.dialogs, []); report.actualRefetchSevenAndSinglePatchSeven = true;
  }, { seed: { edition: "합성 확인판" } });

  runCase("dirty leading-zero count is preserved while the clean status rebases", 390, async (f, report) => {
    const p = f.page; await openExistingRecord(f); await countInput(p).fill("005"); await countInput(p).focus();
    f.externalUpdate({ status: "completed", watched_episode_count: 7 }); await f.staleAndFocusRefetch(); await formValue(f, "005"); await selectedStatus(f, "completed");
    assert.equal(await countInput(p).evaluate(node => node === document.activeElement), true); assert.deepEqual(f.patches, []);
    await explicitSave(f, { status: "completed", watched_episode_count: 5 }, 1); await p.reload(); await formValue(f, "5"); await cleanForm(f); report.rawDraftPreservedUntilExplicitCanonicalSave = true;
  });

  runCase("null and zero stay distinct and a dirty blank survives a newer source", 390, async (f, report) => {
    const p = f.page; await openExistingRecord(f); f.externalCount(0); await f.staleAndFocusRefetch(); await formValue(f, "0"); await cleanForm(f);
    await countInput(p).fill(""); assert.equal(await button(p, "기록 저장").isEnabled(), true); f.externalCount(7); await f.staleAndFocusRefetch(); await formValue(f, "");
    assert.equal(await button(p, "기록 저장").isEnabled(), true); assert.equal(f.row.watched_episode_count, 7); assert.deepEqual(f.patches, []);
    await explicitSave(f, { status: "watching", watched_episode_count: null }, 1); await p.reload(); await formValue(f, ""); await cleanForm(f); assert.equal(f.row.watched_episode_count, null); report.nullZeroAndExplicitBlankMeaningPreserved = true;
  }, { seed: { watched_episode_count: null } });

  runCase("the pending old detail GET is canceled before ACK publication and cannot undo count nine", 390, async (f, report) => {
    const p = f.page; await openExistingRecord(f); f.externalCount(7); const wait = f.holdNextGet("detail", true); await f.staleAndFocusRefetch({ held: true });
    assert.equal(wait.entry.returnedCount, 7); await countInput(p).fill("9"); await explicitSave(f, { status: "watching", watched_episode_count: 9 }, 1);
    await eventually(() => f.cancellations.some(item => item.kind === "detail" && item.id === rowId && item.expected), "The old same-detail HTTP request must actually be aborted before it can replace the ACK");
    wait.release(); await eventually(() => wait.entry.releaseAttempted === true, "Attempt delivery of the originally captured old GET after ACK"); await settle(p); await formValue(f, "9"); await cleanForm(f); assert.equal(f.row.watched_episode_count, 9); assert.equal(f.patches.length, 1);
    report.sameDetailCancellationObserved = true; report.otherQueryCancellationScope = "Exact owner/id query restriction is source-reviewed; this test does not misattribute normal list invalidation cancellation to that restriction";
    await p.reload(); await formValue(f, "9"); await cleanForm(f);
  });

  runCase("a new source is deferred while PATCH is busy then rebased after failure without losing the dirty count", 390, async (f, report) => {
    const p = f.page; await openExistingRecord(f); await countInput(p).fill("9");
    // Advance the stale clock BEFORE the pending save, avoiding any synthetic save-deadline timeout.
    await f.prepareStaleHidden(); const wait = f.holdNextPatch("fail503"); await tap(button(p, "기록 저장"));
    await eventually(() => f.patches.length === 1 && wait.entry, "The first explicit PATCH must be held"); await button(p, "저장 중").waitFor();
    f.externalUpdate({ status: "completed", watched_episode_count: 7 }); await f.revealAndRefetch(); await formValue(f, "9"); await selectedStatus(f, "watching");
    assert.equal(await countInput(p).isEditable(), false); report.busyDraftAndCleanStatusDeferred = true;
    wait.release(); await p.getByText("기록을 저장하지 못했어요. 입력은 유지했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor(); await formValue(f, "9"); await selectedStatus(f, "completed");
    assert.equal(f.row.watched_episode_count, 7); assert.equal(f.patches[0].status, 503); f.setPatchMode("normal");
    await explicitSave(f, { status: "completed", watched_episode_count: 9 }, 2); assert.equal(f.patches.filter(item => item.status === 200).length, 1); report.failedRequestThenSingleSuccessfulRetry = true;
    await p.reload(); await formValue(f, "9"); await selectedStatus(f, "completed"); await cleanForm(f);
  });

  runCase("discarding one ID draft does not leak it into another existing private record", 390, async (f, report) => {
    const p = f.page, other = f.rows[1]; await openExistingRecord(f); await countInput(p).fill("005");
    await f.confirmNavigation(button(p, "직접 등록 작품 목록"), "dismiss"); await formValue(f, "005"); assert.equal(new URL(p.url()).pathname, "/library/manual/" + rowId); assert.deepEqual(f.patches, []);
    await f.confirmNavigation(button(p, "직접 등록 작품 목록"), "accept"); await p.waitForURL(url => url.pathname === "/library/manual"); await tap(button(p, rowAction(other)));
    await p.waitForURL(url => url.pathname === "/library/manual/" + other.id); await formValue(f, "20"); await selectedStatus(f, "wishlist"); await cleanForm(f);
    await tap(button(p, "직접 등록 작품 목록")); await p.waitForURL(url => url.pathname === "/library/manual"); await tap(button(p, rowAction(f.row))); await formValue(f, "3"); await selectedStatus(f, "watching"); await cleanForm(f); assert.deepEqual(f.patches, []);
    report.actualIdRemountAndDiscardBoundaries = true; report.accountBoundary = "Account isolation uses unchanged owner:id remount and owner-guard contracts plus existing117 evidence; no new account test is claimed";
  }, { rows: [seed, { ...seed, id: "70000000-0000-4000-8000-000000124002", title: "124 다른 ID 보존 작품", edition: "별도판", watched_episode_count: 20, status: "wishlist" }] });
}
