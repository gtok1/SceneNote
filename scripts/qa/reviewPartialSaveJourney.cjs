// SCN122 baseline diagnosis: real review UI, ordered synthetic review/date responses.
// No product edits, live DB/Auth/RLS, real AT/native keyboard, GUI, screenshots or remote services.
/* global __dirname */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_REVIEW_PARTIAL_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set an immutable synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const configPath = path.resolve(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.join(__dirname, "../../vercel.json"));
const contentRewrite = JSON.parse(fs.readFileSync(configPath, "utf8")).rewrites.find(rule => rule.source === "/content/:id");
assert.ok(contentRewrite);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-partial122-ui-")));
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
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "review-partial122-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const id = (kind, n) => kind + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const uid = id("1", 122001), cid = id("2", 122001), libraryId = id("3", 122001), seasonId = id("4", 122001), reviewId = id("9", 122001);
const user = { id: uid, email: "partial122@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-partial122", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const content = { id: cid, title_primary: "122 부분 저장 합성 애니", title_original: "Synthetic partial save fixture", content_type: "anime", source_api: "manual", source_id: "synthetic122", has_seasons: true, episode_count: 2, air_year: 2020, air_date: "2020-01-01", end_date: "2020-02-01", poster_url: null, content_genres: [] };
const season = { id: seasonId, content_id: cid, season_number: 1, title: "합성 시즌 1", episode_count: 2, air_year: 2020, episodes_synced_at: "2026-01-01", published_episode_numbers: [1, 2] };
const episodes = [1, 2].map(number => ({ id: id("5", 122000 + number), content_id: cid, season_id: seasonId, episode_number: number, title: "합성 회차 " + number, duration_seconds: 3600, air_date: "2020-01-01", seasons: { season_number: 1 } }));
const initialLibrary = { id: libraryId, user_id: uid, content_id: cid, season_number: 1, status: "watching", status_flags: ["watching"], watch_count: 1, first_watched_at: "2024-05-06", last_watched_at: "2025-06-07", manual_watched_season_number: 1, manual_watched_episode_number: 1, manual_progress_updated_at: "2026-01-01", added_at: "2026-01-01", updated_at: "2026-01-01", contents: content };
const initialReview = { id: reviewId, user_id: uid, content_id: cid, rating: 7, one_line_review: "122 기존 한줄 후기", body: "122 기존 소감", is_spoiler: false, created_at: "2026-01-01", updated_at: "2026-01-01" };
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
  let review = structuredClone(initialReview), reviewMode = "success", dateMode = "success", successfulReviewWrites = 0, reloadPlanned = false;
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
        assert.equal(body.user_id, uid); assert.equal(body.content_id, cid); assert.equal(typeof body.rating, "number"); assert.equal(body.is_spoiler, false);
        const status = reviewMode === "503" ? 503 : 200, entry = { sequence: writeOrder.length + 1, kind: "review", status, payload: body, rowId: reviewId }; reviewWrites.push(entry); writeOrder.push(entry);
        if (status !== 200) return fulfill({ message: "synthetic review failure" }, status);
        successfulReviewWrites++; review = { ...review, ...body, id: reviewId, updated_at: "2026-11-27T12:00:" + String(successfulReviewWrites).padStart(2, "0") + ".000Z" }; return fulfill(review);
      }
      if (pathname === "/rest/v1/user_library_items" && method === "PATCH") {
        assert.equal(equal("id"), library.id); assert.deepEqual(Object.keys(body).sort(), ["first_watched_at", "last_watched_at"]);
        const status = ["503", "timeout"].includes(dateMode) ? 503 : 200, entry = { sequence: writeOrder.length + 1, kind: "date", status, payload: body, rowId: library.id, errorMode: dateMode }; dateWrites.push(entry); writeOrder.push(entry);
        if (status !== 200) return fulfill({ message: dateMode === "timeout" ? timeoutMessage : "synthetic date failure" }, status);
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
  page.on("dialog", async dialog => { const planned = reloadPlanned && dialog.type() === "beforeunload"; dialogs.push({ type: dialog.type(), message: dialog.message(), planned }); if (!planned) fixtureErrors.push({ pathname: new URL(page.url()).pathname, message: "Unexpected browser dialog" }); if (planned) await dialog.accept(); else await dialog.dismiss(); });
  return { context, page, library, reads, reviewWrites, dateWrites, writeOrder, fixtureErrors, blocked, pageErrors, hydration, dialogs,
    savedReview() { return structuredClone(review); }, storedReviewRowCount() { return 1; }, setReviewMode(value) { reviewMode = value; }, setDateMode(value) { dateMode = value; },
    async reloadDiscardingSyntheticDraft() { reloadPlanned = true; try { await page.reload({ waitUntil: "domcontentloaded" }); await editableReview(page); } finally { reloadPlanned = false; } },
    async close() { await context.close(); }
  };
}
function runCase(name, run, options = {}) {
  const width = options.width || 390;
  test("122 " + mode + " " + name + " " + width, { timeout: 60000 }, async () => {
    const report = { name, width, height: width === 320 ? 640 : width === 1440 ? 900 : 844, mode, kind: mode === "baseline" ? "Existing behavior diagnosis" : "Scoped retry acceptance", passed: false, guiOrCaptureUsed: false, operatingRequests: 0 }; let f;
    try { f = await fixture(options); await run(f, report); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3000) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, reviewWrites: f.reviewWrites, dateWrites: f.dateWrites, writeOrder: f.writeOrder, savedReview: f.savedReview(), storedReviewRowCount: f.storedReviewRowCount(), savedDates: { first: f.library.first_watched_at, last: f.library.last_watched_at }, fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "review-partial122-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}
async function openReview(f) { const p = f.page; await p.goto(base + "/library"); const card = p.getByRole("button", { name: new RegExp("^" + content.title_primary + ".* 상세 보기$") }).last(); await card.waitFor(); await tap(card); await p.waitForURL(url => url.pathname === "/content/" + cid); await editableReview(p); assert.equal(await ratingButton(p, 7).getAttribute("aria-pressed"), "true"); assert.equal(await textbox(p, "한줄 후기").inputValue(), initialReview.one_line_review); }
async function changeDates(page) { await textbox(page, "마지막 본 시기 월 입력").fill("07"); await textbox(page, "마지막 본 시기 일 입력").fill("08"); }
async function changeReview(page, score = 8, memo = "122 변경한 한줄 후기", body = "122 변경한 소감") { await tap(ratingButton(page, score)); await textbox(page, "한줄 후기").fill(memo); await textbox(page, "소감").fill(body); }
const order = f => f.writeOrder.map(entry => entry.kind + ":" + entry.status);
async function awaitFailure(page, message = "감상 기록을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.") { await page.getByText(message, { exact: true }).waitFor(); await eventually(() => button(page, "감상 저장").isEnabled(), "Failure must leave an explicit retry available"); }
async function awaitSuccess(page) { await page.getByText("내 감상을 저장했어요.", { exact: true }).last().waitFor(); await eventually(() => button(page, "감상 저장").isEnabled(), "The successful save must settle before navigation or another edit"); await settle(page); }

if (mode === "baseline") {
runCase("review success then date failure repeats the same successful review upsert on date retry", async (f, report) => {
  const p = f.page; await openReview(f); await changeReview(p); await changeDates(p); f.setDateMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p);
  assert.deepEqual(order(f), ["review:200", "date:503"]); assert.equal(f.savedReview().rating, 8); assert.equal(f.savedReview().one_line_review, "122 변경한 한줄 후기"); assert.equal(f.library.last_watched_at, "2025-06-07"); await assertDraft(p, 8, "122 변경한 한줄 후기", "122 변경한 소감"); report.afterFirstPartialFailure = { savedReview: f.savedReview(), savedLastDate: f.library.last_watched_at, order: order(f) };
  f.setDateMode("success"); await tap(button(p, "감상 저장")); await awaitSuccess(p); assert.deepEqual(order(f), ["review:200", "date:503", "review:200", "date:200"]);
  assert.deepEqual(f.reviewWrites[0].payload, f.reviewWrites[1].payload); assert.equal(f.reviewWrites[0].rowId, f.reviewWrites[1].rowId); assert.equal(f.storedReviewRowCount(), 1); assert.equal(f.library.last_watched_at, "2025-07-08"); report.repeatedSuccessfulReviewPost = true;
  await p.reload(); await editableReview(p); await assertDraft(p, 8, "122 변경한 한줄 후기", "122 변경한 소감"); assert.equal(f.reviewWrites.length, 2); assert.equal(f.dateWrites.length, 2);
});

runCase("review failure stops dates and keeps both drafts until a successful ordered retry", async (f, report) => {
  const p = f.page; await openReview(f); await changeReview(p); await changeDates(p); f.setReviewMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p);
  assert.deepEqual(order(f), ["review:503"]); assert.deepEqual(f.dateWrites, []); assert.deepEqual(f.savedReview(), initialReview); assert.equal(f.library.last_watched_at, "2025-06-07"); await assertDraft(p, 8, "122 변경한 한줄 후기", "122 변경한 소감"); report.failedReviewDidNotAttemptDates = true;
  f.setReviewMode("success"); await tap(button(p, "감상 저장")); await awaitSuccess(p); assert.deepEqual(order(f), ["review:503", "review:200", "date:200"]); assert.equal(f.savedReview().rating, 8); assert.equal(f.library.last_watched_at, "2025-07-08"); assert.equal(f.storedReviewRowCount(), 1);
  await p.reload(); await editableReview(p); await assertDraft(p, 8, "122 변경한 한줄 후기", "122 변경한 소감"); assert.equal(f.reviewWrites.length, 2); assert.equal(f.dateWrites.length, 1);
});

runCase("a prior date save rewrites unchanged review but later review failure does not rewrite dates", async (f, report) => {
  const p = f.page; await openReview(f); await changeDates(p); await tap(button(p, "감상 저장")); await awaitSuccess(p); assert.deepEqual(order(f), ["review:200", "date:200"]); assert.equal(f.reviewWrites[0].payload.rating, 7); assert.equal(f.reviewWrites[0].payload.one_line_review, initialReview.one_line_review); report.dateOnlySubmitAlsoWroteUnchangedReview = true;
  const memo = "122 날짜 저장 후 새 후기", body = "122 날짜 저장 후 새 소감"; await changeReview(p, 9, memo, body); f.setReviewMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p);
  assert.deepEqual(order(f), ["review:200", "date:200", "review:503"]); assert.equal(f.dateWrites.length, 1); assert.equal(f.library.last_watched_at, "2025-07-08"); assert.equal(f.savedReview().rating, 7); await assertDraft(p, 9, memo, body);
  f.setReviewMode("success"); await tap(button(p, "감상 저장")); await eventually(() => f.reviewWrites.length === 3 && f.savedReview().rating === 9, "The deliberate review retry must commit"); await awaitSuccess(p); assert.deepEqual(order(f), ["review:200", "date:200", "review:503", "review:200"]); assert.equal(f.dateWrites.length, 1); report.savedDateWasNotResubmitted = true;
  await p.reload(); await editableReview(p); await assertDraft(p, 9, memo, body); assert.equal(f.reviewWrites.length, 3); assert.equal(f.dateWrites.length, 1); assert.equal(f.storedReviewRowCount(), 1);
});
}

const partialMessage = "별점과 후기는 저장된 상태예요. 본 시기 저장을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.";
async function assertNoOverflow(page) { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "The partial-save feedback must fit the viewport"); }
if (mode === "candidate") {
  for (const width of [320, 390, 1440]) {
    runCase("date failure reports the saved review and unchanged retry writes only dates", async (f, report) => {
      const p = f.page; await openReview(f); await changeReview(p); await changeDates(p); f.setDateMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p, partialMessage);
      assert.deepEqual(order(f), ["review:200", "date:503"]); assert.equal(f.savedReview().rating, 8); assert.equal(f.library.last_watched_at, "2025-06-07"); await assertDraft(p, 8, "122 변경한 한줄 후기", "122 변경한 소감"); await assertNoOverflow(p);
      if (width === 390) {
        f.setDateMode("timeout"); await tap(button(p, "감상 저장")); await awaitFailure(p, "별점과 후기는 저장된 상태예요. " + timeoutMessage); assert.equal(f.reviewWrites.length, 1); assert.equal(f.dateWrites.length, 2); assert.equal(f.dateWrites[1].errorMode, "timeout"); await assertDraft(p, 8, "122 변경한 한줄 후기", "122 변경한 소감");
        report.syntheticTimeoutMessageOnly = true; report.realFifteenSecondAbortVerified = false;
      }
      f.setDateMode("success"); await tap(button(p, "감상 저장")); await awaitSuccess(p);
      assert.deepEqual(order(f), width === 390 ? ["review:200", "date:503", "date:503", "date:200"] : ["review:200", "date:503", "date:200"]); assert.equal(f.reviewWrites.length, 1); assert.equal(f.storedReviewRowCount(), 1); assert.equal(f.savedReview().id, reviewId);
      await p.reload(); await editableReview(p); await assertDraft(p, 8, "122 변경한 한줄 후기", "122 변경한 소감"); await tap(button(p, "뒤로")); await p.waitForURL(url => url.pathname === "/library"); assert.deepEqual(f.dialogs, []); report.cleanSuccessDidNotAskToDiscard = true; report.unchangedSuccessfulReviewWasNotResubmitted = true;
    }, { width });
  }
  runCase("a failed review keeps both drafts and the retry preserves review then date order", async (f, report) => {
    const p = f.page; await openReview(f); await changeReview(p); await changeDates(p); f.setReviewMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p);
    assert.deepEqual(order(f), ["review:503"]); assert.deepEqual(f.dateWrites, []); assert.deepEqual(f.savedReview(), initialReview); assert.equal(f.library.last_watched_at, "2025-06-07"); await assertDraft(p, 8, "122 변경한 한줄 후기", "122 변경한 소감");
    f.setReviewMode("success"); await tap(button(p, "감상 저장")); await awaitSuccess(p); assert.deepEqual(order(f), ["review:503", "review:200", "date:200"]); assert.equal(f.savedReview().rating, 8); assert.equal(f.library.last_watched_at, "2025-07-08");
    await p.reload(); await editableReview(p); await assertDraft(p, 8, "122 변경한 한줄 후기", "122 변경한 소감"); report.failedReviewNeverStartedDates = true;
  });
  runCase("editing the review again after partial success writes the genuinely changed review before dates", async (f, report) => {
    const p = f.page; await openReview(f); await changeReview(p); await changeDates(p); f.setDateMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p, partialMessage);
    const memo = "122 부분 성공 뒤 다시 바꾼 후기", body = "122 부분 성공 뒤 다시 바꾼 소감"; await changeReview(p, 9, memo, body); f.setDateMode("success"); f.setReviewMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p);
    assert.deepEqual(order(f), ["review:200", "date:503", "review:503"]); assert.equal(f.dateWrites.length, 1); assert.equal(f.savedReview().rating, 8); assert.equal(f.library.last_watched_at, "2025-06-07"); await assertDraft(p, 9, memo, body); assert.equal(await p.getByText(partialMessage, { exact: true }).count(), 0, "A previous review success must not label a newly failed review as saved");
    f.setReviewMode("success"); await tap(button(p, "감상 저장")); await awaitSuccess(p);
    assert.deepEqual(order(f), ["review:200", "date:503", "review:503", "review:200", "date:200"]); assert.equal(f.reviewWrites[0].payload.rating, 8); assert.equal(f.reviewWrites[1].payload.rating, 9); assert.equal(f.reviewWrites[2].payload.rating, 9); assert.notDeepEqual(f.reviewWrites[0].payload, f.reviewWrites[2].payload); assert.deepEqual(f.reviewWrites[1].payload, f.reviewWrites[2].payload); assert.equal(f.storedReviewRowCount(), 1);
    await p.reload(); await editableReview(p); await assertDraft(p, 9, memo, body); report.newReviewEditWasNotMistakenForARetry = true; report.priorSuccessDidNotMislabelTheNewFailedReview = true;
  });
  runCase("date-only save skips unchanged review and a later review failure never resubmits saved dates", async (f, report) => {
    const p = f.page; await openReview(f); await changeDates(p); await tap(button(p, "감상 저장")); await awaitSuccess(p); assert.deepEqual(order(f), ["date:200"]); assert.deepEqual(f.reviewWrites, []); assert.deepEqual(f.savedReview(), initialReview);
    const memo = "122 날짜 저장 뒤 바꾼 후기", body = "122 날짜 저장 뒤 바꾼 소감"; await changeReview(p, 9, memo, body); f.setReviewMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p);
    assert.deepEqual(order(f), ["date:200", "review:503"]); assert.equal(f.dateWrites.length, 1); assert.equal(f.library.last_watched_at, "2025-07-08"); assert.deepEqual(f.savedReview(), initialReview); await assertDraft(p, 9, memo, body);
    f.setReviewMode("success"); await tap(button(p, "감상 저장")); await eventually(() => f.reviewWrites.length === 2 && f.savedReview().rating === 9, "The changed review retry must commit"); await awaitSuccess(p); assert.deepEqual(order(f), ["date:200", "review:503", "review:200"]); assert.equal(f.dateWrites.length, 1);
    await p.reload(); await editableReview(p); await assertDraft(p, 9, memo, body); report.alreadySavedFieldsWereNotRewritten = true;
  });
  runCase("fully cleared review still stays stored while a failed date save retries with retained-review feedback", async (f, report) => {
    const p = f.page; await openReview(f); await ratingButton(p, 7).focus(); await p.keyboard.press("Space"); const blankLine = "   ", blankBody = " \n "; await textbox(p, "한줄 후기").fill(blankLine); await textbox(p, "소감").fill(blankBody); await changeDates(p); f.setDateMode("503"); await tap(button(p, "감상 저장")); await awaitFailure(p);
    assert.deepEqual(order(f), ["date:503"]); await assertDraft(p, null, blankLine, blankBody); assert.deepEqual(f.savedReview(), initialReview); assert.equal(f.library.last_watched_at, "2025-06-07");
    f.setDateMode("success"); await tap(button(p, "감상 저장")); await p.getByText("본 시기만 저장했어요. 기존 별점과 후기는 그대로 남아 있어요.", { exact: true }).last().waitFor(); await eventually(() => button(p, "감상 저장").isEnabled(), "Date retry must finish before discarding the unsaved blank draft");
    assert.deepEqual(order(f), ["date:503", "date:200"]); assert.deepEqual(f.reviewWrites, []); await assertDraft(p, null, blankLine, blankBody); assert.deepEqual(f.savedReview(), initialReview);
    await f.reloadDiscardingSyntheticDraft(); await assertDraft(p, 7, initialReview.one_line_review, initialReview.body); assert.deepEqual(f.savedReview(), initialReview); assert.equal(f.dateWrites.length, 2); report.existingBlankReviewPolicyAndRetainedFeedbackPreserved = true;
  });
}
