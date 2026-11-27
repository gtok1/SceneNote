// SCN106 saved-pin return QA. Never run concurrently with another 8081 QA.
// Headless Chromium only. No screenshots, video, tracing, visible windows or OS input.
// Run sequentially with other UI QA: Node 24 --test scripts/qa/savedPinReturnJourney.cjs
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const savedPinMode = process.env.SCENENOTE_SAVED_PIN_MODE || "candidate";
assert.ok(["baseline", "candidate"].includes(savedPinMode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set SCENENOTE_UI_WEB_ROOT to the synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-saved-pin106-")));
const executablePath = process.env.SCENENOTE_CHROMIUM_EXECUTABLE;
const base = "http://127.0.0.1:8081", api = "https://fixture.invalid";
const caseGroup = process.env.SCENENOTE_SAVED_PIN_CASES || "all";
assert.ok(["all", "core", "edges"].includes(caseGroup));
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
const reports = [];
let server, browser;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
  assert.ok(fs.existsSync(path.join(webRoot, "index.html")), "SCN106 synthetic static export is required");
  fs.mkdirSync(artifacts, { recursive: true });
  // Static rewrite model only; this is not a claim about actual hosting.
  server = http.createServer((request, response) => {
    if (!["GET", "HEAD"].includes(request.method)) { response.writeHead(405).end(); return; }
    let relative;
    try { relative = decodeURIComponent(new URL(request.url, base).pathname).replace(/^\/+/, ""); }
    catch { response.writeHead(400).end(); return; }
    const dynamic = relative.replace(/^(content|pins|people)\/[^/]+/, "$1/[id]");
    const file = [relative, relative + ".html", path.join(relative, "index.html"), dynamic + ".html"]
      .map(name => path.resolve(webRoot, name))
      .find(candidate => candidate.startsWith(webRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    if (request.method === "HEAD") response.end(); else fs.createReadStream(file).pipe(response);
  });
  // EADDRINUSE fails without touching the existing listener or trying another port.
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(8081, "127.0.0.1", resolve); });
  browser = await chromium.launch({ headless: true, executablePath });
});
after(async () => {
  fs.mkdirSync(artifacts, { recursive: true });
  fs.writeFileSync(path.join(artifacts, "saved-pin106-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close();
  if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const uid = "10000000-0000-4000-8000-000000001104";
const cid = "20000000-0000-4000-8000-000000001104";
const otherCid = "20000000-0000-4000-8000-000000001105";
const seasonId = "40000000-0000-4000-8000-000000001104";
const episode1Id = "50000000-0000-4000-8000-000000001104";
const episode2Id = "50000000-0000-4000-8000-000000001105";
const libraryId = "30000000-0000-4000-8000-000000001104";
const content = { id: cid, title_primary: "105 초안 복구 합성 드라마", title_original: "Synthetic pin regression",
  content_type: "anime", source_api: "manual", source_id: "synthetic104", has_seasons: true,
  episode_count: 2, air_year: 2026, air_date: "2026-01-01", end_date: "2026-02-01",
  poster_url: null, content_genres: [] };
const other = { ...content, id: otherCid, title_primary: "보존할 다른 합성 영화", content_type: "movie",
  source_id: "synthetic104-other", has_seasons: false, episode_count: 1 };
const season = { id: seasonId, content_id: cid, season_number: 1, title: "시즌 1", episode_count: 2,
  air_year: 2026, episodes_synced_at: "2026-02-01", published_episode_numbers: [1, 2] };
const episodes = [1, 2].map(n => ({ id: n === 1 ? episode1Id : episode2Id, content_id: cid, season_id: seasonId,
  episode_number: n, title: "합성 회차 " + n, duration_seconds: 3600, air_date: "2026-01-01", seasons: { season_number: 1 } }));
const library = [{ id: libraryId, user_id: uid, content_id: cid, season_number: 1, status: "watching",
  status_flags: ["watching"], watch_count: 1, manual_watched_season_number: 1, manual_watched_episode_number: 1,
  manual_progress_updated_at: "2026-01-01", added_at: "2026-01-01", updated_at: "2026-01-01", contents: content }];
const otherUid = "10000000-0000-4000-8000-000000001106";
const user = { id: uid, email: "pin-regression104@example.invalid", aud: "authenticated", role: "authenticated",
  app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-only", refresh_token: "synthetic-refresh",
  expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const sessionB = { ...session, access_token: "synthetic-only-b", user: { ...user, id: otherUid, email: "synthetic-b@example.invalid" } };
const basePins = [
  { id: "60000000-0000-4000-8000-000000001104", content_id: cid, episode_id: episode1Id, timestamp_seconds: 23, memo: "기존 1화 보존 메모" },
  { id: "60000000-0000-4000-8000-000000001105", content_id: otherCid, episode_id: null, timestamp_seconds: 41, memo: "다른 작품 보존 메모" }
].map(pin => ({ ...pin, user_id: uid, display_time_label: null, emotion: "none", is_spoiler: false,
  created_at: "2026-01-01", updated_at: "2026-01-01", tags: [] }));
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const visibleText = (page, value) => page.getByText(value, { exact: true }).filter({ visible: true });
const button = (page, name) => page.getByRole("button", { name, exact: true });
const timeField = page => page.getByRole("textbox", { name: "시간", exact: true });
const memoField = page => page.getByRole("textbox", { name: "메모", exact: true });
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function fixture(profile, result, savedMemo, options = {}) {
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500,
    isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const pins = structuredClone(basePins), attempts = [], reads = [], fixtureErrors = [], blocked = [], pageErrors = [], hydrationWarnings = [];
  let phase = "setup", dialogPlan = null, listMode = options.holdLists ? "hold" : "normal", detailMode = "normal";
  const gates = [], saveGates = [];
  let resolveFirstSave; const firstSave = new Promise(resolve => { resolveFirstSave = resolve; });
  pins.push({ ...structuredClone(basePins[0]), id: "60000000-0000-4000-8000-000000001106", episode_id: episode2Id, timestamp_seconds: 872, memo: "같은 회차 같은 시간 다른 ID 기존 핀" });
  const baselinePinIds = new Set(pins.map(pin => pin.id));
  await context.addInitScript(value => {
    const key = "qa105-selected-auth";
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
    localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(key));
  }, session);
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname;
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname, method: request.method(), type: request.resourceType() }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET,POST,HEAD,OPTIONS", "content-type": "application/json" };
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    const actor = request.headers().authorization === "Bearer synthetic-only-b" ? "B" : "A";
    const actorId = actor === "B" ? otherUid : uid;
    reads.push({ phase, method: request.method(), pathname, actor });
    const single = (request.headers().accept || "").includes("pgrst.object");
    const equal = key => { const value = url.searchParams.get(key); return value?.startsWith("eq.") ? value.slice(3) : undefined; };
    const filtered = rows => rows.filter(row => ["id", "content_id", "season_id", "episode_id", "user_id"].every(key => equal(key) === undefined || row[key] === equal(key)));
    const shape = rows => single ? rows[0] ?? null : rows;
    const readOnly = () => assert.ok(["GET", "HEAD"].includes(request.method()), "Unexpected write: " + pathname);
    let data = single ? null : [], status = 200;
    try {
      if (pathname.endsWith("/auth/v1/user")) { readOnly(); data = actor === "B" ? sessionB.user : user; }
      else if (pathname.endsWith("/contents")) { readOnly(); reads.push({ phase, table: "contents", query: Object.fromEntries(url.searchParams) }); data = shape(filtered([content, other])); }
      else if (pathname.endsWith("/profiles")) { readOnly(); data = shape([{ id: actorId, search_filters: {}, subscribed_ott_ids: [] }]); }
      else if (pathname.endsWith("/user_library_items")) { readOnly(); data = shape(filtered(library.filter(row => row.user_id === actorId))); }
      else if (pathname.endsWith("/seasons")) { readOnly(); data = shape(filtered([season])); }
      else if (pathname.endsWith("/episodes")) { readOnly(); reads.push({ phase, table: "episodes", query: Object.fromEntries(url.searchParams) }); data = shape(filtered(episodes)); }
      else if (pathname.endsWith("/timeline_pins")) {
        readOnly(); reads.push({ phase, table: "pins", query: Object.fromEntries(url.searchParams) });
        const isDetail = Boolean(equal("id"));
        if (!isDetail && listMode === "hold") await new Promise(resolve => gates.push(resolve));
        let rows = pins.filter(pin => pin.user_id === actorId);
        if (!isDetail && options.omitCreatedFromLists !== false) rows = rows.filter(pin => baselinePinIds.has(pin.id));
        if (isDetail && detailMode === "missing") rows = [];
        if (isDetail && detailMode === "error") { status = 400; data = { message: "synthetic detail lookup failure" }; }
        else data = shape(filtered(rows).map(pin => ({ ...pin, contents: pin.content_id === cid ? content : other,
          episodes: episodes.find(episode => episode.id === pin.episode_id) ?? null, timeline_pin_tags: (pin.tags || []).map(tag => ({ tag_id: tag.id, tags: tag })) })));
      } else if (pathname.endsWith("/rpc/save_timeline_pin")) {
        assert.equal(request.method(), "POST");
        const args = request.postDataJSON();
        assert.equal(request.headers().authorization, "Bearer synthetic-only");
        assert.ok(UUID.test(args.p_pin_id), "Create request needs its stable UUID");
        assert.equal(args.p_is_create, true);
        assert.equal(args.p_content_id, options.contentId ?? cid); assert.equal(args.p_episode_id, options.episodeId === undefined ? episode2Id : options.episodeId);
        assert.equal(args.p_timestamp_seconds, options.timestampSeconds === undefined ? 872 : options.timestampSeconds);
        if (!options.allowChangedMemo) assert.equal(args.p_memo, savedMemo);
        const prior = pins.find(pin => pin.id === args.p_pin_id);
        const makePin = () => ({ id: args.p_pin_id, user_id: uid, content_id: args.p_content_id, episode_id: args.p_episode_id,
          timestamp_seconds: args.p_timestamp_seconds, memo: args.p_memo, emotion: args.p_emotion,
          is_spoiler: args.p_is_spoiler, display_time_label: null, tags: args.p_tag_names.map((name, index) => ({ id: "80000000-0000-4000-8000-" + String(110400 + index).padStart(12, "0"), user_id: uid, name, created_at: "2026-01-01" })), created_at: "2026-02-01", updated_at: "2026-02-01" });
        if (prior && prior.memo !== args.p_memo) {
          status = 409; data = { message: "PIN_REQUEST_CONFLICT", code: "P0001" };
        } else if (attempts.length === 0 && options.failFirst !== false) {
          if (options.commitLost) pins.push(makePin());
          status = 503; data = { message: "synthetic pin save failure" };
        } else {
          if (attempts.length) assert.equal(args.p_pin_id, attempts[0].args.p_pin_id, "Retry must reuse create identity");
          data = prior || makePin();
          if (!prior) pins.push(structuredClone(data));
        }
        attempts.push({ phase, args: structuredClone(args), status, storedCount: pins.filter(pin => pin.id === args.p_pin_id).length });
        resolveFirstSave(args);
        if (options.holdSave) await new Promise(resolve => saveGates.push(resolve));
      } else if (pathname.endsWith("/functions/v1/fetch-episodes")) {
        assert.equal(request.method(), "POST");
        data = { episodes: [], released_episodes: [], released_episode_number: 2, released_episodes_source: "db" };
      } else if (pathname.endsWith("/functions/v1/get-watch-providers")) {
        assert.equal(request.method(), "POST"); data = { lookup_version: 2, requested_season_number: 1,
          provider_scope: "season", external_source: "manual", external_id: "synthetic104", region: "KR",
          providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-01-01" };
      } else readOnly();
      // Explicit JSON content type/body also handles null without the earlier JSON-null fixture bug.
      return route.fulfill({ status, headers, body: JSON.stringify(data) });
    } catch (error) { fixtureErrors.push({ phase, pathname, message: error.message }); return route.abort(); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", error => pageErrors.push({ phase, message: error.message }));
  page.on("console", message => { if (["error", "warning"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydrationWarnings.push({ phase, message: message.text() }); });
  result.dialogs = [];
  page.on("dialog", async dialog => {
    const plan = dialogPlan; dialogPlan = null;
    const entry = { phase, type: dialog.type(), message: dialog.message(), planned: Boolean(plan), decision: plan?.decision ?? "dismiss-unexpected" };
    result.dialogs.push(entry);
    if (!plan) { fixtureErrors.push({ phase, pathname: new URL(page.url()).pathname, message: "Unexpected browser dialog: " + dialog.type() }); await dialog.dismiss(); return; }
    try {
      assert.equal(dialog.type(), plan.type || "confirm");
      if ((plan.type || "confirm") === "confirm") assert.match(dialog.message(), /작성한 내용을 버릴까요/);
      await dialog[plan.decision](); plan.resolve(entry);
    } catch (error) { plan.reject(error); }
  });
  async function confirmClick(locator, decision) {
    assert.equal(dialogPlan, null, "Only one discard decision may be pending");
    let timer;
    const observed = new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("Expected discard confirm was not observed; inspect route/locator diagnostics")), 5000);
      dialogPlan = { decision, resolve, reject };
    });
    try { await Promise.all([tap(locator), observed]); await settle(page); }
    finally { clearTimeout(timer); dialogPlan = null; }
  }
  async function reloadWithBeforeUnload() {
    assert.equal(dialogPlan, null);
    let timer;
    const observed = new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("Expected native beforeunload confirmation was not observed")), 5000);
      dialogPlan = { type: "beforeunload", decision: "accept", resolve, reject };
    });
    try {
      const [response] = await Promise.all([page.reload({ waitUntil: "domcontentloaded" }), observed]);
      await settle(page); return response;
    } finally { clearTimeout(timer); dialogPlan = null; }
  }
  return { page, pins, reads, attempts, fixtureErrors, blocked, pageErrors, hydrationWarnings, reloadWithBeforeUnload,
    async switchAccount(which) {
      const selected = which === "B" ? sessionB : session;
      await page.evaluate(value => {
        localStorage.setItem("qa105-selected-auth", JSON.stringify(value));
        localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value));
        const channel = new BroadcastChannel("sb-fixture-auth-token");
        channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close();
      }, selected);
    }, setPhase(value) { phase = value; }, confirmClick,
    setDetailMode(value) { detailMode = value; },
    waitForSave() { return firstSave; },
    releaseSave() { for (const resolve of saveGates.splice(0)) resolve(); },
    releaseLists() { listMode = "normal"; for (const resolve of gates.splice(0)) resolve(); },
    async close() { listMode = "normal"; for (const resolve of gates.splice(0)) resolve(); for (const resolve of saveGates.splice(0)) resolve(); await context.close(); } };
}

const cta = page => button(page, "방금 저장한 핀 보기");
const createUrl = base + "/pins/new?contentId=" + cid + "&episodeId=" + episode2Id;
async function enterCreate(f) {
  assert.equal((await f.page.goto(createUrl)).status(), 200); await timeField(f.page).waitFor();
  await f.page.waitForFunction(() => { const input = document.querySelector('input[aria-label="시간"]'); return input && !input.readOnly && !input.disabled; });
}
async function fillValid(f, memo) {
  await memoField(f.page).fill(memo); await timeField(f.page).fill("1432"); await timeField(f.page).press("Enter");
}
async function saveStatus(f, status) {
  await Promise.all([f.page.waitForResponse(response => response.url().includes("/rpc/save_timeline_pin") && response.status() === status), tap(button(f.page, "저장"))]);
}
function runCase(name, profile, options, run) {
  test("106 " + savedPinMode + " " + name + " " + profile.width, { timeout: 60000 }, async () => {
    const result = { name, mode: savedPinMode, ...profile, passed: false, mockedOrigin: api, guiOrScreenCaptureUsed: false, actualOperatingRequests: 0 };
    let f;
    try {
      f = await fixture(profile, result, options.memo, options); await run(f, result);
      assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydrationWarnings, []); result.passed = true;
    } catch (error) {
      result.failure = { name: error.name, message: error.message, expectedBaselineFailure: Boolean(result.baselineMissingFeatureReproduced), url: f?.page.url(), bodyText: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 2500) : "" }; throw error;
    } finally {
      if (f) Object.assign(result, { saveRequests: f.attempts, reads: f.reads, fixtureErrors: f.fixtureErrors, blockedExternalOrigins: f.blocked, pageErrors: f.pageErrors, hydrationWarnings: f.hydrationWarnings });
      reports.push(result); fs.writeFileSync(path.join(artifacts, "saved-pin106-report.json"), JSON.stringify(reports, null, 2)); await f?.close();
    }
  });
}
if (caseGroup !== "edges") for (const profile of profiles) {
  const memo = "106-response-id-" + profile.width;
  runCase("save response ID omitted from list", profile, { memo, failFirst: false, holdLists: savedPinMode === "candidate" && profile.width === 390 }, async (f, result) => {
    const p = f.page; await enterCreate(f); await fillValid(f, memo); await saveStatus(f, 200);
    await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
    assert.equal(f.attempts.length, 1); const savedId = f.attempts[0].args.p_pin_id;
    assert.ok(f.pins.some(pin => pin.id === savedId && pin.memo === memo));
    const different = f.pins.find(pin => pin.memo === "같은 회차 같은 시간 다른 ID 기존 핀");
    assert.ok(different && different.id !== savedId && different.timestamp_seconds === 872);
    result.savedPinId = savedId; result.sameTimestampOtherPinId = different.id;
    if (savedPinMode === "baseline") {
      await p.getByRole("button", { name: /같은 회차 같은 시간 다른 ID 기존 핀/ }).waitFor();
      await settle(p);
      result.baselineMissingFeatureReproduced = await cta(p).count() === 0 && f.fixtureErrors.length === 0 && f.blocked.length === 0 && f.pageErrors.length === 0;
      assert.ok(result.baselineMissingFeatureReproduced, "Baseline must be a clean missing saved-pin action after successful response and list query");
      assert.equal(await cta(p).count(), 1, "Required106 saved-pin response-ID action is absent; successful new pin is intentionally omitted from timeline fixture");
    }
    await cta(p).waitFor(); assert.equal(await p.getByRole("button", { name: new RegExp(escapeRegex(memo)) }).count(), 0, "Fixture does not expose created pin through the list");
    result.automaticActionFocus = await cta(p).evaluate(el => document.activeElement === el);
    const rect = await cta(p).boundingBox(); assert.ok(rect && rect.width >= 44 && rect.height >= 44 && rect.x >= -1 && rect.x + rect.width <= profile.width + 1 && rect.y >= -1 && rect.y + rect.height <= profile.height + 1, "Inline saved-pin action visible with 44px touch target"); result.actionBounds = rect;
    await button(p, "핀 추가").focus(); await p.keyboard.press("Tab");
    assert.equal(await cta(p).evaluate(el => document.activeElement === el), true, "Tab order reaches inline saved-pin action");
    f.releaseLists(); const historyLength = await p.evaluate(() => history.length);
    if (profile.width === 320) await cta(p).press("Enter");
    else if (profile.width === 1440) await cta(p).evaluate(el => { el.click(); el.click(); });
    else await tap(cta(p));
    await p.waitForURL(url => url.pathname === "/pins/" + savedId);
    await visibleText(p, memo).waitFor(); await visibleText(p, "시즌 1 · 2화 · 14:32").waitFor();
    const heading = p.locator("#saved-pin-result-" + savedId); await heading.waitFor();
    await p.waitForFunction(id => document.activeElement?.id === "saved-pin-result-" + id, savedId);
    assert.equal(await heading.getAttribute("role"), "heading"); assert.equal(await heading.getAttribute("tabindex"), "-1");
    assert.equal(await heading.getAttribute("aria-label"), "방금 저장한 핀 · " + content.title_primary);
    assert.equal((await heading.getAttribute("aria-label")).includes(memo), false); result.detailHeadingFocused = true;
    assert.equal(f.attempts.length, 1); assert.equal(f.pins.filter(pin => pin.id === savedId).length, 1);
    const afterLength = await p.evaluate(() => history.length); assert.ok(afterLength - historyLength <= 1, "Repeated action must not add duplicate history"); result.addedHistoryEntries = afterLength - historyLength;
    await tap(button(p, "뒤로")); await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins"); await cta(p).waitFor();
    await tap(cta(p)); await p.waitForURL(url => url.pathname === "/pins/" + savedId); await heading.waitFor();
    await p.waitForFunction(id => document.activeElement?.id === "saved-pin-result-" + id, savedId);
    assert.equal(f.attempts.length, 1); result.sameListBackReusesAction = true;
    assert.equal((await p.reload()).status(), 200); await visibleText(p, memo).waitFor();
    assert.equal(await heading.count(), 0, "Transient saved-result heading is not persisted across reload");
    assert.equal(new URL(p.url()).pathname, "/pins/" + savedId); assert.equal(f.attempts.length, 1);
    assert.ok(f.reads.some(row => row.table === "pins" && row.query.id === "eq." + savedId), "Detail query uses actual response ID");
    await p.goBack(); await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
    assert.equal(new URL(p.url()).pathname, "/content/" + cid + "/pins");
    assert.equal(await cta(p).count(), 0, "Memory-only saved action is absent after hard reload");
  });
}
if (savedPinMode === "candidate" && caseGroup !== "core") {
  runCase("save failure hides action retry keeps UUID", profiles[1], { memo: "106-explicit-retry" }, async (f, result) => {
    const p = f.page; await enterCreate(f); await fillValid(f, "106-explicit-retry");
    await saveStatus(f, 503); await visibleText(p, "핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.").waitFor();
    assert.equal(new URL(p.url()).pathname, "/pins/new"); assert.equal(await cta(p).count(), 0);
    assert.equal(await memoField(p).inputValue(), "106-explicit-retry"); assert.equal(await timeField(p).inputValue(), "14:32");
    await saveStatus(f, 200); await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins"); await cta(p).waitFor();
    assert.equal(f.attempts.length, 2); assert.equal(f.attempts[0].args.p_pin_id, f.attempts[1].args.p_pin_id);
    const id = f.attempts[1].args.p_pin_id; assert.equal(f.pins.filter(pin => pin.id === id).length, 1);
    await tap(cta(p)); await p.waitForURL(url => url.pathname === "/pins/" + id); await visibleText(p, "106-explicit-retry").waitFor();
    result.sameCreateIdentity = true;
  });
  runCase("account change removes prior-owner action", profiles[1], { memo: "106-private-saved-A", failFirst: false }, async (f, result) => {
    const p = f.page; await enterCreate(f); await fillValid(f, "106-private-saved-A"); await saveStatus(f, 200);
    await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins"); await cta(p).waitFor();
    await f.switchAccount("B"); await p.waitForFunction(() => !Array.from(document.querySelectorAll('[role="button"]')).some(el => el.getAttribute('aria-label') === "방금 저장한 핀 보기" || el.textContent === "방금 저장한 핀 보기"));
    await settle(p); assert.equal(await cta(p).count(), 0); assert.equal(new URL(p.url()).pathname, "/content/" + cid + "/pins");
    result.bAuthenticatedGetCount = f.reads.filter(row => row.actor === "B" && row.method === "GET").length;
    assert.ok(result.bAuthenticatedGetCount > 0, "SDK account change must cause a B-authorized GET");
    assert.equal(f.attempts.length, 1); assert.equal(await visibleText(p, "106-private-saved-A").count(), 0);
    await f.switchAccount("A"); await settle(p); assert.equal(await cta(p).count(), 0, "Account cycle does not resurrect stale successful action");
    assert.equal(f.attempts.length, 1);
  });
  runCase("saved pin absent detail shows safe empty state", profiles[1], { memo: "106-missing-detail", failFirst: false }, async f => {
    const p = f.page; await enterCreate(f); await fillValid(f, "106-missing-detail"); await saveStatus(f, 200);
    await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins"); await cta(p).waitFor();
    const id = f.attempts[0].args.p_pin_id; f.setDetailMode("missing"); await tap(cta(p));
    await p.waitForURL(url => url.pathname === "/pins/" + id); await visibleText(p, "핀을 찾을 수 없습니다").waitFor();
    assert.equal(await button(p, "핀 편집").count(), 0); assert.equal(await visibleText(p, "106-missing-detail").count(), 0); assert.equal(f.attempts.length, 1);
    await tap(button(p, "핀 목록으로")); await p.waitForURL(url => url.pathname === "/pins"); assert.equal(f.attempts.length, 1);
  });
  runCase("saved pin detail error explicit retry reads same ID", profiles[1], { memo: "106-retry-detail", failFirst: false }, async (f, result) => {
    const p = f.page; await enterCreate(f); await fillValid(f, "106-retry-detail"); await saveStatus(f, 200);
    await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins"); await cta(p).waitFor();
    const id = f.attempts[0].args.p_pin_id; f.setDetailMode("error"); await tap(cta(p)); await p.waitForURL(url => url.pathname === "/pins/" + id);
    await visibleText(p, "핀을 불러오지 못했어요. 다시 시도해 주세요.").waitFor(); await button(p, "다시 시도").waitFor();
    assert.equal(await visibleText(p, "106-retry-detail").count(), 0); assert.equal(f.attempts.length, 1);
    result.detailFailureStatus = 400;
    result.detailFailedQueryCount = f.reads.filter(row => row.table === "pins" && row.query.id === "eq." + id).length; assert.equal(result.detailFailedQueryCount, 2, "Non-SDK-retryable400 query and one configured TanStack retry fail before explicit retry");
    f.setDetailMode("normal"); await tap(button(p, "다시 시도")); await visibleText(p, "106-retry-detail").waitFor();
    assert.equal(new URL(p.url()).pathname, "/pins/" + id); assert.equal(f.attempts.length, 1);
  });
}
if (savedPinMode === "candidate" && caseGroup !== "core") runCase("real episode navigation hides previous episode action", profiles[1], { memo: "106-episode-scope", failFirst: false }, async (f, result) => {
  const p = f.page;
  assert.equal((await p.goto(base + "/content/" + cid + "/episodes?libraryItemId=" + libraryId + "&season=1")).status(), 200);
  await tap(button(p, "2화 핀 추가")); await timeField(p).waitFor(); await p.waitForFunction(() => { const el = document.querySelector('input[aria-label="시간"]'); return el && !el.readOnly; });
  await fillValid(f, "106-episode-scope"); await saveStatus(f, 200); await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins"); await cta(p).waitFor();
  result.savedPinId = f.attempts[0].args.p_pin_id;
  await tap(button(p, "뒤로")); await p.waitForURL(url => url.pathname === "/content/" + cid + "/episodes");
  await tap(p.getByRole("button", { name: /^1화 합성 회차 1/ }));
  await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins" && url.searchParams.get("episodeId") === episode1Id);
  await p.getByRole("button", { name: /기존 1화 보존 메모/ }).waitFor();
  assert.equal(await cta(p).count(), 0, "Other episode must not show prior saved action"); assert.equal(f.attempts.length, 1);
  assert.ok(f.reads.some(row => row.table === "pins" && row.query.episode_id === "eq." + episode1Id));
  result.navigation = ["episodes", "episode2-create", "episode2-pins", "back-to-episodes", "episode1-title", "episode1-pins"];
});

if (savedPinMode === "candidate" && caseGroup !== "core") runCase("late A save success after SDK B cannot navigate or publish action", profiles[1], { memo: "106-late-private-A", failFirst: false, holdSave: true }, async (f, result) => {
  const p = f.page; await enterCreate(f); await fillValid(f, "106-late-private-A");
  await Promise.all([f.waitForSave(), tap(button(p, "저장"))]);
  assert.equal(f.attempts.length, 1); const savedId = f.attempts[0].args.p_pin_id;
  await f.switchAccount("B"); await p.waitForFunction(() => { const el = document.querySelector('textarea[aria-label="메모"]'); return el && el.value === "" && !el.readOnly; });
  assert.ok(f.reads.some(row => row.actor === "B" && row.method === "GET"), "SDK B authenticated request must be observed before old A response is released");
  const lateResponse = p.waitForResponse(response => response.url().includes("/rpc/save_timeline_pin") && response.status() === 200);
  f.releaseSave(); await lateResponse; await settle(p);
  assert.equal(new URL(p.url()).pathname, "/pins/new", "Old owner's completed request must not dismiss the new owner's screen");
  assert.equal(await cta(p).count(), 0); assert.equal(await memoField(p).inputValue(), "");
  assert.equal(await visibleText(p, "106-late-private-A").count(), 0); assert.equal(f.attempts.length, 1);
  assert.equal(f.pins.filter(pin => pin.id === savedId && pin.user_id === uid).length, 1);
  result.lateSaveResponseObserved = 200; result.bAuthenticatedGetCount = f.reads.filter(row => row.actor === "B" && row.method === "GET").length;
});

if (savedPinMode === "candidate" && caseGroup !== "core") runCase("explicit reopen after temporary null fetches saved response ID",profiles[1],{memo:"106-reopen-null",failFirst:false},async (f,result)=>{
 const p=f.page;await enterCreate(f);await fillValid(f,"106-reopen-null");await saveStatus(f,200);await cta(p).waitFor();
 const id=f.attempts[0].args.p_pin_id;f.setDetailMode("missing");await tap(cta(p));await button(p,"핀 목록으로").waitFor();
 assert.equal(p.url(),base+"/pins/"+id);await tap(button(p,"뒤로"));await p.waitForURL(url=>url.pathname==="/content/"+cid+"/pins");await cta(p).waitFor();
 f.setDetailMode("normal");
 const nextRead=p.waitForResponse(x=>x.url().includes("/timeline_pins?")&&new URL(x.url()).searchParams.get("id")==="eq."+id&&x.status()===200,{timeout:3000}).then(()=>true,()=>false);
 await tap(cta(p));await p.waitForURL(x=>x.pathname==="/pins/"+id);result.actualFreshRead=await nextRead;
 assert.equal(result.actualFreshRead,true,"Explicit saved-pin reopen must retry the earlier null query instead of reusing fresh cached absence");
 await visibleText(p,"106-reopen-null").waitFor();await p.waitForFunction(target=>document.activeElement?.id==="saved-pin-result-"+target,id);
 assert.equal(f.attempts.length,1);result.sameSavedResponseId=id;
});

if (savedPinMode === "candidate" && caseGroup !== "core") runCase("saved action identifies spoiler pin without revealing memo",profiles[1],{memo:"106-private-spoiler",failFirst:false},async (f,result)=>{
 const p=f.page;await enterCreate(f);await fillValid(f,"106-private-spoiler");await p.getByRole("switch",{name:"스포일러 포함"}).click();await saveStatus(f,200);await cta(p).waitFor();
 assert.equal(await visibleText(p,"106-private-spoiler").count(),0);const id=f.attempts[0].args.p_pin_id;
 await tap(cta(p));await button(p,"스포일러 포함 · 보기").waitFor();
 await p.waitForFunction(target=>document.activeElement?.id==="saved-pin-result-"+target,id);
 assert.equal(await visibleText(p,"106-private-spoiler").count(),0);assert.ok(!(await p.locator("#saved-pin-result-"+id).getAttribute("aria-label")).includes("106-private-spoiler"));
 await tap(button(p,"스포일러 포함 · 보기"));await visibleText(p,"106-private-spoiler").waitFor();assert.equal(f.attempts.length,1);result.spoilerGatePreserved=true;
});

if (savedPinMode === "candidate" && caseGroup !== "core") runCase("movie memo-only save opens exact response ID without episode",profiles[1],{memo:"106-movie-timefree",failFirst:false,contentId:otherCid,episodeId:null,timestampSeconds:null},async (f,result)=>{
 const p=f.page;await p.goto(base+"/pins/new?contentId="+otherCid);await memoField(p).waitFor();await memoField(p).fill("106-movie-timefree");await saveStatus(f,200);await cta(p).waitFor();
 const id=f.attempts[0].args.p_pin_id;assert.equal(new URL(p.url()).pathname,"/content/"+otherCid+"/pins");
 await tap(cta(p));await visibleText(p,"106-movie-timefree").waitFor();await visibleText(p,"영화 · 시간 없음").waitFor();
 await p.waitForFunction(target=>document.activeElement?.id==="saved-pin-result-"+target,id);
 assert.equal(f.attempts.length,1);assert.equal(f.pins.find(pin=>pin.id===id).episode_id,null);assert.equal(f.pins.find(pin=>pin.id===id).timestamp_seconds,null);result.exactMovieResponseId=id;
});
