// SCN113 year dialog draft / Escape ownership QA. Never run concurrently with another 8081 QA.
// Headless Chromium only. No screenshots, video, tracing, visible windows or OS input.
// Run sequentially with other UI QA: Node 24 --test scripts/qa/yearSelectDraftJourney.cjs
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const qaMode = process.env.SCENENOTE_YEAR_SELECT_MODE || "candidate";
assert.ok(["baseline", "candidate"].includes(qaMode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set SCENENOTE_UI_WEB_ROOT to the synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-pin-read108-")));
const executablePath = process.env.SCENENOTE_CHROMIUM_EXECUTABLE;
const base = "http://127.0.0.1:8081", api = "https://fixture.invalid";

const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
const reports = [];
let server, browser;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
  assert.ok(fs.existsSync(path.join(webRoot, "index.html")), "Synthetic year/draft static export is required");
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
  fs.writeFileSync(path.join(artifacts, "year-select-draft113-report.json"), JSON.stringify(reports, null, 2));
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
  episode_count: 2, air_year: 2020, air_date: "2020-01-01", end_date: "2020-02-01",
  poster_url: null, content_genres: [] };
const other = { ...content, id: otherCid, title_primary: "보존할 다른 합성 영화", content_type: "movie",
  source_id: "synthetic104-other", has_seasons: false, episode_count: 1 };
const season = { id: seasonId, content_id: cid, season_number: 1, title: "시즌 1", episode_count: 2,
  air_year: 2026, episodes_synced_at: "2026-02-01", published_episode_numbers: [1, 2] };
const episodes = [1, 2].map(n => ({ id: n === 1 ? episode1Id : episode2Id, content_id: cid, season_id: seasonId,
  episode_number: n, title: "합성 회차 " + n, duration_seconds: 3600, air_date: "2026-01-01", seasons: { season_number: 1 } }));
const library = [{ id: libraryId, user_id: uid, content_id: cid, season_number: 1, status: "watching",
  status_flags: ["watching"], watch_count: 1, first_watched_at: "2024-05-06", last_watched_at: "2025-06-07", manual_watched_season_number: 1, manual_watched_episode_number: 1,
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
const button = (page, name) => page.getByRole("button", { name, exact: true });
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function fixture(profile, result, savedMemo, options = {}) {
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500,
    isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const libraryRows = structuredClone(library);
  if (options.sharedAccountWork) libraryRows.push({ ...structuredClone(library[0]), id: "30000000-0000-4000-8000-000000001106", user_id: otherUid });
  const reviewRows = { A: null, B: null }, reviewWrites = [], dateWrites = [], reviewSaveGates = [];
  let reviewSaveMode = options.reviewSaveMode ?? "success";
  const pins = structuredClone(basePins), attempts = [], detailRequests = [], documentRequests = [], reads = [], fixtureErrors = [], blocked = [], pageErrors = [], hydrationWarnings = [];
  let offline = false;
  let phase = "setup", dialogPlan = null, listMode = options.holdLists ? "hold" : "normal", detailMode = "normal";
  const gates = [], saveGates = [], detailGates = [];
  let resolveDetailGate; const detailGateReady = new Promise(resolve => { resolveDetailGate = resolve; });
  let resolveFirstSave; const firstSave = new Promise(resolve => { resolveFirstSave = resolve; });
  pins.push({ ...structuredClone(basePins[0]), id: "60000000-0000-4000-8000-000000001106", episode_id: episode2Id, timestamp_seconds: 872, memo: "같은 회차 같은 시간 다른 ID 기존 핀" });
  if (options.deepPins) for (let i=0;i<132;i++) pins.push({ ...structuredClone(basePins[0]),
    id: "71000000-0000-4000-8000-" + String(107000+i).padStart(12,"0"), episode_id: episode2Id, timestamp_seconds:Math.floor(i/3)*27,
    memo:"107-PIN-"+String(i).padStart(3,"0")+" "+(i%4?"가변 높이 합성 메모 ".repeat(2+i%7):"짧은 합성 메모"), is_spoiler:i%11===0 });
  const baselinePinIds = new Set(pins.map(pin => pin.id));
  await context.addInitScript(value => {
    const key = "qa105-selected-auth";
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
    localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(key));
  }, session);
  await context.addInitScript(() => { window.__qa108NetworkEvents = []; for (const name of ["online", "offline"]) window.addEventListener(name, () => window.__qa108NetworkEvents.push({ event: name, online: navigator.onLine })); });
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname;
    if (url.origin === base) { if (request.resourceType() === "document") documentRequests.push({ pathname: url.pathname, method: request.method() }); return route.continue(); }
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname, method: request.method(), type: request.resourceType() }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET,POST,PATCH,HEAD,OPTIONS", "content-type": "application/json" };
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
      else if (pathname.endsWith("/reviews")) {
        if (request.method() === "POST") {
          const payload = request.postDataJSON(); assert.equal(payload.user_id,actorId); assert.equal(payload.content_id,cid);
          const mode = reviewSaveMode; reviewWrites.push({ actor, payload, mode });
          if (mode.startsWith("hold")) await new Promise(resolve => reviewSaveGates.push(resolve));
          if (mode.endsWith("503")) { status = 503; data = { message:"synthetic review write failure" }; }
          else { data = { ...payload, id:"90000000-0000-4000-8000-000000001114", created_at:"2026-01-01", updated_at:"2026-01-01" }; reviewRows[actor] = data; }
        } else { readOnly(); data = shape(reviewRows[actor] ? [reviewRows[actor]] : []); }
      }
      else if (pathname.endsWith("/user_library_items")) {
        if (request.method() === "PATCH") {
          const payload=request.postDataJSON(); const row=libraryRows.find(row=>row.id===equal("id")&&row.user_id===actorId); assert.ok(row);
          assert.deepEqual(Object.keys(payload).sort(),["first_watched_at","last_watched_at"]);Object.assign(row,payload);dateWrites.push({actor,id:row.id,payload});data=[{id:row.id}];
        } else { readOnly(); data = shape(filtered(libraryRows.filter(row => row.user_id === actorId))); }
      }
      else if (pathname.endsWith("/seasons")) { readOnly(); data = shape(filtered([season])); }
      else if (pathname.endsWith("/episodes")) { readOnly(); reads.push({ phase, table: "episodes", query: Object.fromEntries(url.searchParams) }); data = shape(filtered(episodes)); }
      else if (pathname.endsWith("/timeline_pins")) {
        readOnly(); reads.push({ phase, table: "pins", query: Object.fromEntries(url.searchParams) });
        const isDetail = Boolean(equal("id"));
        if (!isDetail && listMode === "hold") await new Promise(resolve => gates.push(resolve));
        if (!isDetail && listMode === "error400") return route.fulfill({ status: 400, headers, body: JSON.stringify({ message: "synthetic list lookup failure" }) });
        let rows = pins.filter(pin => pin.user_id === actorId);
        if (!isDetail && listMode === "empty") rows = [];
        if (!isDetail && options.omitCreatedFromLists !== false) rows = rows.filter(pin => baselinePinIds.has(pin.id));
        if (isDetail) {
          const entry = { phase, id: equal("id"), actor, mode: detailMode, offline, retryCount: request.headers()["x-retry-count"] ?? null, status: null, at: Date.now() }; detailRequests.push(entry);
          if (offline || detailMode === "abort") { const code = offline ? "internetdisconnected" : "failed"; entry.status = "aborted:" + code; return route.abort(code); }
          if (detailMode === "503" || detailMode === "503-immediate") { status = 503; if (detailMode === "503-immediate") { headers["retry-after"] = "0"; headers["access-control-expose-headers"] = "Retry-After"; } data = { message: "synthetic 503 lookup failure" }; }
          else if (detailMode === "404-json") { status = 404; data = { message: "synthetic missing resource", code: "PGRST404" }; }
          else if (detailMode === "404-empty") { entry.status = 404; return route.fulfill({ status:404, headers, body:"" }); }
          else if (detailMode === "200-array") { status = 200; data = []; }
          else if (detailMode === "400") { status = 400; data = { message: "synthetic terminal lookup failure" }; }
          else {
            if (detailMode === "missing") rows = [];
            data = shape(filtered(rows).map(pin => ({ ...pin, contents: pin.content_id === cid ? content : other,
              episodes: episodes.find(episode => episode.id === pin.episode_id) ?? null, timeline_pin_tags: (pin.tags || []).map(tag => ({ tag_id: tag.id, tags: tag })) })));
          }
          if (entry.mode === "hold") {
            entry.status = "held:200"; resolveDetailGate({ id:entry.id, actor:entry.actor });
            await new Promise(resolve => detailGates.push(resolve)); entry.released = true;
          }
          entry.status = status;
        } else data = shape(filtered(rows).sort((a,b)=>(a.timestamp_seconds??Infinity)-(b.timestamp_seconds??Infinity)).map(pin => ({ ...pin, contents: pin.content_id === cid ? content : other,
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
  async function confirmAction(action, decision) {
    assert.equal(dialogPlan, null, "Only one discard decision may be pending");
    let timer;
    const observed = new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("Expected discard confirm was not observed; inspect route/locator diagnostics")), 5000);
      dialogPlan = { decision, resolve, reject };
    });
    try { await Promise.all([action(), observed]); await settle(page); }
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
  return { page, pins, reads, attempts, reviewWrites, dateWrites, detailRequests, documentRequests, fixtureErrors, blocked, pageErrors, hydrationWarnings, reloadWithBeforeUnload,
    setReviewSaveMode(value) { reviewSaveMode = value; },
    releaseReviewSave() { for (const resolve of reviewSaveGates.splice(0)) resolve(); },
    async switchAccount(which) {
      const selected = which === "B" ? sessionB : session;
      await page.evaluate(value => {
        localStorage.setItem("qa105-selected-auth", JSON.stringify(value));
        localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value));
        const channel = new BroadcastChannel("sb-fixture-auth-token");
        channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close();
      }, selected);
    }, setPhase(value) { phase = value; }, confirmClick: (locator, decision) => confirmAction(() => tap(locator), decision), confirmBack: decision => confirmAction(() => page.goBack(), decision),
    confirmHistory: (delta, decision) => confirmAction(() => traverseHistory114(page, delta), decision),
    setDetailMode(value) { detailMode = value; },
    setListMode(value) { listMode = value; },
    waitForDetailGate() { return detailGateReady; }, releaseDetail() { for (const resolve of detailGates.splice(0)) resolve(); },
    async setOffline(value) { offline = value; await context.setOffline(value); await page.waitForFunction(expected => navigator.onLine === expected, !value); },
    waitForSave() { return firstSave; },
    releaseSave() { for (const resolve of saveGates.splice(0)) resolve(); },
    releaseLists(mode = "normal") { listMode = mode; for (const resolve of gates.splice(0)) resolve(); },
    async close() { for (const resolve of reviewSaveGates.splice(0)) resolve(); for (const resolve of detailGates.splice(0)) resolve(); listMode = "normal"; for (const resolve of gates.splice(0)) resolve(); for (const resolve of saveGates.splice(0)) resolve(); await context.close(); } };
}
function runCase(name, width, run, options = {}) {
  const profile = options.profile ?? profiles.find(profile => profile.width === width);
  test((options.spec ?? "108") + " " + qaMode + " " + name + " " + width, { timeout: 60000 }, async () => {
    const result = { name, ...profile, mode: qaMode, passed: false, mockedOrigin: api, guiOrScreenCaptureUsed: false, actualOperatingRequests: 0 }; let f;
    try {
      f = await fixture(profile, result, options.memo || name, { failFirst: false, ...options }); await run(f, result);
      assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydrationWarnings, []); result.passed = true;
    } catch (error) { result.failure = { name: error.name, message: error.message, url: f?.page.url(), bodyText: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0,2000) : "" }; throw error; }
    finally {
      if (f) Object.assign(result, { saveRequests: f.attempts, reviewWrites: f.reviewWrites, dateWrites: f.dateWrites, detailRequests: f.detailRequests, documentRequests: f.documentRequests, reads: f.reads, fixtureErrors: f.fixtureErrors, blockedExternalOrigins: f.blocked, pageErrors: f.pageErrors, hydrationWarnings: f.hydrationWarnings });
      reports.push(result); fs.writeFileSync(path.join(artifacts, "year-select-draft113-report.json"), JSON.stringify(reports, null,2)); await f?.close();
    }
  });
}


const firstYearName113 = "처음 본 시기 연도, 2024년";
const noteText113 = "연도 창을 닫아도 유지할 합성 초안";
async function activeYearModal113(dialog) {
  await dialog.locator('xpath=ancestor::*[@aria-modal="true" and @role="dialog"][1]').waitFor();
  await settle(dialog.page());
}
async function openReview113(f) {
  const page = f.page; await page.goto(base + "/library");
  await tap(page.getByRole("button").filter({ hasText: content.title_primary }));
  await page.waitForURL(url => url.pathname === "/content/" + cid);
  await page.getByRole("textbox", { name: "한줄 후기", exact: true }).waitFor();
}
function datePart113(page, label, part) {
  return page.getByText(label, { exact: true }).locator("..").getByPlaceholder(part, { exact: true });
}
async function prepareReviewDraft113(f) {
  await openReview113(f);
  await f.page.getByRole("textbox", { name: "한줄 후기", exact: true }).fill(noteText113);
  await datePart113(f.page, "처음 본 시기", "월").fill("09");
  await datePart113(f.page, "처음 본 시기", "일").fill("08");
}
async function checkDraft113(page) {
  assert.equal(await page.locator('input[aria-label="한줄 후기"]').inputValue(), noteText113);
  assert.equal(await datePart113(page, "처음 본 시기", "월").inputValue(), "09");
  assert.equal(await datePart113(page, "처음 본 시기", "일").inputValue(), "08");
  assert.equal(library[0].first_watched_at, "2024-05-06");
  assert.equal(library[0].last_watched_at, "2025-06-07");
}
async function openYearFilteredLibrary113(page) {
  await page.goto(base + "/library?year=2020");
  // Wait for the route's year to be applied before interacting with the hydrated toolbar.
  const trigger = page.getByRole("button", { name: /필터 1$/ });
  await trigger.click();
  return trigger;
}
async function openLibraryFilter113(f) {
  const page = f.page;
  const trigger = await openYearFilteredLibrary113(page);
  const panel = page.getByRole("dialog", { name: "라이브러리 필터", exact: true });
  await panel.waitFor(); await activeYearModal113(panel);
  return { trigger, panel };
}
async function holdYearEntrance113(dialog) {
  return dialog.evaluate(async element => {
    const modal = element.parentElement.closest('[aria-modal="true"]');
    if (!modal) throw new Error("Missing RN-web modal around the year dialog");
    // RN-web mounts the child before it applies the entrance animation to the wrapper.
    const deadline = performance.now() + 1000;
    let paused = 0;
    while (modal.isConnected && modal.getAttribute("role") !== "dialog" && performance.now() < deadline) {
      for (let node = modal.parentElement; node && node !== document.body; node = node.parentElement) {
        for (const animation of node.getAnimations({ subtree: false })) {
          if (animation instanceof CSSAnimation && animation.playState === "running") {
            animation.pause();
            paused++;
          }
        }
        if (paused) break;
      }
      if (paused) break;
      await new Promise(requestAnimationFrame);
    }
    return { paused, activeOuter: modal.getAttribute("role") === "dialog", focusInside: element.contains(document.activeElement) };
  });
}
async function assertFocused113(locator) {
  for (let frame = 0; frame < 20; frame++) {
    if (await locator.evaluate(element => element === document.activeElement)) return;
    await settle(locator.page());
  }
  assert.fail("Closing the year dialog did not restore its trigger focus");
}
const yearProfiles113 = [...profiles, { width: 375, height: 812 }, { width: 768, height: 1024 }];
for (const profile of yearProfiles113) for (const nested of [false, true]) {
  if (nested && profile.width > 767) continue; // The library sheet is mobile-only.
  runCase("entrance Escape closes only the year " + (nested ? "nested" : "standalone"), profile.width, async (f, result) => {
    const page = f.page; let trigger, parent;
    if (nested) {
      const state = await openLibraryFilter113(f); parent = state.panel;
      await tap(parent.getByRole("button", { name: "영화", exact: true }));
      trigger = parent.getByRole("button", { name: "2020년", exact: true });
    } else { await prepareReviewDraft113(f); trigger = button(page, firstYearName113); }
    await tap(trigger); const year = page.getByRole("dialog", { name: "연도 선택", exact: true }); await year.waitFor();
    result.entrance = await holdYearEntrance113(year);
    assert.equal(result.entrance.activeOuter, false, "Entrance gate must precede RN-web activation");
    assert.ok(result.entrance.paused > 0, "A real CSS entrance animation must be held");
    await settle(page); await page.keyboard.press("Escape");
    await year.waitFor({ state: "hidden", timeout: 1500 });
    if (nested) {
      await parent.waitFor({ timeout: 1500 }); await activeYearModal113(parent);
      assert.equal(await parent.getByRole("button", { name: "영화", exact: true }).getAttribute("aria-pressed"), "true");
      assert.equal(new URL(page.url()).searchParams.get("year"), "2020");
    } else await checkDraft113(page);
    await assertFocused113(trigger);
    if (nested) {
      // The next separate Escape belongs to the parent. No stale year handler may consume it.
      await page.keyboard.press("Escape"); await parent.waitFor({ state: "hidden" });
    }
    assert.deepEqual(f.attempts, []);
  }, { spec: "113", profile });
}
for (const width of [390, 1440]) {
  runCase("ready watch-date year close and cancelled header Back keep the draft", width, async (f, result) => {
    const page = f.page; await prepareReviewDraft113(f); const trigger = button(page, firstYearName113);
    const year = page.getByRole("dialog", { name: "연도 선택", exact: true });
    for (const close of ["Escape", "button"]) {
      await tap(trigger); await year.waitFor(); await activeYearModal113(year);
      if (close === "Escape") await page.keyboard.press("Escape"); else await year.getByRole("button", { name: "닫기", exact: true }).click();
      await year.waitFor({ state: "hidden" }); await assertFocused113(trigger); await checkDraft113(page);
    }
    const url = page.url(); await f.confirmClick(button(page, "뒤로"), "dismiss");
    assert.equal(page.url(), url); await checkDraft113(page); result.savedDatesUnchanged = true;
  }, { spec: "113" });
}
for (const width of [320, 390]) {
  runCase("nested year selection changes draft only and parent cancel or apply owns commit", width, async (f, result) => {
    const page = f.page; const { trigger, panel } = await openLibraryFilter113(f);
    await tap(panel.getByRole("button", { name: "영화", exact: true }));
    await tap(panel.getByRole("button", { name: "2020년", exact: true }));
    const year = page.getByRole("dialog", { name: "연도 선택", exact: true }); await year.waitFor(); await activeYearModal113(year);
    await page.keyboard.press("Escape"); await year.waitFor({ state: "hidden" }); await activeYearModal113(panel);
    assert.equal(await panel.getByRole("button", { name: "영화", exact: true }).getAttribute("aria-pressed"), "true");
    await tap(panel.getByRole("button", { name: "2020년", exact: true })); await year.waitFor(); await activeYearModal113(year);
    await year.getByRole("button", { name: "2024년", exact: true }).press("Enter"); await year.waitFor({ state: "hidden" }); await activeYearModal113(panel);
    await panel.getByRole("button", { name: "2024년", exact: true }).waitFor(); assert.equal(new URL(page.url()).searchParams.get("year"), "2020");
    await panel.getByRole("button", { name: "필터 닫기", exact: true }).click(); await panel.waitFor({ state: "hidden" }); await assertFocused113(trigger);
    await tap(trigger); await panel.waitFor(); await activeYearModal113(panel); await panel.getByRole("button", { name: "2020년", exact: true }).waitFor();
    assert.equal(await panel.getByRole("button", { name: "영화", exact: true }).getAttribute("aria-pressed"), "false");
    await tap(panel.getByRole("button", { name: "2020년", exact: true })); await year.waitFor(); await activeYearModal113(year);
    await year.getByRole("button", { name: "2024년", exact: true }).click(); await year.waitFor({ state: "hidden" }); await activeYearModal113(panel);
    await panel.getByRole("button", { name: "적용", exact: true }).click(); await panel.waitFor({ state: "hidden" }); await page.waitForURL(url => url.searchParams.get("year") === "2024");
    result.appliedYear = "2024"; assert.deepEqual(f.attempts, []);
  }, { spec: "113" });
}
runCase("desktop year uses immediate selection but Escape and close never apply a value", 1440, async (f, result) => {
  const page = f.page; await openYearFilteredLibrary113(page);
  const year = page.getByRole("dialog", { name: "연도 선택", exact: true });
  await tap(button(page, "2020년")); await year.waitFor(); await activeYearModal113(year); await page.keyboard.press("Escape"); await year.waitFor({ state: "hidden" });
  assert.equal(new URL(page.url()).searchParams.get("year"), "2020"); await assertFocused113(button(page, "2020년"));
  await tap(button(page, "2020년")); await year.waitFor(); await activeYearModal113(year); await year.getByRole("button", { name: "2024년", exact: true }).click(); await year.waitFor({ state: "hidden" });
  await page.waitForURL(url => url.searchParams.get("year") === "2024");
  await tap(button(page, "2024년")); await year.waitFor(); await activeYearModal113(year); await year.getByRole("button", { name: "닫기", exact: true }).click(); await year.waitFor({ state: "hidden" });
  assert.equal(new URL(page.url()).searchParams.get("year"), "2024"); assert.deepEqual(f.attempts, []); result.appliedYear = "2024";
}, { spec: "113" });


async function traverseHistory114(page,delta) {
 const cdp=await page.context().newCDPSession(page);
 try {
  const history=await cdp.send("Page.getNavigationHistory");
  assert.ok(history.entries[history.currentIndex+delta], "Required real history entry missing");
  await cdp.send("Page.navigateToHistoryEntry",{entryId:history.entries[history.currentIndex+delta].id});
 } finally {await cdp.detach();}
}
async function historyEntry114(page) {
 return page.evaluate(()=>({url:location.href,id:history.state?.id,key:window.navigation?.currentEntry?.key,index:window.navigation?.currentEntry?.index,length:history.length}));
}
for(const width of [320,390,1440]) {
 runCase("browser Back cancel keeps the same entry and raw review and date drafts",width,async(f,result)=>{
  const page=f.page;await prepareReviewDraft113(f);
  await page.getByRole("textbox",{name:"소감",exact:true}).fill("  줄바꿈 있는 합성 소감\n끝 공백  ");
  const ratingName = "별점 7점, 10점 만점";
  await tap(button(page,ratingName)); await page.getByRole("switch").check();
  await datePart113(page,"마지막 본 시기","월").fill("0"); await datePart113(page,"마지막 본 시기","일").fill("");
  await tap(button(page,firstYearName113));
  const year=page.getByRole("dialog",{name:"연도 선택",exact:true});await year.waitFor();await activeYearModal113(year);
  const before=await historyEntry114(page);
  await f.confirmHistory(-1,"dismiss");
  assert.deepEqual(await historyEntry114(page),before);await checkDraft113(page);await year.waitFor();
  assert.equal(await page.locator('textarea[aria-label="소감"]').inputValue(),"  줄바꿈 있는 합성 소감\n끝 공백  ");
  assert.equal(await page.getByRole("switch",{includeHidden:true}).isChecked(),true);
  assert.equal(await datePart113(page,"마지막 본 시기","월").inputValue(),"0");assert.equal(await datePart113(page,"마지막 본 시기","일").inputValue(),"");
  assert.equal(await page.getByRole("button",{name:ratingName,exact:true,includeHidden:true}).getAttribute("aria-pressed"),"true");
  assert.equal(result.dialogs.length,1);assert.deepEqual(f.attempts,[]);result.entry=before;result.rawDraftPreserved=true;
 },{spec:width===390?"86":"114"});
 runCase("browser Back discard moves once and Forward shows only saved review values",width,async(f,result)=>{
  const page=f.page;await prepareReviewDraft113(f); await tap(button(page,firstYearName113));
  const year=page.getByRole("dialog",{name:"연도 선택",exact:true});await year.waitFor();await activeYearModal113(year);
  await f.confirmHistory(-1,"accept");await page.waitForURL(url=>url.pathname==="/library");
  result.afterBack=await historyEntry114(page);await traverseHistory114(page,1);await page.waitForURL(url=>url.pathname==="/content/"+cid);
  await page.getByRole("textbox",{name:"한줄 후기",exact:true}).waitFor();
  assert.equal(await page.getByRole("textbox",{name:"한줄 후기",exact:true}).inputValue(),"");
  assert.equal(await datePart113(page,"처음 본 시기","월").inputValue(),"05");
  assert.equal(await datePart113(page,"처음 본 시기","일").inputValue(),"06");
  assert.equal(result.dialogs.length,1);assert.deepEqual(f.attempts,[]);result.afterForward=await historyEntry114(page);
 },{spec:"114"});
}

runCase("pending save blocks browser Back without a prompt then failed save keeps the draft for retry",390,async(f,result)=>{
 const page=f.page;await prepareReviewDraft113(f); const before=await historyEntry114(page);
 await tap(button(page,"감상 저장"));
 await assertEventually114(()=>f.reviewWrites.length===1,"The explicit review write did not start");
 await traverseHistory114(page,-1);await settle(page);
 assert.deepEqual(await historyEntry114(page),before);assert.equal(result.dialogs.length,0);assert.equal(f.reviewWrites.length,1);assert.equal(f.dateWrites.length,0);
 f.releaseReviewSave(); await page.getByText("감상 기록을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.",{exact:true}).waitFor(); await checkDraft113(page);
 await f.confirmHistory(-1,"dismiss");assert.deepEqual(await historyEntry114(page),before);await checkDraft113(page);
 f.setReviewSaveMode("success");await tap(button(page,"감상 저장")); await page.getByText("내 감상을 저장했어요.",{exact:true}).waitFor();
 assert.equal(f.reviewWrites.length,2);assert.equal(f.dateWrites.length,1);
 await traverseHistory114(page,-1);await page.waitForURL(url=>url.pathname==="/library");assert.equal(result.dialogs.length,1);
 await traverseHistory114(page,1);await page.getByRole("textbox",{name:"한줄 후기",exact:true}).waitFor();await checkDraft113(page);
 assert.equal(f.reviewWrites.length,2);assert.equal(f.dateWrites.length,1);result.onlyExplicitSaveWrites=true;
},{spec:"114",reviewSaveMode:"hold503"});
async function assertEventually114(test,message) {
 const until=Date.now()+5000;
 while(Date.now()<until) { if(test()) return; await new Promise(resolve=>setTimeout(resolve,20)); }
 assert.fail(message);
}
runCase("push child and header return keep the dirty editor and do not ask to discard",390,async(f,result)=>{
 const page=f.page;await prepareReviewDraft113(f);
 await tap(page.getByRole("button",{name:/에피소드 보기$/}));await page.waitForURL(url=>url.pathname.endsWith("/episodes"));assert.equal(result.dialogs.length,0);
 await tap(button(page,"뒤로"));await page.waitForURL(url=>url.pathname==="/content/"+cid);await checkDraft113(page);
 assert.equal(result.dialogs.length,0);assert.equal(f.reviewWrites.length,0);assert.equal(f.dateWrites.length,0);
},{spec:"114"});
runCase("same work account transition never reuses the previous account review draft or listener",390,async(f,result)=>{
 const page=f.page;await prepareReviewDraft113(f);await f.switchAccount("B");
 await assertEventually114(()=>f.reads.some(read=>read.actor==="B"&&read.pathname?.endsWith("/user_library_items")),"Account B library query missing");
 await page.getByRole("textbox",{name:"한줄 후기",exact:true}).waitFor(); await settle(page);
 result.noteAfterSwitch=await page.getByRole("textbox",{name:"한줄 후기",exact:true}).inputValue();
 assert.equal(result.noteAfterSwitch,"");
 await traverseHistory114(page,-1);await page.waitForURL(url=>url.pathname==="/library");assert.equal(result.dialogs.length,0);
 assert.equal(f.reviewWrites.length,0);assert.equal(f.dateWrites.length,0);
},{spec:"114",sharedAccountWork:true});
runCase("dirty refresh still uses beforeunload and never persists the draft to browser storage or URL",390,async(f,result)=>{
 const page=f.page;await prepareReviewDraft113(f);
 const persisted=await page.evaluate(()=>({url:location.href,state:JSON.stringify(history.state),local:JSON.stringify({...localStorage}),session:JSON.stringify({...sessionStorage}),entries:JSON.stringify(window.navigation?.entries().map(entry=>entry.getState()))}));
 assert.ok(!JSON.stringify(persisted).includes(noteText113));
 await f.reloadWithBeforeUnload();await page.getByRole("textbox",{name:"한줄 후기",exact:true}).waitFor();
 assert.equal(await page.getByRole("textbox",{name:"한줄 후기",exact:true}).inputValue(),"");assert.equal(result.dialogs.length,1);assert.equal(result.dialogs[0].type,"beforeunload");
 assert.equal(f.reviewWrites.length,0);assert.equal(f.dateWrites.length,0);result.noDraftInStorageOrUrl=true;
},{spec:"114"});

runCase("unsupported Navigation API keeps the existing direct-entry header confirmation",390,async(f,result)=>{
 const page=f.page;await page.addInitScript(()=>Object.defineProperty(window,"navigation",{configurable:true,value:undefined}));
 await page.goto(base+"/content/"+cid+"?libraryItemId="+libraryId+"&season=1");
 await page.getByRole("textbox",{name:"한줄 후기",exact:true}).fill(noteText113);
 const before=page.url();await f.confirmClick(button(page,"뒤로"),"dismiss");assert.equal(page.url(),before);
 assert.equal(await page.getByRole("textbox",{name:"한줄 후기",exact:true}).inputValue(),noteText113);
 await f.confirmClick(button(page,"뒤로"),"accept");await page.waitForURL(url=>url.pathname==="/library");assert.equal(result.dialogs.length,2);
 assert.equal(f.reviewWrites.length,0);assert.equal(f.dateWrites.length,0);
},{spec:"114"});
runCase("a real multi-entry Back jump can be cancelled without changing history length or IDs",390,async(f,result)=>{
 const page=f.page;await page.goto(base+"/library");
 // A real same-document fragment entry supplies the extra traversal depth; tab buttons replace history.
 await page.evaluate(()=>{location.hash="qa114-depth";});await page.waitForURL(url=>url.hash==="#qa114-depth");await settle(page);
 await tap(page.getByRole("button").filter({hasText:content.title_primary}));await page.waitForURL(url=>url.pathname==="/content/"+cid);
 await page.getByRole("textbox",{name:"한줄 후기",exact:true}).fill(noteText113);
 const before=await historyEntry114(page);await f.confirmHistory(-2,"dismiss");assert.deepEqual(await historyEntry114(page),before);
 assert.equal(await page.getByRole("textbox",{name:"한줄 후기",exact:true}).inputValue(),noteText113);assert.equal(result.dialogs.length,1);
 assert.equal(f.reviewWrites.length,0);assert.equal(f.dateWrites.length,0);result.historyJump=-2;
},{spec:"114"});

function dateInputs115(page) {
 return ["처음 본 시기 월 입력","처음 본 시기 일 입력","마지막 본 시기 월 입력","마지막 본 시기 일 입력"].map(name=>page.getByRole("textbox",{name,exact:true}));
}
async function axDateNames115(page) {
 const cdp=await page.context().newCDPSession(page);
 try {
  const {nodes}=await cdp.send("Accessibility.getFullAXTree");
  return nodes.filter(node=>!node.ignored&&node.role?.value==="textbox").map(node=>node.name?.value??"");
 } finally {await cdp.detach();}
}
for(const width of [320,390,1440]) {
 runCase("watch-date input names distinguish first and last in the web AX tree and Tab order",width,async(f,result)=>{
  const page=f.page;await openReview113(f);
  result.axNames=await axDateNames115(page);
  result.oldNames={month:result.axNames.filter(name=>name==="월 입력").length,day:result.axNames.filter(name=>name==="일 입력").length};
  const names=["처음 본 시기 월 입력","처음 본 시기 일 입력","마지막 본 시기 월 입력","마지막 본 시기 일 입력"];
  for(const name of names) assert.equal(result.axNames.filter(value=>value===name).length,1,"Expected unique AX name: "+name);
  const [firstMonth,firstDay,lastMonth,lastDay]=dateInputs115(page);
  const fields=[firstMonth,firstDay,lastMonth,lastDay];
  for(let i=0;i<fields.length;i++) {
   assert.equal(await fields[i].getAttribute("placeholder"),i%2?"일":"월");
   assert.equal(await fields[i].getAttribute("inputmode"),"numeric");assert.equal(await fields[i].getAttribute("maxlength"),"2");
  }
  await page.getByRole("button",{name:firstYearName113,exact:true}).focus();await page.keyboard.press("Tab");await assertFocused113(firstMonth);await firstMonth.fill("0");
  await page.keyboard.press("Tab");await assertFocused113(firstDay);await firstDay.fill("");
  await page.keyboard.press("Tab");await assertFocused113(button(page,"마지막 본 시기 연도, 2025년"));
  await page.keyboard.press("Tab");await assertFocused113(lastMonth);await lastMonth.fill("12");
  await page.keyboard.press("Tab");await assertFocused113(lastDay);await lastDay.fill("31");
  await page.keyboard.press("Tab");await assertFocused113(button(page,"마지막 본 시기를 오늘로 채우기"));
  await page.getByText("처음과 마지막은 공개일(2020년 1월 1일) 이후로 입력돼요. 마지막 방영일은 2020년 2월 1일로 기록되어 있어요.",{exact:true}).waitFor();
  await tap(button(page,"감상 저장"));await page.getByText("처음 본 시기의 월은 1부터 12까지 입력해 주세요.",{exact:true}).waitFor();
  assert.equal(await firstMonth.inputValue(),"0");assert.equal(await firstDay.inputValue(),"");assert.equal(await lastMonth.inputValue(),"12");assert.equal(await lastDay.inputValue(),"31");
  assert.equal(f.reviewWrites.length,0);assert.equal(f.dateWrites.length,0);assert.deepEqual(f.attempts,[]);
  result.noHorizontalOverflow=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);assert.equal(result.noHorizontalOverflow,true);
 },{spec:"115"});
}
runCase("scoped date names preserve order validation year-only dates and the selected season write target",390,async(f,result)=>{
 const page=f.page;await openReview113(f);const [firstMonth,firstDay,lastMonth,lastDay]=dateInputs115(page);
 await tap(button(page,firstYearName113));const year=page.getByRole("dialog",{name:"연도 선택",exact:true});await year.waitFor();await activeYearModal113(year);await year.getByRole("button",{name:"2026년",exact:true}).click();await year.waitFor({state:"hidden"});
 await tap(button(page,"감상 저장"));await page.getByText("처음 본 시기가 마지막 본 시기보다 늦을 수 없어요.",{exact:true}).waitFor();assert.equal(f.dateWrites.length,0);assert.equal(f.reviewWrites.length,0);
 await tap(button(page,"처음 본 시기 연도, 2026년"));await year.waitFor();await activeYearModal113(year);await year.getByRole("button",{name:"2024년",exact:true}).click();await year.waitFor({state:"hidden"});
 for(const field of [firstMonth,firstDay,lastMonth,lastDay]) await field.fill("");
 await tap(button(page,"감상 저장"));await page.getByText("내 감상을 저장했어요.",{exact:true}).waitFor();
 assert.deepEqual(f.dateWrites,[{actor:"A",id:libraryId,payload:{first_watched_at:"2024-01-01",last_watched_at:"2025-01-01"}}]);assert.equal(f.reviewWrites.length,0);
 result.selectedSeason=new URL(page.url()).searchParams.get("season");assert.equal(result.selectedSeason,"1");result.selectedLibraryItem=new URL(page.url()).searchParams.get("libraryItemId");assert.equal(result.selectedLibraryItem,libraryId);
 await page.reload();await firstMonth.waitFor();assert.equal(await firstMonth.inputValue(),"01");assert.equal(await firstDay.inputValue(),"01");assert.equal(await lastMonth.inputValue(),"01");assert.equal(await lastDay.inputValue(),"01");assert.equal(f.dateWrites.length,1);assert.equal(f.reviewWrites.length,0);
},{spec:"115"});
