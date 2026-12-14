// SCN105 synthetic recovery QA. Never run concurrently with another 8081 QA.
// Headless Chromium only. No screenshots, video, tracing, visible windows or OS input.
// Run sequentially with other UI QA: Node 24 --test scripts/qa/pinDraftRecoveryJourney.cjs
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const recoveryMode = process.env.SCENENOTE_PIN_RECOVERY_MODE || "candidate";
assert.ok(["baseline", "candidate"].includes(recoveryMode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set SCENENOTE_UI_WEB_ROOT to the synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-pin-recovery105-")));
const executablePath = process.env.SCENENOTE_CHROMIUM_EXECUTABLE;
const base = "http://127.0.0.1:8081", api = "https://fixture.invalid";
const recoveryStorageKey = "scenenote-pin-drafts-v1";
const caseGroup = process.env.SCENENOTE_PIN_RECOVERY_CASES || "all";
assert.ok(["all", "core", "boundaries"].includes(caseGroup));
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
const reports = [];
let server, browser;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
  assert.ok(fs.existsSync(path.join(webRoot, "index.html")), "SCN105 synthetic static export is required");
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
  fs.writeFileSync(path.join(artifacts, "pin-recovery105-report.json"), JSON.stringify(reports, null, 2));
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
  let phase = "setup", dialogPlan = null;
  result.rpcRequests = [];
  let contextMode = "normal", rpcMode = "normal", release;
  function hold(kind, token) {
    result.held = { phase, kind, token };
    return new Promise(resolve => { release = resolve; });
  }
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
    const token = [session.access_token, sessionB.access_token].find(value => request.headers().authorization === "Bearer " + value) ?? "unexpected";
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
      else if (pathname.endsWith("/contents")) {
        readOnly(); reads.push({ phase, table: "contents", query: Object.fromEntries(url.searchParams) });
        if (contextMode === "hold" && phase === "save-A" && equal("id") === cid) {
          contextMode = "normal";
          await hold("context", token);
        }
        data = shape(filtered([content, other]));
      }
      else if (pathname.endsWith("/profiles")) { readOnly(); data = shape([{ id: actorId, search_filters: {}, subscribed_ott_ids: [] }]); }
      else if (pathname.endsWith("/user_library_items")) { readOnly(); data = shape(filtered(library.filter(row => row.user_id === actorId))); }
      else if (pathname.endsWith("/seasons")) { readOnly(); data = shape(filtered([season])); }
      else if (pathname.endsWith("/episodes")) { readOnly(); reads.push({ phase, table: "episodes", query: Object.fromEntries(url.searchParams) }); data = shape(filtered(episodes)); }
      else if (pathname.endsWith("/timeline_pins")) {
        readOnly(); reads.push({ phase, table: "pins", query: Object.fromEntries(url.searchParams) });
        data = shape(filtered(pins.filter(pin => pin.user_id === actorId)).map(pin => ({ ...pin, contents: pin.content_id === cid ? content : other,
          episodes: episodes.find(episode => episode.id === pin.episode_id) ?? null, timeline_pin_tags: (pin.tags || []).map(tag => ({ tag_id: tag.id, tags: tag })) })));
      } else if (pathname.endsWith("/rpc/save_timeline_pin")) {
        result.rpcRequests.push({ phase, token });
        assert.equal(request.method(), "POST");
        const args = request.postDataJSON();
        assert.equal(request.headers().authorization, "Bearer synthetic-only");
        assert.ok(UUID.test(args.p_pin_id), "Create request needs its stable UUID");
        assert.equal(args.p_is_create, true);
        assert.equal(args.p_content_id, cid); assert.equal(args.p_episode_id, episode2Id);
        assert.equal(args.p_timestamp_seconds, 872);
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
        if (rpcMode === "hold" && phase === "save-A" && status === 200) {
          rpcMode = "normal";
          await hold("rpc-ack", token);
        }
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
  await context.addInitScript(({ seed, denied, key }) => {
    if (sessionStorage.getItem("qa105-deny-writes") === "1") {
      const set = Storage.prototype.setItem;
      Storage.prototype.setItem = function(name, value) { if (this === sessionStorage && name === key) throw new DOMException("Synthetic set-only quota denial", "QuotaExceededError"); return set.call(this, name, value); };
    }
    if (seed !== null && !sessionStorage.getItem("qa105-seeded")) {
      sessionStorage.setItem(key, seed); sessionStorage.setItem("qa105-seeded", "1");
    }
    if (denied) {
      const get = Storage.prototype.getItem, set = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
      Storage.prototype.getItem = function(name) { if (this === sessionStorage && name === key) throw new DOMException("Synthetic denied read", "SecurityError"); return get.call(this, name); };
      Storage.prototype.setItem = function(name, value) { if (this === sessionStorage && name === key) throw new DOMException("Synthetic denied new key", "QuotaExceededError"); return set.call(this, name, value); };
      Storage.prototype.removeItem = function(name) { if (this === sessionStorage && name === key) throw new DOMException("Synthetic denied delete", "SecurityError"); return remove.call(this, name); };
    }
  }, { seed: options.seed ?? null, denied: Boolean(options.storageDenied), key: recoveryStorageKey });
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
    setContextMode(value) { contextMode = value; }, setRPCMode(value) { rpcMode = value; },
    release() { release?.(); },
    async switchAccount(which) {
      const selected = which === "B" ? sessionB : session;
      await page.evaluate(value => {
        localStorage.setItem("qa105-selected-auth", JSON.stringify(value));
        localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value));
        const channel = new BroadcastChannel("sb-fixture-auth-token");
        channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close();
      }, selected);
    }, setPhase(value) { phase = value; }, confirmClick, close() { release?.(); return context.close(); } };
}


const tagField = page => page.getByRole("textbox", { name: "새 태그", exact: true });
async function inputSnapshot(page) {
  return { time: await timeField(page).inputValue(), memo: await memoField(page).inputValue(),
    tagInput: await tagField(page).inputValue(), addedTagVisible: await visibleText(page, "#복구태그").count(),
    continueOffer: await button(page, "이어서 작성").count(), discardOffer: await button(page, "초안 버리기").count() };
}
if (caseGroup !== "boundaries") for (const profile of profiles) test(`105 ${recoveryMode} create raw draft reload ${profile.width}x${profile.height}`,
  { timeout: 90000 }, async () => {
    const result = { ...profile, mode: recoveryMode, passed: false, mockedOrigin: api,
      guiOrScreenCaptureUsed: false, actualOperatingRequests: 0 };
    const originalMemo = ["105-raw-memo-" + profile.width, "메모 원문  "].join(String.fromCharCode(10));
    const savedMemo = originalMemo.trim();
    let f, phase = "setup";
    const setPhase = value => { phase = value; f?.setPhase(value); };
    try {
      f = await fixture(profile, result, savedMemo); const p = f.page;
      setPhase("create-entry");
      const response = await p.goto(base + "/content/" + cid + "/episodes?libraryItemId=" + libraryId + "&season=1");
      assert.equal(response.status(), 200); await tap(button(p, "2화 핀 추가")); await timeField(p).waitFor();
      assert.equal(new URL(p.url()).searchParams.get("contentId"), cid);
      assert.equal(new URL(p.url()).searchParams.get("episodeId"), episode2Id);
      setPhase("raw-draft-before-reload");
      await memoField(p).fill(originalMemo); await timeField(p).fill("12:3x");
      await tagField(p).fill("복구태그"); await tap(button(p, "추가")); await visibleText(p, "#복구태그").waitFor();
      await tagField(p).fill("추가전태그"); await settle(p);
      result.before = await inputSnapshot(p);
      assert.equal(result.before.time, "12:3x"); assert.equal(result.before.memo, originalMemo);
      assert.equal(result.before.tagInput, "추가전태그"); assert.equal(result.before.addedTagVisible, 1);
      assert.equal(f.attempts.length, 0, "Draft input never writes to the server");
      if (recoveryMode === "candidate") {
        // Observe a completed recovery-record write rather than guessing a debounce delay.
        await p.waitForFunction(needle => Object.values(sessionStorage).some(value => value.includes(needle)), "105-raw-memo-" + profile.width);
      }
      setPhase("native-beforeunload-accepted-reload");
      const reloaded = await f.reloadWithBeforeUnload(); assert.equal(reloaded.status(), 200); await timeField(p).waitFor();
      result.afterBeforeChoice = await inputSnapshot(p);
      if (recoveryMode === "baseline") {
        result.baselineMissingFeatureReproduced = result.afterBeforeChoice.time === "" &&
          result.afterBeforeChoice.memo === "" && result.afterBeforeChoice.tagInput === "" &&
          result.afterBeforeChoice.addedTagVisible === 0 && result.afterBeforeChoice.continueOffer === 0 &&
          result.dialogs.some(dialog => dialog.type === "beforeunload" && dialog.decision === "accept") &&
          f.attempts.length === 0 && f.fixtureErrors.length === 0 && f.blocked.length === 0 && f.pageErrors.length === 0;
        assert.ok(result.baselineMissingFeatureReproduced, "Baseline observation must be a clean raw-draft loss, not a fixture/locator failure");
        assert.equal(result.afterBeforeChoice.continueOffer, 1, "Required105 recovery offer is absent after reload; baseline raw text/tags were lost");
      }
      setPhase("explicit-recovery-offer-no-auto-apply");
      await button(p, "이어서 작성").waitFor(); await button(p, "초안 버리기").waitFor();
      result.afterBeforeChoice = await inputSnapshot(p);
      assert.equal(result.afterBeforeChoice.time, ""); assert.equal(result.afterBeforeChoice.memo, "");
      assert.equal(result.afterBeforeChoice.tagInput, ""); assert.equal(f.attempts.length, 0);
      assert.equal(await timeField(p).isEditable(), false); assert.equal(await memoField(p).isEditable(), false);
      assert.equal(await button(p, "저장").isEnabled(), false);
      const beforeChoiceStorage = await p.evaluate(key => JSON.parse(sessionStorage.getItem(key)), recoveryStorageKey);
      assert.ok(beforeChoiceStorage && beforeChoiceStorage.records, "Pending recovery record must survive initialization");
      assert.ok(Object.values(beforeChoiceStorage.records).some(record => record.draft.memo === originalMemo), "Initial blank form must not overwrite pending raw recovery");
      await tap(button(p, "이어서 작성")); await settle(p);
      result.restored = await inputSnapshot(p);
      assert.equal(result.restored.time, "12:3x"); assert.equal(result.restored.memo, originalMemo);
      assert.equal(result.restored.tagInput, "추가전태그"); assert.equal(result.restored.addedTagVisible, 1);
      assert.equal(result.restored.continueOffer, 0); assert.equal(f.attempts.length, 0);
      setPhase("restored-draft-explicit-valid-save-503");
      await timeField(p).fill("1432"); await timeField(p).press("Enter"); assert.equal(await timeField(p).inputValue(), "14:32");
      const failed = p.waitForResponse(response => response.url().includes("/rpc/save_timeline_pin") && response.status() === 503);
      await Promise.all([failed, tap(button(p, "저장"))]);
      await visibleText(p, "핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.").waitFor();
      assert.equal(await timeField(p).inputValue(), "14:32"); assert.equal(await memoField(p).inputValue(), originalMemo);
      assert.deepEqual(f.pins, basePins); assert.equal(f.attempts.length, 1);
      assert.deepEqual(f.attempts[0].args.p_tag_names, ["복구태그", "추가전태그"]);
      setPhase("restored-draft-same-uuid-explicit-retry");
      const success = p.waitForResponse(response => response.url().includes("/rpc/save_timeline_pin") && response.status() === 200);
      await Promise.all([success, tap(button(p, "저장"))]);
      await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
      assert.equal(f.attempts.length, 2); assert.equal(f.attempts[0].args.p_pin_id, f.attempts[1].args.p_pin_id);
      const saved = f.pins.find(pin => pin.id === f.attempts[1].args.p_pin_id);
      assert.ok(saved); assert.equal(saved.timestamp_seconds, 872); assert.equal(saved.memo, savedMemo);
      assert.equal(saved.content_id, cid); assert.equal(saved.episode_id, episode2Id);
      assert.equal(f.pins.filter(pin => pin.id === saved.id).length, 1);
      const card = p.getByRole("button", { name: new RegExp(escapeRegex("105-raw-memo-" + profile.width)) }); await card.waitFor(); await tap(card);
      const savedReload = await p.reload(); assert.equal(savedReload.status(), 200);
      await visibleText(p, "2화 · 14:32").waitFor(); await visibleText(p, savedMemo).waitFor();
      setPhase("successful-save-clears-create-recovery");
      await p.goto(base + "/pins/new?contentId=" + cid + "&episodeId=" + episode2Id); await timeField(p).waitFor(); await settle(p);
      result.afterSuccessNewForm = await inputSnapshot(p);
      assert.equal(result.afterSuccessNewForm.continueOffer, 0); assert.equal(result.afterSuccessNewForm.memo, "");
      assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydrationWarnings, []);
      result.passed = true; result.recoveryExplicit = true; result.automaticRawApply = false;
      result.saveAttempts = 2; result.createdPins = 1; result.savedPinId = saved.id;
    } catch (error) {
      result.failure = { phase, name: error.name, message: error.message,
        expectedBaselineFailure: recoveryMode === "baseline" && result.baselineMissingFeatureReproduced === true,
        diagnosticKind: error.name === "TimeoutError" ? "timeout: inspect locator/fixture before assigning product fault" :
          error.code === "ERR_ASSERTION" ? "assertion with recorded input and mock evidence" : "runtime-or-fixture",
        url: f?.page.url(), bodyText: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 2500) : "" };
      throw error;
    } finally {
      if (f) { result.saveRequests = f.attempts; result.reads = f.reads; result.fixtureErrors = f.fixtureErrors;
        result.blockedExternalOrigins = f.blocked; result.pageErrors = f.pageErrors; result.hydrationWarnings = f.hydrationWarnings; }
      reports.push(result); fs.mkdirSync(artifacts, { recursive: true });
      fs.writeFileSync(path.join(artifacts, "pin-recovery105-report.json"), JSON.stringify(reports, null, 2));
      await f?.close();
    }
  });

const createUrl = base + "/pins/new?contentId=" + cid + "&episodeId=" + episode2Id;
async function enterCreate(f) {
  assert.equal((await f.page.goto(createUrl)).status(), 200);
  await timeField(f.page).waitFor();
  await f.page.waitForFunction(() => { const input = document.querySelector('input[aria-label="시간"]'); return input && !input.readOnly && !input.disabled; });
}
async function storedDraft(page, needle) {
  await page.waitForFunction(({ key, needle }) => {
    try { return Object.values(JSON.parse(sessionStorage.getItem(key)).records).some(record => record.draft.memo === needle); } catch { return false; }
  }, { key: recoveryStorageKey, needle });
  return page.evaluate(key => JSON.parse(sessionStorage.getItem(key)), recoveryStorageKey);
}
async function fillValid(f, memo) {
  await memoField(f.page).fill(memo); await timeField(f.page).fill("1432"); await timeField(f.page).press("Enter");
}
async function saveStatus(f, status) {
  await Promise.all([f.page.waitForResponse(response => response.url().includes("/rpc/save_timeline_pin") && response.status() === status), tap(button(f.page, "저장"))]);
}
async function restoreOffer(f, expectedMemo) {
  await button(f.page, "이어서 작성").waitFor();
  assert.equal(await memoField(f.page).inputValue(), "", "No automatic draft application");
  assert.equal(await memoField(f.page).isEditable(), false);
  await tap(button(f.page, "이어서 작성"));
  assert.equal(await memoField(f.page).inputValue(), expectedMemo);
}
function boundary(name, options, run, profile = profiles[1]) {
  if (caseGroup === "core" || recoveryMode === "baseline") return;
  test("105 boundary " + name + " " + profile.width, { timeout: 60000 }, async () => {
    const result = { name, ...profile, passed: false, mockedOrigin: api, guiOrScreenCaptureUsed: false, actualOperatingRequests: 0 };
    let f;
    try {
      f = await fixture(profile, result, options.memo || name, options);
      await run(f, result);
      assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydrationWarnings, []);
      result.passed = true;
    } catch (error) {
      result.failure = { name: error.name, message: error.message, url: f?.page.url(), bodyText: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 2500) : "" };
      throw error;
    } finally {
      if (f) Object.assign(result, { saveRequests: f.attempts, reads: f.reads, fixtureErrors: f.fixtureErrors, blockedExternalOrigins: f.blocked, pageErrors: f.pageErrors, hydrationWarnings: f.hydrationWarnings });
      reports.push(result); fs.writeFileSync(path.join(artifacts, "pin-recovery105-report.json"), JSON.stringify(reports, null, 2));
      await f?.close();
    }
  });
}
for (const stage of ["context", "rpc-ack"]) {
  const memo = "166-private-A-" + stage;
  boundary("166 create save account switch " + stage, { memo, failFirst: false }, async (f, result) => {
    const page = f.page, beforeRPC = stage === "context";
    const count = owner => f.pins.filter(pin => pin.user_id === owner).length;
    const initialA = count(uid), initialB = count(otherUid);
    await enterCreate(f); await fillValid(f, memo);
    f.setPhase("save-A");
    if (beforeRPC) f.setContextMode("hold"); else f.setRPCMode("hold");
    await tap(button(page, "저장"));
    const deadline = Date.now() + 8000;
    while (!result.held && Date.now() < deadline) await page.waitForTimeout(25);
    assert.deepEqual(result.held, { phase: "save-A", kind: stage, token: session.access_token });
    assert.deepEqual(result.rpcRequests, beforeRPC ? [] : [{ phase: "save-A", token: session.access_token }]);

    f.setPhase("switch-B"); await f.switchAccount("B");
    await page.waitForFunction(() => {
      const input = document.querySelector('textarea[aria-label="메모"]');
      return input && input.value === "" && !input.readOnly && !input.disabled;
    });
    assert.ok(f.reads.some(row => row.phase === "switch-B" && row.actor === "B" && row.method === "GET"));
    assert.equal(await memoField(page).inputValue(), "");
    assert.ok(await memoField(page).isEditable());

    f.setPhase("released-under-B");
    const resumed = page.waitForResponse(response => {
      const url = new URL(response.url());
      if (!beforeRPC) return url.pathname.endsWith("/rpc/save_timeline_pin") && response.request().method() === "POST";
      return url.pathname.endsWith("/episodes") && url.searchParams.get("id") === "eq." + episode2Id
        && response.request().headers().authorization === "Bearer " + sessionB.access_token;
    });
    f.release();
    const response = await resumed;
    assert.equal(response.status(), 200);
    assert.equal((await response.json()).id, beforeRPC ? episode2Id : f.attempts[0].args.p_pin_id);
    await settle(page);
    if (beforeRPC) await page.waitForTimeout(1000);
    result.afterRelease = {
      phaseRPCs: result.rpcRequests.filter(row => row.phase === "released-under-B").length,
      bRPCs: result.rpcRequests.filter(row => row.token === sessionB.access_token).length,
      successToasts: await visibleText(page, "핀을 저장했어요.").count(),
      aPins: count(uid), bPins: count(otherUid), path: new URL(page.url()).pathname,
      memo: await memoField(page).inputValue(), editable: await memoField(page).isEditable()
    };
    assert.deepEqual(result.afterRelease, {
      phaseRPCs: 0, bRPCs: 0, successToasts: 0, aPins: initialA + (beforeRPC ? 0 : 1), bPins: initialB,
      path: "/pins/new", memo: "", editable: true
    });
    assert.equal(result.rpcRequests.length, beforeRPC ? 0 : 1);
    if (!beforeRPC) assert.equal(f.pins.find(pin => pin.id === f.attempts[0].args.p_pin_id && pin.user_id === uid)?.memo, memo);
  });
}

boundary("166 offline pin save guard", { memo: "166-offline-A", failFirst: false }, async (f, result) => {
  const page = f.page;
  await enterCreate(f); await fillValid(f, "166-offline-A");
  f.setPhase("offline"); await page.context().setOffline(true);
  await page.waitForFunction(() => !navigator.onLine); await settle(page);
  await tap(button(page, "저장"));
  await visibleText(page, "인터넷 연결 후 다시 저장해 주세요.").waitFor();
  result.offline = { rpcCount: result.rpcRequests.length, memo: await memoField(page).inputValue() };
  assert.deepEqual(result.offline, { rpcCount: 0, memo: "166-offline-A" });
  f.setPhase("reconnected"); await page.context().setOffline(false);
  await page.waitForFunction(() => navigator.onLine); await settle(page);
  await saveStatus(f, 200);
  await page.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
  assert.deepEqual(result.rpcRequests, [{ phase: "reconnected", token: session.access_token }]);
  assert.equal(f.pins.filter(pin => pin.user_id === uid && pin.memo === "166-offline-A").length, 1);
});

boundary("T10 503 reload resume identical UUID", { memo: "105-T10-reload" }, async (f, result) => {
  await enterCreate(f); await fillValid(f, "105-T10-reload"); await storedDraft(f.page, "105-T10-reload");
  await saveStatus(f, 503); await visibleText(f.page, "핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.").waitFor();
  const id = f.attempts[0].args.p_pin_id;
  const storage = await storedDraft(f.page, "105-T10-reload"); assert.equal(Object.values(storage.records)[0].requestId, id);
  await f.reloadWithBeforeUnload(); await restoreOffer(f, "105-T10-reload"); await saveStatus(f, 200);
  await f.page.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
  assert.equal(f.attempts.length, 2); assert.equal(f.attempts[1].args.p_pin_id, id);
  assert.equal(f.pins.filter(pin => pin.id === id).length, 1); result.sameRequestId = true;
});
boundary("T11 committed response lost reload resume idempotent", { memo: "105-T11-committed", commitLost: true }, async (f, result) => {
  await enterCreate(f); await fillValid(f, "105-T11-committed"); await saveStatus(f, 503);
  await visibleText(f.page, "핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.").waitFor();
  const id = f.attempts[0].args.p_pin_id; assert.equal(f.pins.filter(pin => pin.id === id).length, 1);
  await f.reloadWithBeforeUnload(); await restoreOffer(f, "105-T11-committed"); await saveStatus(f, 200);
  await f.page.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
  assert.equal(f.attempts.length, 2); assert.equal(f.attempts[1].args.p_pin_id, id);
  assert.equal(f.pins.filter(pin => pin.id === id).length, 1); result.sameRequestId = true;
});
boundary("T11 changed payload conflict preserves committed pin", { memo: "105-T11-original", commitLost: true, allowChangedMemo: true }, async f => {
  await enterCreate(f); await fillValid(f, "105-T11-original"); await saveStatus(f, 503);
  await visibleText(f.page, "핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.").waitFor();
  const id = f.attempts[0].args.p_pin_id; await f.reloadWithBeforeUnload(); await restoreOffer(f, "105-T11-original");
  await memoField(f.page).fill("105-T11-changed"); await saveStatus(f, 409);
  await visibleText(f.page, "이미 저장된 핀이 있어요. 핀 목록에서 저장 결과를 확인해 주세요.").waitFor();
  assert.equal(f.attempts.length, 2); assert.equal(f.attempts[1].args.p_pin_id, id);
  assert.equal(f.pins.filter(pin => pin.id === id).length, 1); assert.equal(f.pins.find(pin => pin.id === id).memo, "105-T11-original");
  assert.equal(await memoField(f.page).inputValue(), "105-T11-changed");
});
boundary("T9 own sessionStorage key denied input save usable", { memo: "105-storage-denied", storageDenied: true, failFirst: false }, async f => {
  await enterCreate(f); await fillValid(f, "105-storage-denied"); await saveStatus(f, 200);
  await f.page.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
  assert.equal(f.attempts.length, 1); const id = f.attempts[0].args.p_pin_id;
  assert.equal(f.pins.filter(pin => pin.id === id).length, 1);
});
boundary("T4 A B A account purge with real B GET and reload", {}, async (f, result) => {
  await enterCreate(f); await memoField(f.page).fill("105-private-A"); await storedDraft(f.page, "105-private-A");
  await f.switchAccount("B"); await f.page.waitForFunction(() => { const el = document.querySelector('textarea[aria-label="메모"]'); return el && el.value === "" && !el.readOnly; });
  assert.ok(f.reads.some(row => row.actor === "B" && row.method === "GET"), "Actual B-authorized GET recorded by fixture before form readiness");
  assert.equal(await button(f.page, "이어서 작성").count(), 0);
  await memoField(f.page).fill("105-private-B"); await storedDraft(f.page, "105-private-B");
  await f.reloadWithBeforeUnload(); await restoreOffer(f, "105-private-B");
  result.bAuthenticatedGetCount = f.reads.filter(row => row.actor === "B" && row.method === "GET").length;
  assert.ok(result.bAuthenticatedGetCount > 0);
  await f.switchAccount("A"); await f.page.waitForFunction(() => { const el = document.querySelector('textarea[aria-label="메모"]'); return el && el.value === "" && !el.readOnly; });
  await settle(f.page); assert.equal(await button(f.page, "이어서 작성").count(), 0);
  assert.equal(await memoField(f.page).inputValue(), ""); assert.equal(f.attempts.length, 0);
  result.accountCycle = ["A", "B", "B-after-hard-reload", "A"];
});
for (const profile of profiles) boundary("offer bounds keyboard pending cancel explicit discard clear", {}, async (f, result) => {
  const p = f.page; await enterCreate(f); await memoField(p).fill("105-discard-" + profile.width); await storedDraft(p, "105-discard-" + profile.width);
  await f.reloadWithBeforeUnload(); await button(p, "이어서 작성").waitFor();
  const bounds = [];
  for (const name of ["이어서 작성", "초안 버리기", "취소"]) {
    const el = button(p, name); await el.scrollIntoViewIfNeeded(); const rect = await el.boundingBox();
    assert.ok(rect && rect.width >= 44 && rect.height >= 44 && rect.x >= -1 && rect.x + rect.width <= profile.width + 1, name + " usable within horizontal viewport");
    bounds.push({ name, ...rect });
  }
  await button(p, "이어서 작성").focus(); assert.equal(await button(p, "이어서 작성").evaluate(el => document.activeElement === el), true);
  await p.keyboard.press("Tab"); assert.equal(await button(p, "초안 버리기").evaluate(el => document.activeElement === el), true);
  await tap(button(p, "취소")); await p.waitForURL(url => url.pathname === "/pins");
  await p.goto(createUrl); await button(p, "이어서 작성").waitFor();
  assert.equal(await memoField(p).inputValue(), ""); assert.equal(f.attempts.length, 0);
  await tap(button(p, "초안 버리기")); assert.equal(await button(p, "이어서 작성").count(), 0);
  assert.equal(await memoField(p).inputValue(), ""); assert.equal(await memoField(p).isEditable(), true);
  assert.equal((await p.reload()).status(), 200); await timeField(p).waitFor(); await settle(p);
  assert.equal(await button(p, "이어서 작성").count(), 0); assert.equal(await memoField(p).inputValue(), "");
  assert.equal(f.attempts.length, 0); result.offerBounds = bounds; result.keyboardTabBetweenDecisionButtons = true;
}, profile);

boundary("T9b set-only denial explicit discard never revives", {}, async (f, result) => {
  const p = f.page; await enterCreate(f); await memoField(p).fill("105-quota-discard"); await storedDraft(p, "105-quota-discard");
  await p.evaluate(() => sessionStorage.setItem("qa105-deny-writes", "1"));
  await f.reloadWithBeforeUnload(); await button(p, "이어서 작성").waitFor();
  await tap(button(p, "초안 버리기")); assert.equal(await button(p, "이어서 작성").count(), 0);
  assert.equal(await memoField(p).inputValue(), ""); assert.equal(f.attempts.length, 0);
  assert.equal((await p.reload()).status(), 200); await timeField(p).waitFor(); await settle(p);
  result.recoveryRevivedAfterDiscard = await button(p, "이어서 작성").count();
  result.oldRawStorageSurvivesDiscard = await p.evaluate(key => (sessionStorage.getItem(key) || "").includes("105-quota-discard"), recoveryStorageKey);
  assert.equal(result.recoveryRevivedAfterDiscard, 0, "Discarded draft must not revive after setItem failure when removeItem is available");
});
boundary("T9c set-only denial successful save clears recovery", { memo: "105-quota-save", failFirst: false }, async f => {
  const p = f.page; await enterCreate(f); await fillValid(f, "105-quota-save"); await storedDraft(p, "105-quota-save");
  await p.evaluate(() => sessionStorage.setItem("qa105-deny-writes", "1"));
  await f.reloadWithBeforeUnload(); await restoreOffer(f, "105-quota-save"); await saveStatus(f, 200);
  await p.waitForURL(url => url.pathname === "/content/" + cid + "/pins");
  assert.equal(f.attempts.length, 1); assert.equal(f.pins.filter(pin => pin.id === f.attempts[0].args.p_pin_id).length, 1);
  await p.goto(createUrl); await timeField(p).waitFor(); assert.equal((await p.reload()).status(), 200); await timeField(p).waitFor(); await settle(p);
  assert.equal(await button(p, "이어서 작성").count(), 0, "Successfully saved draft must not revive when storage set fails");
  assert.equal(await memoField(p).inputValue(), "");
});
boundary("T9d set-only denial account purge survives reload", {}, async (f, result) => {
  const p = f.page; await enterCreate(f); await memoField(p).fill("105-quota-account-A"); await storedDraft(p, "105-quota-account-A");
  await p.evaluate(() => sessionStorage.setItem("qa105-deny-writes", "1"));
  await f.reloadWithBeforeUnload(); await button(p, "이어서 작성").waitFor();
  await f.switchAccount("B"); await p.waitForFunction(() => { const el = document.querySelector('textarea[aria-label="메모"]'); return el && el.value === "" && !el.readOnly; });
  assert.ok(f.reads.some(row => row.actor === "B" && row.method === "GET"));
  await f.switchAccount("A"); await p.waitForFunction(() => { const el = document.querySelector('textarea[aria-label="메모"]'); return el && el.value === "" && !el.readOnly; });
  assert.equal((await p.reload()).status(), 200); await timeField(p).waitFor(); await settle(p);
  assert.equal(await button(p, "이어서 작성").count(), 0, "Purged A draft must not revive after account cycle when storage set fails");
  assert.equal(await memoField(p).inputValue(), ""); assert.equal(f.attempts.length, 0);
  result.bAuthenticatedGetCount = f.reads.filter(row => row.actor === "B" && row.method === "GET").length;
});
