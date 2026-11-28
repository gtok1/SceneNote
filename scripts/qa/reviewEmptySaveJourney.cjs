// SCN121 read-only product diagnosis through a synthetic web UI.
// Baseline assertions record existing behavior, not acceptance of a desired fix.
// Headless only; no GUI/capture, real services/data, native keyboard or screen reader.
/* global __dirname */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_REVIEW_EMPTY_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set a synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const configPath = path.resolve(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.join(__dirname, "../../vercel.json"));
const contentRewrite = JSON.parse(fs.readFileSync(configPath, "utf8")).rewrites.find(rule => rule.source === "/content/:id");
assert.ok(contentRewrite);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-review121-ui-")));
const reports = [], api = "https://fixture.invalid";
let server, browser, base;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
  fs.mkdirSync(artifacts, { recursive: true }); assert.ok(fs.existsSync(path.join(webRoot, "index.html")));
  server = http.createServer((request, response) => {
    if (!["GET", "HEAD"].includes(request.method)) { response.writeHead(405).end(); return; }
    let relative;
    try { relative = decodeURIComponent(new URL(request.url, base).pathname).replace(/^\/+/, ""); }
    catch { response.writeHead(400).end(); return; }
    const dynamic = /^content\/[^/]+$/.test(relative) ? contentRewrite.destination.slice(1) : relative;
    const file = [relative, relative + ".html", path.join(relative, "index.html"), dynamic]
      .map(name => path.resolve(webRoot, name)).find(candidate => candidate.startsWith(webRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    if (request.method === "HEAD") response.end(); else fs.createReadStream(file).pipe(response);
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); }); base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, ...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE } : {}) });
});
after(async () => {
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "review-empty121-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const id = (kind, n) => kind + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const uid = id("1", 121001), cid = id("2", 121001), libraryId = id("3", 121001), seasonId = id("4", 121001);
const user = { id: uid, email: "review121@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-review121", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const content = { id: cid, title_primary: "121 감상 비우기 합성 애니", title_original: "Synthetic review fixture", content_type: "anime", source_api: "manual", source_id: "synthetic121", has_seasons: true, episode_count: 2, air_year: 2020, air_date: "2020-01-01", end_date: "2020-02-01", poster_url: null, content_genres: [] };
const season = { id: seasonId, content_id: cid, season_number: 1, title: "합성 시즌 1", episode_count: 2, air_year: 2020, episodes_synced_at: "2026-01-01", published_episode_numbers: [1, 2] };
const episodes = [1, 2].map(number => ({ id: id("5", 121000 + number), content_id: cid, season_id: seasonId, episode_number: number, title: "합성 회차 " + number, duration_seconds: 3600, air_date: "2020-01-01", seasons: { season_number: 1 } }));
const initialLibrary = { id: libraryId, user_id: uid, content_id: cid, season_number: 1, status: "watching", status_flags: ["watching"], watch_count: 1, first_watched_at: "2024-05-06", last_watched_at: "2025-06-07", manual_watched_season_number: 1, manual_watched_episode_number: 1, manual_progress_updated_at: "2026-01-01", added_at: "2026-01-01", updated_at: "2026-01-01", contents: content };
const initialReview = { id: id("9", 121001), user_id: uid, content_id: cid, rating: 7, one_line_review: "121 기존에 저장한 한줄 후기", body: "121 기존에 저장한 소감 본문", is_spoiler: false, created_at: "2026-01-01", updated_at: "2026-01-01" };
const button = (page, name) => page.getByRole("button", { name, exact: true });
const textbox = (page, name) => page.getByRole("textbox", { name, exact: true });
const ratingButton = (page, value) => page.getByText("별점", { exact: true }).locator("..").getByRole("button", { name: `별점 ${value}점, 10점 만점`, exact: true });
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message, timeoutMs = 8000) { const until = Date.now() + timeoutMs; while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); } assert.fail(message); }
async function assertNoRating(page) { for (let value = 1; value <= 10; value++) assert.equal(await ratingButton(page, value).getAttribute("aria-pressed"), "false"); }
async function editableReview(page) { await textbox(page, "한줄 후기").waitFor(); await page.waitForFunction(() => { const input = document.querySelector('[aria-label="한줄 후기"]'); return input && !input.readOnly; }); await settle(page); }

async function fixture(options = {}) {
  const width = options.width || 390, height = width === 320 ? 640 : width === 1440 ? 900 : 844;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 500, isMobile: width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const library = structuredClone(initialLibrary), reads = [], reviewWrites = [], dateWrites = [], fixtureErrors = [], blocked = [], pageErrors = [], hydration = [], dialogs = [];
  const seedReview = options.reviewState === "none" ? null : options.reviewState === "empty" ? { ...initialReview, rating: null, one_line_review: null, body: null } : options.reviewState === "fractional" ? { ...initialReview, rating: 4.5 } : initialReview;
  let review = structuredClone(seedReview), reloadPlanned = false, dialogPlan = null, dateMode = "success";
  await context.addInitScript(value => { localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); }, session);
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname, method = request.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PATCH,HEAD,OPTIONS", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const fulfill = (data, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(data) });
    const equal = key => url.searchParams.get(key)?.replace(/^eq\./, "");
    const filter = rows => rows.filter(row => ["id", "content_id", "season_id", "user_id"].every(key => !equal(key) || row[key] === equal(key)));
    const single = (request.headers().accept || "").includes("pgrst.object"); const shape = rows => single ? rows[0] ?? null : rows;
    try {
      const body = ["POST", "PATCH"].includes(method) && request.postData() ? request.postDataJSON() : undefined; reads.push({ pathname, method, query: url.search, ...(body ? { body } : {}) });
      if (pathname === "/rest/v1/reviews" && method === "POST") {
        assert.equal(body.user_id, uid); assert.equal(body.content_id, cid); reviewWrites.push({ payload: body }); review = { ...review, ...body }; return fulfill(review);
      }
      if (pathname === "/rest/v1/user_library_items" && method === "PATCH") {
        assert.equal(equal("id"), library.id); assert.deepEqual(Object.keys(body).sort(), ["first_watched_at", "last_watched_at"]); const entry = { id: library.id, user_id: uid, payload: body, status: dateMode === "503" ? 503 : 200 }; dateWrites.push(entry); if (entry.status !== 200) return fulfill({ message: "synthetic watch-date failure" }, entry.status); Object.assign(library, body); return fulfill([{ id: library.id }]);
      }
      assert.ok(["GET", "HEAD"].includes(method), "Unexpected deletion, pin, relationship or other write: " + pathname);
      if (pathname === "/auth/v1/user") return fulfill(user);
      if (pathname === "/rest/v1/profiles") return fulfill(shape([{ id: uid, search_filters: {}, subscribed_ott_ids: [] }]));
      if (pathname === "/rest/v1/contents") return fulfill(shape(filter([content])));
      if (pathname === "/rest/v1/seasons") return fulfill(shape(filter([season])));
      if (pathname === "/rest/v1/episodes") return fulfill(shape(filter(episodes)));
      if (pathname === "/rest/v1/user_library_items") return fulfill(shape(filter([library])));
      if (pathname === "/rest/v1/reviews") return fulfill(shape(review ? [review] : []));
      assert.ok(!pathname.includes("/functions/") && !pathname.includes("/rpc/")); return fulfill(single ? null : []);
    } catch (error) { fixtureErrors.push({ pathname, method, message: error.message }); return route.abort(); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (["warning", "error"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  page.on("dialog", async dialog => { const plan = dialogPlan; dialogPlan = null; const plannedReload = reloadPlanned && dialog.type() === "beforeunload", planned = plannedReload || plan?.type === dialog.type(), decision = plannedReload ? "accept" : plan?.decision || "dismiss"; dialogs.push({ type: dialog.type(), message: dialog.message(), planned, decision }); if (!planned) fixtureErrors.push({ pathname: new URL(page.url()).pathname, message: "Unplanned browser dialog" }); if (decision === "accept") await dialog.accept(); else await dialog.dismiss(); });
  return { context, page, library, reads, reviewWrites, dateWrites, fixtureErrors, blocked, pageErrors, hydration, dialogs, seedReview: structuredClone(seedReview),
    savedReview() { return structuredClone(review); },
    setDateMode(value) { dateMode = value; },
    async confirmClick(control, decision) { const count = dialogs.length; dialogPlan = { type: "confirm", decision }; await tap(control); await eventually(() => dialogs.length === count + 1, "The unsaved-review discard confirmation must appear"); await settle(page); },
    async reloadDiscardingSyntheticDraft() { reloadPlanned = true; try { await page.reload({ waitUntil: "domcontentloaded" }); await editableReview(page); } finally { reloadPlanned = false; } },
    async close() { await context.close(); }
  };
}
function runCase(name, run, options = {}) {
  const width = options.width || 390;
  test("121 " + mode + " " + name + " " + width, { timeout: 60000 }, async () => {
    const report = { name, width, height: width === 320 ? 640 : width === 1440 ? 900 : 844, mode, kind: mode === "baseline" ? "Existing behavior diagnosis" : "Scoped feedback acceptance", passed: false, guiOrCaptureUsed: false, operatingRequests: 0 }; let f;
    try { f = await fixture(options); await run(f, report); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3000) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, reviewWrites: f.reviewWrites, dateWrites: f.dateWrites, savedReview: f.savedReview(), savedDates: { first: f.library.first_watched_at, last: f.library.last_watched_at }, fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "review-empty121-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}
async function openReview(f, report) {
  const p = f.page; await p.goto(base + "/library"); const card = p.getByRole("button", { name: new RegExp("^" + content.title_primary + ".* 상세 보기$") }).last(); await card.waitFor(); await tap(card); await p.waitForURL(url => url.pathname === "/content/" + cid); await editableReview(p);
  const panel = p.getByText("내 감상", { exact: true }).locator("../.."); report.reviewDeletionButtons = await panel.getByRole("button", { name: /(?:감상|후기|소감).*(?:삭제|지우기)/ }).allTextContents(); report.libraryDeletionButtonCount = await button(p, "내 목록에서 삭제").count(); assert.deepEqual(report.reviewDeletionButtons, []); report.libraryDeletionWasNotPressed = true;
  for (let value = 1; value <= 10; value++) assert.equal(await ratingButton(p, value).getAttribute("aria-pressed"), String(f.seedReview?.rating === value));
  assert.equal(await textbox(p, "한줄 후기").inputValue(), f.seedReview?.one_line_review ?? ""); assert.equal(await textbox(p, "소감").inputValue(), f.seedReview?.body ?? "");
}
const blankLine = "   ", blankBody = " \n ";
async function clearDraft(f) { const p = f.page; await ratingButton(p, 7).focus(); await p.keyboard.press("Space"); await assertNoRating(p); await textbox(p, "한줄 후기").fill(blankLine); await textbox(p, "소감").fill(blankBody); }
async function assertBlankDraft(page) { await assertNoRating(page); assert.equal(await textbox(page, "한줄 후기").inputValue(), blankLine); assert.equal(await textbox(page, "소감").inputValue(), blankBody); }
async function assertOriginalReviewRestored(f) { await editableReview(f.page); assert.equal(await ratingButton(f.page, 7).getAttribute("aria-pressed"), "true"); assert.equal(await textbox(f.page, "한줄 후기").inputValue(), initialReview.one_line_review); assert.equal(await textbox(f.page, "소감").inputValue(), initialReview.body); assert.deepEqual(f.savedReview(), initialReview); }

if (mode === "baseline") {
runCase("clearing a saved review without date changes is rejected and restores the old review after reload", async (f, report) => {
  const p = f.page; await openReview(f, report); await clearDraft(f); assert.deepEqual(f.reviewWrites, []); assert.deepEqual(f.dateWrites, []);
  await tap(button(p, "감상 저장")); await p.getByText("별점, 후기 또는 본 시기를 입력해 주세요.", { exact: true }).waitFor(); await assertBlankDraft(p);
  assert.deepEqual(f.reviewWrites, []); assert.deepEqual(f.dateWrites, []); assert.deepEqual(f.savedReview(), initialReview); report.emptyReviewCouldNotBeSaved = true;
  await f.reloadDiscardingSyntheticDraft(); await assertOriginalReviewRestored(f); assert.deepEqual(f.reviewWrites, []); assert.deepEqual(f.dateWrites, []); report.oldReviewRestoredAfterExplicitDraftDiscardReload = true;
});

runCase("clearing a saved review with a date change writes only dates and reports general success", async (f, report) => {
  const p = f.page; await openReview(f, report); await clearDraft(f); await textbox(p, "마지막 본 시기 월 입력").fill("07"); await textbox(p, "마지막 본 시기 일 입력").fill("08");
  await tap(button(p, "감상 저장")); await p.getByText("내 감상을 저장했어요.", { exact: true }).waitFor(); await assertBlankDraft(p);
  assert.deepEqual(f.reviewWrites, []); assert.deepEqual(f.dateWrites, [{ id: libraryId, user_id: uid, payload: { first_watched_at: "2024-05-06", last_watched_at: "2025-07-08" }, status: 200 }]); assert.deepEqual(f.savedReview(), initialReview);
  report.generalSuccessWithOldReviewStillStored = true; report.blankReviewDraftRemainedAfterSuccess = true;
  await f.reloadDiscardingSyntheticDraft(); await assertOriginalReviewRestored(f); assert.equal(await textbox(p, "마지막 본 시기 월 입력").inputValue(), "07"); assert.equal(await textbox(p, "마지막 본 시기 일 입력").inputValue(), "08"); assert.equal(f.dateWrites.length, 1); assert.deepEqual(f.reviewWrites, []); report.onlyDateChangePersistedAfterReload = true;
});
}

const retainedMessage = "본 시기만 저장했어요. 기존 별점과 후기는 그대로 남아 있어요.", generalMessage = "내 감상을 저장했어요.";
async function changeLastWatchDate(page) { await textbox(page, "마지막 본 시기 월 입력").fill("07"); await textbox(page, "마지막 본 시기 일 입력").fill("08"); }
async function assertSuccessAlert(page, message) {
  const alert = page.getByRole("alert").filter({ hasText: message }); await alert.waitFor();
  const cdp = await page.context().newCDPSession(page);
  try {
    const { nodes } = await cdp.send("Accessibility.getFullAXTree"), byId = new Map(nodes.map(node => [node.nodeId, node]));
    const texts = node => [node.name?.value || "", ...(node.childIds || []).flatMap(id => byId.has(id) ? texts(byId.get(id)) : [])];
    const found = nodes.filter(node => !node.ignored && node.role?.value === "alert").map(node => texts(node).join(" ")).find(text => text.includes(message));
    assert.ok(found, "The success message must be inside an exposed web AX alert");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "The longer feedback message must not overflow horizontally");
    const box = await alert.boundingBox(), width = await page.evaluate(() => innerWidth); assert.ok(box && box.x >= -1 && box.x + box.width <= width + 1, "The alert must fit the viewport");
    return { role: "alert", descendantText: found };
  } finally { await cdp.detach(); }
}
function assertOnlySavedDate(f, requests = 1) { assert.deepEqual(f.reviewWrites, []); assert.equal(f.dateWrites.length, requests); assert.deepEqual(f.dateWrites.at(-1), { id: libraryId, user_id: uid, payload: { first_watched_at: "2024-05-06", last_watched_at: "2025-07-08" }, status: 200 }); }

if (mode === "candidate") {
  for (const width of [320, 390, 1440]) {
    runCase("empty review date-only feedback preserves stored review and dirty draft until explicit discard", async (f, report) => {
      const p = f.page; await openReview(f, report); await clearDraft(f); await changeLastWatchDate(p); await tap(button(p, "감상 저장"));
      report.axAlert = await assertSuccessAlert(p, retainedMessage); assert.equal(await p.getByText(generalMessage, { exact: true }).count(), 0); await assertBlankDraft(p); assertOnlySavedDate(f); assert.deepEqual(f.savedReview(), initialReview);
      await f.confirmClick(button(p, "뒤로"), "dismiss"); await assertBlankDraft(p); assertOnlySavedDate(f); assert.equal(await textbox(p, "마지막 본 시기 월 입력").inputValue(), "07");
      await f.confirmClick(button(p, "뒤로"), "accept"); await p.waitForURL(url => url.pathname === "/library"); await openReview(f, report); await assertOriginalReviewRestored(f); assertOnlySavedDate(f); assert.equal(await textbox(p, "마지막 본 시기 월 입력").inputValue(), "07"); assert.equal(await textbox(p, "마지막 본 시기 일 입력").inputValue(), "08");
      await f.reloadDiscardingSyntheticDraft(); await assertOriginalReviewRestored(f); assertOnlySavedDate(f); assert.equal(await textbox(p, "마지막 본 시기 월 입력").inputValue(), "07"); assert.equal(await textbox(p, "마지막 본 시기 일 입력").inputValue(), "08");
      report.reviewWasRetainedWithoutWriting = true; report.dirtyDraftDiscardNeededAnExplicitChoice = true; report.explicitRefreshRestoredReviewAndSavedDatesWithoutWriting = true;
    }, { width });
  }
  for (const reviewState of ["none", "empty"]) {
    runCase("date-only save with " + (reviewState === "none" ? "no review" : "an empty legacy review row") + " keeps the ordinary success message", async (f, report) => {
      const p = f.page; await openReview(f, report); await assertNoRating(p); await changeLastWatchDate(p); await tap(button(p, "감상 저장")); report.axAlert = await assertSuccessAlert(p, generalMessage);
      assert.equal(await p.getByText(retainedMessage, { exact: true }).count(), 0); assertOnlySavedDate(f); assert.deepEqual(f.savedReview(), f.seedReview);
      await f.reloadDiscardingSyntheticDraft(); await assertNoRating(p); assert.equal(await textbox(p, "한줄 후기").inputValue(), ""); assert.equal(await textbox(p, "소감").inputValue(), ""); assert.equal(await textbox(p, "마지막 본 시기 월 입력").inputValue(), "07"); assertOnlySavedDate(f); assert.deepEqual(f.savedReview(), f.seedReview);
      report.reviewState = reviewState;
    }, { reviewState });
  }
  runCase("partial clearing preserves a fractional score and saves nullable text with ordinary feedback", async (f, report) => {
    const p = f.page; await openReview(f, report); await p.getByText("4.5/10", { exact: true }).waitFor(); await textbox(p, "한줄 후기").fill(blankLine); await textbox(p, "소감").fill(blankBody); await tap(button(p, "감상 저장")); report.axAlert = await assertSuccessAlert(p, generalMessage);
    assert.equal(await p.getByText(retainedMessage, { exact: true }).count(), 0); assert.equal(f.reviewWrites.length, 1); assert.equal(f.reviewWrites[0].payload.rating, 4.5); assert.equal(f.reviewWrites[0].payload.one_line_review, null); assert.equal(f.reviewWrites[0].payload.body, null); assert.deepEqual(f.dateWrites, []);
    await f.reloadDiscardingSyntheticDraft(); await p.getByText("4.5/10", { exact: true }).waitFor(); await assertNoRating(p); assert.equal(await textbox(p, "한줄 후기").inputValue(), ""); assert.equal(await textbox(p, "소감").inputValue(), ""); assert.equal(f.savedReview().rating, 4.5); assert.equal(f.reviewWrites.length, 1); report.fractionalScoreStayedExact = true;
  }, { reviewState: "fractional" });
  runCase("failed date-only save keeps blank review draft and emits accurate success only after retry", async (f, report) => {
    const p = f.page; await openReview(f, report); await clearDraft(f); await changeLastWatchDate(p); f.setDateMode("503"); await tap(button(p, "감상 저장"));
    await p.getByText("감상 기록을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor(); await eventually(() => button(p, "감상 저장").isEnabled(), "The failed date save must unlock manual retry"); await assertBlankDraft(p);
    assert.equal(await textbox(p, "마지막 본 시기 월 입력").inputValue(), "07"); assert.equal(await textbox(p, "마지막 본 시기 일 입력").inputValue(), "08");
    assert.equal(await p.getByText(retainedMessage, { exact: true }).count(), 0); assert.equal(await p.getByText(generalMessage, { exact: true }).count(), 0); assert.deepEqual(f.reviewWrites, []); assert.equal(f.library.last_watched_at, "2025-06-07"); assert.equal(f.dateWrites.length, 1); assert.equal(f.dateWrites[0].status, 503); assert.deepEqual(f.savedReview(), initialReview);
    f.setDateMode("success"); await tap(button(p, "감상 저장")); report.axAlert = await assertSuccessAlert(p, retainedMessage); await assertBlankDraft(p); assertOnlySavedDate(f, 2); assert.deepEqual(f.dateWrites.map(write => write.status), [503, 200]);
    await f.reloadDiscardingSyntheticDraft(); await assertOriginalReviewRestored(f); assert.equal(await textbox(p, "마지막 본 시기 월 입력").inputValue(), "07"); assertOnlySavedDate(f, 2); report.successfulDateWrites = 1;
  });
}
