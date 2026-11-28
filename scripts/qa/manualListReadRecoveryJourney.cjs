// SCN126 cached list read recovery diagnosis; synthetic existing records only.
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
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-manual-list126-ui-")));
const reports = [], api = "https://fixture.invalid";
const mode = process.env.SCENENOTE_MANUAL_LIST_READ_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode), "Choose baseline or candidate explicitly");
const returnDiagnostic = process.env.SCENENOTE_MANUAL_LIST_DIAGNOSTIC === "header-return";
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
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "manual-list126-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const uid = "10000000-0000-4000-8000-000000126001";
const user = { id: uid, email: "manual126@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-manual126", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const userB = { ...user, id: "10000000-0000-4000-8000-000000126002", email: "manual126-b@example.invalid" };
const sessionFor = actor => ({ ...session, access_token: actor.id === userB.id ? "synthetic-manual126-b" : session.access_token, user: actor });
const query = "검색어 보존과 스크롤 상태";
const seeds = Array.from({ length: 90 }, (_, index) => ({ id: "70000000-0000-4000-8000-" + String(126000 + index).padStart(12, "0"), user_id: uid, title: `126 아주 긴 한국어 목록 검증 작품 ${String(index).padStart(3, "0")} 검색어 보존과 스크롤 상태를 확인하는 합성 제목`, category: index % 2 ? "anime" : "drama", edition: "합성 2026년판", status: "watching", watched_episode_count: index, created_at: new Date(Date.UTC(2026, 10, 27, 12, 0, 0) - index * 1000).toISOString(), updated_at: "2026-11-27T12:00:00.000Z" }));
const button = (page, name) => page.getByRole("button", { name, exact: true });
const searchInput = page => page.getByRole("textbox", { name: "직접 등록 작품 검색", exact: true });
const rowAction = row => row.title + (row.edition ? ` (${row.edition})` : "") + " 기록 열기";
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message, timeoutMs = 8000) { const until = Date.now() + timeoutMs; while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); } assert.fail(message); }
function gate() { let release; const promise = new Promise(resolve => { release = resolve; }); return { promise, release }; }

async function fixture(profile, options = {}) {
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500, isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const rows = structuredClone(options.rows || seeds), reads = [], listReplies = [], detailReplies = [], writes = [], externalUpdates = [], focusEvidence = [], cancellations = [], fixtureErrors = [], blocked = [], pageErrors = [], hydration = [], dialogs = [];
  let phase = "initial", listMode = options.listMode || "normal", listGate = null, closing = false;
  const activeGates = new Set(), requests = new Map();
  await context.addInitScript(value => { const key = "qa126-selected-auth"; if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(key)); }, session);
  context.on("requestfailed", request => { const entry = requests.get(request); if (!entry || closing) return; entry.aborted = request.failure()?.errorText || "unknown transport failure"; cancellations.push({ phase, owner: entry.owner, errorText: entry.aborted, expected: entry.expectedAbort === true }); if (!entry.expectedAbort) fixtureErrors.push({ phase, message: "Unexpected list transport failure", errorText: entry.aborted }); });
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname, method = request.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,OPTIONS", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const fulfill = (data, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(data) });
    const single = (request.headers().accept || "").includes("pgrst.object"), shape = data => single ? data[0] ?? null : data;
    const equal = key => url.searchParams.get(key)?.replace(/^eq\./, "");
    let entry;
    try {
      const auth = request.headers().authorization; assert.ok(["Bearer synthetic-manual126", "Bearer synthetic-manual126-b"].includes(auth), "Only synthetic fixture sessions are allowed"); const actor = auth === "Bearer synthetic-manual126-b" ? userB : user;
      reads.push({ phase, pathname, method, query: url.search, actor: actor.id });
      if (!["GET", "HEAD"].includes(method)) { writes.push({ pathname, method }); assert.fail("All writes, including saves/registrations/deletion, are forbidden in this list QA"); }
      if (pathname === "/rest/v1/user_manual_contents") {
        assert.equal(equal("user_id"), actor.id, "Every private GET must use the request session's owner scope"); const id = equal("id");
        if (id) { const scoped = rows.filter(row => row.user_id === actor.id && row.id === id); const entry = { phase, owner: actor.id, id, status: 200, response: structuredClone(scoped[0] || null) }; detailReplies.push(entry); return fulfill(shape(scoped)); }
        assert.equal(url.searchParams.get("order"), "created_at.desc,id.asc");
        const offset = Number(url.searchParams.get("offset") || 0), limit = Number(url.searchParams.get("limit") || 500);
        const sorted = rows.filter(row => row.user_id === actor.id).sort((a, b) => b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id)).slice(offset, offset + limit);
        entry = { phase, owner: actor.id, sequence: listReplies.length + 1, status: listMode === "fail503" ? 503 : 200, serverCount: sorted.length, responseIds: listMode === "normal" ? sorted.map(row => row.id) : null, fulfilled: false }; listReplies.push(entry); requests.set(request, entry);
        const hold = listGate; listGate = null; if (hold) { hold.entry = entry; entry.held = true; entry.expectedAbort = hold.expectedAbort; await hold.promise; activeGates.delete(hold); entry.releaseAttempted = true; }
        if (entry.status === 503) await fulfill({ code: "SCN126", message: "합성 목록 조회 실패입니다. 다시 시도해 주세요." }, 503); else await fulfill(sorted);
        entry.fulfillCompleted = true; entry.fulfilled = !entry.aborted; return;
      }
      if (pathname === "/auth/v1/user") return fulfill(actor);
      if (pathname === "/rest/v1/profiles") return fulfill(shape([{ id: actor.id, search_filters: {}, subscribed_ott_ids: [] }]));
      assert.fail("Unexpected read outside the narrowly scoped list fixture: " + pathname);
    } catch (error) { if (closing || entry?.expectedAbort && (entry.aborted || request.failure())) { if (entry) entry.fulfillAfterExpectedAbort = error.message; return; } fixtureErrors.push({ phase, pathname, method, message: error.message }); await route.abort().catch(() => {}); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000); await page.clock.install({ time: Date.now() });
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (["warning", "error"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  page.on("dialog", async dialog => { dialogs.push({ type: dialog.type(), message: dialog.message() }); fixtureErrors.push({ phase, message: "Unexpected browser dialog" }); await dialog.dismiss(); });
  const f = { context, page, rows, reads, listReplies, detailReplies, writes, externalUpdates, focusEvidence, cancellations, fixtureErrors, blocked, pageErrors, hydration, dialogs,
    setListMode(value) { assert.ok(["normal", "fail503"].includes(value)); listMode = value; },
    holdNextList(expectedAbort = false) { assert.equal(listGate, null); const hold = gate(); hold.expectedAbort = expectedAbort; listGate = hold; activeGates.add(hold); return hold; },
    replaceRows(values) { rows.splice(0, rows.length, ...structuredClone(values)); externalUpdates.push({ kind: "Synthetic server replacement, no API write", finalCount: rows.length }); },
    async switchAccount(actor = userB) { await page.evaluate(value => { localStorage.setItem("qa126-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, sessionFor(actor)); },
    prependSyntheticRow() { phase = "synthetic-prepend"; const row = { ...seeds[0], id: "70000000-0000-4000-8000-000000126999", title: "126 새로 추가된 합성 작품 검색어 보존과 스크롤 상태", created_at: "2026-11-27T12:03:00.000Z" }; rows.unshift(row); externalUpdates.push({ kind: "Synthetic server state only, no client API write", id: row.id, finalCount: rows.length }); },
    async staleAndFocusRefetch() {
      const before = listReplies.length, start = await page.evaluate(() => ({ now: Date.now(), visibility: document.visibilityState })); focusEvidence.push({ phase: "before", ...start });
      await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" }); document.dispatchEvent(new Event("visibilitychange", { bubbles: true })); });
      await page.clock.fastForward(31_000); phase = "stale-focus-refetch";
      await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" }); document.dispatchEvent(new Event("visibilitychange", { bubbles: true })); });
      const end = await page.evaluate(() => ({ now: Date.now(), visibility: document.visibilityState })); focusEvidence.push({ phase: "visible after virtual31s", ...end }); assert.ok(end.now - start.now >= 31_000);
      await eventually(() => listReplies.length > before && listReplies.at(-1).fulfilled, "Actual stale/focus must finish a new list GET"); await settle(page);
    },
    async close() { closing = true; for (const hold of activeGates) hold.release(); await context.close(); }
  }; return f;
}

async function snapshot(f, anchorId) {
  const labels = Object.fromEntries(f.rows.map(row => [rowAction(row), row.id]));
  return f.page.evaluate(({ labels, anchorId }) => {
    const input = document.querySelector('[aria-label="직접 등록 작품 검색"]');
    let scroller = input;
    while (scroller) { const style = getComputedStyle(scroller); if (/(auto|scroll)/.test(style.overflowY) && scroller.scrollHeight > scroller.clientHeight + 1) break; scroller = scroller.parentElement; }
    scroller ||= document.scrollingElement; const frame = scroller.getBoundingClientRect();
    const entries = [...document.querySelectorAll('[role="button"]')].map(node => { const id = labels[node.getAttribute("aria-label")]; if (!id) return null; const rect = node.getBoundingClientRect(); return { id, y: rect.y, bottom: rect.bottom, height: rect.height, visible: rect.bottom > Math.max(frame.top, 0) && rect.top < Math.min(frame.bottom, innerHeight) && rect.width > 0 }; }).filter(Boolean);
    const visible = entries.filter(entry => entry.visible).sort((a, b) => a.y - b.y), header = input?.parentElement?.parentElement?.getBoundingClientRect();
    const warning = [...document.querySelectorAll('[aria-live="polite"]')].find(node => node.textContent === "최신 목록을 불러오지 못했어요. 저장된 목록을 표시해요."); const wr = warning?.getBoundingClientRect();
    return { query: input?.value ?? null, scrollTop: scroller.scrollTop, scrollHeight: scroller.scrollHeight, viewportHeight: scroller.clientHeight, scrollerRect: { top: frame.top, bottom: frame.bottom }, headerHeight: header?.height ?? null, visible, anchor: entries.find(entry => entry.id === anchorId) || null, warningPresent: !!warning, warningInViewport: !!wr && wr.bottom > Math.max(frame.top, 0) && wr.top < Math.min(frame.bottom, innerHeight) };
  }, { labels, anchorId });
}
async function openDeepList(f) {
  const p = f.page; await p.goto(base + "/library/manual"); await button(p, rowAction(seeds[0])).waitFor(); await searchInput(p).fill(query); await settle(p);
  const initial = await snapshot(f); assert.equal(initial.query, query); const box = await searchInput(p).boundingBox(); assert.ok(box);
  // Headless browser wheel positions only the QA setup; no application scroll command is added.
  await p.mouse.move(box.x + box.width / 2, (initial.scrollerRect.top + initial.scrollerRect.bottom) / 2); await p.mouse.wheel(0, 6500);
  await eventually(async () => (await snapshot(f)).scrollTop > 2000, "Wheel must place the existing list well below its header"); await settle(p);
  const before = await snapshot(f); assert.ok(before.visible.length > 0, "A real visible row must identify the deep position");
  const anchor = before.visible.find(entry => entry.y >= before.scrollerRect.top) || before.visible[0]; return { initial, before: await snapshot(f, anchor.id), anchorId: anchor.id };
}
function runCase(name, run, options = {}) {
  const profile = profiles.find(item => item.width === (options.width || 390));
  test("126 " + mode + " " + name + " " + profile.width, { timeout: 45000 }, async () => {
    const report = { name, ...profile, mode, passed: false, guiOrCaptureUsed: false, operatingRequests: 0, realDatabaseRlsProof: false, positionMethod: "Headless wheel setup and DOM stable seed IDs/Y/scrollTop; observed internal FlashList MVCP is not application-added forced scroll" }; let f;
    try { f = await fixture(profile, options); await run(f, report); assert.deepEqual(f.writes, []); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); assert.deepEqual(f.dialogs, []); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3500) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, listReplies: f.listReplies, detailReplies: f.detailReplies, writes: f.writes, externalUpdates: f.externalUpdates, focusEvidence: f.focusEvidence, cancellations: f.cancellations, finalServerRowCount: f.rows.length, fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "manual-list126-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}

if (mode === "baseline" && !returnDiagnostic) {
  runCase("deep cached list has no manual retry after failure and focus success changes header with a prepended row", async (f, report) => {
    const p = f.page, deep = await openDeepList(f); report.initial = deep.initial; report.beforeFailure = deep.before; report.anchorId = deep.anchorId;
    f.setListMode("fail503"); await f.staleAndFocusRefetch(); report.afterFailure = await snapshot(f, deep.anchorId);
    assert.equal(report.afterFailure.query, query); assert.ok(report.afterFailure.anchor, "The observed stable row must remain rendered"); assert.equal(report.afterFailure.warningPresent, true);
    report.retryButtonCount = await p.getByRole("button", { name: /목록.*다시|다시 시도/ }).count(); assert.equal(report.retryButtonCount, 0); assert.deepEqual(f.writes, []);
    f.prependSyntheticRow(); f.setListMode("normal"); await f.staleAndFocusRefetch(); report.afterFocusSuccessAndPrepend = await snapshot(f, deep.anchorId);
    assert.equal(report.afterFocusSuccessAndPrepend.query, query); assert.equal(report.afterFocusSuccessAndPrepend.warningPresent, false); assert.deepEqual(f.listReplies.map(entry => entry.status), [200, 503, 200]); assert.equal(f.listReplies.at(-1).responseIds.length, 91);
    report.failurePositionDelta = { y: report.afterFailure.anchor.y - deep.before.anchor.y, scroll: report.afterFailure.scrollTop - deep.before.scrollTop, header: report.afterFailure.headerHeight - deep.before.headerHeight };
    report.focusSuccessIsNotManualRecovery = true; report.focusSuccessPositionDelta = { y: report.afterFocusSuccessAndPrepend.anchor ? report.afterFocusSuccessAndPrepend.anchor.y - report.afterFailure.anchor.y : null, scroll: report.afterFocusSuccessAndPrepend.scrollTop - report.afterFailure.scrollTop, header: report.afterFocusSuccessAndPrepend.headerHeight - report.afterFailure.headerHeight };
  });
  runCase("uncached list failure already offers a manual ErrorState retry", async (f, report) => {
    const p = f.page; await p.goto(base + "/library/manual"); await p.getByText("직접 등록 작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor(); await button(p, "다시 시도").waitFor();
    assert.equal(await button(p, rowAction(seeds[0])).count(), 0); f.setListMode("normal"); await tap(button(p, "다시 시도")); await button(p, rowAction(seeds[0])).waitFor();
    assert.deepEqual(f.listReplies.map(entry => entry.status), [503, 200]); assert.deepEqual(f.writes, []); report.existingUncachedRetryRestoresNinetyRows = true;
  }, { listMode: "fail503" });
}

const normalName = "목록 다시 불러오기", errorName = "최신 목록 조회 실패 · 다시 시도", loadingName = "목록 불러오는 중";
async function assertListReplyFinished(f, count) { await eventually(() => f.listReplies.length === count && f.listReplies.at(-1).fulfilled, "The intended list read must finish without extra requests"); await settle(f.page); }
async function geometry(page, label) {
  const locator = button(page, label); await locator.waitFor(); const box = await locator.boundingBox(); assert.ok(box && box.width >= 44 && box.height >= 44);
  const meta = await locator.evaluate(node => ({ tag: node.tagName, role: node.getAttribute("role"), ariaBusy: node.getAttribute("aria-busy"), disabled: node.hasAttribute("disabled"), live: node.parentElement.getAttribute("aria-live"), wrapperBusy: node.parentElement.getAttribute("aria-busy"), active: node === document.activeElement, viewport: innerWidth, scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), height: innerHeight }));
  assert.ok(box.x >= -1 && box.x + box.width <= meta.viewport + 1 && box.y >= 0 && box.y + box.height <= meta.height + 1, "Toolbar must remain in the viewport"); assert.ok(meta.scrollWidth <= meta.viewport + 1, "No horizontal overflow"); assert.equal(meta.live, "polite"); return { box, ...meta };
}
function assertAnchorStable(before, after, message) {
  assert.ok(before.anchor && after.anchor && after.anchor.visible, "The same stable row ID must remain visible"); assert.equal(after.anchor.id, before.anchor.id); assert.ok(Math.abs(after.anchor.y - before.anchor.y) <= 2, message + ": " + JSON.stringify({ before: before.anchor.y, after: after.anchor.y, scrollBefore: before.scrollTop, scrollAfter: after.scrollTop }));
}
async function failDeep(f, report) {
  const deep = await openDeepList(f); report.beforeFailure = deep.before; report.anchorId = deep.anchorId; f.setListMode("fail503"); await f.staleAndFocusRefetch();
  await button(f.page, errorName).waitFor(); const failed = await snapshot(f, deep.anchorId); report.afterFailure = failed;
  assert.equal(failed.query, query); assert.equal(failed.warningPresent, false, "The old variable-height header warning must not be rendered"); assert.equal(failed.headerHeight, deep.before.headerHeight); assertAnchorStable(deep.before, failed, "Failure status must not disturb the stable row"); return { deep, failed };
}
async function wheelMore(f, delta) {
  const current = await snapshot(f); await f.page.mouse.move(Math.min(200, f.page.viewportSize().width / 2), (current.scrollerRect.top + current.scrollerRect.bottom) / 2); await f.page.mouse.wheel(0, delta); await settle(f.page);
}
async function observeReturnLayout(f, anchorId) {
  const observations = [{ elapsedMs: 0, ...(await snapshot(f, anchorId)) }]; let previous = 0;
  for (const elapsedMs of [100, 250, 450, 650, 900]) { await f.page.waitForTimeout(elapsedMs - previous); previous = elapsedMs; observations.push({ elapsedMs, ...(await snapshot(f, anchorId)) }); }
  return observations;
}

if (mode === "candidate" && !returnDiagnostic) {
  for (const width of [320, 390, 1440]) runCase("deep cached failure has an accessible in-view retry without losing search or row position", async (f, report) => {
    const p = f.page, { deep, failed } = await failDeep(f, report); report.errorToolbar = await geometry(p, errorName); assert.ok(failed.scrollerRect.bottom <= report.errorToolbar.box.y + 1, "Toolbar is a sibling below the list, not an overlay hiding rows");
    const control = button(p, errorName), original = await control.elementHandle(); await control.focus(); f.prependSyntheticRow(); f.setListMode("normal"); const hold = f.holdNextList(); await p.keyboard.press("Enter");
    await eventually(() => hold.entry, "Keyboard retry must start exactly one real list request"); await button(p, loadingName).waitFor(); report.loadingToolbar = await geometry(p, loadingName); assert.equal(report.loadingToolbar.ariaBusy, "true"); assert.equal(report.loadingToolbar.wrapperBusy, "true"); assert.equal(report.loadingToolbar.disabled, false); assert.equal(report.loadingToolbar.active, true);
    await p.keyboard.press("Enter"); await settle(p); assert.equal(f.listReplies.length, 3); hold.release(); await assertListReplyFinished(f, 3); await button(p, normalName).waitFor();
    report.afterManualSuccess = await snapshot(f, deep.anchorId); report.successToolbar = await geometry(p, normalName); assert.equal(report.successToolbar.active, true); assert.equal(report.successToolbar.ariaBusy, "false");
    assert.equal(await button(p, normalName).evaluate((node, previous) => node === previous, original), true); assert.equal(report.afterManualSuccess.query, query); assert.equal(report.afterManualSuccess.headerHeight, deep.before.headerHeight); assertAnchorStable(failed, report.afterManualSuccess, "Manual success and prepend must keep the stable row Y");
    assert.deepEqual(f.listReplies.map(entry => entry.status), [200, 503, 200]); assert.equal(f.listReplies.at(-1).responseIds.length, 91); report.prependUsesInternalMVCPNotNewAppScroll = true;
  }, { width });

  runCase("a pending refresh does not override newer user scroll search or input focus", async (f, report) => {
    const p = f.page; await failDeep(f, report); f.prependSyntheticRow(); f.setListMode("normal"); const hold = f.holdNextList(); await tap(button(p, errorName)); await eventually(() => hold.entry, "Manual read must be pending");
    const beforeScroll = await snapshot(f); await wheelMore(f, 1100); await eventually(async () => (await snapshot(f)).scrollTop > beforeScroll.scrollTop + 400, "The user must actually move the list during the pending read"); report.userScrollWhilePending = await snapshot(f);
    const newerQuery = "작품 07"; await searchInput(p).fill(newerQuery); await settle(p); const afterSearch = await snapshot(f); assert.equal(afterSearch.query, newerQuery); assert.ok(afterSearch.visible.length); const anchor = afterSearch.visible.find(entry => entry.y >= afterSearch.scrollerRect.top) || afterSearch.visible[0]; report.userSearchWhilePending = await snapshot(f, anchor.id);
    hold.release(); await assertListReplyFinished(f, 3); await button(p, normalName).waitFor(); report.afterUserIntentAndResponse = await snapshot(f, anchor.id);
    assert.equal(report.afterUserIntentAndResponse.query, newerQuery); assertAnchorStable(report.userSearchWhilePending, report.afterUserIntentAndResponse, "Response must preserve the current user-selected result location");
    assert.ok(report.afterUserIntentAndResponse.visible.every(entry => Number(entry.id.slice(-3)) >= 70 && Number(entry.id.slice(-3)) <= 79)); assert.equal(await searchInput(p).evaluate(node => node === document.activeElement), true); report.noOldPositionOrQueryForcedOntoNewResults = true;
  });

  runCase("repeated failure and click or Enter bursts share one pending GET and retain toolbar focus", async (f, report) => {
    const p = f.page; await failDeep(f, report); const before = f.listReplies.length, hold = f.holdNextList(), retry = button(p, errorName), original = await retry.elementHandle(); await retry.focus();
    await retry.evaluate(node => { node.click(); node.click(); node.click(); }); await eventually(() => hold.entry, "Repeated actual handler clicks must start a single request"); await button(p, loadingName).waitFor(); await p.keyboard.press("Enter"); await button(p, loadingName).evaluate(node => node.click()); await settle(p);
    assert.equal(f.listReplies.length, before + 1); assert.equal((await geometry(p, loadingName)).active, true); hold.release(); await assertListReplyFinished(f, before + 1); await button(p, errorName).waitFor(); assert.equal((await geometry(p, errorName)).active, true);
    f.setListMode("normal"); await p.keyboard.press("Enter"); await assertListReplyFinished(f, before + 2); await button(p, normalName).waitFor(); assert.equal((await geometry(p, normalName)).active, true); assert.equal(await button(p, normalName).evaluate((node, previous) => node === previous, original), true); assert.deepEqual(f.listReplies.map(entry => entry.status), [200, 503, 503, 200]); report.oneReadPerExplicitAttemptDespiteBursts = true;
  });

  runCase("a cached empty list and zero search matches explain failed freshness then recover without dropping the query", async (f, report) => {
    const p = f.page; await p.goto(base + "/library/manual"); await p.getByText("직접 등록한 작품이 없어요", { exact: true }).waitFor(); await button(p, normalName).waitFor(); f.setListMode("fail503"); await f.staleAndFocusRefetch();
    await p.getByText("이전에 불러온 목록이 비어 있어요", { exact: true }).waitFor(); await p.getByText("최신 목록 조회에 실패했어요. 아래에서 다시 불러올 수 있어요.", { exact: true }).waitFor(); const noMatch = "이 검색어는 어느 합성 작품에도 없어요"; await searchInput(p).fill(noMatch);
    await p.getByText("이전에 불러온 목록에서 검색 결과가 없어요", { exact: true }).waitFor(); assert.equal(await button(p, "다시 시도").count(), 0); report.failedEmptyToolbar = await geometry(p, errorName);
    f.replaceRows(seeds); f.setListMode("normal"); await tap(button(p, errorName)); await assertListReplyFinished(f, 3); await p.getByText("검색 조건에 맞는 직접 등록 작품이 없어요", { exact: true }).waitFor(); assert.equal(await searchInput(p).inputValue(), noMatch); assert.equal(await p.getByText("이전에 불러온 목록에서 검색 결과가 없어요", { exact: true }).count(), 0); await button(p, normalName).waitFor(); report.cachedEmptyArrayIsValidCache = true;
  }, { rows: [] });

  runCase("the uncached failure keeps its original retry and gains the toolbar only after success", async (f, report) => {
    const p = f.page; await p.goto(base + "/library/manual"); await p.getByText("직접 등록 작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor(); assert.equal(await button(p, normalName).count(), 0); assert.equal(await button(p, errorName).count(), 0);
    f.setListMode("normal"); await tap(button(p, "다시 시도")); await button(p, rowAction(seeds[0])).waitFor(); await button(p, normalName).waitFor(); assert.deepEqual(f.listReplies.map(entry => entry.status), [503, 200]); report.originalNoCacheContractPreserved = true;
  }, { listMode: "fail503" });

  runCase("a detail header round trip preserves the recovered deep list search and stable row", async (f, report) => {
    const p = f.page, { deep } = await failDeep(f, report); f.setListMode("normal"); await tap(button(p, errorName)); await assertListReplyFinished(f, 3); const before = await snapshot(f, deep.anchorId); const row = f.rows.find(item => item.id === deep.anchorId);
    await tap(button(p, rowAction(row))); await p.waitForURL(url => url.pathname === "/library/manual/" + row.id); const input = p.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }); await input.waitFor(); assert.equal(await input.inputValue(), String(row.watched_episode_count));
    await tap(button(p, "뒤로")); await p.waitForURL(url => url.pathname === "/library/manual"); await button(p, normalName).waitFor(); await settle(p); report.returnLayoutObservations = await observeReturnLayout(f, deep.anchorId); report.afterDetailReturn = report.returnLayoutObservations.at(-1); assert.equal(report.afterDetailReturn.query, query); assertAnchorStable(before, report.afterDetailReturn, "Existing header-back round trip must keep the deep row after transition and layout settle"); report.detailGetCount = f.detailReplies.length;
  });

  runCase("a late held account A response cannot contaminate the new account B list or toolbar", async (f, report) => {
    const p = f.page; await p.goto(base + "/library/manual"); await button(p, rowAction(seeds[0])).waitFor(); await searchInput(p).fill(query); const hold = f.holdNextList(true); await tap(button(p, normalName)); await eventually(() => hold.entry, "A manual GET must be pending before the real SDK auth event"); assert.equal(hold.entry.owner, uid);
    await f.switchAccount(); const rowB = f.rows.find(row => row.user_id === userB.id); await button(p, rowAction(rowB)).waitFor(); await button(p, normalName).waitFor(); assert.equal(await searchInput(p).inputValue(), "");
    await eventually(() => f.cancellations.some(entry => entry.expected && entry.owner === uid && entry.errorText === "net::ERR_ABORTED"), "Existing account-change cache clear must abort A's pending read"); hold.release(); await settle(p);
    assert.equal(await button(p, rowAction(seeds[0])).count(), 0); assert.equal(await searchInput(p).inputValue(), ""); await button(p, rowAction(rowB)).waitFor(); assert.equal(await button(p, loadingName).count(), 0); assert.equal(await button(p, errorName).count(), 0);
    assert.ok(f.listReplies.some(entry => entry.owner === userB.id && entry.fulfilled && entry.responseIds.length === 1)); report.accountSwitchMethod = "Existing SDK auth storage plus SIGNED_IN BroadcastChannel subscriber; no direct Zustand/Query cache injection or real DB/RLS proof";
  }, { rows: [...seeds, { ...seeds[0], id: "70000000-0000-4000-8000-000000126888", user_id: userB.id, title: "126 B 계정만 보는 별도 작품", edition: "B 합성판" }] });
}

if (returnDiagnostic) runCase("independent header-back return observation without failure or toolbar actions", async (f, report) => {
  const p = f.page, deep = await openDeepList(f), row = f.rows.find(item => item.id === deep.anchorId); report.beforeDetail = deep.before; report.anchorId = deep.anchorId;
  await tap(button(p, rowAction(row))); await p.waitForURL(url => url.pathname === "/library/manual/" + row.id); const input = p.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }); await input.waitFor(); assert.equal(await input.inputValue(), String(row.watched_episode_count));
  await tap(button(p, "뒤로")); await p.waitForURL(url => url.pathname === "/library/manual"); await settle(p); report.returnLayoutObservations = await observeReturnLayout(f, deep.anchorId); report.afterDetail = report.returnLayoutObservations.at(-1);
  assert.equal(report.afterDetail.query, query); report.sameStableRowAndYRestored = !!report.afterDetail.anchor?.visible && Math.abs(report.afterDetail.anchor.y - deep.before.anchor.y) <= 2;
  report.purpose = "Observation only to distinguish existing vs new behavior; test pass is not a claim that return position was preserved"; assert.equal(f.listReplies.length, 1); assert.equal(f.detailReplies.length, 1);
});
