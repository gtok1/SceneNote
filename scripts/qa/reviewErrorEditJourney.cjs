// SCN123 baseline/candidate error context while editing the real review UI.
// No product edits, live DB/Auth/RLS, real AT/native keyboard, GUI, screenshots or remote services.
/* global __dirname */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_REVIEW_ERROR_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set an immutable synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const configPath = path.resolve(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.join(__dirname, "../../vercel.json"));
const contentRewrite = JSON.parse(fs.readFileSync(configPath, "utf8")).rewrites.find(rule => rule.source === "/content/:id");
assert.ok(contentRewrite);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-error123-ui-")));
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
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "review-error123-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const id = (kind, n) => kind + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const uid = id("1", 123001), cid = id("2", 123001), libraryId = id("3", 123001), seasonId = id("4", 123001), reviewId = id("9", 123001);
const user = { id: uid, email: "partial123@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-partial123", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const content = { id: cid, title_primary: "123 부분 저장 합성 애니", title_original: "Synthetic partial save fixture", content_type: "anime", source_api: "manual", source_id: "synthetic123", has_seasons: true, episode_count: 2, air_year: 2020, air_date: "2020-01-01", end_date: "2020-02-01", poster_url: null, content_genres: [] };
const season = { id: seasonId, content_id: cid, season_number: 1, title: "합성 시즌 1", episode_count: 2, air_year: 2020, episodes_synced_at: "2026-01-01", published_episode_numbers: [1, 2] };
const episodes = [1, 2].map(number => ({ id: id("5", 123000 + number), content_id: cid, season_id: seasonId, episode_number: number, title: "합성 회차 " + number, duration_seconds: 3600, air_date: "2020-01-01", seasons: { season_number: 1 } }));
const initialLibrary = { id: libraryId, user_id: uid, content_id: cid, season_number: 1, status: "watching", status_flags: ["watching"], watch_count: 1, first_watched_at: "2024-05-06", last_watched_at: "2025-06-07", manual_watched_season_number: 1, manual_watched_episode_number: 1, manual_progress_updated_at: "2026-01-01", added_at: "2026-01-01", updated_at: "2026-01-01", contents: content };
const initialReview = { id: reviewId, user_id: uid, content_id: cid, rating: 7, one_line_review: "123 기존 한줄 후기", body: "123 기존 소감", is_spoiler: false, created_at: "2026-01-01", updated_at: "2026-01-01" };
const button = (page, name) => page.getByRole("button", { name, exact: true });
const textbox = (page, name) => page.getByRole("textbox", { name, exact: true });
const ratingButton = (page, value) => page.getByText("별점", { exact: true }).locator("..").getByRole("button", { name: `별점 ${value}점, 10점 만점`, exact: true });
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message, timeoutMs = 8000) { const until = Date.now() + timeoutMs; while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); } assert.fail(message); }
async function editableReview(page) { await textbox(page, "한줄 후기").waitFor(); await page.waitForFunction(() => { const input = document.querySelector('[aria-label="한줄 후기"]'); return input && !input.readOnly; }); await settle(page); }
async function assertDraft(page, score, memo, body, month = "07", day = "08") { for (let n = 1; n <= 10; n++) assert.equal(await ratingButton(page, n).getAttribute("aria-pressed"), String(n === score)); assert.equal(await textbox(page, "한줄 후기").inputValue(), memo); assert.equal(await textbox(page, "소감").inputValue(), body); assert.equal(await textbox(page, "마지막 본 시기 월 입력").inputValue(), month); assert.equal(await textbox(page, "마지막 본 시기 일 입력").inputValue(), day); }

const timeoutMessage = "응답이 늦어 저장 결과를 확인하지 못했어요. 연결을 확인한 뒤 다시 저장해 주세요.";
async function fixture(options = {}) {
  const width = options.width || 390, height = width === 320 ? 640 : width === 1440 ? 900 : 844;
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 500, isMobile: width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const library = structuredClone(initialLibrary), reads = [], reviewWrites = [], dateWrites = [], writeOrder = [], fixtureErrors = [], blocked = [], pageErrors = [], hydration = [], dialogs = [];
  if (options.sameYearDates) library.first_watched_at = "2025-05-06";
  let review = structuredClone(initialReview), reviewMode = "success", dateMode = "success", successfulReviewWrites = 0, reloadPlanned = false, dialogPlan = null;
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
        assert.equal(body.user_id, uid); assert.equal(body.content_id, cid); assert.equal(typeof body.rating, "number"); assert.equal(typeof body.is_spoiler, "boolean");
        const status = ["503", "timeout"].includes(reviewMode) ? 503 : 200, errorMessage = reviewMode === "timeout" ? timeoutMessage : "synthetic review failure", entry = { sequence: writeOrder.length + 1, kind: "review", status, payload: body, rowId: reviewId, errorMessage: status === 200 ? null : errorMessage }; reviewWrites.push(entry); writeOrder.push(entry);
        if (status !== 200) return fulfill({ message: errorMessage }, status);
        successfulReviewWrites++; review = { ...review, ...body, id: reviewId, updated_at: "2026-11-27T12:00:" + String(successfulReviewWrites).padStart(2, "0") + ".000Z" }; return fulfill(review);
      }
      if (pathname === "/rest/v1/user_library_items" && method === "PATCH") {
        assert.equal(equal("id"), library.id); assert.deepEqual(Object.keys(body).sort(), ["first_watched_at", "last_watched_at"]);
        const status = ["503", "timeout"].includes(dateMode) ? 503 : 200, errorMessage = dateMode === "timeout" ? timeoutMessage : "synthetic date failure", entry = { sequence: writeOrder.length + 1, kind: "date", status, payload: body, rowId: library.id, errorMode: dateMode, errorMessage: status === 200 ? null : errorMessage }; dateWrites.push(entry); writeOrder.push(entry);
        if (status !== 200) return fulfill({ message: errorMessage }, status);
        Object.assign(library, body); return fulfill([{ id: library.id }]);
      }
      assert.ok(["GET", "HEAD"].includes(method), "Unexpected deletion, pin, relationship or other write: " + pathname);
      if (pathname === "/auth/v1/user") return fulfill(user);
      if (pathname === "/rest/v1/profiles") return fulfill(shape([{ id: uid, search_filters: {}, subscribed_ott_ids: [] }]));
      if (pathname === "/rest/v1/contents") return fulfill(shape(filter([content])));
      if (pathname === "/rest/v1/seasons") return fulfill(shape(filter([season])));
      if (pathname === "/rest/v1/episodes") return fulfill(shape(filter(episodes)));
      if (pathname === "/rest/v1/user_library_items") return fulfill(shape(filter([library])));
      if (pathname === "/rest/v1/reviews") return fulfill(shape([review]));
      assert.ok(!pathname.includes("/functions/") && !pathname.includes("/rpc/")); return fulfill(single ? null : []);
    } catch (error) { fixtureErrors.push({ pathname, method, message: error.message }); return route.abort(); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (["warning", "error"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  page.on("dialog", async dialog => { const plan = dialogPlan; dialogPlan = null; const reload = reloadPlanned && dialog.type() === "beforeunload", planned = reload || plan?.type === dialog.type(), decision = reload ? "accept" : plan?.decision || "dismiss"; dialogs.push({ type: dialog.type(), message: dialog.message(), planned, decision }); if (!planned) fixtureErrors.push({ pathname: new URL(page.url()).pathname, message: "Unexpected browser dialog" }); if (decision === "accept") await dialog.accept(); else await dialog.dismiss(); });
  return { context, page, library, reads, reviewWrites, dateWrites, writeOrder, fixtureErrors, blocked, pageErrors, hydration, dialogs,
    savedReview() { return structuredClone(review); }, storedReviewRowCount() { return 1; }, setReviewMode(value) { reviewMode = value; }, setDateMode(value) { dateMode = value; },
    async confirmClick(control, decision) { const count = dialogs.length; dialogPlan = { type: "confirm", decision }; await tap(control); await eventually(() => dialogs.length === count + 1, "The unsaved-input confirmation must appear"); await settle(page); },
    async reloadDiscardingSyntheticDraft() { reloadPlanned = true; try { await page.reload({ waitUntil: "domcontentloaded" }); await editableReview(page); } finally { reloadPlanned = false; } },
    async close() { await context.close(); }
  };
}
function runCase(name, run, options = {}) {
  const width = options.width || 390;
  test("123 " + mode + " " + name + " " + width, { timeout: 60000 }, async () => {
    const report = { name, width, height: width === 320 ? 640 : width === 1440 ? 900 : 844, mode, kind: mode === "baseline" ? "Existing behavior diagnosis" : "Scoped retry acceptance", passed: false, guiOrCaptureUsed: false, operatingRequests: 0 }; let f;
    try { f = await fixture(options); await run(f, report); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3000) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, reviewWrites: f.reviewWrites, dateWrites: f.dateWrites, writeOrder: f.writeOrder, savedReview: f.savedReview(), storedReviewRowCount: f.storedReviewRowCount(), savedDates: { first: f.library.first_watched_at, last: f.library.last_watched_at }, fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "review-error123-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}
async function openReview(f) { const p = f.page; await p.goto(base + "/library"); const card = p.getByRole("button", { name: new RegExp("^" + content.title_primary + ".* 상세 보기$") }).last(); await card.waitFor(); await tap(card); await p.waitForURL(url => url.pathname === "/content/" + cid); await editableReview(p); assert.equal(await ratingButton(p, 7).getAttribute("aria-pressed"), "true"); assert.equal(await textbox(p, "한줄 후기").inputValue(), initialReview.one_line_review); }
async function changeDates(page) { await textbox(page, "마지막 본 시기 월 입력").fill("07"); await textbox(page, "마지막 본 시기 일 입력").fill("08"); }
async function changeReview(page, score = 8, memo = "123 변경한 한줄 후기", body = "123 변경한 소감") { await tap(ratingButton(page, score)); await textbox(page, "한줄 후기").fill(memo); await textbox(page, "소감").fill(body); }
const order = f => f.writeOrder.map(entry => entry.kind + ":" + entry.status);
async function awaitFailure(page, message = "감상 기록을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.") { await page.getByText(message, { exact: true }).waitFor(); await eventually(() => button(page, "감상 저장").isEnabled(), "Failure must leave an explicit retry available"); }

const partialMessage = "별점과 후기는 저장된 상태예요. 본 시기 저장을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.";
const monthError = "마지막 본 시기의 월은 1부터 12까지 입력해 주세요.", dayError = "마지막 본 시기의 일은 1부터 31까지 입력해 주세요.";
async function currentDraft(page) {
  let rating = null; for (let value = 1; value <= 10; value++) if (await ratingButton(page, value).getAttribute("aria-pressed") === "true") rating = value;
  return { rating, oneLineReview: await textbox(page, "한줄 후기").inputValue(), body: await textbox(page, "소감").inputValue(), isSpoiler: await page.getByRole("switch", { name: "스포일러 포함", exact: true }).isChecked(), firstMonth: await textbox(page, "처음 본 시기 월 입력").inputValue(), firstDay: await textbox(page, "처음 본 시기 일 입력").inputValue(), lastMonth: await textbox(page, "마지막 본 시기 월 입력").inputValue(), lastDay: await textbox(page, "마지막 본 시기 일 입력").inputValue() };
}
async function snapshot(f, stage, message) { await f.page.getByText(message, { exact: true }).waitFor(); return { stage, displayedError: message, draft: await currentDraft(f.page), reviewPosts: f.reviewWrites.length, datePatches: f.dateWrites.length, savedReview: f.savedReview(), savedLastDate: f.library.last_watched_at }; }

if (mode === "baseline") {
runCase("partial saved-review wording remains after a new score text and spoiler edit without another save", async (f, report) => {
  const p = f.page; await openReview(f); await changeReview(p); await changeDates(p); f.setDateMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p, partialMessage);
  assert.deepEqual(order(f), ["review:200", "date:503"]); await assertDraft(p, 8, "123 변경한 한줄 후기", "123 변경한 소감"); report.editSnapshots = [await snapshot(f, "after partial success", partialMessage)];
  await tap(ratingButton(p, 9)); report.editSnapshots.push(await snapshot(f, "after new score", partialMessage));
  const memo = "123 아직 저장하지 않은 새 후기", body = "123 아직 저장하지 않은 새 소감"; await textbox(p, "한줄 후기").fill(memo); await textbox(p, "소감").fill(body); report.editSnapshots.push(await snapshot(f, "after new text", partialMessage));
  const spoiler = p.getByRole("switch", { name: "스포일러 포함", exact: true }); await spoiler.focus(); await p.keyboard.press("Space"); report.editSnapshots.push(await snapshot(f, "after new spoiler flag", partialMessage));
  await assertDraft(p, 9, memo, body); assert.equal(await spoiler.isChecked(), true); assert.equal(f.savedReview().rating, 8); assert.equal(f.savedReview().one_line_review, "123 변경한 한줄 후기"); assert.equal(f.savedReview().is_spoiler, false); assert.equal(f.library.last_watched_at, "2025-06-07"); assert.deepEqual(order(f), ["review:200", "date:503"]);
  report.savedReviewPrefixOutlivedItsSubmittedDraft = true; report.rawServerDateError = f.dateWrites[0].errorMessage;
});

runCase("local month and day errors stay after related corrections while unrelated text edits keep valid errors", async (f, report) => {
  const p = f.page; await openReview(f); await textbox(p, "마지막 본 시기 월 입력").fill("13"); await textbox(p, "마지막 본 시기 일 입력").fill("32"); await tap(button(p, "감상 저장")); await awaitFailure(p, monthError); report.validationSnapshots = [await snapshot(f, "invalid month and day submitted", monthError)];
  const memo = "123 날짜 오류 중 수정한 후기"; await textbox(p, "한줄 후기").fill(memo); report.validationSnapshots.push(await snapshot(f, "unrelated review text edit while month remains invalid", monthError));
  await textbox(p, "마지막 본 시기 월 입력").fill("07"); report.validationSnapshots.push(await snapshot(f, "month corrected but old month error still displayed", monthError));
  await tap(button(p, "감상 저장")); await awaitFailure(p, dayError); assert.equal(await p.getByText(monthError, { exact: true }).count(), 0); report.validationSnapshots.push(await snapshot(f, "resubmit exposes invalid day", dayError));
  await textbox(p, "마지막 본 시기 일 입력").fill("08"); report.validationSnapshots.push(await snapshot(f, "both date fields corrected but old day error still displayed", dayError));
  await assertDraft(p, 7, memo, initialReview.body); assert.deepEqual(f.reviewWrites, []); assert.deepEqual(f.dateWrites, []); assert.deepEqual(f.savedReview(), initialReview); assert.equal(f.library.last_watched_at, "2025-06-07"); report.relatedCorrectionsDidNotRevalidateLocalMessage = true; report.unrelatedEditDidNotHideAStillValidMonthError = true;
});

runCase("a raw server review failure remains valid when only unsaved watch-date inputs change", async (f, report) => {
  const p = f.page; await openReview(f); await changeReview(p); await changeDates(p); f.setReviewMode("timeout"); await tap(button(p, "감상 저장")); await awaitFailure(p, timeoutMessage);
  assert.deepEqual(order(f), ["review:503"]); assert.deepEqual(f.dateWrites, []); assert.deepEqual(f.savedReview(), initialReview); report.serverErrorSnapshots = [await snapshot(f, "server failure", timeoutMessage)];
  await textbox(p, "마지막 본 시기 월 입력").fill("08"); await textbox(p, "마지막 본 시기 일 입력").fill("09"); report.serverErrorSnapshots.push(await snapshot(f, "date draft changed without another request", timeoutMessage));
  await assertDraft(p, 8, "123 변경한 한줄 후기", "123 변경한 소감", "08", "09"); assert.deepEqual(order(f), ["review:503"]); assert.deepEqual(f.dateWrites, []); assert.deepEqual(f.savedReview(), initialReview); assert.equal(f.library.last_watched_at, "2025-06-07");
  report.rawServerReviewError = f.reviewWrites[0].errorMessage; assert.equal(report.rawServerReviewError, timeoutMessage); report.serverErrorWasNotClearedByInput = true; report.syntheticTimeoutMessageOnly = true; report.realFifteenSecondAbortVerified = false;
});
}

const savedPrefix = "별점과 후기는 저장된 상태예요. ", changedPrefix = "앞서 저장한 감상은 남아 있어요. 새로 고친 감상은 아직 저장하지 않았어요. ";
async function setSpoiler(page, checked) { const control = page.getByRole("switch", { name: "스포일러 포함", exact: true }); if (await control.isChecked() !== checked) { await control.focus(); await page.keyboard.press("Space"); } assert.equal(await control.isChecked(), checked); }
async function assertHidden(page, message) { await settle(page); assert.equal(await page.getByText(message, { exact: true }).count(), 0, "The obsolete scoped message should be hidden"); }
async function assertFeedbackFits(page, message) { const text = page.getByText(message, { exact: true }); await text.scrollIntoViewIfNeeded(); const box = await text.boundingBox(), width = await page.evaluate(() => innerWidth); assert.ok(box && box.x >= -1 && box.x + box.width <= width + 1); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Feedback must not create horizontal overflow"); await button(page, "감상 저장").scrollIntoViewIfNeeded(); assert.ok(await button(page, "감상 저장").isVisible(), "The save action remains reachable by scrolling"); }
async function awaitSuccess(page) { await page.getByText("내 감상을 저장했어요.", { exact: true }).last().waitFor(); await eventually(() => button(page, "감상 저장").isEnabled(), "The successful save must settle before navigation"); await settle(page); }

if (mode === "candidate") {
  for (const width of [320, 390, 1440]) {
    runCase("saved and unsaved review wording follows exact edits and preserves date failure until reload or save", async (f, report) => {
      const p = f.page, rawError = width === 390 ? timeoutMessage : "본 시기 저장을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.";
      await openReview(f); await changeReview(p); await changeDates(p); f.setDateMode(width === 390 ? "timeout" : "503"); await tap(button(p, "감상 저장")); await awaitFailure(p, savedPrefix + rawError); report.editSnapshots = [await snapshot(f, "submitted review remains saved", savedPrefix + rawError)];
      await tap(ratingButton(p, 9)); report.editSnapshots.push(await snapshot(f, "new rating remains unsaved", changedPrefix + rawError));
      const memo = "123 새로 편집한 미저장 후기", body = "123 새로 편집한 미저장 소감"; await textbox(p, "한줄 후기").fill(memo); await textbox(p, "소감").fill(body); await setSpoiler(p, true); report.editSnapshots.push(await snapshot(f, "new text and spoiler remain unsaved", changedPrefix + rawError)); await assertFeedbackFits(p, changedPrefix + rawError);
      assert.equal(f.reviewWrites.length, 1); assert.equal(f.dateWrites.length, 1); assert.equal(f.savedReview().rating, 8); assert.equal(f.savedReview().is_spoiler, false);
      await tap(ratingButton(p, 8)); await textbox(p, "한줄 후기").fill("123 변경한 한줄 후기"); await textbox(p, "소감").fill("123 변경한 소감"); await setSpoiler(p, false); report.editSnapshots.push(await snapshot(f, "exact review restoration uses saved wording again", savedPrefix + rawError));
      await textbox(p, "마지막 본 시기 월 입력").fill("08"); await textbox(p, "마지막 본 시기 일 입력").fill("09"); report.editSnapshots.push(await snapshot(f, "date-only editing preserves the server error and saved-review wording", savedPrefix + rawError)); assert.deepEqual(order(f), ["review:200", "date:503"]);
      await f.confirmClick(button(p, "뒤로"), "dismiss"); await assertDraft(p, 8, "123 변경한 한줄 후기", "123 변경한 소감", "08", "09"); await p.getByText(savedPrefix + rawError, { exact: true }).waitFor();
      await f.reloadDiscardingSyntheticDraft(); await assertDraft(p, 8, "123 변경한 한줄 후기", "123 변경한 소감", "06", "07"); await setSpoiler(p, false); await assertHidden(p, savedPrefix + rawError); assert.deepEqual(order(f), ["review:200", "date:503"]);
      await changeDates(p); f.setDateMode("success"); await tap(button(p, "감상 저장")); await awaitSuccess(p); assert.deepEqual(order(f), ["review:200", "date:503", "date:200"]);
      await p.reload(); await editableReview(p); await assertDraft(p, 8, "123 변경한 한줄 후기", "123 변경한 소감"); assert.equal(await p.getByRole("switch", { name: "스포일러 포함", exact: true }).isChecked(), false); assert.equal(f.reviewWrites.length, 1); assert.equal(f.dateWrites.length, 2);
      report.editOnlyActionsDidNotWrite = true; report.exactRestorationRecoveredSavedWording = true; report.reloadAndExplicitDateSaveRestoredCorrectValues = true; report.syntheticTimeoutMessageOnly = width === 390; report.realFifteenSecondAbortVerified = false;
    }, { width });
  }
  runCase("a newly edited review is explicitly saved with its new score text and spoiler after partial failure", async (f, report) => {
    const p = f.page; await openReview(f); await changeReview(p); await changeDates(p); f.setDateMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p, partialMessage);
    const memo = "123 명시 저장할 새 후기", body = "123 명시 저장할 새 소감"; await changeReview(p, 9, memo, body); await setSpoiler(p, true); await p.getByText(changedPrefix + "본 시기 저장을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor(); assert.deepEqual(order(f), ["review:200", "date:503"]);
    f.setDateMode("success"); await tap(button(p, "감상 저장")); await awaitSuccess(p); assert.deepEqual(order(f), ["review:200", "date:503", "review:200", "date:200"]); assert.equal(f.reviewWrites[1].payload.rating, 9); assert.equal(f.reviewWrites[1].payload.is_spoiler, true); assert.equal(f.reviewWrites[1].payload.one_line_review, memo); assert.equal(f.reviewWrites[1].payload.body, body);
    await p.reload(); await editableReview(p); await assertDraft(p, 9, memo, body); assert.equal(await p.getByRole("switch", { name: "스포일러 포함", exact: true }).isChecked(), true); assert.equal(f.reviewWrites.length, 2); assert.equal(f.dateWrites.length, 2); report.newDraftWasSavedOnlyAfterExplicitSubmit = true;
  });
  runCase("last-date raw edits hide only the previous message and explicit submit still validates invalid values", async (f, report) => {
    const p = f.page; await openReview(f); await textbox(p, "마지막 본 시기 월 입력").fill("13"); await textbox(p, "마지막 본 시기 일 입력").fill("32"); await tap(button(p, "감상 저장")); await awaitFailure(p, monthError); report.validationSnapshots = [await snapshot(f, "original invalid month", monthError)];
    const memo = "123 검증 중 입력한 후기"; await textbox(p, "한줄 후기").fill(memo); await p.getByText(monthError, { exact: true }).waitFor(); await textbox(p, "처음 본 시기 월 입력").fill("04"); await p.getByText(monthError, { exact: true }).waitFor(); await textbox(p, "처음 본 시기 월 입력").fill("05"); await p.getByText(monthError, { exact: true }).waitFor();
    await textbox(p, "마지막 본 시기 월 입력").fill("14"); await assertHidden(p, monthError); assert.deepEqual(f.writeOrder, []); await textbox(p, "마지막 본 시기 월 입력").fill("13"); await p.getByText(monthError, { exact: true }).waitFor();
    await textbox(p, "마지막 본 시기 월 입력").fill("14"); await assertHidden(p, monthError); await tap(button(p, "감상 저장")); await awaitFailure(p, monthError); assert.deepEqual(f.writeOrder, []); report.validationSnapshots.push(await snapshot(f, "a different invalid month is rejected on explicit submit", monthError));
    await textbox(p, "마지막 본 시기 월 입력").fill("07"); await assertHidden(p, monthError); assert.equal(await p.getByText(dayError, { exact: true }).count(), 0); await tap(button(p, "감상 저장")); await awaitFailure(p, dayError); assert.deepEqual(f.writeOrder, []);
    await textbox(p, "마지막 본 시기 일 입력").fill("08"); await assertHidden(p, dayError); assert.deepEqual(f.writeOrder, []); await tap(button(p, "감상 저장")); await awaitSuccess(p); assert.deepEqual(order(f), ["review:200", "date:200"]);
    await p.reload(); await editableReview(p); await assertDraft(p, 7, memo, initialReview.body); report.relatedRawEditWasNotTreatedAsValidationSuccess = true; report.originalRawValueRestoredTheOldError = true;
  });
  runCase("first-date and range feedback retain their own date scope until related raw inputs change", async (f, report) => {
    const p = f.page, firstError = "처음 본 시기의 월은 1부터 12까지 입력해 주세요.", rangeError = "처음 본 시기가 마지막 본 시기보다 늦을 수 없습니다.";
    await openReview(f); await button(p, "처음 본 시기 연도, 2025년").waitFor(); await textbox(p, "처음 본 시기 월 입력").fill("13"); await tap(button(p, "감상 저장")); await awaitFailure(p, firstError);
    await textbox(p, "마지막 본 시기 월 입력").fill("07"); await p.getByText(firstError, { exact: true }).waitFor(); assert.deepEqual(f.writeOrder, []);
    await textbox(p, "처음 본 시기 월 입력").fill("08"); await assertHidden(p, firstError); assert.equal(await p.getByText(rangeError, { exact: true }).count(), 0); await tap(button(p, "감상 저장")); await awaitFailure(p, rangeError); assert.deepEqual(f.writeOrder, []);
    const memo = "123 날짜 범위 검증 중 후기"; await textbox(p, "한줄 후기").fill(memo); await p.getByText(rangeError, { exact: true }).waitFor(); report.rangeSnapshot = await snapshot(f, "review-only edit keeps the date-range error", rangeError);
    await textbox(p, "처음 본 시기 월 입력").fill("05"); await assertHidden(p, rangeError); assert.deepEqual(f.writeOrder, []); await tap(button(p, "감상 저장")); await awaitSuccess(p); assert.deepEqual(order(f), ["review:200", "date:200"]); assert.equal(f.library.first_watched_at, "2025-05-06"); assert.equal(f.library.last_watched_at, "2025-07-07");
    await p.reload(); await editableReview(p); await assertDraft(p, 7, memo, initialReview.body, "07", "07"); report.firstAndRangeScopesStayedIndependentOfReviewText = true;
  }, { sameYearDates: true });
  runCase("raw server errors survive new review and date edits until the explicit successful retry", async (f, report) => {
    const p = f.page; await openReview(f); await changeReview(p); await changeDates(p); f.setReviewMode("timeout"); await tap(button(p, "감상 저장")); await awaitFailure(p, timeoutMessage);
    const memo = "123 서버 오류 뒤 입력한 새 후기", body = "123 서버 오류 뒤 입력한 새 소감"; await changeReview(p, 9, memo, body); await setSpoiler(p, true); await textbox(p, "마지막 본 시기 월 입력").fill("08"); await textbox(p, "마지막 본 시기 일 입력").fill("09"); report.serverErrorSnapshots = [await snapshot(f, "all new inputs keep the unchanged raw server error", timeoutMessage)];
    assert.deepEqual(order(f), ["review:503"]); assert.deepEqual(f.dateWrites, []); assert.deepEqual(f.savedReview(), initialReview); assert.equal(f.reviewWrites[0].errorMessage, timeoutMessage);
    f.setReviewMode("success"); await tap(button(p, "감상 저장")); await awaitSuccess(p); assert.deepEqual(order(f), ["review:503", "review:200", "date:200"]); assert.equal(f.savedReview().rating, 9); assert.equal(f.savedReview().is_spoiler, true); assert.equal(f.library.last_watched_at, "2025-08-09");
    await p.reload(); await editableReview(p); await assertDraft(p, 9, memo, body, "08", "09"); assert.equal(await p.getByRole("switch", { name: "스포일러 포함", exact: true }).isChecked(), true); await assertHidden(p, timeoutMessage); report.serverErrorWasNotClearedByUnsavedInput = true; report.syntheticTimeoutMessageOnly = true; report.realFifteenSecondAbortVerified = false;
  });
}
