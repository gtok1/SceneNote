// SCN120 rating input names/state and explicit review-save regressions.
// Synthetic headless Chromium/CDP AX only; no real AT, OS keyboard, native device or live DB.
// No GUI/capture, external services, or existing listener access.
/* global __dirname */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_RATING_MODE || "candidate";
assert.ok(["baseline", "candidate"].includes(mode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set a synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const configPath = path.resolve(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.join(__dirname, "../../vercel.json"));
const routeConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
const contentRewrite = routeConfig.rewrites.find(rule => rule.source === "/content/:id");
assert.ok(contentRewrite, "Use the candidate's actual content detail rewrite destination");
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-rating120-ui-")));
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
    const dynamic = /^content\/[^/]+$/.test(relative) ? contentRewrite.destination.slice(1) : relative;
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
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "rating-input120-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const id = (kind, n) => kind + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const uid = id("1", 120001), cid = id("2", 120001), libraryId = id("3", 120001), seasonId = id("4", 120001);
const user = { id: uid, email: "rating120@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-rating120", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const content = { id: cid, title_primary: "120 별점 입력 합성 애니", title_original: "Synthetic rating fixture", content_type: "anime", source_api: "manual", source_id: "synthetic120", has_seasons: true, episode_count: 2, air_year: 2020, air_date: "2020-01-01", end_date: "2020-02-01", poster_url: null, content_genres: [] };
const season = { id: seasonId, content_id: cid, season_number: 1, title: "합성 시즌 1", episode_count: 2, air_year: 2020, episodes_synced_at: "2026-01-01", published_episode_numbers: [1, 2] };
const episodes = [1, 2].map(number => ({ id: id("5", 120000 + number), content_id: cid, season_id: seasonId, episode_number: number, title: "합성 회차 " + number, duration_seconds: 3600, air_date: "2020-01-01", seasons: { season_number: 1 } }));
const library = { id: libraryId, user_id: uid, content_id: cid, season_number: 1, status: "watching", status_flags: ["watching"], watch_count: 1, first_watched_at: "2024-05-06", last_watched_at: "2025-06-07", manual_watched_season_number: 1, manual_watched_episode_number: 1, manual_progress_updated_at: "2026-01-01", added_at: "2026-01-01", updated_at: "2026-01-01", contents: content };
const button = (page, name) => page.getByRole("button", { name, exact: true });
const textbox = (page, name) => page.getByRole("textbox", { name, exact: true });
const ratingScope = page => page.getByText("별점", { exact: true }).locator("..");
const ratingName = value => mode === "baseline" ? String(value) : `별점 ${value}점, 10점 만점`;
const ratingButton = (page, value) => ratingScope(page).getByRole("button", { name: ratingName(value), exact: true });
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message, timeoutMs = 8000) { const until = Date.now() + timeoutMs; while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); } assert.fail(message); }
async function assertFocused(control) { assert.equal(await control.evaluate(node => document.activeElement === node), true, "The focused rating button must retain keyboard focus"); }
async function assertPressed(page, value) { for (let n = 1; n <= 10; n++) assert.equal(await ratingButton(page, n).getAttribute("aria-pressed"), String(n === value), "Only the exact selected rating may be pressed"); }
async function ratingAx(page) {
  await ratingScope(page).evaluate(node => node.setAttribute("data-qa-rating120", ""));
  const cdp = await page.context().newCDPSession(page);
  try {
    const { root } = await cdp.send("DOM.getDocument");
    const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: '[data-qa-rating120] [role="button"]' });
    const backendIds = [];
    for (const nodeId of nodeIds) { const { node } = await cdp.send("DOM.describeNode", { nodeId }); backendIds.push(node.backendNodeId); }
    const { nodes } = await cdp.send("Accessibility.getFullAXTree"), byId = new Map(nodes.map(node => [node.nodeId, node]));
    return backendIds.map(backendId => {
      const node = nodes.find(item => item.backendDOMNodeId === backendId && !item.ignored); assert.ok(node, "Every visible rating button must be exposed in AX");
      const parents = []; let ancestor = byId.get(node.parentId);
      while (ancestor) { parents.push({ role: ancestor.role?.value, name: ancestor.name?.value ?? "", ignored: ancestor.ignored }); ancestor = byId.get(ancestor.parentId); }
      return { role: node.role?.value, name: node.name?.value ?? "", pressed: String(node.properties?.find(property => property.name === "pressed")?.value?.value), parents };
    });
  } finally { await cdp.detach(); }
}

async function fixture(profile, options = {}) {
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500, isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const reads = [], reviewWrites = [], fixtureErrors = [], blocked = [], pageErrors = [], hydration = [], dialogs = [];
  let review = options.savedRating === undefined ? null : { id: id("9", 120001), user_id: uid, content_id: cid, rating: options.savedRating, one_line_review: "120 이미 저장된 합성 후기", body: null, is_spoiler: false, created_at: "2026-01-01", updated_at: "2026-01-01" };
  let saveMode = "success", dialogDecision = null;
  await context.addInitScript(value => { localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); }, session);
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname, method = request.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,HEAD,OPTIONS", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const fulfill = (data, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(data) });
    const equal = key => url.searchParams.get(key)?.replace(/^eq\./, "");
    const filter = rows => rows.filter(row => ["id", "content_id", "season_id", "user_id"].every(key => !equal(key) || row[key] === equal(key)));
    const single = (request.headers().accept || "").includes("pgrst.object"); const shape = rows => single ? rows[0] ?? null : rows;
    try {
      const body = method === "POST" && request.postData() ? request.postDataJSON() : undefined; reads.push({ pathname, method, query: url.search, ...(body ? { body } : {}) });
      if (pathname === "/rest/v1/reviews" && method === "POST") {
        assert.equal(body.user_id, uid); assert.equal(body.content_id, cid); assert.ok(body.rating === null || typeof body.rating === "number" && body.rating >= 0.5 && body.rating <= 10); assert.equal(body.is_spoiler, false);
        const entry = { payload: body, status: saveMode === "503" ? 503 : 200 }; reviewWrites.push(entry);
        if (entry.status !== 200) return fulfill({ message: "synthetic review failure" }, entry.status);
        review = { ...body, id: id("9", 120001), created_at: "2026-01-01", updated_at: "2026-11-27" }; return fulfill(review);
      }
      assert.ok(["GET", "HEAD"].includes(method), "Only explicit review upserts may write; dates/pins/relationships must not change: " + pathname);
      if (pathname === "/auth/v1/user") return fulfill(user);
      if (pathname === "/rest/v1/profiles") return fulfill(shape([{ id: uid, search_filters: {}, subscribed_ott_ids: [] }]));
      if (pathname === "/rest/v1/contents") return fulfill(shape(filter([content])));
      if (pathname === "/rest/v1/seasons") return fulfill(shape(filter([season])));
      if (pathname === "/rest/v1/episodes") return fulfill(shape(filter(episodes)));
      if (pathname === "/rest/v1/user_library_items") return fulfill(shape(filter([library])));
      if (pathname === "/rest/v1/reviews") return fulfill(shape(review ? [review] : []));
      assert.ok(!pathname.includes("/functions/") && !pathname.includes("/rpc/"), "No external metadata or pin RPC is expected"); return fulfill(single ? null : []);
    } catch (error) { fixtureErrors.push({ pathname, method, message: error.message }); return route.abort(); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (["warning", "error"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  page.on("dialog", async dialog => { const decision = dialogDecision; dialogDecision = null; dialogs.push({ type: dialog.type(), message: dialog.message(), decision }); if (!decision) fixtureErrors.push({ pathname: new URL(page.url()).pathname, message: "Unplanned browser dialog" }); if (decision === "accept") await dialog.accept(); else await dialog.dismiss(); });
  return { context, page, reads, reviewWrites, fixtureErrors, blocked, pageErrors, hydration, dialogs,
    savedReview() { return structuredClone(review); }, setSaveMode(value) { saveMode = value; },
    async confirmClick(control, decision) { const count = dialogs.length; dialogDecision = decision; await tap(control); await eventually(() => dialogs.length === count + 1, "The discard confirmation must appear"); },
    async close() { await context.close(); }
  };
}
function runCase(name, width, run, options = {}) {
  test("120 " + mode + " " + name + " " + width, { timeout: 60000 }, async () => {
    const profile = profiles.find(item => item.width === width), report = { name, ...profile, mode, passed: false, guiOrCaptureUsed: false, operatingRequests: 0, accessibilityProof: "Headless Chromium CDP AX tree; not a real screen reader" }; let f;
    try { f = await fixture(profile, options); await run(f, report); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3000) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, reviewWrites: f.reviewWrites, savedReview: f.savedReview(), fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "rating-input120-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}
async function openReview(f) { const p = f.page; await p.goto(base + "/library"); const card = p.getByRole("button", { name: new RegExp("^" + content.title_primary + ".* 상세 보기$") }).last(); await card.waitFor(); await tap(card); await p.waitForURL(url => url.pathname === "/content/" + cid); await textbox(p, "한줄 후기").waitFor(); await p.waitForFunction(() => { const input = document.querySelector('[aria-label="한줄 후기"]'); return input && !input.readOnly; }); await settle(p); }

if (mode === "baseline") {
  runCase("numeric AX names lack rating context while keyboard selection and null clearing already work", 390, async (f, report) => {
    const p = f.page; await openReview(f); report.initialAx = await ratingAx(p); assert.equal(report.initialAx.length, 10);
    assert.deepEqual(report.initialAx.map(node => node.name), Array.from({ length: 10 }, (_, index) => String(index + 1))); assert.ok(report.initialAx.every(node => node.role === "button" && node.pressed === "false"));
    report.namedParentGroups = report.initialAx[0].parents.filter(parent => ["group", "radiogroup"].includes(parent.role) && parent.name.trim()); assert.deepEqual(report.namedParentGroups, []); await assertPressed(p, null);
    const seven = ratingButton(p, 7); await seven.focus(); await p.keyboard.press("Space"); await assertPressed(p, 7); await assertFocused(seven);
    await p.keyboard.press("Enter"); await assertPressed(p, null); await assertFocused(seven);
    const four = ratingButton(p, 4); await four.focus(); await p.keyboard.press("Enter"); await assertPressed(p, 4); await p.keyboard.press("Enter"); await assertPressed(p, null); await assertFocused(four);
    await tap(ratingButton(p, 5)); await assertPressed(p, 5); await tap(ratingButton(p, 5)); await assertPressed(p, null); await p.getByText("별점 없음", { exact: true }).waitFor(); assert.deepEqual(f.reviewWrites, []); report.keyboardAndNullClearAlreadyWork = true;
  });
}

async function awaitEditableReview(page) { await textbox(page, "한줄 후기").waitFor(); await page.waitForFunction(() => { const input = document.querySelector('[aria-label="한줄 후기"]'); return input && !input.readOnly; }); await settle(page); }
async function assertNoOverflow(page) { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "The rating field must not overflow horizontally"); }
if (mode === "candidate") {
  for (const width of [320, 390, 1440]) {
    runCase("rating buttons expose self-contained names pressed state and existing keyboard null toggles", width, async (f, report) => {
      const p = f.page; await openReview(f); report.initialAx = await ratingAx(p); assert.equal(report.initialAx.length, 10);
      assert.deepEqual(report.initialAx.map(node => node.name), Array.from({ length: 10 }, (_, index) => `별점 ${index + 1}점, 10점 만점`)); assert.ok(report.initialAx.every(node => node.role === "button" && node.pressed === "false"));
      assert.deepEqual(await ratingScope(p).getByRole("button").allTextContents(), Array.from({ length: 10 }, (_, index) => String(index + 1)), "Visible numeric labels must remain unchanged"); await assertPressed(p, null);
      const seven = ratingButton(p, 7); await seven.focus(); await p.keyboard.press("Space"); await assertPressed(p, 7); await assertFocused(seven);
      await p.keyboard.press("Enter"); await assertPressed(p, null); await assertFocused(seven);
      const four = ratingButton(p, 4); await four.focus(); await p.keyboard.press("Enter"); await assertPressed(p, 4); await assertFocused(four);
      const nine = ratingButton(p, 9); await tap(nine); await assertPressed(p, 9); await assertFocused(nine); await tap(nine); await assertPressed(p, null);
      const ten = ratingButton(p, 10); await ten.focus(); await p.keyboard.press("Space"); await assertPressed(p, 10); await p.keyboard.press("Enter"); await assertPressed(p, null); await assertFocused(ten);
      for (let value = 1; value <= 10; value++) { const box = await ratingButton(p, value).boundingBox(); assert.ok(box && box.width >= 44 && box.height >= 44, "Each rating retains its 44px target"); }
      await p.getByText("별점 없음", { exact: true }).waitFor(); assert.deepEqual(f.reviewWrites, []); await assertNoOverflow(p); report.selectionNeverWroteRemotely = true;
    });
  }

  runCase("saved integer rating survives cancelled and confirmed discard before explicit new save", 390, async (f, report) => {
    const p = f.page; await openReview(f); await assertPressed(p, 7); await p.getByText("7/10", { exact: true }).waitFor(); const originalMemo = await textbox(p, "한줄 후기").inputValue();
    await ratingButton(p, 9).focus(); await p.keyboard.press("Space"); await assertPressed(p, 9); await textbox(p, "한줄 후기").fill(originalMemo + " / 버릴 변경");
    await f.confirmClick(button(p, "뒤로"), "dismiss"); await assertPressed(p, 9); assert.equal(await textbox(p, "한줄 후기").inputValue(), originalMemo + " / 버릴 변경"); assert.deepEqual(f.reviewWrites, []);
    await f.confirmClick(button(p, "뒤로"), "accept"); await p.waitForURL(url => url.pathname === "/library"); assert.deepEqual(f.reviewWrites, []); assert.equal(f.savedReview().rating, 7);
    await openReview(f); await assertPressed(p, 7); assert.equal(await textbox(p, "한줄 후기").inputValue(), originalMemo);
    await tap(ratingButton(p, 8)); await assertPressed(p, 8); const memo = "120 명시적으로 저장한 별점 후기"; await textbox(p, "한줄 후기").fill(memo); assert.deepEqual(f.reviewWrites, []);
    await tap(button(p, "감상 저장")); await p.getByText("내 감상을 저장했어요.", { exact: true }).waitFor(); assert.equal(f.reviewWrites.length, 1); assert.equal(f.reviewWrites[0].payload.rating, 8); assert.equal(f.reviewWrites[0].payload.one_line_review, memo);
    await p.reload(); await awaitEditableReview(p); await assertPressed(p, 8); await p.getByText("8/10", { exact: true }).waitFor(); assert.equal(await textbox(p, "한줄 후기").inputValue(), memo); assert.equal(f.reviewWrites.length, 1); report.originalSevenDiscardedDraftThenSavedEight = true;
  }, { savedRating: 7 });

  runCase("legacy fractional rating remains exact when only its memo is saved and reloaded", 1440, async (f, report) => {
    const p = f.page; await openReview(f); await p.getByText("4.5/10", { exact: true }).waitFor(); await assertPressed(p, null);
    const memo = "120 소수 별점 그대로 유지할 후기"; await textbox(p, "한줄 후기").fill(memo); assert.deepEqual(f.reviewWrites, []);
    await tap(button(p, "감상 저장")); await p.getByText("내 감상을 저장했어요.", { exact: true }).waitFor(); assert.equal(f.reviewWrites.length, 1); assert.equal(f.reviewWrites[0].payload.rating, 4.5); assert.equal(f.savedReview().rating, 4.5);
    await p.reload(); await awaitEditableReview(p); await p.getByText("4.5/10", { exact: true }).waitFor(); await assertPressed(p, null); assert.equal(await textbox(p, "한줄 후기").inputValue(), memo); assert.equal(f.reviewWrites.length, 1); report.legacyFractionalRatingWasNotRounded = true;
  }, { savedRating: 4.5 });

  runCase("failed review save keeps selected score and text until one explicit retry succeeds", 390, async (f, report) => {
    const p = f.page; await openReview(f); await ratingButton(p, 7).focus(); await p.keyboard.press("Space"); await assertPressed(p, 7); const memo = "120 실패 뒤 유지할 7점 후기"; await textbox(p, "한줄 후기").fill(memo);
    f.setSaveMode("503"); await tap(button(p, "감상 저장")); await p.getByText("감상 기록을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor();
    await eventually(() => button(p, "감상 저장").isEnabled(), "A failed save must unlock explicit retry"); await assertPressed(p, 7); assert.equal(await textbox(p, "한줄 후기").inputValue(), memo); assert.equal(f.reviewWrites.length, 1); assert.equal(f.savedReview(), null);
    f.setSaveMode("success"); await tap(button(p, "감상 저장")); await p.getByText("내 감상을 저장했어요.", { exact: true }).waitFor(); assert.deepEqual(f.reviewWrites.map(write => write.status), [503, 200]); assert.ok(f.reviewWrites.every(write => write.payload.rating === 7 && write.payload.one_line_review === memo));
    await p.reload(); await awaitEditableReview(p); await assertPressed(p, 7); assert.equal(await textbox(p, "한줄 후기").inputValue(), memo); assert.equal(f.reviewWrites.length, 2); report.successfulExplicitReviewSaves = 1;
  });

  runCase("clearing a saved score keeps null when the existing memo is explicitly saved", 390, async (f, report) => {
    const p = f.page; await openReview(f); await assertPressed(p, 7); const memo = await textbox(p, "한줄 후기").inputValue(); assert.ok(memo.trim());
    await ratingButton(p, 7).focus(); await p.keyboard.press("Space"); await assertPressed(p, null); await p.getByText("별점 없음", { exact: true }).waitFor(); assert.deepEqual(f.reviewWrites, []);
    await tap(button(p, "감상 저장")); await p.getByText("내 감상을 저장했어요.", { exact: true }).waitFor(); assert.equal(f.reviewWrites.length, 1); assert.equal(f.reviewWrites[0].payload.rating, null); assert.equal(f.reviewWrites[0].payload.one_line_review, memo);
    await p.reload(); await awaitEditableReview(p); await assertPressed(p, null); await p.getByText("별점 없음", { exact: true }).waitFor(); assert.equal(f.savedReview().rating, null); assert.equal(await textbox(p, "한줄 후기").inputValue(), memo); assert.equal(f.reviewWrites.length, 1); report.nullWasNotReplacedByADefaultScore = true;
  }, { savedRating: 7 });
}
