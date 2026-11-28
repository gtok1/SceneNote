// SCN128 manual detail return QA; synthetic existing records only.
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
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-manual-delete128-ui-")));
const reports = [], api = "https://fixture.invalid";
const mode = process.env.SCENENOTE_MANUAL_DELETE_MODE;
assert.ok(["baseline", "candidate"].includes(mode), "Set the delete baseline or candidate mode explicitly");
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
  assert.equal(server.address().address, "127.0.0.1", "Only a private loopback server may be bound");
  browser = await chromium.launch({ headless: true, ...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE } : {}) });
});
after(async () => {
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "manual-delete128-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const uid = "10000000-0000-4000-8000-000000128001";
const user = { id: uid, email: "manual128@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-manual128", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const userB = { ...user, id: "10000000-0000-4000-8000-000000128002", email: "manual128-b@example.invalid" };
const sessionFor = actor => ({ ...session, access_token: actor.id === userB.id ? "synthetic-manual128-b" : session.access_token, user: actor });
const query = "검색어 보존과 스크롤 상태";
const seeds = Array.from({ length: 90 }, (_, index) => ({ id: "70000000-0000-4000-8000-" + String(128000 + index).padStart(12, "0"), user_id: uid, title: `128 아주 긴 한국어 목록 검증 작품 ${String(index).padStart(3, "0")} 검색어 보존과 스크롤 상태를 확인하는 합성 제목`, category: index % 2 ? "anime" : "drama", edition: "합성 2026년판", status: "watching", watched_episode_count: index, created_at: new Date(Date.UTC(2026, 10, 27, 12, 0, 0) - index * 1000).toISOString(), updated_at: "2026-11-27T12:00:00.000Z" }));
const button = (page, name) => page.getByRole("button", { name, exact: true });
const searchInput = page => page.getByRole("textbox", { name: "직접 등록 작품 검색", exact: true });
const rowAction = row => row.title + (row.edition ? ` (${row.edition})` : "") + " 기록 열기";
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message, timeoutMs = 8000) { const until = Date.now() + timeoutMs; while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); } assert.fail(message); }
function gate() { let release; const promise = new Promise(resolve => { release = resolve; }); return { promise, release }; }

async function fixture(profile, options = {}) {
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500, isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const otherRow = { ...seeds[0], id: "70000000-0000-4000-8000-000000128888", user_id: userB.id, title: "128 보호할 다른 계정 작품", edition: "B 보존판" };
  const rows = structuredClone(options.rows || [...seeds, otherRow]), initialRows = structuredClone(rows), reads = [], listReplies = [], detailReplies = [], writes = [], deletes = [], externalUpdates = [], focusEvidence = [], cancellations = [], fixtureErrors = [], blocked = [], pageErrors = [], hydration = [], dialogs = [];
  let phase = "initial", listMode = options.listMode || "normal", listGate = null, deleteGate = null, deleteMode = "normal", authorizedDeleteId = null, closing = false, dialogDecision = null, allowedDialogs = 0;
  const activeGates = new Set(), requests = new Map(), externalRemovedIds = new Set();
  await context.addInitScript(value => { const key = "qa128-selected-auth"; if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(key)); }, session);
  context.on("requestfailed", request => { const entry = requests.get(request); if (!entry || closing) return; entry.aborted = request.failure()?.errorText || "unknown transport failure"; cancellations.push({ phase, owner: entry.owner, errorText: entry.aborted, expected: entry.expectedAbort === true }); if (!entry.expectedAbort) fixtureErrors.push({ phase, message: "Unexpected list transport failure", errorText: entry.aborted }); });
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname, method = request.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,DELETE,HEAD,OPTIONS", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const fulfill = (data, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(data) });
    const single = (request.headers().accept || "").includes("pgrst.object"), shape = data => single ? data[0] ?? null : data;
    const equal = key => url.searchParams.get(key)?.replace(/^eq\./, "");
    let entry;
    try {
      const auth = request.headers().authorization; assert.ok(["Bearer synthetic-manual128", "Bearer synthetic-manual128-b"].includes(auth), "Only synthetic fixture sessions are allowed"); const actor = auth === "Bearer synthetic-manual128-b" ? userB : user;
      reads.push({ phase, pathname, method, query: url.search, actor: actor.id });
      if (!["GET", "HEAD"].includes(method)) {
        const write = { pathname, method, actor: actor.id, owner: equal("user_id"), id: equal("id") }; writes.push(write);
        assert.equal(pathname, "/rest/v1/user_manual_contents"); assert.equal(method, "DELETE", "POST/PATCH/RPC and every non-DELETE write remain blocked"); assert.equal(actor.id, uid, "Only account A's explicitly authorized synthetic target may be deleted"); assert.equal(equal("user_id"), actor.id); assert.equal(equal("id"), authorizedDeleteId); assert.ok(authorizedDeleteId); assert.equal(url.searchParams.get("select"), "id"); assert.deepEqual([...url.searchParams.keys()].sort(), ["id", "select", "user_id"]);
        const scoped = rows.filter(row => row.user_id === actor.id && row.id === authorizedDeleteId); assert.ok(scoped.length <= 1); const thisMode = deleteMode, hold = deleteGate; deleteGate = null;
        const result = { ...write, mode: thisMode, capturedIds: scoped.map(row => row.id), configuredStatus: thisMode === "normal" ? 200 : 503, removedIds: [], responseIds: null, fulfilled: false }; deletes.push(result);
        if (hold) { hold.entry = result; await hold.promise; activeGates.delete(hold); }
        if (thisMode !== "fail503") for (const target of scoped) { const index = rows.findIndex(row => row.user_id === actor.id && row.id === target.id); if (index >= 0) { rows.splice(index, 1); result.removedIds.push(target.id); } }
        if (result.configuredStatus === 503) await fulfill({ code: "SCN128", message: "합성 삭제 응답 실패입니다." }, 503);
        else { result.responseIds = result.removedIds; await fulfill(result.removedIds.map(id => ({ id }))); }
        result.fulfilled = true; return;
      }
      if (pathname === "/rest/v1/user_manual_contents") {
        assert.equal(equal("user_id"), actor.id, "Every private GET must use the request session's owner scope"); const id = equal("id");
        if (id) { const scoped = rows.filter(row => row.user_id === actor.id && row.id === id); const entry = { phase, owner: actor.id, id, status: 200, response: structuredClone(scoped[0] || null) }; detailReplies.push(entry); return fulfill(shape(scoped)); }
        assert.equal(url.searchParams.get("order"), "created_at.desc,id.asc");
        const offset = Number(url.searchParams.get("offset") || 0), limit = Number(url.searchParams.get("limit") || 500);
        const sorted = rows.filter(row => row.user_id === actor.id).sort((a, b) => b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id)).slice(offset, offset + limit);
        entry = { phase, owner: actor.id, sequence: listReplies.length + 1, status: listMode === "fail503" ? 503 : 200, serverCount: sorted.length, responseIds: listMode === "normal" ? sorted.map(row => row.id) : null, fulfilled: false }; listReplies.push(entry); requests.set(request, entry);
        const hold = listGate; listGate = null; if (hold) { hold.entry = entry; entry.held = true; entry.expectedAbort = hold.expectedAbort; await hold.promise; activeGates.delete(hold); entry.releaseAttempted = true; }
        if (entry.status === 503) await fulfill({ code: "SCN128", message: "합성 목록 조회 실패입니다. 다시 시도해 주세요." }, 503); else await fulfill(sorted);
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
  page.on("dialog", async dialog => { const decision = dialogDecision; dialogDecision = null; dialogs.push({ type: dialog.type(), message: dialog.message(), decision }); if (!decision || dialog.type() !== "confirm" || !dialog.message().includes("작품을 삭제할까요?")) fixtureErrors.push({ phase, message: "Unexpected browser dialog" }); if (decision === "accept") await dialog.accept(); else await dialog.dismiss(); });
  const f = { context, page, rows, initialRows, reads, listReplies, detailReplies, writes, deletes, externalRemovedIds, externalUpdates, focusEvidence, cancellations, fixtureErrors, blocked, pageErrors, hydration, dialogs,
    authorizeDelete(id) { assert.ok(initialRows.some(row => row.user_id === uid && row.id === id)); authorizedDeleteId = id; },
    setDeleteMode(value) { assert.ok(["normal", "fail503", "commit503"].includes(value)); deleteMode = value; },
    holdNextDelete() { assert.equal(deleteGate, null); const hold = gate(); deleteGate = hold; activeGates.add(hold); return hold; },
    removeAlreadyMissingServerTarget(id) { assert.equal(id, authorizedDeleteId); const index = rows.findIndex(row => row.user_id === uid && row.id === id); assert.ok(index >= 0); rows.splice(index, 1); externalRemovedIds.add(id); externalUpdates.push({ kind: "Synthetic target already removed by another local client before this DELETE; no external service or client API write", id }); },
    setListMode(value) { assert.ok(["normal", "fail503"].includes(value)); listMode = value; },
    expectDialog(decision) { assert.ok(["accept", "dismiss"].includes(decision)); assert.equal(dialogDecision, null); dialogDecision = decision; allowedDialogs++; }, allowedDialogCount() { return allowedDialogs; },
    holdNextList(expectedAbort = false) { assert.equal(listGate, null); const hold = gate(); hold.expectedAbort = expectedAbort; listGate = hold; activeGates.add(hold); return hold; },
    replaceRows(values) { rows.splice(0, rows.length, ...structuredClone(values)); externalUpdates.push({ kind: "Synthetic server replacement, no API write", finalCount: rows.length }); },
    async switchAccount(actor = userB) { await page.evaluate(value => { localStorage.setItem("qa128-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, sessionFor(actor)); },
    prependSyntheticRow() { phase = "synthetic-prepend"; const row = { ...seeds[0], id: "70000000-0000-4000-8000-000000128999", title: "128 새로 추가된 합성 작품 검색어 보존과 스크롤 상태", created_at: "2026-11-27T12:03:00.000Z" }; rows.unshift(row); externalUpdates.push({ kind: "Synthetic server state only, no client API write", id: row.id, finalCount: rows.length }); },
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
  const labels = Object.fromEntries([...f.initialRows, ...f.rows].map(row => [rowAction(row), row.id]));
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
  const anchor = before.visible.find(entry => entry.y >= before.scrollerRect.top) || before.visible[0]; return { initial, before: await snapshot(f, anchor.id), anchorId: anchor.id, sourceHistoryId: await p.evaluate(() => history.state?.id ?? null) };
}
function runCase(name, run, options = {}) {
  const profile = profiles.find(item => item.width === (options.width || 390));
  test("128 " + mode + " " + name + " " + profile.width, { timeout: 45000 }, async () => {
    const report = { name, ...profile, mode, passed: false, guiOrCaptureUsed: false, operatingRequests: 0, realDatabaseRlsProof: false, positionMethod: "Headless wheel setup and DOM stable seed IDs/Y/scrollTop; explicit128 return restoration is distinguished from existing FlashList MVCP on data prepend" }; let f;
    try { f = await fixture(profile, options); await run(f, report); assert.equal(f.writes.length, f.deletes.length); assert.ok(f.writes.every(write => write.method === "DELETE" && write.actor === uid && write.owner === uid)); const removed = new Set([...f.deletes.flatMap(value => value.removedIds), ...f.externalRemovedIds]); for (const before of f.initialRows) if (!removed.has(before.id)) assert.deepEqual(f.rows.find(row => row.id === before.id), before, "Every colleague and other-account row is unchanged"); assert.equal(f.rows.length, f.initialRows.length - removed.size); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); assert.equal(f.dialogs.length, f.allowedDialogCount()); report.passed = !report.diagnosticOnly; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3500) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, listReplies: f.listReplies, detailReplies: f.detailReplies, writes: f.writes, deletes: f.deletes, externalUpdates: f.externalUpdates, focusEvidence: f.focusEvidence, cancellations: f.cancellations, finalServerRowCount: f.rows.length, finalServerIds: f.rows.map(row => row.id), fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "manual-delete128-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}

const errorName = "최신 목록 조회 실패 · 다시 시도";
async function openRow(f, id) { const row = f.initialRows.find(item => item.id === id); assert.ok(row); f.authorizeDelete(id); await tap(button(f.page, rowAction(row))); await f.page.waitForURL(url => url.pathname === "/library/manual/" + id); await f.page.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }).waitFor(); return row; }
async function confirmDelete(f, decision = "accept") { f.expectDialog(decision); await tap(button(f.page, "작품 삭제")); }
async function focusState(p) { return p.evaluate(() => ({ tag: document.activeElement?.tagName, role: document.activeElement?.getAttribute("role"), name: document.activeElement?.getAttribute("aria-label"), text: document.activeElement?.textContent?.slice(0, 120) })); }
async function returnSnapshot(f, id) { await f.page.waitForURL(url => url.pathname === "/library/manual"); await f.page.waitForTimeout(900); return snapshot(f, id); }

if (mode === "baseline") runCase("confirmed DELETE200 followed by list GET503 leaves the deleted cached row visible", async (f, report) => {
  const p = f.page, deep = await openDeepList(f), row = await openRow(f, deep.anchorId), index = f.initialRows.findIndex(item => item.id === row.id), next = f.initialRows[index + 1]; report.before = deep.before; report.targetId = row.id; report.nextId = next.id;
  f.setListMode("fail503"); await confirmDelete(f); await eventually(() => f.deletes.length === 1 && f.deletes[0].fulfilled, "DELETE must receive its confirmed success before inspecting the failed list refresh"); await button(p, errorName).waitFor(); report.afterDeleteAndListFailure = await returnSnapshot(f, row.id);
  assert.equal(f.deletes[0].configuredStatus, 200); assert.deepEqual(f.deletes[0].responseIds, [row.id]); assert.equal(f.rows.some(item => item.id === row.id), false); assert.ok(f.listReplies.some(entry => entry.status === 503 && entry.fulfilled));
  report.deletedTargetDOMCount = await button(p, rowAction(row)).count(); report.nextTargetDOMCount = await button(p, rowAction(next)).count(); report.focus = await focusState(p); report.renderedRowActionCount = await p.getByRole("button", { name: / 기록 열기$/ }).count(); report.firstSuccessfulListResponseCount = f.listReplies[0].responseIds.length; report.currentServerOwnerRowCount = f.rows.filter(item => item.user_id === uid).length;
  assert.equal(report.afterDeleteAndListFailure.query, query); assert.equal(report.deletedTargetDOMCount, 1); assert.equal(report.afterDeleteAndListFailure.anchor?.visible, true); report.confirmedDeletionIsStillVisibleFromStaleCache = true;
});

const normalName = "목록 다시 불러오기";
async function assertDeleteReply(f, count, status = 200) { await eventually(() => f.deletes.length === count && f.deletes.at(-1).fulfilled, "Expected exact synthetic DELETE response count"); assert.equal(f.deletes.at(-1).configuredStatus, status); }
async function assertDeletedAbsent(f, row) { assert.equal(f.rows.some(item => item.id === row.id), false); assert.equal(await button(f.page, rowAction(row)).count(), 0, "A confirmed deleted record must not reappear in cached UI"); }
async function assertReturnedNeighbour(f, deep, nextId, report) {
  const p = f.page; report.returned = await returnSnapshot(f, nextId); assert.equal(report.returned.query, deep.before.query); assert.equal(await p.evaluate(() => history.state?.id ?? null), deep.sourceHistoryId, "Deletion returns to the real source history entry");
  assert.ok(report.returned.anchor?.visible); assert.ok(Math.abs(report.returned.anchor.y - deep.before.anchor.y) <= 2, JSON.stringify({ before: deep.before.anchor.y, after: report.returned.anchor.y })); report.focus = await focusState(p); assert.equal(report.focus.name, rowAction(f.initialRows.find(row => row.id === nextId)));
}
async function emptyFocusObservation(f, title) { await f.page.getByText(title, { exact: true }).waitFor(); const focused = await focusState(f.page); const current = await snapshot(f); assert.equal(current.scrollTop, 0); return { focus: focused, list: current, visibleStateTitle: title, focusJudgement: "Observed only; BODY or no automatic row focus with no remaining result is not called a defect" }; }
async function rowRenderProbe(f, row) {
  const name = rowAction(row);
  return f.page.evaluate(name => {
    const describe = node => { const r = node.getBoundingClientRect(), s = getComputedStyle(node); return { tag: node.tagName, id: node.id, role: node.getAttribute("role"), display: s.display, visibility: s.visibility, opacity: s.opacity, x: r.x, y: r.y, width: r.width, height: r.height, scrollTop: node.scrollTop, scrollHeight: node.scrollHeight, clientHeight: node.clientHeight }; };
    const input = document.querySelector('[aria-label="직접 등록 작품 검색"]'), nodes = [...document.querySelectorAll('[role="button"]')].filter(node => node.getAttribute("aria-label") === name);
    const scrollers = [...document.querySelectorAll("div")].filter(node => /(auto|scroll)/.test(getComputedStyle(node).overflowY)).map(describe);
    return { query: input?.value, matchingNodes: nodes.map(node => ({ ...describe(node), ancestors: [node.parentElement, node.parentElement?.parentElement].filter(Boolean).map(describe) })), scrollers, bodyText: document.body.innerText.slice(-1600) };
  }, name);
}
async function readOnlyListInternals(page) {
  return page.evaluate(() => {
    const input = document.querySelector('[aria-label="직접 등록 작품 검색"]');
    if (!input) return { available: false, reason: "No active synthetic search input" };
    const key = Object.getOwnPropertyNames(input).find(value => value.startsWith("__reactFiber$"));
    if (!key) return { available: false, reason: "The installed production React exposes no identifiable fiber on this input" };
    const ids = rows => rows.map(row => row && typeof row.id === "string" ? row.id : null);
    const name = fiber => typeof fiber.type === "string" ? fiber.type : fiber.type?.displayName || fiber.type?.name || fiber.type?.render?.name || "minified/anonymous";
    const isCurrentBranch = fiber => { let top = fiber, steps = 0; while (top.return && steps++ < 100) top = top.return; return top.stateNode?.current === top; };
    const props = [], hookRefs = []; let fiber = input[key], depth = 0;
    while (fiber && depth++ < 80) {
      for (const [branch, candidate] of [["input-fiber-chain", fiber], ["alternate", fiber.alternate]]) {
        if (!candidate) continue;
        const p = candidate.memoizedProps;
        if (p && Array.isArray(p.data) && typeof p.renderItem === "function") props.push({ depth, branch, currentRootBranch: isCurrentBranch(candidate), type: name(candidate), dataCount: p.data.length, dataIds: ids(p.data) });
        let hook = candidate.memoizedState, hookIndex = 0;
        while (hook && typeof hook === "object" && hookIndex++ < 100) {
          const value = hook.memoizedState?.current;
          if (value && typeof value === "object" && typeof value.owner === "string" && Array.isArray(value.items) && Array.isArray(value.rows) && typeof value.query === "string" && typeof value.ready === "boolean") hookRefs.push({ depth, branch, currentRootBranch: isCurrentBranch(candidate), type: name(candidate), hookIndex, owner: value.owner, query: value.query, ready: value.ready, focused: value.focused, itemCount: value.items.length, itemIds: ids(value.items), rowCount: value.rows.length, rowIds: ids(value.rows) });
          hook = hook.next;
        }
      }
      fiber = fiber.return;
    }
    return { available: true, readOnly: true, props, hookRefs, note: "Read memoizedProps and shared ref.current only; no hook call, state/cache injection or mutation. Both fiber branches retained to avoid presenting stale alternate props as current." };
  });
}

if (mode === "candidate") {
  for (const width of [320, 390, 1440]) runCase("delete neighbour recovery after successful delete and failed list refresh", async (f, report) => {
    const p = f.page, deep = await openDeepList(f), row = await openRow(f, deep.anchorId), index = f.initialRows.findIndex(item => item.id === row.id), next = f.initialRows[index + 1]; report.before = deep.before; report.sourceHistoryId = deep.sourceHistoryId; report.targetId = row.id; report.neighbourId = next.id;
    f.setListMode("fail503"); await confirmDelete(f); await assertDeleteReply(f, 1); await button(p, errorName).waitFor(); await assertReturnedNeighbour(f, deep, next.id, report); await assertDeletedAbsent(f, row); assert.deepEqual(f.deletes[0].responseIds, [row.id]);
    f.setListMode("normal"); await button(p, errorName).focus(); await p.keyboard.press("Enter"); await button(p, normalName).waitFor(); await eventually(() => f.listReplies.at(-1).fulfilled && f.listReplies.at(-1).responseIds?.length === 89, "Manual read must recover the authoritative post-delete list"); await settle(p); report.afterManualRead = await snapshot(f, next.id); assert.ok(report.afterManualRead.anchor?.visible); assert.ok(Math.abs(report.afterManualRead.anchor.y - deep.before.anchor.y) <= 2); await assertDeletedAbsent(f, row); assert.equal(f.deletes.length, 1);
  }, { width });

  runCase("last filtered deletion uses the previous surviving neighbour", async (f, report) => {
    const p = f.page; await p.goto(base + "/library/manual"); await button(p, rowAction(seeds[0])).waitFor(); const value = "작품 08"; await searchInput(p).fill(value); await settle(p); const box = await searchInput(p).boundingBox(), current = await snapshot(f); await p.mouse.move(box.x + box.width / 2, (current.scrollerRect.top + current.scrollerRect.bottom) / 2); await p.mouse.wheel(0, 6500); await settle(p);
    const row = seeds[89], previous = seeds[88]; await button(p, rowAction(row)).scrollIntoViewIfNeeded(); await settle(p); const before = await snapshot(f, row.id); const deep = { before, sourceHistoryId: await p.evaluate(() => history.state?.id ?? null) }; assert.ok(before.anchor?.visible); await openRow(f, row.id); await confirmDelete(f); await assertDeleteReply(f, 1); await assertReturnedNeighbour(f, deep, previous.id, report); await assertDeletedAbsent(f, row); assert.ok(f.listReplies.at(-1).responseIds?.length === 89); report.previousNeighbourInsteadOfNext = true;
  });

  runCase("zero-result paths distinguish cached filtered empty and entire-owner empty with absent target response", async (f, report) => {
    const p = f.page, first = seeds[24], second = seeds[25], keyword = "작품 024 검색어"; await p.goto(base + "/library/manual"); await button(p, rowAction(first)).waitFor(); await searchInput(p).fill(keyword); await openRow(f, first.id); f.removeAlreadyMissingServerTarget(first.id); f.setListMode("fail503"); await confirmDelete(f); await assertDeleteReply(f, 1); assert.deepEqual(f.deletes[0].responseIds, []); await p.waitForURL(url => url.pathname === "/library/manual"); await button(p, errorName).waitFor(); await assertDeletedAbsent(f, first);
    report.onlyMatchingResultGone = await emptyFocusObservation(f, "이전에 불러온 목록에서 검색 결과가 없어요"); assert.equal(report.onlyMatchingResultGone.list.query, keyword); assert.equal(f.rows.filter(row => row.user_id === uid).length, 1);
    const inputBeforeClear = await searchInput(p).elementHandle(), readsBeforeClear = f.reads.length, remainingBeforeClear = structuredClone(f.rows);
    await searchInput(p).fill(""); report.afterSearchClearProbes = [{ elapsedMs: 0, ...(await rowRenderProbe(f, second)) }];
    for (const [elapsedMs, delay] of [[100, 100], [300, 200], [600, 300]]) { await p.waitForTimeout(delay); report.afterSearchClearProbes.push({ elapsedMs, ...(await rowRenderProbe(f, second)) }); }
    if (process.env.SCENENOTE_DELETE_ZERO_INTERNAL_DIAGNOSTIC === "1") {
      await p.waitForTimeout(1400); report.diagnosticOnly = true; report.acceptanceBeforeIntervention = "Failed: remaining A25 DOM0 after query clear"; report.readOnlyInternalsBeforeResize = await readOnlyListInternals(p); report.beforeResize = await rowRenderProbe(f, second); const beforeRequests = f.reads.length, size = p.viewportSize();
      await p.setViewportSize({ width: size.width + 1, height: size.height }); await p.waitForTimeout(350); report.afterSinglePixelResize = await rowRenderProbe(f, second); report.readOnlyInternalsAfterResize = await readOnlyListInternals(p); report.extraAPIRequestsFromResize = f.reads.length - beforeRequests; report.observationCompleted = true; return;
    }
    await button(p, rowAction(second)).waitFor({ timeout: 2000 }); report.inputDOMPreservedOnClear = await searchInput(p).evaluate((node, old) => node === old, inputBeforeClear); assert.equal(report.inputDOMPreservedOnClear, true); report.inputFocusPreservedOnClear = await searchInput(p).evaluate(node => node === document.activeElement); assert.equal(report.inputFocusPreservedOnClear, true); report.additionalAPIReadsFromClear = f.reads.length - readsBeforeClear; assert.equal(report.additionalAPIReadsFromClear, 0); assert.deepEqual(f.rows, remainingBeforeClear, "Layout work must not alter the remaining owned or other-account data");
    await openRow(f, second.id); f.setListMode("normal"); await confirmDelete(f); await assertDeleteReply(f, 2); await p.waitForURL(url => url.pathname === "/library/manual"); await button(p, normalName).waitFor(); await assertDeletedAbsent(f, second); report.allOwnerRowsGone = await emptyFocusObservation(f, "직접 등록한 작품이 없어요"); assert.equal(report.allOwnerRowsGone.list.query, ""); assert.equal(f.rows.filter(row => row.user_id === uid).length, 0);
  }, { rows: [seeds[24], seeds[25], { ...seeds[0], id: "70000000-0000-4000-8000-000000128888", user_id: userB.id, title: "128 B 보호 행", edition: "B 보존판" }] });

  runCase("failed DELETE preserves draft and cancellation then retry ignores duplicate busy clicks", async (f, report) => {
    const p = f.page, deep = await openDeepList(f), row = await openRow(f, deep.anchorId), index = f.initialRows.findIndex(item => item.id === row.id), nextId = f.initialRows[index + 1].id, input = p.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }); await input.fill("005"); await confirmDelete(f, "dismiss"); assert.equal(await input.inputValue(), "005"); assert.equal(f.deletes.length, 0);
    f.setDeleteMode("fail503"); const hold = f.holdNextDelete(); await confirmDelete(f); await eventually(() => hold.entry, "Held failed DELETE must start"); await button(p, "삭제 중").waitFor(); assert.equal(await button(p, "삭제 중").isDisabled(), true); await button(p, "삭제 중").evaluate(node => { node.click(); node.click(); }); await p.keyboard.press("Enter"); assert.equal(f.deletes.length, 1); hold.release(); await assertDeleteReply(f, 1, 503);
    await p.getByText("작품을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor(); assert.equal(await input.inputValue(), "005"); assert.ok(f.rows.some(item => item.id === row.id)); f.setDeleteMode("normal"); await confirmDelete(f); await assertDeleteReply(f, 2); await assertReturnedNeighbour(f, deep, nextId, report); await assertDeletedAbsent(f, row); assert.deepEqual(f.deletes.map(value => value.configuredStatus), [503, 200]); report.busyDuplicateClicksProducedNoExtraDelete = true;
  });

  runCase("pending old list GET is canceled before committed deletion prunes cached rows", async (f, report) => {
    const p = f.page, deep = await openDeepList(f), row = f.initialRows.find(item => item.id === deep.anchorId), nextId = f.initialRows[f.initialRows.findIndex(item => item.id === row.id) + 1].id, old = f.holdNextList(true); await tap(button(p, normalName)); await eventually(() => old.entry, "Old pre-delete GET must be held with its90-row snapshot"); assert.ok(old.entry.responseIds.includes(row.id)); await openRow(f, row.id); f.setListMode("fail503"); await confirmDelete(f); await assertDeleteReply(f, 1);
    await eventually(() => f.cancellations.some(value => value.expected && value.owner === uid && value.errorText === "net::ERR_ABORTED"), "The exact owner's pending list read must be canceled"); await button(p, errorName).waitFor(); await assertReturnedNeighbour(f, deep, nextId, report); old.release(); await settle(p); await assertDeletedAbsent(f, row); report.afterOldResponseAttempt = await snapshot(f, nextId); assert.ok(report.afterOldResponseAttempt.anchor?.visible); assert.equal(f.deletes.length, 1);
  });

  runCase("cold direct deletion does not manufacture a cached empty list when the first read fails", async (f, report) => {
    const p = f.page, row = seeds[24]; await p.goto(base + "/library/manual/" + row.id); await p.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }).waitFor(); f.authorizeDelete(row.id); assert.equal(f.listReplies.length, 0); f.setListMode("fail503"); await confirmDelete(f); await assertDeleteReply(f, 1);
    await p.waitForURL(url => url.pathname === "/library/manual"); await p.getByText("직접 등록 작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor(); await button(p, "다시 시도").waitFor(); assert.equal(await button(p, errorName).count(), 0); assert.equal(await p.getByText("이전에 불러온 목록이 비어 있어요", { exact: true }).count(), 0); assert.equal(f.listReplies.length, 1); assert.equal(f.listReplies[0].status, 503); await assertDeletedAbsent(f, row); report.noFakeEmptyCache = true;
  });

  runCase("late account A delete response preserves account B records and navigation", async (f, report) => {
    const p = f.page, deep = await openDeepList(f), row = await openRow(f, deep.anchorId), hold = f.holdNextDelete(); await confirmDelete(f); await eventually(() => hold.entry, "A DELETE must be pending before account replacement"); await f.switchAccount(); await p.getByText("작품을 찾을 수 없어요", { exact: true }).waitFor(); await p.goBack(); await p.waitForURL(url => url.pathname === "/library/manual"); const b = f.initialRows.find(item => item.user_id === userB.id); await button(p, rowAction(b)).waitFor(); await button(p, normalName).waitFor(); assert.equal(await searchInput(p).inputValue(), ""); const beforeUrl = p.url(); hold.release(); await assertDeleteReply(f, 1); await settle(p);
    assert.equal(p.url(), beforeUrl); await button(p, rowAction(b)).waitFor(); assert.equal(await button(p, rowAction(row)).count(), 0); assert.equal(await searchInput(p).inputValue(), ""); assert.equal(f.deletes[0].actor, uid); assert.equal(f.rows.some(item => item.id === row.id), false); assert.deepEqual(f.rows.find(item => item.id === b.id), b); report.scope = "Real SDK synthetic SIGNED_IN subscriber and ignored late mutation result, not live Auth/JWT/RLS";
  });
}
