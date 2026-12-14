// SCN107 deep pin-list return QA. Never run concurrently with another 8081 QA.
// Headless Chromium only. No screenshots, video, tracing, visible windows or OS input.
// Run sequentially with other UI QA: Node 24 --test scripts/qa/pinListReturnJourney.cjs
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const returnMode = process.env.SCENENOTE_PIN_LIST_RETURN_MODE || "candidate";
const caseGroup = process.env.SCENENOTE_PIN_LIST_RETURN_CASES || "all";
assert.ok(["all", "core", "edges"].includes(caseGroup));
assert.ok(["baseline", "candidate"].includes(returnMode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set SCENENOTE_UI_WEB_ROOT to the synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-pin-list107-")));
const executablePath = process.env.SCENENOTE_CHROMIUM_EXECUTABLE;
const base = "http://127.0.0.1:8081", api = "https://fixture.invalid";

const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
const reports = [];
let server, browser;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
  assert.ok(fs.existsSync(path.join(webRoot, "index.html")), "SCN107 synthetic static export is required");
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
  fs.writeFileSync(path.join(artifacts, "pin-list-return107-report.json"), JSON.stringify(reports, null, 2));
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
  const pins = structuredClone(basePins), attempts = [], deletes = [], documentRequests = [], reads = [], fixtureErrors = [], blocked = [], pageErrors = [], hydrationWarnings = [];
  let phase = "setup", dialogPlan = null, listMode = options.holdLists ? "hold" : "normal", detailMode = "normal";
  const gates = [], saveGates = [];
  let resolveFirstListGate; const firstListGate = new Promise(resolve => { resolveFirstListGate = resolve; });
  let resolveFirstSave; const firstSave = new Promise(resolve => { resolveFirstSave = resolve; });
  pins.push({ ...structuredClone(basePins[0]), id: "60000000-0000-4000-8000-000000001106", episode_id: episode2Id, timestamp_seconds: 872, memo: "같은 회차 같은 시간 다른 ID 기존 핀" });
  for (let i = 0; i < 132; i++) {
    const marker = "107-PIN-" + String(i).padStart(3, "0");
    pins.push({ ...structuredClone(basePins[0]), id: "71000000-0000-4000-8000-" + String(107000 + i).padStart(12, "0"),
      episode_id: episode2Id, timestamp_seconds: Math.floor(i / 3) * 27,
      memo: marker + " " + (i % 4 ? "길이가 다른 합성 메모입니다. ".repeat(2 + i % 7) : "짧은 합성 메모"),
      is_spoiler: i % 11 === 0,
      tags: Array.from({ length: i % 4 }, (_, j) => ({ id: "81000000-0000-4000-8000-" + String(107000 + i * 4 + j).padStart(12, "0"), user_id: uid, name: "합성태그" + j, created_at: "2026-01-01" })) });
  }
  const baselinePinIds = new Set(pins.map(pin => pin.id));
  await context.addInitScript(value => {
    const key = "qa105-selected-auth";
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
    localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(key));
  }, session);
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname;
    if (url.origin === base) { if (request.resourceType() === "document") documentRequests.push({ pathname: url.pathname, method: request.method(), navigation: request.isNavigationRequest() }); return route.continue(); }
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname, method: request.method(), type: request.resourceType() }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET,POST,DELETE,HEAD,OPTIONS", "content-type": "application/json" };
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
      else if (pathname.endsWith("/timeline_pins") && request.method() === "DELETE") {
        assert.ok(options.allowDelete, "Only explicit delete QA may remove a synthetic pin"); assert.equal(actor, "A");
        const id = equal("id"), index = pins.findIndex(pin => pin.id === id && pin.user_id === uid);
        assert.ok(index >= 0); pins.splice(index, 1); deletes.push({ id, status: 200 }); data = null;
      } else if (pathname.endsWith("/timeline_pins")) {
        readOnly(); reads.push({ phase, table: "pins", query: Object.fromEntries(url.searchParams) });
        const isDetail = Boolean(equal("id"));
        if (!isDetail && listMode === "hold") { resolveFirstListGate(); await new Promise(resolve => gates.push(resolve)); }
        let rows = pins.filter(pin => pin.user_id === actorId);
        if (!isDetail && options.omitCreatedFromLists === true) rows = rows.filter(pin => baselinePinIds.has(pin.id));
        if (isDetail && detailMode === "missing") rows = [];
        if (isDetail && detailMode === "error") { status = 400; data = { message: "synthetic detail lookup failure" }; }
        else data = shape(filtered(rows).sort((a,b) => (a.timestamp_seconds ?? Infinity) - (b.timestamp_seconds ?? Infinity)).map(pin => ({ ...pin, contents: pin.content_id === cid ? content : other,
          episodes: episodes.find(episode => episode.id === pin.episode_id) ?? null, timeline_pin_tags: (pin.tags || []).map(tag => ({ tag_id: tag.id, tags: tag })) })));
      } else if (pathname.endsWith("/rpc/save_timeline_pin")) {
        assert.equal(request.method(), "POST");
        const args = request.postDataJSON();
        assert.equal(request.headers().authorization, "Bearer synthetic-only");
        assert.ok(UUID.test(args.p_pin_id), "Create request needs its stable UUID");
        if (args.p_is_create === false) {
          assert.ok(options.allowEdit, "Only explicit edit QA may update a synthetic pin");
          const prior = pins.find(pin => pin.id === args.p_pin_id && pin.user_id === uid); assert.ok(prior);
          assert.equal(args.p_content_id, null); assert.equal(args.p_episode_id, null);
          Object.assign(prior, { timestamp_seconds: args.p_timestamp_seconds, memo: args.p_memo, emotion: args.p_emotion, is_spoiler: args.p_is_spoiler, updated_at: "2026-02-02" });
          if (options.prependReorderOnEdit) {
            pins.find(pin => pin.id.endsWith("107010")).timestamp_seconds = 100000;
            pins.find(pin => pin.id.endsWith("107020")).timestamp_seconds = 100001;
            for (let n = 0; n < 5; n++) pins.push({ ...structuredClone(basePins[0]), id: "72000000-0000-4000-8000-" + String(107000 + n).padStart(12,"0"), episode_id: episode2Id, timestamp_seconds: 0, memo: "107-PREP-" + n });
          }
          data = structuredClone(prior);
        } else {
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
      if ((plan.type || "confirm") === "confirm") assert.match(dialog.message(), plan.pattern || /작성한 내용을 버릴까요/);
      await dialog[plan.decision](); plan.resolve(entry);
    } catch (error) { plan.reject(error); }
  });
  async function confirmClick(locator, decision, pattern) {
    assert.equal(dialogPlan, null, "Only one discard decision may be pending");
    let timer;
    const observed = new Promise((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("Expected discard confirm was not observed; inspect route/locator diagnostics")), 5000);
      dialogPlan = { decision, pattern, resolve, reject };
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
  return { page, pins, reads, attempts, deletes, documentRequests, fixtureErrors, blocked, pageErrors, hydrationWarnings, reloadWithBeforeUnload,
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
    holdLists() { listMode = "hold"; }, waitForListGate: () => firstListGate,
    waitForSave() { return firstSave; },
    releaseSave() { for (const resolve of saveGates.splice(0)) resolve(); },
    releaseLists() { listMode = "normal"; for (const resolve of gates.splice(0)) resolve(); },
    async close() { listMode = "normal"; for (const resolve of gates.splice(0)) resolve(); for (const resolve of saveGates.splice(0)) resolve(); await context.close(); } };
}
const listUrl = base + "/content/" + cid + "/pins?episodeId=" + episode2Id;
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
async function enterDeepList(f, result) {
  const p = f.page; assert.equal((await p.goto(listUrl)).status(), 200);
  await p.getByRole("button", { name: /107-PIN-001/ }).waitFor();
  const first = await stableSnapshot(p); assert.ok(!first.missingScrollHost);
  await p.locator('[data-qa107-scroll-host="true"]').evaluate(el => { el.scrollTop = el.scrollHeight * 0.62; });
  const deep = await stableSnapshot(p);
  assert.ok(deep.scrollTop > deep.clientHeight * 4, "Fixture must reach a genuinely deep position");
  const visible = deep.rows.filter(row => row.visible && row.offset >= 0 && row.offset + row.height <= deep.clientHeight);
  assert.ok(visible.length >= 1, "Need an actually visible complete pin row; no scrollIntoView fallback");
  const target = visible[Math.floor(visible.length / 2)]; const pin = f.pins.find(pin => pin.memo.startsWith(target.marker + " "));
  assert.ok(pin && pin.episode_id === episode2Id && !pin.is_spoiler);
  result.target = { marker: target.marker, id: pin.id, timestamp: pin.timestamp_seconds, beforeOffset: target.offset };
  result.before = deep; result.beforeHistoryId = await p.evaluate(() => history.state?.id);
  return pin;
}
async function openDeepPin(f, result) {
  const p = f.page, pin = await enterDeepList(f, result); const target = result.target;
  const row = p.getByRole("button", { name: new RegExp(escapeRegex(target.marker)) });
  assert.equal(await row.count(), 1); assert.equal(await row.isVisible(), true);
  // Already visible by recorded bounds: click without scrollIntoViewIfNeeded.
  await row.click(); await p.waitForURL(url => url.pathname === "/pins/" + pin.id);
  await visibleText(p, pin.memo).waitFor(); result.detailHistoryId = await p.evaluate(() => history.state?.id);
  return pin;
}
if (caseGroup !== "edges") for (const profile of profiles) for (const back of ["header", "browser-back-forward"]) {
  test("107 " + returnMode + " deep episode pin return " + back + " " + profile.width, { timeout: 60000 }, async () => {
    const result = { ...profile, mode: returnMode, back, passed: false, mockedOrigin: api, guiOrScreenCaptureUsed: false, actualOperatingRequests: 0 };
    let f;
    try {
      f = await fixture(profile, result, null, { omitCreatedFromLists: false }); const p = f.page;
      const pin = await openDeepPin(f, result);
      if (back === "header") await button(p, "뒤로").click(); else await p.goBack();
      await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
      result.afterHistoryId = await p.evaluate(() => history.state?.id);
      result.after = returnMode === "candidate" ? await recoverySnapshot(p, result.target.marker) : await stableSnapshot(p);
      const anchor = result.after.rows.find(row => row.marker === result.target.marker && row.visible);
      result.samePinVisible = Boolean(anchor); result.anchorOffsetDelta = anchor ? anchor.offset - result.target.beforeOffset : null;
      result.focusRestored = result.after.focusedMarker === result.target.marker;
      result.scrollTopDelta = result.after.scrollTop - result.before.scrollTop;
      if (back === "browser-back-forward") {
        await p.goForward(); await p.waitForURL(url => url.pathname === "/pins/" + pin.id); await visibleText(p, pin.memo).waitFor(); result.afterForwardHistoryId = await p.evaluate(() => history.state?.id);
        await p.goBack(); await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
        result.afterForwardBackHistoryId = await p.evaluate(() => history.state?.id);
        result.afterForwardBack = returnMode === "candidate" ? await recoverySnapshot(p, result.target.marker) : await stableSnapshot(p);
        result.samePinVisibleAfterForwardBack = result.afterForwardBack.rows.some(row => row.marker === result.target.marker && row.visible);
      }
      assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydrationWarnings, []); assert.equal(f.attempts.length, 0);
      result.confirmedBlockingLoss = !result.samePinVisible && !result.focusRestored && Math.abs(result.scrollTopDelta) > profile.height * 2;
      assert.ok(result.samePinVisible, "Deep pin row is no longer visible after actual navigation; recorded scroll/focus evidence distinguishes product loss from locator failure");
      if (returnMode === "candidate") { assert.equal(result.focusRestored, true); assert.ok(Math.abs(result.anchorOffsetDelta) <= 8, "Anchor relative offset restored within8 CSSpx"); }
      if (back === "browser-back-forward") { assert.equal(result.samePinVisibleAfterForwardBack, true); if (returnMode === "candidate") assert.equal(result.afterForwardBack.focusedMarker, result.target.marker); }
      result.passed = true;
    } catch (error) {
      result.failure = { name: error.name, message: error.message, url: f?.page.url(), bodyText: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 2000) : "" }; throw error;
    } finally {
      if (f) Object.assign(result, { saveRequests: f.attempts, deleteRequests: f.deletes, documentRequests: f.documentRequests, reads: f.reads, fixtureErrors: f.fixtureErrors, blockedExternalOrigins: f.blocked, pageErrors: f.pageErrors, hydrationWarnings: f.hydrationWarnings });
      reports.push(result); fs.writeFileSync(path.join(artifacts, "pin-list-return107-report.json"), JSON.stringify(reports, null, 2)); await f?.close();
    }
  });
}

async function recoverySnapshot(page, expectedMarker) {
  for (let i = 0; i < 90; i++) {
    await settle(page); const latest = await snapshot(page);
    if (latest.rows?.some(row => row.marker === expectedMarker && row.visible) && latest.focusedMarker === expectedMarker) return stableSnapshot(page);
  }
  return stableSnapshot(page); // Failure evidence after a bounded observation; never scroll to repair.
}

if (returnMode === "candidate" && caseGroup !== "edges") for (const profile of [...profiles.slice(0, 2), { width: 768, height: 900 }]) {
  test("163 history return keeps opened pin after non-user scroll " + profile.width, { timeout: 60000 }, async () => {
    const result = { ...profile, mode: returnMode, name: "163 non-user scroll", passed: false };
    let f;
    try {
      f = await fixture(profile, result, null, { omitCreatedFromLists: false });
      const p = f.page;
      const pin = await openDeepPin(f, result);
      const target = result.target.marker;
      await p.goBack();
      await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
      result.after = await recoverySnapshot(p, target);
      assert.equal(result.after.focusedMarker, target, "First return focuses the opened pin");
      assert.notEqual(result.after.rows.find(row => row.visible)?.marker, target, "Opened pin must differ from the first visible pin");
      const scrollHost = p.locator('[data-qa107-scroll-host="true"]');
      await scrollHost.evaluate(el => { el.scrollTop -= 1; });
      result.afterScroll = await stableSnapshot(p);
      assert.equal(result.afterScroll.scrollTop, result.after.scrollTop - 1);
      await scrollHost.evaluate((el, offset) => { el.scrollTop = offset; }, result.after.scrollTop);
      result.beforeForward = await stableSnapshot(p);
      assert.equal(result.beforeForward.scrollTop, result.after.scrollTop);
      await p.goForward();
      await p.waitForURL(url => url.pathname === "/pins/" + pin.id);
      await visibleText(p, pin.memo).waitFor();
      await p.goBack();
      await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
      result.afterForwardBack = await recoverySnapshot(p, target);
      assert.ok(result.afterForwardBack.rows.some(row => row.marker === target && row.visible));
      assert.equal(result.afterForwardBack.focusedMarker, target, "Second return focuses the opened pin");
      assert.deepEqual(f.fixtureErrors, []);
      assert.deepEqual(f.blocked, []);
      assert.deepEqual(f.pageErrors, []);
      assert.deepEqual(f.hydrationWarnings, []);
      result.passed = true;
    } finally {
      reports.push(result);
      await f?.close();
    }
  });
}

function edgeCase(name, options, run) {
  if (returnMode !== "candidate" || caseGroup === "core") return;
  test("107 edge " + name, { timeout: 60000 }, async () => {
    const result = { name, width: 390, height: 844, mode: returnMode, passed: false, mockedOrigin: api, guiOrScreenCaptureUsed: false, actualOperatingRequests: 0 }; let f;
    try {
      f = await fixture({ width: 390, height: 844 }, result, options.memo || null, { omitCreatedFromLists: false, ...options });
      await run(f, result); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydrationWarnings, []); result.passed = true;
    } catch (error) { result.failure = { name: error.name, message: error.message, url: f?.page.url(), bodyText: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 2000) : "" }; throw error; }
    finally {
      if (f) Object.assign(result, { saveRequests: f.attempts, deleteRequests: f.deletes, documentRequests: f.documentRequests, reads: f.reads, fixtureErrors: f.fixtureErrors, blockedExternalOrigins: f.blocked, pageErrors: f.pageErrors, hydrationWarnings: f.hydrationWarnings });
      reports.push(result); fs.writeFileSync(path.join(artifacts, "pin-list-return107-report.json"), JSON.stringify(reports, null, 2)); await f?.close();
    }
  });
}
async function saveStatus(f, status) {
  await Promise.all([f.page.waitForResponse(response => response.url().includes("/rpc/save_timeline_pin") && response.status() === status), button(f.page, "저장").click()]);
}
async function backToList(f) { await button(f.page, "뒤로").click(); await f.page.waitForURL(url => url.pathname === "/content/" + cid + "/pins"); }
function assertRestored(result, after, expectedMarker, beforeOffset) {
  const row = after.rows.find(row => row.marker === expectedMarker && row.visible);
  assert.ok(row, "Exact expected pin remains visible without QA scrolling"); assert.equal(after.focusedMarker, expectedMarker);
  if (beforeOffset !== undefined) assert.ok(Math.abs(row.offset - beforeOffset) <= 8, "Expected anchor relative offset is restored");
  result.after = after; result.restoredMarker = expectedMarker; result.offsetDelta = beforeOffset === undefined ? null : row.offset - beforeOffset;
}
edgeCase("deleted anchor chooses prior-order next neighbor", { allowDelete: true }, async (f, result) => {
  const p = f.page, pin = await openDeepPin(f, result);
  const ordered = f.pins.filter(pin => pin.content_id === cid && pin.episode_id === episode2Id).sort((a,b) => a.timestamp_seconds - b.timestamp_seconds);
  const expected = ordered[ordered.findIndex(row => row.id === pin.id) + 1]; assert.ok(expected && !expected.is_spoiler); result.expectedNeighborId = expected.id;
  await button(p, "핀 편집").click(); await memoField(p).waitFor();
  await f.confirmClick(button(p, "삭제"), "accept", /삭제한 핀은 되돌릴 수 없어요/);
  await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
  const marker = expected.memo.match(/107-PIN-\d{3}/)[0]; assertRestored(result, await recoverySnapshot(p, marker), marker, result.target.beforeOffset);
  assert.equal(f.deletes.length, 1); assert.equal(f.deletes[0].id, pin.id); assert.equal(f.pins.some(row => row.id === pin.id), false); assert.equal(f.attempts.length, 0);
});
edgeCase("prepend and reorder keeps exact ID after actual edit refetch", { allowEdit: true, prependReorderOnEdit: true }, async (f, result) => {
  const p = f.page, pin = await openDeepPin(f, result); const edited = pin.memo + " 편집검증";
  await button(p, "핀 편집").click(); await memoField(p).fill(edited); await saveStatus(f, 200); await visibleText(p, edited).waitFor();
  await backToList(f); assertRestored(result, await recoverySnapshot(p, result.target.marker), result.target.marker, result.target.beforeOffset);
  assert.equal(f.attempts.length, 1); assert.equal(f.attempts[0].args.p_is_create, false); assert.equal(f.attempts[0].args.p_pin_id, pin.id);
  assert.equal(f.pins.filter(row => row.memo.startsWith("107-PREP-")).length, 5);
  assert.ok(f.reads.filter(row => row.table === "pins" && row.query.episode_id === "eq." + episode2Id).length >= 2, "Changed list must be fetched through actual service entry");
});
edgeCase("pending refetch wheel intent cancels late restoration", { allowEdit: true }, async (f, result) => {
  const p = f.page, pin = await openDeepPin(f, result), edited = pin.memo + " 취소검증";
  await button(p, "핀 편집").click(); await memoField(p).fill(edited); f.holdLists(); await saveStatus(f, 200); await visibleText(p, edited).waitFor();
  await backToList(f); await f.waitForListGate(); await snapshot(p);
  const host = p.locator('[data-qa107-scroll-host="true"]'); assert.equal(await host.count(), 1);
  await host.evaluate(el => { el.dispatchEvent(new WheelEvent("wheel", { deltaY: 320, bubbles: true })); el.scrollTop = 500; });
  result.userIntent = await stableSnapshot(p); f.releaseLists();
  for (let i = 0; i < 40; i++) await settle(p);
  result.after = await stableSnapshot(p); result.gesture = "Synthetic DOM wheel within current headless list, followed by user scroll position";
  assert.ok(Math.abs(result.after.scrollTop - result.userIntent.scrollTop) <= 8, "Released response must not override user's replacement position");
  assert.notEqual(result.after.focusedMarker, result.target.marker, "No late focus steals back to abandoned anchor"); assert.equal(f.attempts.length, 1);
});
edgeCase("save and saved-pin action return to captured viewport", { memo: "107-new-pin-viewport", failFirst: false }, async (f, result) => {
  const p = f.page; await enterDeepList(f, result); const first = result.before.rows.find(row => row.visible); assert.ok(first);
  const sourceEntry = await p.evaluate(() => history.state?.id); result.sourceEntry = sourceEntry;
  await button(p, "핀 추가").click(); await timeField(p).waitFor(); await p.waitForFunction(() => { const el = document.querySelector('input[aria-label="시간"]'); return el && !el.readOnly; });
  await memoField(p).fill("107-new-pin-viewport"); await timeField(p).fill("1432"); await timeField(p).press("Enter"); await saveStatus(f, 200);
  await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins"); assert.equal(await p.evaluate(() => history.state?.id), sourceEntry, "Dismiss must return to original history entry");
  result.afterCreate = await recoverySnapshot(p, first.marker); assertRestored(result, result.afterCreate, first.marker, first.offset);
  const id = f.attempts[0].args.p_pin_id; await button(p, "방금 저장한 핀 보기").click(); await p.waitForURL(url => url.pathname === "/pins/" + id); await visibleText(p, "107-new-pin-viewport").waitFor();
  await backToList(f); assertRestored(result, await recoverySnapshot(p, first.marker), first.marker, first.offset);
  assert.equal(f.attempts.length, 1); assert.equal(f.pins.filter(pin => pin.id === id).length, 1); result.savedPinId = id;
});

// Merge after the existing fixture/snapshot helpers. This fragment is not standalone.
// Uses only the existing synthetic fixture; no OS input or screenshot APIs.
// Fixed 390px profile: these two cases do not claim separate 320px/desktop coverage.
if (returnMode === "candidate" && (caseGroup === "all" || caseGroup === "edges")) {
  test("107 " + returnMode + " account A B A does not resurrect old anchor 390", { timeout: 60000 }, async () => {
    const result = { width: 390, height: 844, mode: returnMode, case: "account-cycle", passed: false,
      mockedOrigin: api, guiOrScreenCaptureUsed: false, actualOperatingRequests: 0 };
    let f;
    try {
      f = await fixture({ width: 390, height: 844 }, result, null);
      const p = f.page;
      const pin = await openDeepPin(f, result);
      result.accountADetailPath = new URL(p.url()).pathname;
      assert.equal(result.accountADetailPath, "/pins/" + pin.id);

      f.setPhase("account-B-detail");
      await f.switchAccount("B");
      // Source-confirmed EmptyState text; wait for the B lookup, not just a clock tick.
      await visibleText(p, "핀을 찾을 수 없어요").waitFor();
      assert.ok(f.reads.some(read => read.phase === "account-B-detail" && read.actor === "B" &&
        read.pathname?.endsWith("/timeline_pins")), "B must actually perform its own synthetic pin lookup");
      assert.equal(await visibleText(p, pin.memo).count(), 0, "B must not see A's detail body");

      f.setPhase("account-B-list");
      await button(p, "뒤로").click();
      await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins" && url.searchParams.get("episodeId") === episode2Id);
      // Source-confirmed default PinTimelineList empty title. No scroll/snapshot repair.
      await visibleText(p, "아직 핀이 없어요").waitFor();
      assert.equal(await p.getByRole("button", { name: /107-PIN-\d{3}/ }).count(), 0);
      result.accountBEmpty = true;

      f.setPhase("account-A-return");
      await f.switchAccount("A");
      await p.getByRole("button", { name: /107-PIN-\d{3}/ }).first().waitFor();
      result.afterAccountCycle = await stableSnapshot(p);
      result.oldAnchorVisible = result.afterAccountCycle.rows.some(row => row.marker === result.target.marker && row.visible);
      result.oldAnchorFocused = result.afterAccountCycle.focusedMarker === result.target.marker;
      assert.ok(result.afterAccountCycle.scrollTop <= 8, "A B A must start the new account epoch at the default list position");
      assert.equal(result.oldAnchorVisible, false, "A's old deep anchor must not resurrect after the account epoch changes");
      assert.equal(result.oldAnchorFocused, false, "A's old card must not receive stale focus");
      assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []);
      assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydrationWarnings, []);
      assert.equal(f.attempts.length, 0);
      result.passed = true;
    } catch (error) {
      result.failure = { name: error.name, message: error.message, url: f?.page.url(),
        bodyText: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 2000) : "" };
      throw error;
    } finally {
      if (f) Object.assign(result, { saveRequests: f.attempts, deleteRequests: f.deletes, documentRequests: f.documentRequests, reads: f.reads, fixtureErrors: f.fixtureErrors,
        blockedExternalOrigins: f.blocked, pageErrors: f.pageErrors, hydrationWarnings: f.hydrationWarnings });
      reports.push(result);
      fs.writeFileSync(path.join(artifacts, "pin-list-return107-report.json"), JSON.stringify(reports, null, 2));
      await f?.close();
    }
  });

  test("107 " + returnMode + " direct pin fallback and unrelated direct scopes start at default position 390", { timeout: 60000 }, async () => {
    const result = { width: 390, height: 844, mode: returnMode, case: "direct-entry-defaults", passed: false,
      mockedOrigin: api, guiOrScreenCaptureUsed: false, actualOperatingRequests: 0, directScopes: [] };
    let f;
    try {
      f = await fixture({ width: 390, height: 844 }, result, null);
      const p = f.page;
      const directPin = f.pins.find(pin => pin.content_id === cid && pin.episode_id === episode1Id);
      assert.ok(directPin);
      f.setPhase("direct-pin");
      assert.equal((await p.goto(base + "/pins/" + directPin.id)).status(), 200);
      await visibleText(p, directPin.memo).waitFor();
      await button(p, "뒤로").click();
      await p.waitForURL(url => url.pathname === "/pins");
      await p.getByRole("button", { name: /107-PIN-\d{3}/ }).first().waitFor();
      result.basicListFallback = await p.getByRole("button", { name: /107-PIN-\d{3}/ }).first().evaluate(el => {
        const scrollHosts = []; for (let node = el.parentElement; node; node = node.parentElement) {
          if (/auto|scroll/.test(getComputedStyle(node).overflowY)) scrollHosts.push({ scrollTop: node.scrollTop, clientHeight: node.clientHeight, scrollHeight: node.scrollHeight });
        }
        return { scrollHosts, windowScrollY: scrollY, documentScrollTop: document.documentElement.scrollTop,
          focusedMarker: document.activeElement?.closest('[role="button"]')?.textContent?.match(/107-PIN-\d{3}/)?.[0] || null };
      });
      assert.ok(result.basicListFallback.scrollHosts.every(host => host.scrollTop <= 8) && Math.abs(result.basicListFallback.windowScrollY) <= 8 && result.basicListFallback.documentScrollTop <= 8,
        "A direct pin entry has no source list and must use the basic pin-list fallback");
      assert.equal(result.basicListFallback.focusedMarker, null, "A direct entry must not invent a restored anchor");

      // Establish a real old deep departure, then use full document direct entry.
      // This proves direct-entry defaults only, not SPA scope-switch isolation.
      result.priorDeep = {};
      await openDeepPin(f, result.priorDeep);
      for (const destination of [
        { name: "other-content", contentId: otherCid, episodeId: null, memo: "다른 작품 보존 메모" },
        { name: "other-episode", contentId: cid, episodeId: episode1Id, memo: "기존 1화 보존 메모" }
      ]) {
        f.setPhase("direct-" + destination.name);
        const url = base + "/content/" + destination.contentId + "/pins" + (destination.episodeId ? "?episodeId=" + destination.episodeId : "");
        assert.equal((await p.goto(url)).status(), 200);
        const card = p.getByRole("button", { name: new RegExp(escapeRegex(destination.memo)) });
        // Locator derives from PinTimelineItem's existing memo button label.
        // Keep a failure diagnostic if its accessible name changes; never scroll to find it.
        await card.waitFor(); assert.equal(await card.count(), 1);
        await settle(p);
        const measured = await card.evaluate(el => {
          const rect = el.getBoundingClientRect(), hosts = [];
          for (let node = el.parentElement; node; node = node.parentElement) {
            if (/auto|scroll/.test(getComputedStyle(node).overflowY)) hosts.push({ scrollTop: node.scrollTop, clientHeight: node.clientHeight, scrollHeight: node.scrollHeight });
          }
          return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right,
            viewportHeight: innerHeight, viewportWidth: innerWidth, documentScrollTop: document.documentElement.scrollTop,
            windowScrollY: scrollY, scrollHosts: hosts,
            focusedMarker: document.activeElement?.closest('[role="button"]')?.textContent?.match(/107-PIN-\d{3}/)?.[0] || null };
        });
        result.directScopes.push({ ...destination, url: p.url(), measured });
        // These scopes contain one short card, so the marker-only snapshot helper
        // intentionally has no deep-list scroll host. Measure without creating one.
        assert.ok(measured.top >= 0 && measured.bottom <= measured.viewportHeight && measured.left >= 0 && measured.right <= measured.viewportWidth,
          "The scoped short-list card must be fully visible at its default position");
        assert.ok(Math.abs(measured.windowScrollY) <= 3 && measured.documentScrollTop <= 3 && measured.scrollHosts.every(host => host.scrollTop <= 3),
          "Direct entry must not apply the prior deep offset to this scope");
        assert.equal(measured.focusedMarker, null);
        assert.equal(await p.getByRole("button", { name: /107-PIN-\d{3}/ }).count(), 0, "No episode-2 deep marker may leak into the scoped list");
      }
      assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []);
      assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydrationWarnings, []);
      assert.equal(f.attempts.length, 0);
      result.passed = true;
    } catch (error) {
      result.failure = { name: error.name, message: error.message, url: f?.page.url(),
        bodyText: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 2000) : "" };
      throw error;
    } finally {
      if (f) Object.assign(result, { saveRequests: f.attempts, deleteRequests: f.deletes, documentRequests: f.documentRequests, reads: f.reads, fixtureErrors: f.fixtureErrors,
        blockedExternalOrigins: f.blocked, pageErrors: f.pageErrors, hydrationWarnings: f.hydrationWarnings });
      reports.push(result);
      fs.writeFileSync(path.join(artifacts, "pin-list-return107-report.json"), JSON.stringify(reports, null, 2));
      await f?.close();
    }
  });
}
edgeCase("new user viewport becomes next Forward Back destination", {}, async (f, result) => {
  const p = f.page, pin = await openDeepPin(f, result); await backToList(f); await recoverySnapshot(p, result.target.marker);
  await p.locator('[data-qa107-scroll-host="true"]').evaluate(el => { el.scrollTop += el.clientHeight * 0.9; });
  let manual = await stableSnapshot(p);
  const row = manual.rows.find(row => row.visible && row.offset > 0 && row.offset + row.height <= manual.clientHeight); assert.ok(row);
  await p.locator('[data-qa107-scroll-host="true"]').evaluate((el, offset) => { el.scrollTop += offset + 1; }, row.offset);
  manual = await stableSnapshot(p); const first = manual.rows.find(item => item.visible); assert.equal(first.marker, row.marker);
  result.latestUserViewport = manual; result.manualAnchor = first.marker;
  await p.goForward(); await p.waitForURL(url => url.pathname === "/pins/" + pin.id); await visibleText(p, pin.memo).waitFor();
  await p.goBack(); await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
  assertRestored(result, await recoverySnapshot(p, first.marker), first.marker, first.offset);
  assert.equal(f.attempts.length, 0); assert.equal(f.deletes.length, 0);
});
edgeCase("saved action during pending restore keeps verified viewport", { memo: "107-fast-cta", failFirst: false }, async (f, result) => {
  const p = f.page; await enterDeepList(f, result); const first = result.before.rows.find(row => row.visible); assert.ok(first);
  const sourceEntry = await p.evaluate(() => history.state?.id); f.holdLists();
  await button(p, "핀 추가").click(); await timeField(p).waitFor(); await p.waitForFunction(() => { const el = document.querySelector('input[aria-label="시간"]'); return el && !el.readOnly; });
  await memoField(p).fill("107-fast-cta"); await timeField(p).fill("1432"); await timeField(p).press("Enter"); await saveStatus(f, 200);
  await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins"); await f.waitForListGate();
  assert.equal(await p.evaluate(() => history.state?.id), sourceEntry); result.pendingBeforeAction = await snapshot(p);
  const id = f.attempts[0].args.p_pin_id; await button(p, "방금 저장한 핀 보기").click(); await p.waitForURL(url => url.pathname === "/pins/" + id); await visibleText(p, "107-fast-cta").waitFor();
  f.releaseLists(); await backToList(f);
  assertRestored(result, await recoverySnapshot(p, first.marker), first.marker, first.offset);
  assert.equal(f.attempts.length, 1); assert.equal(f.pins.filter(pin => pin.id === id).length, 1);
});
