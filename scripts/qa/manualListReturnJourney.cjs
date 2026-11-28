// SCN127 manual detail return QA; synthetic existing records only.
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
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-manual-return127-ui-")));
const reports = [], api = "https://fixture.invalid";
const mode = process.env.SCENENOTE_MANUAL_LIST_RETURN_MODE;
assert.equal(mode, "candidate", "Set candidate explicitly; reuse126 baseline evidence instead of repeating it");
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
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "manual-return127-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const uid = "10000000-0000-4000-8000-000000127001";
const user = { id: uid, email: "manual127@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-manual127", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const userB = { ...user, id: "10000000-0000-4000-8000-000000127002", email: "manual127-b@example.invalid" };
const sessionFor = actor => ({ ...session, access_token: actor.id === userB.id ? "synthetic-manual127-b" : session.access_token, user: actor });
const query = "검색어 보존과 스크롤 상태";
const seeds = Array.from({ length: 90 }, (_, index) => ({ id: "70000000-0000-4000-8000-" + String(127000 + index).padStart(12, "0"), user_id: uid, title: `127 아주 긴 한국어 목록 검증 작품 ${String(index).padStart(3, "0")} 검색어 보존과 스크롤 상태를 확인하는 합성 제목`, category: index % 2 ? "anime" : "drama", edition: "합성 2026년판", status: "watching", watched_episode_count: index, created_at: new Date(Date.UTC(2026, 10, 27, 12, 0, 0) - index * 1000).toISOString(), updated_at: "2026-11-27T12:00:00.000Z" }));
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
  let phase = "initial", listMode = options.listMode || "normal", listGate = null, closing = false, dialogDecision = null, allowedDialogs = 0;
  const activeGates = new Set(), requests = new Map();
  await context.addInitScript(value => { const key = "qa127-selected-auth"; if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(key)); }, session);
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
      const auth = request.headers().authorization; assert.ok(["Bearer synthetic-manual127", "Bearer synthetic-manual127-b"].includes(auth), "Only synthetic fixture sessions are allowed"); const actor = auth === "Bearer synthetic-manual127-b" ? userB : user;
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
        if (entry.status === 503) await fulfill({ code: "SCN127", message: "합성 목록 조회 실패입니다. 다시 시도해 주세요." }, 503); else await fulfill(sorted);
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
  page.on("dialog", async dialog => { const decision = dialogDecision; dialogDecision = null; dialogs.push({ type: dialog.type(), message: dialog.message(), decision }); if (!decision || dialog.type() !== "confirm" || !dialog.message().includes("작성한 내용을 버릴까요")) fixtureErrors.push({ phase, message: "Unexpected browser dialog" }); if (decision === "accept") await dialog.accept(); else await dialog.dismiss(); });
  const f = { context, page, rows, reads, listReplies, detailReplies, writes, externalUpdates, focusEvidence, cancellations, fixtureErrors, blocked, pageErrors, hydration, dialogs,
    setListMode(value) { assert.ok(["normal", "fail503"].includes(value)); listMode = value; },
    expectDialog(decision) { assert.ok(["accept", "dismiss"].includes(decision)); assert.equal(dialogDecision, null); dialogDecision = decision; allowedDialogs++; }, allowedDialogCount() { return allowedDialogs; },
    holdNextList(expectedAbort = false) { assert.equal(listGate, null); const hold = gate(); hold.expectedAbort = expectedAbort; listGate = hold; activeGates.add(hold); return hold; },
    replaceRows(values) { rows.splice(0, rows.length, ...structuredClone(values)); externalUpdates.push({ kind: "Synthetic server replacement, no API write", finalCount: rows.length }); },
    async switchAccount(actor = userB) { await page.evaluate(value => { localStorage.setItem("qa127-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, sessionFor(actor)); },
    prependSyntheticRow() { phase = "synthetic-prepend"; const row = { ...seeds[0], id: "70000000-0000-4000-8000-000000127999", title: "127 새로 추가된 합성 작품 검색어 보존과 스크롤 상태", created_at: "2026-11-27T12:03:00.000Z" }; rows.unshift(row); externalUpdates.push({ kind: "Synthetic server state only, no client API write", id: row.id, finalCount: rows.length }); },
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
  test("127 " + mode + " " + name + " " + profile.width, { timeout: 45000 }, async () => {
    const report = { name, ...profile, mode, passed: false, guiOrCaptureUsed: false, operatingRequests: 0, realDatabaseRlsProof: false, positionMethod: "Headless wheel setup and DOM stable seed IDs/Y/scrollTop; explicit127 return restoration is distinguished from existing FlashList MVCP on data prepend" }; let f;
    try { f = await fixture(profile, options); await run(f, report); assert.deepEqual(f.writes, []); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); assert.equal(f.dialogs.length, f.allowedDialogCount()); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3500) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, listReplies: f.listReplies, detailReplies: f.detailReplies, writes: f.writes, externalUpdates: f.externalUpdates, focusEvidence: f.focusEvidence, cancellations: f.cancellations, finalServerRowCount: f.rows.length, fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "manual-return127-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}

const normalName = "목록 다시 불러오기", errorName = "최신 목록 조회 실패 · 다시 시도";
async function observeReturn(f, anchorId) {
  const observations = [{ elapsedMs: 0, ...(await snapshot(f, anchorId)) }]; let previous = 0;
  for (const elapsedMs of [100, 250, 450, 650, 900]) { await f.page.waitForTimeout(elapsedMs - previous); previous = elapsedMs; observations.push({ elapsedMs, ...(await snapshot(f, anchorId)) }); }
  return observations;
}
function assertLocation(before, after, message) {
  assert.ok(before.anchor && after.anchor?.visible, message + ": same stable row ID must be visible"); assert.equal(before.anchor.id, after.anchor.id); assert.ok(Math.abs(before.anchor.y - after.anchor.y) <= 2, message + ": " + JSON.stringify({ before: before.anchor.y, after: after.anchor.y, scrollBefore: before.scrollTop, scrollAfter: after.scrollTop }));
}
async function openRow(f, id) {
  const row = f.rows.find(item => item.id === id); assert.ok(row); await tap(button(f.page, rowAction(row))); await f.page.waitForURL(url => url.pathname === "/library/manual/" + id);
  const input = f.page.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }); await input.waitFor(); assert.equal(await input.inputValue(), row.watched_episode_count === null ? "" : String(row.watched_episode_count)); return row;
}
async function returned(f, id, label) {
  await f.page.waitForURL(url => url.pathname === "/library/manual"); await button(f.page, normalName).waitFor(); const observations = await observeReturn(f, id); return { label, observations, final: observations.at(-1) };
}
async function wheelMore(f, delta) {
  const current = await snapshot(f); const box = await searchInput(f.page).boundingBox(); assert.ok(box); await f.page.mouse.move(box.x + box.width / 2, (current.scrollerRect.top + current.scrollerRect.bottom) / 2); await f.page.mouse.wheel(0, delta); await settle(f.page);
}
async function noOverflow(f) { const value = await f.page.evaluate(() => ({ viewport: innerWidth, width: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) })); assert.ok(value.width <= value.viewport + 1); return value; }
async function defaultList(f) { await f.page.waitForURL(url => url.pathname === "/library/manual"); await searchInput(f.page).waitFor(); await button(f.page, normalName).waitFor(); await settle(f.page); const current = await snapshot(f); assert.equal(current.query, ""); assert.ok(current.scrollTop <= 2, "No authorized departure means default top, not an old offset"); return current; }

for (const width of [320, 390, 1440]) runCase("actual row departure returns by header and browser history to the same query row and relative Y", async (f, report) => {
  const p = f.page, deep = await openDeepList(f); report.before = deep.before; report.anchorId = deep.anchorId; await openRow(f, deep.anchorId);
  await tap(button(p, "뒤로")); const first = await returned(f, deep.anchorId, "headerBack"); assert.equal(first.final.query, query); assertLocation(deep.before, first.final, "Header back must restore after actual row departure");
  assert.equal(await button(p, rowAction(f.rows.find(row => row.id === deep.anchorId))).evaluate(node => node === document.activeElement), true, "The restored row control identifies the target without scrolling on focus");
  await p.goForward(); await p.waitForURL(url => url.pathname === "/library/manual/" + deep.anchorId); await p.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }).waitFor();
  await p.goBack(); const second = await returned(f, deep.anchorId, "browserForward then Back"); assert.equal(second.final.query, query); assertLocation(first.final, second.final, "Same authorized detail entry needs a fresh return visit");
  report.returns = [first, second]; report.layout = await noOverflow(f); assert.deepEqual(f.writes, []);
}, { width });

runCase("the current returned list search and user scroll replace the old snapshot for the next history visit", async (f, report) => {
  const p = f.page, deep = await openDeepList(f); await openRow(f, deep.anchorId); await tap(button(p, "뒤로")); const first = await returned(f, deep.anchorId, "first return"); assertLocation(deep.before, first.final, "Initial return");
  const newerQuery = "작품 07"; await searchInput(p).fill(newerQuery); await settle(p); await wheelMore(f, 850); await settle(p); const current = await snapshot(f); assert.equal(current.query, newerQuery); assert.ok(current.visible.length); const anchor = current.visible.find(item => item.y >= current.scrollerRect.top) || current.visible[0]; const newer = await snapshot(f, anchor.id); report.newerUserState = newer;
  await p.goForward(); await p.waitForURL(url => url.pathname === "/library/manual/" + deep.anchorId); await p.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }).waitFor(); await p.goBack(); const second = await returned(f, anchor.id, "new user state after Forward/Back");
  assert.equal(second.final.query, newerQuery); assertLocation(newer, second.final, "Return must use the latest user search and position"); report.afterNewerState = second;
});

runCase("a user Tab and wheel before queued restoration prevent a later old-location jump", async (f, report) => {
  const p = f.page, deep = await openDeepList(f); await openRow(f, deep.anchorId);
  await p.clock.pauseAt((await p.evaluate(() => Date.now())) + 1000); await p.goBack({ waitUntil: "commit", timeout: 4000 }); await p.waitForURL(url => url.pathname === "/library/manual", { timeout: 4000 });
  await eventually(async () => { const value = await snapshot(f); return value.viewportHeight > 0 && value.scrollerRect.bottom > value.scrollerRect.top && await searchInput(p).isVisible(); }, "The returned list must be visibly laid out before the user's cancellation input while rAF alone is held");
  // Public browser Clock holds requestAnimationFrame restoration, not the product's cache/store.
  await p.keyboard.press("Tab"); const beforeWheel = await snapshot(f); const box = await searchInput(p).boundingBox(); assert.ok(box); await p.mouse.move(box.x + box.width / 2, (beforeWheel.scrollerRect.top + beforeWheel.scrollerRect.bottom) / 2); await p.mouse.wheel(0, 900);
  await p.clock.runFor(120); const chosen = await snapshot(f); assert.ok(Math.abs(chosen.scrollTop - deep.before.scrollTop) > 100, "The user cancellation path must be observed before the old location is applied");
  await p.clock.runFor(1200); report.afterCancelledJob = await snapshot(f); assert.ok(Math.abs(report.afterCancelledJob.scrollTop - chosen.scrollTop) <= 2, "No delayed old restore may override the user's position"); report.clockPausedRestorationOnly = true; report.beforeOldReturn = deep.before; report.userChosen = chosen; await p.clock.resume();
});

runCase("a deleted anchor falls to its next surviving old neighbour and an empty list uses top", async (f, report) => {
  const p = f.page, deep = await openDeepList(f), index = f.rows.findIndex(row => row.id === deep.anchorId), nextId = f.rows[index + 1].id; await openRow(f, deep.anchorId); f.replaceRows(f.rows.filter(row => row.id !== deep.anchorId)); await f.staleAndFocusRefetch();
  assert.ok(!f.listReplies.at(-1).responseIds.includes(deep.anchorId)); await tap(button(p, "뒤로")); const neighbour = await returned(f, nextId, "deleted anchor next neighbour"); assert.ok(neighbour.final.anchor?.visible); assert.ok(Math.abs(neighbour.final.anchor.y - deep.before.anchor.y) <= 2); report.neighbourReturn = neighbour;
  await openRow(f, nextId); f.replaceRows([]); await f.staleAndFocusRefetch(); await tap(button(p, "뒤로")); await p.waitForURL(url => url.pathname === "/library/manual"); await button(p, normalName).waitFor(); await settle(p); report.emptyReturn = await snapshot(f); assert.equal(report.emptyReturn.scrollTop, 0); assert.equal(f.rows.length, 0);
});

runCase("cold direct detail and full detail reload have no memory departure to restore", async (f, report) => {
  const p = f.page, id = seeds[24].id; await p.goto(base + "/library/manual/" + id); await p.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }).waitFor(); await tap(button(p, "직접 등록 작품 목록")); report.coldDirectDefault = await defaultList(f);
  const deep = await openDeepList(f); await openRow(f, deep.anchorId); await p.reload(); await p.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }).waitFor(); await tap(button(p, "직접 등록 작품 목록")); report.reloadDefault = await defaultList(f); report.headerPublicLibraryFallback = "Unchanged existing fallback source-reviewed; this private-only fixture uses the actual manual-list action, not public-library API mocks";
});

runCase("SDK account changes clear all old departure authority and the previous account cannot replay it", async (f, report) => {
  const p = f.page, deep = await openDeepList(f); await openRow(f, deep.anchorId); await tap(button(p, "뒤로")); const first = await returned(f, deep.anchorId, "A initial return"); assertLocation(deep.before, first.final, "A initial actual return");
  await f.switchAccount(); const rowB = f.rows.find(row => row.user_id === userB.id); await button(p, rowAction(rowB)).waitFor(); report.bDefault = await defaultList(f); assert.equal(await button(p, rowAction(seeds[0])).count(), 0);
  await f.switchAccount(user); await button(p, rowAction(seeds[0])).waitFor(); report.aNewDefault = await defaultList(f);
  await p.goForward(); await p.waitForURL(url => url.pathname === "/library/manual/" + deep.anchorId); await p.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }).waitFor(); await p.goBack(); report.oldEntryAfterAccountReset = await defaultList(f); report.authPath = "Synthetic sessions via existing SDK BroadcastChannel; no direct state/cache injection or DB/RLS proof";
}, { rows: [...seeds, { ...seeds[0], id: "70000000-0000-4000-8000-000000127888", user_id: userB.id, title: "127 B 계정의 별도 기록", edition: "B 합성판" }] });

runCase("126 manual read failure and prepend recovery preserve the already restored list", async (f, report) => {
  const p = f.page, deep = await openDeepList(f); await openRow(f, deep.anchorId); await tap(button(p, "뒤로")); const restored = await returned(f, deep.anchorId, "before126 read recovery"); assertLocation(deep.before, restored.final, "Actual return");
  f.setListMode("fail503"); await f.staleAndFocusRefetch(); await button(p, errorName).waitFor(); const failed = await snapshot(f, deep.anchorId); assertLocation(restored.final, failed, "Read failure retains position"); f.prependSyntheticRow(); f.setListMode("normal"); await button(p, errorName).focus(); await p.keyboard.press("Enter");
  await button(p, normalName).waitFor(); await eventually(() => f.listReplies.at(-1).fulfilled && f.listReplies.at(-1).responseIds?.length === 91, "Manual retry must return the prefixed list"); await settle(p); report.afterManualRead = await snapshot(f, deep.anchorId); assertLocation(failed, report.afterManualRead, "Existing MVCP remains valid after restored return"); assert.equal(await button(p, normalName).evaluate(node => node === document.activeElement), true); report.layout = await noOverflow(f);
});

runCase("the explicit detail manual-list action returns to its authorized source entry", async (f, report) => {
  const p = f.page, deep = await openDeepList(f); await openRow(f, deep.anchorId); const count = p.getByRole("textbox", { name: "누적 시청 회차 수", exact: true }); await count.fill("005");
  f.expectDialog("dismiss"); await tap(button(p, "직접 등록 작품 목록")); assert.equal(await count.inputValue(), "005"); assert.equal(new URL(p.url()).pathname, "/library/manual/" + deep.anchorId); assert.deepEqual(f.writes, []);
  f.expectDialog("accept"); await tap(button(p, "직접 등록 작품 목록")); const result = await returned(f, deep.anchorId, "explicit manual-list action after confirmed discard");
  assert.equal(result.final.query, query); assertLocation(deep.before, result.final, "An authorized detail list action must use its original source entry"); report.before = deep.before; report.explicitListReturn = result; assert.deepEqual(f.writes, []); report.deleteSuccessfulNavigation = "Source/pure contract only; no DELETE request permitted in this all-writes-zero QA";
});
