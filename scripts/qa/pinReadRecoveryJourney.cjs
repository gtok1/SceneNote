// SCN108 detail / SCN111 first-list recovery QA. Never run concurrently with another 8081 QA.
// Headless Chromium only. No screenshots, video, tracing, visible windows or OS input.
// Run sequentially with other UI QA: Node 24 --test scripts/qa/pinReadRecoveryJourney.cjs
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const recoveryMode = process.env.SCENENOTE_PIN_DETAIL_RECOVERY_MODE || "candidate";
assert.ok(["baseline", "candidate"].includes(recoveryMode));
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
  fs.writeFileSync(path.join(artifacts, "pin-detail-recovery108-report.json"), JSON.stringify(reports, null, 2));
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
  return { page, pins, reads, attempts, detailRequests, documentRequests, fixtureErrors, blocked, pageErrors, hydrationWarnings, reloadWithBeforeUnload,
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
    setListMode(value) { listMode = value; },
    waitForDetailGate() { return detailGateReady; }, releaseDetail() { for (const resolve of detailGates.splice(0)) resolve(); },
    async setOffline(value) { offline = value; await context.setOffline(value); await page.waitForFunction(expected => navigator.onLine === expected, !value); },
    waitForSave() { return firstSave; },
    releaseSave() { for (const resolve of saveGates.splice(0)) resolve(); },
    releaseLists(mode = "normal") { listMode = mode; for (const resolve of gates.splice(0)) resolve(); },
    async close() { for (const resolve of detailGates.splice(0)) resolve(); listMode = "normal"; for (const resolve of gates.splice(0)) resolve(); for (const resolve of saveGates.splice(0)) resolve(); await context.close(); } };
}
const cta = page => button(page, "방금 저장한 핀 보기");
async function createSavedPin(f, memo, options = {}) {
  const p = f.page;
  if (options.viaEpisodes) {
    assert.equal((await p.goto(base+"/content/"+cid+"/episodes?libraryItemId="+libraryId+"&season=1")).status(),200);
    await tap(button(p,"2화 핀 추가"));
  } else assert.equal((await p.goto(base + "/pins/new?contentId=" + cid + "&episodeId=" + episode2Id)).status(), 200);
  await timeField(p).waitFor();
  await p.waitForFunction(() => { const el = document.querySelector('input[aria-label="시간"]'); return el && !el.readOnly; });
  await memoField(p).fill(memo); await timeField(p).fill("1432"); await timeField(p).press("Enter");
  if (options.spoiler) await tap(p.getByRole("switch", { name:"스포일러 포함", exact:true }));
  await Promise.all([p.waitForResponse(response => response.url().includes("/rpc/save_timeline_pin") && response.status() === 200), tap(button(p, "저장"))]);
  await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins"); await cta(p).waitFor();
  assert.equal(f.attempts.length, 1); return f.attempts[0].args.p_pin_id;
}
async function readState(p) {
  return { online: await p.evaluate(() => navigator.onLine), loading: await p.getByLabel("핀을 불러오는 중입니다", { exact: true }).count(),
    retry: await button(p, "다시 시도").count(), missing: await visibleText(p, "핀을 찾을 수 없습니다").count(),
    error: await visibleText(p, "핀을 불러오지 못했어요. 다시 시도해 주세요.").count(),
    networkEvents: await p.evaluate(() => window.__qa108NetworkEvents), body: (await p.locator("body").innerText()).slice(0,1200) };
}
function runCase(name, width, run, options = {}) {
  const profile = options.profile ?? profiles.find(profile => profile.width === width);
  test((options.spec ?? "108") + " " + recoveryMode + " " + name + " " + width, { timeout: 60000 }, async () => {
    const result = { name, ...profile, mode: recoveryMode, passed: false, mockedOrigin: api, guiOrScreenCaptureUsed: false, actualOperatingRequests: 0 }; let f;
    try {
      f = await fixture(profile, result, options.memo || name, { failFirst: false, ...options }); await run(f, result);
      assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydrationWarnings, []); result.passed = true;
    } catch (error) { result.failure = { name: error.name, message: error.message, url: f?.page.url(), bodyText: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0,2000) : "" }; throw error; }
    finally {
      if (f) Object.assign(result, { saveRequests: f.attempts, detailRequests: f.detailRequests, documentRequests: f.documentRequests, reads: f.reads, fixtureErrors: f.fixtureErrors, blockedExternalOrigins: f.blocked, pageErrors: f.pageErrors, hydrationWarnings: f.hydrationWarnings });
      reports.push(result); fs.writeFileSync(path.join(artifacts, "pin-detail-recovery108-report.json"), JSON.stringify(reports, null,2)); await f?.close();
    }
  });
}
async function verify503(f, result) {
  const p = f.page, memo = result.name, id = await createSavedPin(f, memo); f.setDetailMode(result.width === 390 ? "503" : "503-immediate"); result.retryAfterHeader = result.width === 390 ? null : "0";
  const started = Date.now(); await tap(cta(p)); await p.waitForURL(url => url.pathname === "/pins/" + id);
  await visibleText(p, "핀을 불러오지 못했어요. 다시 시도해 주세요.").waitFor({ timeout: 35000 });
  result.terminal = await readState(p); result.secondsToTerminal = (Date.now() - started) / 1000;
  assert.equal(result.terminal.missing, 0); assert.equal(result.terminal.retry, 1); assert.equal(f.attempts.length, 1);
  result.failedLookupCount = f.detailRequests.filter(row => row.id === id && row.status === 503).length;
  assert.equal(result.failedLookupCount, 8, "Installed SDK 3 HTTP retries times TanStack's one query retry");
  f.setDetailMode("normal"); await button(p, "다시 시도").press("Enter"); await visibleText(p, memo).waitFor();
  assert.equal(new URL(p.url()).pathname, "/pins/" + id); assert.equal(f.attempts.length, 1); assert.equal(f.pins.filter(pin => pin.id === id).length, 1);
  assert.ok(f.detailRequests.some(row => row.id === id && row.status === 200)); result.savedPinId = id;
}

async function verifyOffline(f, result) {
  const p = f.page, memo = result.name, id = await createSavedPin(f, memo);
  await f.setOffline(true);
  result.offlineTransport = await p.evaluate(async () => {
    try { const response = await fetch("/__qa108-offline-probe?unique=" + crypto.randomUUID(), { cache: "no-store" }); return { unexpectedlyResolved: true, status: response.status }; }
    catch (error) { return { rejected: true, name: error.name, message: error.message }; }
  });
  assert.equal(result.offlineTransport.rejected, true, "Unmocked same-origin no-store fetch must fail while actual browser networking is offline");
  await tap(cta(p)); await p.waitForURL(url => url.pathname === "/pins/" + id);
  if (recoveryMode === "baseline") await p.getByLabel("핀을 불러오는 중입니다", { exact: true }).waitFor();
  else await visibleText(p, "인터넷 연결을 확인한 뒤 다시 시도해 주세요.").waitFor();
  for (let i = 0; i < 60; i++) await settle(p);
  result.whileOffline = await readState(p); result.offlineObservationFrames = 120;
  assert.equal(result.whileOffline.online, false); assert.ok(result.whileOffline.networkEvents.some(event => event.event === "offline"));
  assert.equal(result.whileOffline.missing, 0); assert.equal(f.attempts.length, 1);
  result.savedPinId = id; result.offlineLookupAttempts = f.detailRequests.length;
  if (recoveryMode === "candidate") {
    assert.equal(result.whileOffline.loading, 0); assert.equal(result.whileOffline.retry, 1); assert.equal(result.whileOffline.missing, 0);
    const rect = await button(p, "다시 시도").boundingBox(); assert.ok(rect && rect.width >= 44 && rect.height >= 44 && rect.x >= 0 && rect.x + rect.width <= result.width && rect.y >= 0 && rect.y + rect.height <= result.height); result.offlineRetryBounds = rect;
    await button(p, "다시 시도").press("Enter"); await settle(p);
    assert.equal(f.detailRequests.length, result.offlineLookupAttempts, "Offline retry does not force an HTTP request"); assert.equal(f.attempts.length, 1);
    await visibleText(p, "인터넷 연결을 확인한 뒤 다시 시도해 주세요.").waitFor(); result.explicitOfflineRetrySafe = true;
  }
  await f.setOffline(false); await visibleText(p, memo).waitFor({ timeout: 30000 });
  result.afterReconnect = await readState(p); assert.equal(f.attempts.length, 1); assert.equal(f.pins.filter(pin => pin.id === id).length, 1);
  result.cleanOfflinePauseReproduced = result.whileOffline.loading > 0 && result.whileOffline.retry === 0 && result.whileOffline.error === 0 && f.fixtureErrors.length === 0 && f.blocked.length === 0 && f.pageErrors.length === 0;
  assert.equal(result.whileOffline.retry, 1, "An offline saved detail needs an actionable recovery status; reconnect proved the pin was already saved");
}

for (const profile of profiles) runCase("503 exhaustion explicit retry reads saved ID", profile.width, verify503);
for (const profile of profiles) runCase("offline saved detail offers recovery instead of silent pause", profile.width, verifyOffline);
runCase("online transport abort exhaustion and explicit GET retry", 390, async (f, result) => {
  const p = f.page, memo = result.name, id = await createSavedPin(f, memo); f.setDetailMode("abort");
  assert.equal(await p.evaluate(() => navigator.onLine), true); const started = Date.now();
  await tap(cta(p)); await p.waitForURL(url => url.pathname === "/pins/" + id);
  await visibleText(p, "핀을 불러오지 못했어요. 다시 시도해 주세요.").waitFor({ timeout:35000 });
  result.secondsToTerminal = (Date.now() - started) / 1000; result.terminal = await readState(p);
  assert.equal(result.terminal.online, true); assert.equal(result.terminal.missing, 0); assert.equal(result.terminal.retry, 1);
  result.failedLookupCount = f.detailRequests.filter(row => row.id === id && row.status === "aborted:failed").length; assert.equal(result.failedLookupCount, 8);
  f.setDetailMode("normal"); await tap(button(p, "다시 시도")); await visibleText(p, memo).waitFor();
  assert.equal(f.attempts.length, 1); assert.equal(f.pins.filter(pin => pin.id === id).length, 1); result.savedPinId = id;
});
for (const responseMode of ["404-json", "404-empty", "200-array"]) runCase("lookup shape " + responseMode + " preserves error or absent distinction", 390, async (f, result) => {
  const p = f.page, memo = result.name, id = await createSavedPin(f, memo); f.setDetailMode(responseMode);
  await tap(cta(p)); await p.waitForURL(url => url.pathname === "/pins/" + id);
  const expectedError = responseMode === "404-json";
  await visibleText(p, expectedError ? "핀을 불러오지 못했어요. 다시 시도해 주세요." : "핀을 찾을 수 없습니다").waitFor();
  result.terminal = await readState(p); result.responseMode = responseMode; result.savedPinId = id;
  assert.equal(result.terminal.error, expectedError ? 1 : 0); assert.equal(result.terminal.missing, expectedError ? 0 : 1);
  assert.equal(await p.locator('[id^="saved-pin-result-"]').count(), 0); assert.equal(await visibleText(p, memo).count(), 0);
  assert.equal(f.attempts.length, 1); assert.equal(f.pins.filter(pin => pin.id === id).length, 1);
  if (expectedError) { f.setDetailMode("normal"); await tap(button(p, "다시 시도")); await visibleText(p, memo).waitFor(); assert.equal(f.attempts.length, 1); }
});

// Merge into pinReadRecoveryJourney.cjs after its existing helpers.
// Not standalone; not executed by the author. Uses the existing 3-argument runCase.
// Required fixture additions: hold an A GET with its actor/response captured at arrival,
// waitForDetailGate(), releaseDetail(), and release all detail gates from f.close().
// Changing detailMode after gate arrival must not rewrite the held response.
runCase("late saved detail from A never appears or focuses after account B", 390, async (f, result) => {
  // runCase passes its name to fixture as the exact expected save memo.
  const p = f.page, memo = result.name;
  const id = await createSavedPin(f, memo);
  result.savedPinId = id;
  try {
    f.setPhase("A-held-detail");
    f.setDetailMode("hold");
    await tap(cta(p));
    await p.waitForURL(url => url.pathname === "/pins/" + id);
    await f.waitForDetailGate();
    assert.ok(f.detailRequests.some(row => row.id === id && row.actor === "A" && row.mode === "hold"),
      "The held request must be A's actual saved-ID GET");
    assert.equal(f.attempts.length, 1);
    result.heldAState = await readState(p);

    // The gate retains A's captured response; allow B's separate lookup to finish.
    f.setDetailMode("normal");
    f.setPhase("B-before-A-release");
    await f.switchAccount("B");
    // Source-confirmed PinDetail EmptyState text; no generic sleep for auth.
    await visibleText(p, "핀을 찾을 수 없습니다").waitFor();
    assert.ok(f.detailRequests.some(row => row.id === id && row.actor === "B" && row.status === 200),
      "B must perform and finish its own read before A's response is released");
    assert.equal(await visibleText(p, memo).count(), 0);
    result.beforeARelease = await readState(p);

    const lateAResponse = p.waitForResponse(response => {
      const url = new URL(response.url());
      return url.origin === api && url.pathname.endsWith("/timeline_pins") &&
        url.searchParams.get("id") === "eq." + id &&
        response.request().headers().authorization === "Bearer synthetic-only";
    });
    f.setPhase("B-after-A-release");
    f.releaseDetail();
    const released = await lateAResponse;
    assert.equal(released.status(), 200);
    result.lateAResponse = { status: released.status(), actor: "A", id };
    // Observe additional renderer frames after transport completion, without scrolling.
    for (let i = 0; i < 12; i++) await settle(p);
    result.afterARelease = await readState(p);
    result.oldHeadingAndFocus = await p.evaluate(pinId => {
      const heading = document.getElementById("saved-pin-result-" + pinId);
      const active = document.activeElement;
      return { headingPresent: Boolean(heading), activeId: active?.id || null,
        oldHeadingFocused: active?.id === "saved-pin-result-" + pinId || Boolean(heading && active && heading.contains(active)) };
    }, id);
    assert.equal(new URL(p.url()).pathname, "/pins/" + id);
    assert.equal(result.afterARelease.missing, 1);
    assert.equal(await visibleText(p, memo).count(), 0, "A's late memo must not replace B's empty state");
    assert.equal(result.oldHeadingAndFocus.headingPresent, false);
    assert.equal(result.oldHeadingAndFocus.oldHeadingFocused, false);
    assert.equal(f.attempts.length, 1, "Changing auth or receiving a late GET must not save again");
    assert.equal(f.pins.filter(pin => pin.id === id).length, 1);
  } finally {
    f.releaseDetail();
  }
});

runCase("changing episode through actual buttons blocks late saved detail focus", 390, async (f, result) => {
  const p = f.page, memo = result.name;
  // Planned helper option establishes the actual episode selector beneath NewPin.
  // It must not inject history and must still issue exactly one save RPC.
  const id = await createSavedPin(f, memo, { viaEpisodes: true });
  result.savedPinId = id;
  result.coverage = "Episode selector to 2nd-episode add/save; CTA detail to header Back twice to selector, then 1st-episode row";
  result.unverified = ["A different-content SPA transition is not covered by this episode-change case"];
  result.navigation = [];
  try {
    f.setPhase("saved-detail-held-before-back");
    f.setDetailMode("hold");
    await tap(cta(p));
    await p.waitForURL(url => url.pathname === "/pins/" + id);
    await f.waitForDetailGate();
    assert.ok(f.detailRequests.some(row => row.id === id && row.actor === "A" && row.mode === "hold"));
    result.heldState = await readState(p);

    await button(p, "뒤로").click();
    await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins" && url.searchParams.get("episodeId") === episode2Id);
    await cta(p).waitFor();
    result.navigation.push({ step: "back-to-saved-episode-list", url: p.url() });
    await button(p, "뒤로").click();
    await p.waitForURL(url => url.pathname === "/content/" + cid + "/episodes");
    // Existing EpisodeSelector title button, confirmed by the earlier 106 flow.
    // Preserve route/body/button text if its accessible name changes; a locator
    // precondition failure here does not prove a late-response product defect.
    result.navigation.push({ step: "back-to-episode-selector", url: p.url(),
      bodyText: (await p.locator("body").innerText()).slice(0, 1200),
      firstEpisodeButtons: await p.getByRole("button", { name: /1화/ }).allTextContents() });
    const firstEpisode = p.getByRole("button", { name: /^1화 합성 회차 1/ });
    await firstEpisode.waitFor(); assert.equal(await firstEpisode.count(), 1);
    await firstEpisode.click();
    await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins" && url.searchParams.get("episodeId") === episode1Id);
    const currentCard = p.getByRole("button", { name: /기존 1화 보존 메모/ });
    await currentCard.waitFor(); assert.equal(await currentCard.count(), 1);
    result.navigation.push({ step: "first-episode-list", url: p.url() });
    // Read actual bounds, then select focus without any scroll repair.
    result.currentCardBeforeRelease = await currentCard.evaluate(el => {
      const rect = el.getBoundingClientRect();
      if (!(rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.bottom <= innerHeight))
        throw new Error("First-episode focus target is not currently visible; inspect navigation diagnostics");
      el.focus({ preventScroll: true });
      return { top: rect.top, bottom: rect.bottom, focused: document.activeElement === el };
    });
    assert.equal(result.currentCardBeforeRelease.focused, true);
    result.listBeforeRelease = await readState(p);

    const lateAResponse = p.waitForResponse(response => {
      const url = new URL(response.url());
      return url.origin === api && url.pathname.endsWith("/timeline_pins") &&
        url.searchParams.get("id") === "eq." + id &&
        response.request().headers().authorization === "Bearer synthetic-only";
    });
    f.setPhase("list-after-late-detail-release");
    f.setDetailMode("normal");
    f.releaseDetail();
    const released = await lateAResponse;
    assert.equal(released.status(), 200);
    for (let i = 0; i < 12; i++) await settle(p);
    result.listAfterRelease = await readState(p);
    result.lateDetailState = await p.evaluate(pinId => {
      const heading = document.getElementById("saved-pin-result-" + pinId);
      const active = document.activeElement;
      const rect = heading?.getBoundingClientRect();
      return { activeId: active?.id || null,
        oldHeadingVisible: Boolean(rect && rect.width > 0 && rect.height > 0 && rect.top < innerHeight && rect.bottom > 0 && !heading.closest('[aria-hidden="true"]')),
        oldHeadingFocused: active?.id === "saved-pin-result-" + pinId || Boolean(heading && active && heading.contains(active)) };
    }, id);
    const url = new URL(p.url());
    assert.equal(url.pathname, "/content/" + cid + "/pins");
    assert.equal(url.searchParams.get("episodeId"), episode1Id);
    assert.equal(await currentCard.evaluate(el => document.activeElement === el), true,
      "Late episode-2 detail success must preserve focus in the active episode-1 list");
    assert.equal(result.lateDetailState.oldHeadingVisible, false);
    assert.equal(result.lateDetailState.oldHeadingFocused, false);
    assert.equal(await visibleText(p, memo).count(), 0,
      "The new episode-2 memo must not leak into the active episode-1 list");
    assert.equal(f.attempts.length, 1, "Back and a late GET response must not repeat the save");
    assert.equal(f.pins.filter(pin => pin.id === id).length, 1);
  } finally {
    f.releaseDetail();
  }
});


async function snapshot(page) {
  return page.evaluate(() => {
    const viewport = { width: innerWidth, height: innerHeight };
    const intersects = rect => rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < innerWidth && rect.bottom > 0 && rect.top < innerHeight;
    const cards = Array.from(document.querySelectorAll('[role="button"]')).filter(el => /107-PIN-\d{3}/.test(el.textContent || "") && intersects(el.getBoundingClientRect()) && !el.closest('[aria-hidden="true"]'));
    let host = null;
    for (const card of cards) {
      for (let el = card.parentElement; el; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight + 100 && el.clientHeight > 80 && /auto|scroll/.test(getComputedStyle(el).overflowY) && intersects(el.getBoundingClientRect())) { host = el; break; }
      }
      if (host) break;
    }
    if (!host) return { viewport, missingScrollHost: true, renderedCardMarkers: cards.map(el => el.textContent.match(/107-PIN-\d{3}/)[0]) };
    host.setAttribute("data-qa107-scroll-host", "true");
    const bounds = host.getBoundingClientRect();
    const rows = Array.from(host.querySelectorAll('[role="button"]')).filter(el => /107-PIN-\d{3}/.test(el.textContent || "")).map(el => {
      const rect = el.getBoundingClientRect(); return { marker: el.textContent.match(/107-PIN-\d{3}/)[0], top: rect.top, height: rect.height, offset: rect.top - bounds.top, visible: rect.bottom > bounds.top && rect.top < bounds.bottom && intersects(rect) };
    }).sort((a,b) => a.top-b.top);
    const active = document.activeElement?.closest('[role="button"]');
    return { viewport, scrollTop: host.scrollTop, scrollHeight: host.scrollHeight, clientHeight: host.clientHeight,
      hostBounds: { top: bounds.top, bottom: bounds.bottom, left: bounds.left, width: bounds.width, height: bounds.height }, rows,
      focusedMarker: active?.textContent?.match(/107-PIN-\d{3}/)?.[0] || null,
      activeRole: document.activeElement?.getAttribute("role"), activeTag: document.activeElement?.tagName };
  });
}
async function stableSnapshot(page) {
  let previous = null, stable = 0, latest;
  for (let i = 0; i < 90; i++) {
    await settle(page); latest = await snapshot(page);
    const signature = JSON.stringify([latest.scrollTop, latest.scrollHeight, latest.clientHeight, latest.rows]);
    if (signature === previous && !latest.missingScrollHost) stable++; else stable = 0;
    if (stable >= 4) return { ...latest, stableFrames: (i + 1) * 2 };
    previous = signature;
  }
  throw new Error("Virtualized list never reached stable DOM/scroll measurements; classify as harness/layout uncertainty");
}

async function recoverySnapshot(page, expectedMarker) {
  for (let i = 0; i < 90; i++) {
    await settle(page); const latest = await snapshot(page);
    if (latest.rows?.some(row => row.marker === expectedMarker && row.visible) && latest.focusedMarker === expectedMarker) return stableSnapshot(page);
  }
  return stableSnapshot(page); // Failure evidence after a bounded observation; never scroll to repair.
}

runCase("spoiler remains hidden through failed and delayed reads", 390, async (f,result) => {
  const p=f.page,memo="108-ONLY-SYNTHETIC-SPOILER",id=await createSavedPin(f,memo,{spoiler:true}); result.savedPinId=id;
  assert.equal(f.attempts[0].args.p_is_spoiler,true); f.setDetailMode("503-immediate"); const started=Date.now(); await tap(cta(p));
  await p.waitForURL(url=>url.pathname==="/pins/"+id); await visibleText(p,"핀을 불러오지 못했어요. 다시 시도해 주세요.").waitFor();
  result.fast503Seconds=(Date.now()-started)/1000; assert.ok(result.fast503Seconds<5,"Explicit exposed Retry-After:0 fixture avoids SDK backoff only in this model");
  assert.equal(await visibleText(p,memo).count(),0); assert.equal(await p.locator('[id^="saved-pin-result-"]').count(),0);
  f.setDetailMode("hold"); await tap(button(p,"다시 시도")); await f.waitForDetailGate();
  assert.equal(await visibleText(p,memo).count(),0); assert.equal(await p.locator('[id^="saved-pin-result-"]').count(),0);
  const loaded=p.waitForResponse(response=>response.url().includes("/timeline_pins")&&new URL(response.url()).searchParams.get("id")==="eq."+id&&response.status()===200);
  f.setDetailMode("normal");f.releaseDetail();await loaded;await button(p,"스포일러 포함 · 보기").waitFor();
  assert.equal(await visibleText(p,memo).count(),0);
  result.labelsContainSpoiler=await p.locator('[aria-label]').evaluateAll((els,memo)=>els.some(el=>(el.getAttribute('aria-label')||'').includes(memo)),memo);assert.equal(result.labelsContainSpoiler,false);
  await tap(button(p,"스포일러 포함 · 보기"));await visibleText(p,memo).waitFor();assert.equal(f.attempts.length,1);assert.equal(f.pins.filter(pin=>pin.id===id).length,1);
},{memo:"108-ONLY-SYNTHETIC-SPOILER"});
runCase("cached saved record remains readable and editable offline",390,async(f,result)=>{
  const p=f.page,memo=result.name,id=await createSavedPin(f,memo);await tap(cta(p));await p.waitForURL(url=>url.pathname==="/pins/"+id);await visibleText(p,memo).waitFor();
  await button(p,"뒤로").click();await p.waitForURL(url=>url.pathname==="/content/"+cid+"/pins");await cta(p).waitFor();
  const reads=f.detailRequests.length;await f.setOffline(true);await tap(cta(p));await p.waitForURL(url=>url.pathname==="/pins/"+id);await visibleText(p,memo).waitFor();
  assert.equal(await p.evaluate(()=>navigator.onLine),false);assert.equal(await visibleText(p,"인터넷 연결을 확인한 뒤 다시 시도해 주세요.").count(),0);
  await tap(button(p,"핀 편집"));await memoField(p).waitFor();assert.equal(await memoField(p).inputValue(),memo);await tap(button(p,"취소"));await visibleText(p,memo).waitFor();
  assert.equal(f.detailRequests.length,reads);assert.equal(f.attempts.length,1);result.cachedDetailLookupCount=reads;result.cachedOfflineExtraGets=f.detailRequests.length-reads;await f.setOffline(false);
});
runCase("deep episode list restores after detail read error and retry",390,async(f,result)=>{
  const p=f.page,memo=result.name;await createSavedPin(f,memo);await p.getByRole("button",{name:/107-PIN-001/}).waitFor();await stableSnapshot(p);
  await p.locator('[data-qa107-scroll-host="true"]').evaluate(el=>{el.scrollTop=el.scrollHeight*.62;});result.deepBefore=await stableSnapshot(p);
  const rows=result.deepBefore.rows.filter(row=>row.visible&&row.offset>=0&&row.offset+row.height<=result.deepBefore.clientHeight&&!f.pins.find(pin=>pin.memo.startsWith(row.marker+" ")).is_spoiler);assert.ok(rows.length);
  const row=rows[Math.floor(rows.length/2)],pin=f.pins.find(pin=>pin.memo.startsWith(row.marker+" "));result.deepTarget={id:pin.id,marker:row.marker,offset:row.offset};
  f.setDetailMode("503-immediate");await p.getByRole("button",{name:new RegExp(escapeRegex(row.marker))}).click();await p.waitForURL(url=>url.pathname==="/pins/"+pin.id);await visibleText(p,"핀을 불러오지 못했어요. 다시 시도해 주세요.").waitFor();
  f.setDetailMode("normal");await tap(button(p,"다시 시도"));await visibleText(p,pin.memo).waitFor();await button(p,"뒤로").click();await p.waitForURL(url=>url.pathname==="/content/"+cid+"/pins");
  result.deepAfter=await recoverySnapshot(p,row.marker);const anchor=result.deepAfter.rows.find(item=>item.visible&&item.marker===row.marker);assert.ok(anchor);assert.equal(result.deepAfter.focusedMarker,row.marker);result.deepOffsetDelta=anchor.offset-row.offset;assert.ok(Math.abs(result.deepOffsetDelta)<=8);assert.equal(f.attempts.length,1);
},{deepPins:true});

// 111: distinguish an unanswered offline list from a confirmed empty result.
const listOfflineCopy = "인터넷 연결을 확인한 뒤 다시 시도해 주세요.";
const episodeListPinMemo = "같은 회차 같은 시간 다른 ID 기존 핀";
async function openEpisodeScreen(f) {
  await f.page.goto(base + "/content/" + cid + "/episodes?libraryItemId=" + libraryId + "&season=1");
  await f.page.getByRole("button").filter({ hasText: "2화 합성 회차 2" }).waitFor();
}
async function openEpisodeList(f, number = 2) {
  await tap(f.page.getByRole("button").filter({ hasText: number + "화 합성 회차 " + number }));
  await f.page.waitForURL(url => url.pathname === "/content/" + cid + "/pins" && url.searchParams.get("episodeId") === (number === 2 ? episode2Id : episode1Id));
}
function listReads(f) { return f.reads.filter(read => read.table === "pins").length; }
async function verifyUnansweredList(f, result) {
  const p = f.page;
  await visibleText(p, listOfflineCopy).waitFor();
  assert.ok(await visibleText(p, listOfflineCopy).locator('xpath=ancestor::*[@aria-live="polite"]').count(), "Connection guidance must be in a polite live region");
  assert.equal(await p.evaluate(() => navigator.onLine), false);
  assert.equal(await visibleText(p, "아직 핀이 없어요").count(), 0);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const retry = button(p, "다시 시도"), rect = await retry.boundingBox();
  assert.ok(rect && rect.width >= 44 && rect.height >= 44 && rect.x >= 0 && rect.x + rect.width <= result.width && rect.y >= 0 && rect.y + rect.height <= result.height);
  const before = listReads(f);
  await retry.focus(); await p.keyboard.press("Enter"); await settle(p);
  await retry.press("Enter"); await settle(p);
  assert.equal(listReads(f), before, "Offline retry must not force list HTTP requests");
  await visibleText(p, listOfflineCopy).waitFor();
  assert.deepEqual(f.attempts, [], "List recovery must not save pins");
  result.offline = { retryBounds: rect, empty: 0, listReads: before, explicitRetries: 2 };
}
for (const profile of [...profiles, { width: 375, height: 812 }, { width: 768, height: 1024 }]) {
  runCase("first offline episode list offers recovery and resumes existing pin", profile.width, async (f, result) => {
    await openEpisodeScreen(f); assert.equal(listReads(f), 0);
    await f.setOffline(true);
    result.transportRejected = await f.page.evaluate(async () => { try { await fetch("/__qa111-offline-probe?" + crypto.randomUUID(), { cache: "no-store" }); return false; } catch { return true; } });
    assert.equal(result.transportRejected, true);
    await openEpisodeList(f); await verifyUnansweredList(f, result);
    await f.setOffline(false); await visibleText(f.page, episodeListPinMemo).waitFor();
    assert.equal(listReads(f), 1); assert.deepEqual(f.attempts, []);
    assert.equal(await visibleText(f.page, listOfflineCopy).count(), 0);
    result.reconnectedPinId = f.pins.find(pin => pin.memo === episodeListPinMemo).id;
  }, { spec: "111", profile });
}
runCase("first offline movie list resumes its own saved pin", 390, async (f, result) => {
  const p = f.page;
  const moviePins = p.getByRole("button", { name: /핀 목록/ });
  await p.goto(base + "/content/" + otherCid); await moviePins.waitFor();
  assert.equal(listReads(f), 0); await f.setOffline(true); await tap(moviePins);
  await p.waitForURL(url => url.pathname === "/content/" + otherCid + "/pins" && !url.searchParams.has("episodeId"));
  await verifyUnansweredList(f, result); await f.setOffline(false);
  await visibleText(p, "다른 작품 보존 메모").waitFor(); assert.equal(await visibleText(p, episodeListPinMemo).count(), 0);
  assert.deepEqual(f.attempts, []);
}, { spec: "111" });
for (const empty of [false, true]) {
  runCase("cached " + (empty ? "empty list" : "pin") + " remains readable offline", 390, async (f, result) => {
    const p = f.page; if (empty) f.setListMode("empty");
    await openEpisodeScreen(f); await openEpisodeList(f);
    const expected = empty ? "아직 핀이 없어요" : episodeListPinMemo;
    await visibleText(p, expected).waitFor(); const before = listReads(f);
    await button(p, "뒤로").click(); await p.waitForURL(url => url.pathname.endsWith("/episodes"));
    await f.setOffline(true); await openEpisodeList(f); await visibleText(p, expected).waitFor();
    assert.equal(await visibleText(p, listOfflineCopy).count(), 0); assert.equal(listReads(f), before); assert.deepEqual(f.attempts, []);
    result.cachedListReads = before; await f.setOffline(false);
  }, { spec: "111" });
}
runCase("online list error keeps its existing retry and is not called offline or empty", 390, async (f, result) => {
  const p = f.page; f.setListMode("error400"); await openEpisodeScreen(f); await openEpisodeList(f);
  await visibleText(p, "문제가 발생했습니다. 다시 시도해 주세요.").waitFor();
  assert.equal(await visibleText(p, listOfflineCopy).count(), 0); assert.equal(await visibleText(p, "아직 핀이 없어요").count(), 0);
  f.setListMode("normal"); await button(p, "다시 시도").press("Enter"); await visibleText(p, episodeListPinMemo).waitFor();
  result.listReadsAfterRetry = listReads(f); assert.deepEqual(f.attempts, []);
}, { spec: "111" });
runCase("leaving a paused list and changing episode resumes only the current scope", 390, async (f, result) => {
  const p = f.page; await openEpisodeScreen(f); await f.setOffline(true); await openEpisodeList(f);
  await visibleText(p, listOfflineCopy).waitFor(); await button(p, "뒤로").click();
  await p.waitForURL(url => url.pathname.endsWith("/episodes")); await openEpisodeList(f, 1);
  await visibleText(p, listOfflineCopy).waitFor(); await f.setOffline(false);
  await visibleText(p, "기존 1화 보존 메모").waitFor(); assert.equal(await visibleText(p, episodeListPinMemo).count(), 0);
  assert.equal(new URL(p.url()).searchParams.get("episodeId"), episode1Id); assert.deepEqual(f.attempts, []);
  result.activeEpisode = episode1Id;
}, { spec: "111" });

// 107 T-8: a cached list query failure must preserve its real return anchor.
async function deepReadOnlyDeparture(f,result){
 const p=f.page;await openEpisodeScreen(f);await openEpisodeList(f);
 await p.getByRole("button",{name:/107-PIN-001/}).waitFor();await stableSnapshot(p);
 await p.locator('[data-qa107-scroll-host="true"]').evaluate(el=>{el.scrollTop=el.scrollHeight*.62;});
 result.before=await stableSnapshot(p);
 const rows=result.before.rows.filter(row=>row.visible&&row.offset>=0&&row.offset+row.height<=result.before.clientHeight&&!f.pins.find(pin=>pin.memo.startsWith(row.marker+" ")).is_spoiler);
 assert.ok(rows.length);const row=rows[Math.floor(rows.length/2)],pin=f.pins.find(pin=>pin.memo.startsWith(row.marker+" "));
 result.target={id:pin.id,marker:row.marker,offset:row.offset};await p.getByRole("button",{name:new RegExp(escapeRegex(row.marker))}).click();
 await p.waitForURL(u=>u.pathname==="/pins/"+pin.id);await visibleText(p,pin.memo).waitFor();return pin;
}
for(const profile of profiles)for(const navigation of ["header","browser"]){
 runCase("list query failure return and reconnect "+navigation,profile.width,async(f,result)=>{
  const p=f.page,pin=await deepReadOnlyDeparture(f,result);f.setPhase("detail-before-list-error");
  await p.clock.install();await p.clock.fastForward(31_100);f.setListMode("error400");f.setPhase("return-list-error");
  const failedRead=p.waitForResponse(response=>response.url().includes("/timeline_pins?")&&!new URL(response.url()).searchParams.has("id")&&response.status()===400,{timeout:6000});
  await p.evaluate(()=>window.dispatchEvent(new Event("visibilitychange")));
  if(navigation==="header")await button(p,"뒤로").click();else await p.goBack();
  await p.waitForURL(u=>u.pathname==="/content/"+cid+"/pins");const failedResponse=await failedRead;result.listFailureStatus=failedResponse.status();
  const cachedError="저장된 핀을 표시합니다. 다시 불러와 주세요.";
  await p.getByText(/^(저장된 핀을 표시합니다\. 다시 불러와 주세요\.|문제가 발생했습니다\. 다시 시도해 주세요\.)$/).filter({visible:true}).waitFor();
  result.errorCached=await visibleText(p,cachedError).count()>0;assert.equal(result.errorCached,true,"This regression covers an actual cached list error, not fabricated cache eviction");
  assert.equal(await visibleText(p,"아직 핀이 없어요").count(),0);
   result.duringError=await recoverySnapshot(p,result.target.marker);
   const duringAnchor=result.duringError.rows.find(row=>row.visible&&row.marker===result.target.marker);assert.ok(duringAnchor);result.errorOffsetDelta=duringAnchor.offset-result.target.offset;assert.ok(Math.abs(result.errorOffsetDelta)<=8);
   await f.setOffline(true);f.setListMode("normal");f.setPhase("reconnect-list-success");
   const response=p.waitForResponse(response=>response.url().includes("/timeline_pins?")&&!new URL(response.url()).searchParams.has("id")&&response.status()===200);
   await f.setOffline(false);await response;await visibleText(p,cachedError).waitFor({state:"hidden"});
  result.after=await recoverySnapshot(p,result.target.marker);const anchor=result.after.rows.find(row=>row.visible&&row.marker===result.target.marker);assert.ok(anchor);result.finalOffsetDelta=anchor.offset-result.target.offset;assert.ok(Math.abs(result.finalOffsetDelta)<=8);
  assert.equal(result.after.focusedMarker,result.target.marker);assert.deepEqual(f.attempts,[]);result.pinId=pin.id;
 },{spec:"107",deepPins:true});
}

// 112: explicit uncached retries keep a stable keyboard position without delayed focus.
async function retryFocusSnapshot112(page) {
  return page.evaluate(() => {
    const element = document.activeElement;
    return { body: element === document.body, role: element?.getAttribute("role"), text: element?.textContent?.slice(0, 120), scrollY };
  });
}
async function tabToRetry112(page) {
  for (let tabs = 0; tabs < 14; tabs++) {
    if (await button(page, "다시 시도").evaluate(element => element === document.activeElement)) return tabs;
    await page.keyboard.press("Tab");
  }
  throw new Error("Retry button is not reachable by Tab");
}
async function startHeldKeyboardRetry112(f, result) {
  const page = f.page;
  f.setListMode("error400"); await openEpisodeScreen(f); await openEpisodeList(f);
  await visibleText(page, "문제가 발생했습니다. 다시 시도해 주세요.").waitFor();
  result.tabsToRetry = await tabToRetry112(page); result.beforeRetry = await retryFocusSnapshot112(page);
  f.setListMode("hold");
  const requested = page.waitForRequest(request => request.url().includes("/timeline_pins?") && !new URL(request.url()).searchParams.has("id"));
  await page.keyboard.press("Enter"); await requested; await settle(page);
  result.loadingFocus = await retryFocusSnapshot112(page);
  assert.equal(result.loadingFocus.body, false);
  assert.equal(result.loadingFocus.role, "heading");
  assert.equal(result.loadingFocus.text, content.title_primary);
  assert.equal(result.loadingFocus.scrollY, result.beforeRetry.scrollY, "Heading focus must not scroll the page");
}
async function finishHeldRetry112(f, outcome) {
  f.releaseLists(outcome);
  if (outcome === "normal") await visibleText(f.page, episodeListPinMemo).waitFor();
  else await visibleText(f.page, "문제가 발생했습니다. 다시 시도해 주세요.").waitFor();
  await settle(f.page);
}
const retryFocusProfiles112 = [...profiles, { width: 375, height: 812 }, { width: 768, height: 1024 }];
for (const profile of retryFocusProfiles112) for (const outcome of ["normal", "error400"]) {
  runCase("keyboard retry retains focus during loading and " + outcome, profile.width, async (f, result) => {
    const page = f.page; await startHeldKeyboardRetry112(f, result); await finishHeldRetry112(f, outcome);
    result.completedFocus = await retryFocusSnapshot112(page);
    assert.equal(result.completedFocus.role, "heading"); assert.equal(result.completedFocus.text, content.title_primary);
    if (outcome === "error400") {
      result.tabsToRetryAgain = await tabToRetry112(page); f.setListMode("normal"); await page.keyboard.press("Enter");
      await visibleText(page, episodeListPinMemo).waitFor(); result.recoveredAfterSecondRetry = true;
    } else {
      await page.keyboard.press("Tab"); assert.equal(await button(page, "핀 추가").evaluate(element => element === document.activeElement), true);
    }
    assert.deepEqual(f.attempts, []);
  }, { spec: "112", profile });
}
for (const outcome of ["normal", "error400"]) {
  runCase("user Tab during a pending retry wins over " + outcome, 390, async (f, result) => {
    const page = f.page; await startHeldKeyboardRetry112(f, result); await page.keyboard.press("Tab");
    const add = button(page, "핀 추가"); assert.equal(await add.evaluate(element => element === document.activeElement), true);
    await add.evaluate(element => element.setAttribute("data-qa112-user-focus", "true"));
    await finishHeldRetry112(f, outcome);
    assert.equal(await page.evaluate(() => document.activeElement === document.querySelector('[data-qa112-user-focus="true"]')), true);
    result.userFocusRetained = true; assert.deepEqual(f.attempts, []);
  }, { spec: "112" });
}
runCase("leaving and changing episode during retry never receives late focus", 390, async (f, result) => {
  const page = f.page; await startHeldKeyboardRetry112(f, result); await button(page, "뒤로").click();
  await page.waitForURL(url => url.pathname.endsWith("/episodes"));
  const currentRead = page.waitForRequest(request => request.url().includes("/timeline_pins?") && new URL(request.url()).searchParams.get("episode_id") === "eq." + episode1Id);
  await openEpisodeList(f, 1); await currentRead;
  for (let i = 0; i < 10; i++) {
    if (await button(page, "핀 추가").evaluate(element => element === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  assert.equal(await button(page, "핀 추가").evaluate(element => element === document.activeElement), true);
  await button(page, "핀 추가").evaluate(element => element.setAttribute("data-qa112-new-scope-focus", "true"));
  f.releaseLists(); await visibleText(page, "기존 1화 보존 메모").waitFor(); await settle(page);
  assert.equal(await visibleText(page, episodeListPinMemo).count(), 0);
  assert.equal(new URL(page.url()).searchParams.get("episodeId"), episode1Id);
  assert.equal(await page.evaluate(() => document.activeElement === document.querySelector('[data-qa112-new-scope-focus="true"]')), true);
  result.currentEpisode = episode1Id; result.newScopeFocusRetained = true; assert.deepEqual(f.attempts, []);
}, { spec: "112" });
