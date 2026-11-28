// SCN119 web AX/keyboard and spoiler persistence QA; synthetic data only.
// Headless Chromium/CDP accessibility tree, not a real screen reader or OS keyboard test.
// No screenshots, video, trace, GUI, operating services, or existing listener access.
/* global __dirname */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_SPOILER_MODE || "candidate";
assert.ok(["baseline", "candidate"].includes(mode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set a synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const configPath = path.resolve(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.join(__dirname, "../../vercel.json"));
const routeConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
const contentRewrite = routeConfig.rewrites.find(rule => rule.source === "/content/:id");
const pinRewrite = routeConfig.rewrites.find(rule => rule.source === "/pins/:id");
assert.ok(contentRewrite && pinRewrite, "Use the candidate's actual detail rewrite destinations");
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-spoiler119-ui-")));
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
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
    const dynamic = /^content\/[^/]+$/.test(relative) ? contentRewrite.destination.slice(1) : /^pins\/[^/]+$/.test(relative) ? pinRewrite.destination.slice(1) : relative;
    const file = [relative, relative + ".html", path.join(relative, "index.html"), dynamic]
      .map(name => path.resolve(webRoot, name)).find(candidate => candidate.startsWith(webRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    if (request.method === "HEAD") response.end(); else fs.createReadStream(file).pipe(response);
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, ...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE } : {}) });
});
after(async () => {
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "spoiler-controls119-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const id = (kind, n) => kind + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const uid = id("1", 119001), cid = id("2", 119001), libraryId = id("3", 119001), seasonId = id("4", 119001), episodeId = id("5", 119001), pinId = id("6", 119001);
const user = { id: uid, email: "spoiler119@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-spoiler119", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const content = { id: cid, title_primary: "119 스포일러 입력 합성 애니", title_original: "Synthetic spoiler fixture", content_type: "anime", source_api: "manual", source_id: "synthetic119", has_seasons: true, episode_count: 2, air_year: 2020, air_date: "2020-01-01", end_date: "2020-02-01", poster_url: null, content_genres: [] };
const season = { id: seasonId, content_id: cid, season_number: 1, title: "합성 시즌 1", episode_count: 2, air_year: 2020, episodes_synced_at: "2026-01-01", published_episode_numbers: [1, 2] };
const episodes = [1, 2].map(number => ({ id: number === 1 ? episodeId : id("5", 119002), content_id: cid, season_id: seasonId, episode_number: number, title: "합성 회차 " + number, duration_seconds: 3600, air_date: "2020-01-01", seasons: { season_number: 1 } }));
const library = { id: libraryId, user_id: uid, content_id: cid, season_number: 1, status: "watching", status_flags: ["watching"], watch_count: 1, first_watched_at: "2024-05-06", last_watched_at: "2025-06-07", manual_watched_season_number: 1, manual_watched_episode_number: 1, manual_progress_updated_at: "2026-01-01", added_at: "2026-01-01", updated_at: "2026-01-01", contents: content };
const originalPin = { id: pinId, user_id: uid, content_id: cid, episode_id: episodeId, timestamp_seconds: 23, memo: "119 처음에는 가려야 하는 기존 합성 메모", is_spoiler: true, display_time_label: null, emotion: "none", tags: [], created_at: "2026-01-01", updated_at: "2026-01-01" };
const button = (page, name) => page.getByRole("button", { name, exact: true });
const textbox = (page, name) => page.getByRole("textbox", { name, exact: true });
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message, timeoutMs = 8000) { const until = Date.now() + timeoutMs; while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); } assert.fail(message); }
async function focused(control) { assert.equal(await control.evaluate(node => document.activeElement === node), true, "Keyboard focus must remain on the switch"); }
async function axSwitches(page) {
  const cdp = await page.context().newCDPSession(page);
  try { const { nodes } = await cdp.send("Accessibility.getFullAXTree"); return nodes.filter(node => !node.ignored && node.role?.value === "switch").map(node => ({ name: node.name?.value ?? "", checked: String(node.properties?.find(property => property.name === "checked")?.value?.value) })); }
  finally { await cdp.detach(); }
}
async function expectAx(page, checked, name = "스포일러 포함") { const result = await axSwitches(page); assert.deepEqual(result, [{ name, checked: String(checked) }]); return result; }
async function scrollState(control) { return control.evaluate(node => { const offsets = [{ name: "window", top: window.scrollY, left: window.scrollX }]; for (let parent = node.parentElement; parent; parent = parent.parentElement) if (parent.scrollHeight > parent.clientHeight + 1) offsets.push({ name: parent.tagName + ":" + offsets.length, top: parent.scrollTop, left: parent.scrollLeft }); return offsets; }); }
async function assertNoScroll(before, control) { const after = await scrollState(control); assert.deepEqual(after, before, "Switch activation must not scroll its page"); }
async function assertNoOverflow(page) { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Controls must not overflow horizontally"); }

async function fixture(profile) {
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500, isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const pin = structuredClone(originalPin), reads = [], reviewWrites = [], pinWrites = [], dateWrites = [], fixtureErrors = [], blocked = [], pageErrors = [], hydration = [], dialogs = [];
  let review = null, reviewMode = "success", pinMode = "success", dialogDecision = null;
  await context.addInitScript(value => { localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); }, session);
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname, method = request.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PATCH,HEAD,OPTIONS", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const fulfill = (data, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(data) });
    const equal = key => url.searchParams.get(key)?.replace(/^eq\./, "");
    const filter = rows => rows.filter(row => ["id", "content_id", "season_id", "episode_id", "user_id"].every(key => !equal(key) || row[key] === equal(key)));
    const single = (request.headers().accept || "").includes("pgrst.object");
    const shape = rows => single ? rows[0] ?? null : rows;
    try {
      const body = ["POST", "PATCH"].includes(method) && request.postData() ? request.postDataJSON() : undefined;
      reads.push({ pathname, method, query: url.search, ...(body ? { body } : {}) });
      if (pathname === "/auth/v1/user") return fulfill(user);
      if (pathname === "/rest/v1/profiles") return fulfill(shape([{ id: uid, search_filters: {}, subscribed_ott_ids: [] }]));
      if (pathname === "/rest/v1/contents") return fulfill(shape(filter([content])));
      if (pathname === "/rest/v1/seasons") return fulfill(shape(filter([season])));
      if (pathname === "/rest/v1/episodes") return fulfill(shape(filter(episodes)));
      if (pathname === "/rest/v1/user_library_items") { assert.ok(["GET", "HEAD"].includes(method), "Spoiler changes must not write viewing dates or status"); return fulfill(shape(filter([library]))); }
      if (pathname === "/rest/v1/reviews") {
        if (method === "POST") {
          assert.equal(body.user_id, uid); assert.equal(body.content_id, cid); assert.equal(typeof body.is_spoiler, "boolean");
          const entry = { payload: body, status: reviewMode === "503" ? 503 : 200 }; reviewWrites.push(entry);
          if (entry.status !== 200) return fulfill({ message: "synthetic review failure" }, entry.status);
          review = { ...body, id: id("9", 119001), created_at: "2026-01-01", updated_at: "2026-11-27" }; return fulfill(review);
        }
        assert.ok(["GET", "HEAD"].includes(method)); return fulfill(shape(review ? [review] : []));
      }
      if (pathname === "/rest/v1/timeline_pins") { assert.ok(["GET", "HEAD"].includes(method)); return fulfill(shape(filter([{ ...pin, contents: content, episodes: episodes[0], timeline_pin_tags: [] }]))); }
      if (pathname === "/rest/v1/rpc/save_timeline_pin") {
        assert.equal(method, "POST"); assert.equal(body.p_pin_id, pin.id); assert.equal(body.p_is_create, false); assert.equal(body.p_content_id, null); assert.equal(body.p_episode_id, null); assert.equal(body.p_timestamp_seconds, pin.timestamp_seconds); assert.deepEqual(body.p_tag_names, []);
        const entry = { args: body, status: pinMode === "503" ? 503 : 200 }; pinWrites.push(entry);
        if (entry.status !== 200) return fulfill({ message: "synthetic pin failure" }, entry.status);
        Object.assign(pin, { memo: body.p_memo, is_spoiler: body.p_is_spoiler, emotion: body.p_emotion, updated_at: "2026-11-27" }); return fulfill(pin);
      }
      assert.ok(!pathname.includes("/functions/") && !pathname.includes("/rpc/"), "Unexpected remote function: " + pathname);
      assert.ok(["GET", "HEAD"].includes(method), "Unexpected relationship or data write: " + pathname);
      return fulfill(single ? null : []);
    } catch (error) { fixtureErrors.push({ pathname, method, message: error.message }); return route.abort(); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (["warning", "error"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  page.on("dialog", async dialog => { const decision = dialogDecision; dialogDecision = null; dialogs.push({ type: dialog.type(), message: dialog.message(), decision }); if (!decision) fixtureErrors.push({ pathname: new URL(page.url()).pathname, message: "Unplanned browser dialog" }); if (decision === "accept") await dialog.accept(); else await dialog.dismiss(); });
  return { context, page, pin, reads, reviewWrites, pinWrites, dateWrites, fixtureErrors, blocked, pageErrors, hydration, dialogs,
    setReviewMode(value) { reviewMode = value; }, setPinMode(value) { pinMode = value; },
    async confirmClick(control, decision) { const count = dialogs.length; dialogDecision = decision; await tap(control); await eventually(() => dialogs.length === count + 1, "The discard confirmation must appear"); },
    async close() { await context.close(); }
  };
}
function runCase(name, width, run) {
  test("119 " + mode + " " + name + " " + width, { timeout: 60000 }, async () => {
    const profile = profiles.find(item => item.width === width), report = { name, ...profile, mode, passed: false, guiOrCaptureUsed: false, operatingRequests: 0, accessibilityProof: "Headless Chromium CDP AX tree; not a real screen reader" }; let f;
    try { f = await fixture(profile); await run(f, report); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); assert.deepEqual(f.dateWrites, []); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3000) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, reviewWrites: f.reviewWrites, pinWrites: f.pinWrites, dateWrites: f.dateWrites, finalPin: f.pin, fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "spoiler-controls119-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}
async function openReview(f) { const p = f.page; await p.goto(base + "/library"); const card = p.getByRole("button", { name: new RegExp("^" + content.title_primary + ".* 상세 보기$") }).last(); await card.waitFor(); await tap(card); await p.waitForURL(url => url.pathname === "/content/" + cid); await textbox(p, "한줄 후기").waitFor(); await p.waitForFunction(() => { const control = document.querySelector('input[role="switch"]'); return control && !control.disabled; }); await settle(p); }
async function openPin(f) { const p = f.page; await p.goto(base + "/pins/" + f.pin.id); await button(p, "스포일러 포함 · 보기").waitFor(); assert.equal(await p.getByText(f.pin.memo, { exact: true }).count(), 0); await tap(button(p, "핀 편집")); const control = p.getByRole("switch", { name: "스포일러 포함", exact: true }); await control.waitFor(); await p.waitForFunction(() => { const field = document.querySelector('textarea[aria-label="메모"]'); return field && !field.readOnly; }); await settle(p); return control; }

if (mode === "baseline") {
  runCase("review missing accessible name with working native Space toggle", 390, async (f, report) => {
    const p = f.page; await openReview(f); report.initialAx = await expectAx(p, false, ""); const control = p.getByRole("switch");
    await control.focus(); await p.keyboard.press("Space"); report.spaceAx = await expectAx(p, true, ""); await focused(control);
    await p.keyboard.press("Space"); await expectAx(p, false, ""); assert.deepEqual(f.reviewWrites, []); assert.deepEqual(f.pinWrites, []); report.confirmedMissingName = true;
  });
  runCase("pin pointer and Enter toggle once while Space leaves its checked state unchanged", 390, async (f, report) => {
    const p = f.page, control = await openPin(f); report.initialAx = await expectAx(p, true);
    await tap(control); report.pointerAx = await expectAx(p, false); await control.focus(); await p.keyboard.press("Enter"); report.enterAx = await expectAx(p, true);
    await control.scrollIntoViewIfNeeded(); await control.focus(); await settle(p); report.scrollBefore = await scrollState(control);
    await p.keyboard.press("Space"); await settle(p); report.spaceAx = await expectAx(p, true); report.scrollAfter = await scrollState(control); await focused(control);
    assert.deepEqual(f.reviewWrites, []); assert.deepEqual(f.pinWrites, []); report.confirmedSpaceDoesNotToggle = true;
  });
}

if (mode === "candidate") {
  for (const width of [320, 390, 1440]) {
    runCase("review named switch keeps keyboard focus draft and one explicit saved flag", width, async (f, report) => {
      const p = f.page; await openReview(f); report.initialAx = await expectAx(p, false);
      const control = p.getByRole("switch", { name: "스포일러 포함", exact: true });
      await tap(control); await expectAx(p, true); await tap(control); await expectAx(p, false);
      await control.scrollIntoViewIfNeeded(); await control.focus(); await settle(p); const before = await scrollState(control);
      for (const checked of [true, false, true]) { await p.keyboard.press("Space"); await expectAx(p, checked); await focused(control); await assertNoScroll(before, control); }
      const memo = "119 저장할 스포일러 후기 " + width; await textbox(p, "한줄 후기").fill(memo);
      await f.confirmClick(button(p, "뒤로"), "dismiss"); await expectAx(p, true); assert.equal(await textbox(p, "한줄 후기").inputValue(), memo);
      assert.deepEqual(f.reviewWrites, []); assert.deepEqual(f.pinWrites, []);
      await tap(button(p, "감상 저장")); await p.getByText("내 감상을 저장했어요.", { exact: true }).waitFor();
      assert.equal(f.reviewWrites.length, 1); assert.equal(f.reviewWrites[0].status, 200); assert.equal(f.reviewWrites[0].payload.is_spoiler, true); assert.equal(f.reviewWrites[0].payload.one_line_review, memo);
      await p.reload(); await textbox(p, "한줄 후기").waitFor(); await p.waitForFunction(() => { const input = document.querySelector('input[role="switch"]'); return input && !input.disabled; }); await expectAx(p, true);
      assert.equal(await textbox(p, "한줄 후기").inputValue(), memo); assert.equal(f.reviewWrites.length, 1); assert.deepEqual(f.pinWrites, []); await assertNoOverflow(p);
      report.savedReviewSpoilerFlagRestored = true; report.reviewWriteContract = "One reviews REST upsert; not a pin RPC";
    });

    runCase("pin switch Space Enter pointer and held key keep draft isolated until explicit save", width, async (f, report) => {
      const p = f.page, control = await openPin(f), originalMemo = f.pin.memo;
      report.initialAx = await expectAx(p, true); const timeBefore = await textbox(p, "시간").inputValue();
      await control.scrollIntoViewIfNeeded(); await control.focus(); await settle(p); const before = await scrollState(control);
      await p.keyboard.press("Space"); await expectAx(p, false); await focused(control); await assertNoScroll(before, control);
      await p.keyboard.press("Space"); await expectAx(p, true); await focused(control); await assertNoScroll(before, control);
      await p.keyboard.press("Enter"); await expectAx(p, false); await focused(control);
      await tap(control); await expectAx(p, true); await focused(control);
      await control.focus(); await p.keyboard.down("Space"); await expectAx(p, false); await p.keyboard.down("Space"); await expectAx(p, false); await p.keyboard.up("Space"); await expectAx(p, false);
      await p.keyboard.press("Space"); await expectAx(p, true); await focused(control);
      await p.keyboard.press("Control+Space"); await expectAx(p, true); await focused(control);
      const memo = originalMemo + " / 119 변경 초안 " + width; await textbox(p, "메모").fill(memo);
      await f.confirmClick(button(p, "취소"), "dismiss"); await expectAx(p, true); assert.equal(await textbox(p, "메모").inputValue(), memo); assert.equal(await textbox(p, "시간").inputValue(), timeBefore);
      await f.confirmClick(button(p, "취소"), "accept"); await button(p, "스포일러 포함 · 보기").waitFor(); assert.equal(f.pin.memo, originalMemo); assert.equal(f.pin.is_spoiler, true); assert.equal(await p.getByText(originalMemo, { exact: true }).count(), 0); assert.deepEqual(f.pinWrites, []);
      await tap(button(p, "핀 편집")); await control.waitFor(); await textbox(p, "메모").fill(memo); await expectAx(p, true);
      await tap(button(p, "저장")); await eventually(() => f.pinWrites.length === 1 && f.pin.memo === memo, "One explicit edit RPC must save the memo and spoiler flag"); await button(p, "스포일러 포함 · 보기").waitFor();
      assert.equal(f.pinWrites[0].args.p_is_spoiler, true); assert.equal(f.pinWrites[0].args.p_pin_id, pinId); assert.equal(f.pinWrites[0].args.p_is_create, false); assert.equal(f.pin.timestamp_seconds, 23);
      await p.reload(); await button(p, "스포일러 포함 · 보기").waitFor(); assert.equal(await p.getByText(memo, { exact: true }).count(), 0);
      await tap(button(p, "스포일러 포함 · 보기")); await p.getByText(memo, { exact: true }).waitFor(); assert.equal(f.pinWrites.length, 1); assert.deepEqual(f.reviewWrites, []); await assertNoOverflow(p);
      report.discardedDraftDidNotWrite = true; report.savedPinRemainedHiddenUntilReveal = true;
    });
  }

  runCase("review failed save retains spoiler draft for one deliberate retry", 390, async (f, report) => {
    const p = f.page; await openReview(f); const control = p.getByRole("switch", { name: "스포일러 포함", exact: true });
    await control.focus(); await p.keyboard.press("Space"); await expectAx(p, true); const memo = "119 실패 뒤 유지할 후기"; await textbox(p, "한줄 후기").fill(memo);
    f.setReviewMode("503"); await tap(button(p, "감상 저장")); await eventually(() => f.reviewWrites.length === 1, "The explicit failed review request must exist");
    await eventually(() => button(p, "감상 저장").isEnabled(), "A failed save must permit explicit retry"); await expectAx(p, true); assert.equal(await textbox(p, "한줄 후기").inputValue(), memo);
    f.setReviewMode("success"); await tap(button(p, "감상 저장")); await p.getByText("내 감상을 저장했어요.", { exact: true }).waitFor();
    assert.deepEqual(f.reviewWrites.map(write => write.status), [503, 200]); assert.equal(f.reviewWrites[1].payload.is_spoiler, true); assert.equal(f.reviewWrites[1].payload.one_line_review, memo);
    await p.reload(); await textbox(p, "한줄 후기").waitFor(); await p.waitForFunction(() => { const input = document.querySelector('input[role="switch"]'); return input && !input.disabled; }); await expectAx(p, true);
    assert.equal(await textbox(p, "한줄 후기").inputValue(), memo); assert.equal(f.reviewWrites.length, 2); assert.deepEqual(f.pinWrites, []); report.successfulReviewWrites = 1;
  });

  runCase("pin failed edit keeps selected flag and memo until same ID retry succeeds", 390, async (f, report) => {
    const p = f.page, control = await openPin(f), originalMemo = f.pin.memo;
    await control.focus(); await p.keyboard.press("Space"); await expectAx(p, false); const memo = "119 실패 뒤 유지할 핀 메모"; await textbox(p, "메모").fill(memo);
    const timeBefore = await textbox(p, "시간").inputValue(); f.setPinMode("503"); await tap(button(p, "저장"));
    await p.getByText("핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor(); await eventually(() => button(p, "저장").isEnabled(), "The failed edit must unlock retry");
    assert.equal(f.pinWrites.length, 1); assert.equal(f.pin.memo, originalMemo); assert.equal(f.pin.is_spoiler, true); await expectAx(p, false); assert.equal(await textbox(p, "메모").inputValue(), memo); assert.equal(await textbox(p, "시간").inputValue(), timeBefore);
    f.setPinMode("success"); await tap(button(p, "저장")); await eventually(() => f.pinWrites.length === 2 && f.pin.memo === memo && f.pin.is_spoiler === false, "The second edit RPC must commit before checking the detail"); await button(p, "핀 편집").waitFor(); await p.getByText(memo, { exact: true }).waitFor();
    assert.deepEqual(f.pinWrites.map(write => write.status), [503, 200]); assert.ok(f.pinWrites.every(write => write.args.p_pin_id === pinId && write.args.p_is_create === false && write.args.p_is_spoiler === false));
    await p.reload(); await p.getByText(memo, { exact: true }).waitFor(); assert.equal(await button(p, "스포일러 포함 · 보기").count(), 0); assert.equal(f.pinWrites.length, 2); assert.equal(f.pin.is_spoiler, false); assert.deepEqual(f.reviewWrites, []); report.successfulPinEditRpcs = 1;
  });
}
