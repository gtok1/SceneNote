// Provider-selected season → detail registration regression. Synthetic static export only.
/* global __dirname */
// Headless Chromium, loopback, no screenshots/video/trace/OS input or real services.
const { test, before, after } = require("node:test");
require("tsx/cjs");
const { createLibraryCardDisplay, createLibraryDisplayTitle, withLibraryRegistrationLabels } = require("../../src/utils/seasonDisplay.ts");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
let base;
const api = "https://fixture.invalid";
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "A synthetic static export is required");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-provider116-")));
const reports = [];
const mode = process.env.SCENENOTE_PROVIDER_SEASON_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode));
const routeConfigPath = path.resolve(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.join(__dirname, "../../vercel.json"));
const routeConfig = JSON.parse(fs.readFileSync(routeConfigPath, "utf8"));
assert.ok(routeConfig.rewrites.some(rule => rule.destination === "/content/[id].html"), "Use the candidate content rewrite");
let server, browser;
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
  assert.ok(fs.existsSync(path.join(webRoot, "index.html")));
  fs.mkdirSync(artifacts, { recursive: true });
  server = http.createServer((request, response) => {
    if (!["GET", "HEAD"].includes(request.method)) { response.writeHead(405).end(); return; }
    let relative;
    try { relative = decodeURIComponent(new URL(request.url, base).pathname).replace(/^\/+/, ""); }
    catch { response.writeHead(400).end(); return; }
    const dynamic = relative.replace(/^(content|pins|people)\/[^/]+/, "$1/[id]");
    const file = [relative, relative + ".html", path.join(relative, "index.html"), dynamic + ".html"]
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
  fs.mkdirSync(artifacts, { recursive: true });
  fs.writeFileSync(path.join(artifacts, "provider-season-detail-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close();
  if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});
const uuid = (kind, n) => kind + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const userA = { id: uuid("1", 116001), email: "provider116-a@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const userB = { ...userA, id: uuid("1", 116002), email: "provider116-b@example.invalid" };
const makeSession = (user, suffix = "") => ({ access_token: "synthetic-only" + suffix, refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user });
const sessionA = makeSession(userA), sessionB = makeSession(userB, "-b");
// Names and IDs identify the public examples. All metadata, dates/episodes and writes below
// are deliberately local fixtures, not recordings of an operating provider or user account.
function work(source, id, title, year, type = "anime", options = {}) {
  return { external_source: source, external_id: id, content_type: type, title_primary: title,
    title_original: options.original ?? title, poster_url: null, overview: "합성 QA 메타데이터",
    air_year: year, air_date: year ? year + "-01-01" : null, end_date: null,
    has_seasons: type !== "movie", episode_count: year ? 4 : null, genres: [], cast: [], crew: [],
    ...options };
}
const catalogue = [
  work("tmdb", "993131", "합성 동명 시리즈", 2010, "jdrama", { seasonNumbers: [1] }),
  work("tmdb", "993132", "합성 동명 시리즈", 2026, "jdrama", { seasonNumbers: [1, 2] }),
  work("tmdb", "993133", "합성 시즌 없는 영화", 2026, "movie"),
  work("tmdb", "993134", "합성 전체 등록 시리즈", 2026, "jdrama", { seasonNumbers: [1, 2] })
].map((item, index) => ({ ...item, contentId: uuid("2", 131001 + index), index }));
const addressOf = target => target.external_source === "anilist" ? "https://anilist.co/anime/" + target.external_id + "/fixture-slug" : target.external_source === "tvmaze" ? "https://www.tvmaze.com/shows/" + target.external_id + "/fixture-slug" : "https://www.themoviedb.org/" + (target.content_type === "movie" ? "movie" : "tv") + "/" + target.external_id + "-fixture-slug";
const unrelated = [1, 2].map(n => work("tmdb", "99200" + n, "무관한 합성 결과 " + n, 2018, "anime"));
const button = (page, name) => page.getByRole("button", { name, exact: true });
const quoted = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const panel = page => page.getByText("주소에서 확인한 작품", { exact: true }).locator("..");
const panelButton = (page, target, ending) => panel(page).getByRole("button", { name: new RegExp("^" + quoted(target.title_primary) + ".*" + ending + "$") });
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message) {
  const until = Date.now() + 7000;
  while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); }
  assert.fail(message);
}
async function fixture(profile, options = {}) {
  const context = await browser.newContext({ viewport: profile, isMobile: profile.width < 500, hasTouch: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const rows = [], reads = [], adds = [], patches = [], errors = [], blocked = [], pageErrors = [], dialogs = [], hydration = [];
  const detailGates = [], addGates = [];
  const allowedPosts = new Set(["search-content", "get-content-detail", "add-to-library", "fetch-episodes", "get-watch-providers", "search-people", "search-person-content", "personalized-recommendations", "popular-recommendations", "similar-content"]);
  let detailMode = options.detailMode ?? "normal", addMode = options.addMode ?? "normal", failDetailCount = options.failDetailOnce ? 1 : 0, searchMode = options.searchMode ?? "two";
  const details = catalogue.map(target => {
    const numbers = target.has_seasons ? target.seasonNumbers ?? (target.air_year ? [1] : []) : [];
    const seasons = numbers.map(number => ({ season_id: uuid("4", 116000 + target.index * 10 + number), season_number: number, title: null, episode_count: target.episode_count, air_year: target.air_year }));
    return { target, seasons };
  });
  const rawContent = target => ({ ...target, id: target.contentId, source_api: target.external_source, source_id: target.external_id, source_media_type: target.content_type === "movie" ? "movie" : "tv", content_genres: [] });
  const seedRow = (target, season, n) => ({ id: uuid("3", 131000 + n), user_id: userA.id,
    content_id: target.contentId, season_number: season, status: "wishlist", status_flags: ["wishlist"], watch_count: 0,
    added_at: "2026-01-01", updated_at: "2026-01-01", first_watched_at: null, last_watched_at: null,
    manual_watched_season_number: null, manual_watched_episode_number: null, manual_progress_updated_at: null, contents: rawContent(target) });
  rows.push(seedRow(catalogue[0], null, 1), seedRow(catalogue[1], 1, 2));
  const originalRows = JSON.parse(JSON.stringify(rows));
  const seasonRows = details.flatMap(({ target, seasons }) => seasons.map(season => ({ ...season, id: season.season_id, content_id: target.contentId, episodes_synced_at: "2026-01-01", published_episode_numbers: [1, 2, 3, 4] })));
  const episodeRows = seasonRows.flatMap((season, index) => [1, 2, 3, 4].map(number => ({ id: uuid("5", 116000 + index * 10 + number), content_id: season.content_id, season_id: season.id, episode_number: number, title: "합성 회차 " + number, duration_seconds: 1500, air_date: "2026-01-01", seasons: { season_number: season.season_number } })));
  await context.addInitScript(value => {
    const key = "qa116-selected-auth";
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
    localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(key));
  }, sessionA);
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname;
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PATCH,HEAD,OPTIONS", "content-type": "application/json" };
    if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    const token = request.headers().authorization;
    const actor = token === "Bearer synthetic-only-b" ? userB : userA;
    const single = (request.headers().accept || "").includes("pgrst.object");
    const equal = key => url.searchParams.get(key)?.replace(/^eq\./, "");
    const filter = data => data.filter(row => ["id", "content_id", "season_id", "user_id"].every(key => {
      const q = url.searchParams.get(key);
      return !q || (q.startsWith("eq.") ? String(row[key]) === q.slice(3) : q.startsWith("in.(") ? q.slice(4, -1).split(",").includes(String(row[key])) : true);
    }));
    const shape = data => {
      const limit = url.searchParams.get("limit");
      const limited = limit !== null && /^\d+$/.test(limit) ? data.slice(0, Number(limit)) : data;
      return single ? limited[0] ?? null : limited;
    };
    const fulfill = (data, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(data) });
    try {
      assert.ok(["Bearer synthetic-only", "Bearer synthetic-only-b"].includes(token), "Only synthetic authenticated API requests are permitted");
      reads.push({ actor: actor.id, path: pathname, query: url.search, method: request.method(), ...(request.method() === "POST" ? { body: request.postDataJSON() } : {}) });
      const functionName = pathname.startsWith("/functions/v1/") ? pathname.slice("/functions/v1/".length) : null;
      assert.ok(["GET", "HEAD"].includes(request.method()) || (request.method() === "POST" && allowedPosts.has(functionName)), "Forbidden API write: " + request.method() + " " + pathname);
      if (functionName !== null) assert.equal(request.method(), "POST", "Functions use their exact POST contract");
      if (pathname.endsWith("/auth/v1/user")) return fulfill(actor);
      if (pathname.endsWith("/profiles")) return fulfill(shape([{ id: actor.id, search_filters: {}, subscribed_ott_ids: [] }]));
      if (pathname.endsWith("/functions/v1/search-content")) {
        const body = request.postDataJSON();
        if (searchMode === "error") return fulfill({ message: "synthetic title search failure" }, 503);
        const results = searchMode === "season" ? [{ ...catalogue[1], season_number: 2 }] : searchMode === "empty" ? [] : unrelated;
        return fulfill({ results, sources: ["tmdb"], failedSources: searchMode === "partial" ? ["anilist"] : [], partial: searchMode === "partial", page: 1, hasNextPage: false, total: results.length, query: body.query, normalizedQuery: body.query });
      }
      if (pathname.endsWith("/functions/v1/get-content-detail")) {
        const body = request.postDataJSON();
        const found = details.find(({ target }) => target.external_source === body.api_source && target.external_id === body.external_id && (target.external_source !== "tmdb" || (target.content_type === "movie" ? "movie" : "tv") === body.media_type));
        const incidental = unrelated.find(target => target.external_source === body.api_source && target.external_id === body.external_id);
        if (!found && incidental) return fulfill({ content: { ...incidental, cast: [], crew: [] }, seasons: [], from_db: false });
        if (!found) return fulfill({ message: "synthetic missing provider ID" }, 503);
        const mode = detailMode;
        if (failDetailCount > 0) { failDetailCount--; return fulfill({ message: "synthetic temporary detail failure" }, 503); }
        if (mode === "hold") await new Promise(resolve => detailGates.push(resolve));
        if (mode === "mismatch") return fulfill({ content: { ...found.target, external_id: "999999" }, seasons: found.seasons, from_db: false });
        const registered = rows.some(row => row.user_id === actor.id && row.content_id === found.target.contentId);
        return fulfill({ content: { ...found.target, ...(registered ? { content_id: found.target.contentId } : {}) }, seasons: found.seasons, from_db: false, cache_policy: "manual-v1" });
      }
      if (pathname.endsWith("/functions/v1/add-to-library")) {
        const body = request.postDataJSON();
        const found = details.find(({ target }) => target.external_source === body.api_source && target.external_id === body.external_id && (target.external_source !== "tmdb" || (target.content_type === "movie" ? "movie" : "tv") === body.media_type));
        assert.ok(found, "Registration must use a verified fixture identity");
        const mode = addMode, entry = { actor: actor.id, body, status: mode.endsWith("503") ? 503 : 200 };
        adds.push(entry);
        if (mode.startsWith("hold")) await new Promise(resolve => addGates.push(resolve));
        if (entry.status !== 200) return fulfill({ message: "synthetic registration failure" }, entry.status);
        const season = body.season_number ?? null;
        if (season !== null) assert.ok(found.seasons.some(item => item.season_number === season), "Only supplied season numbers may be registered");
        let row = rows.find(row => row.user_id === actor.id && row.content_id === found.target.contentId && row.season_number === season);
        if (!row) {
          row = { id: uuid("3", 116001 + rows.length), user_id: actor.id, content_id: found.target.contentId, season_number: season,
            status: body.watch_status, status_flags: body.watch_statuses, watch_count: 0, added_at: "2026-01-01", updated_at: "2026-01-01",
            first_watched_at: null, last_watched_at: null, manual_watched_season_number: null, manual_watched_episode_number: null,
            manual_progress_updated_at: null, contents: rawContent(found.target) }; rows.push(row);
        }
        return fulfill({ library_item_id: row.id, content_id: row.content_id, status: row.status, statuses: row.status_flags, watch_count: row.watch_count });
      }
      if (pathname.endsWith("/user_library_items")) {
        assert.ok(["GET", "HEAD"].includes(request.method()), "Library writes are forbidden except the add-to-library fixture");
        if (equal("user_id") !== undefined) assert.equal(equal("user_id"), actor.id, "An explicit owner filter must match the authenticated actor");
        return fulfill(shape(filter(rows.filter(row => row.user_id === actor.id))));
      }
      if (pathname.endsWith("/contents")) return fulfill(shape(filter(catalogue.map(rawContent))));
      if (pathname.endsWith("/seasons")) return fulfill(shape(filter(seasonRows)));
      if (pathname.endsWith("/episodes")) return fulfill(shape(filter(episodeRows)));
      if (pathname.endsWith("/functions/v1/fetch-episodes")) return fulfill({ released_episodes: [1, 2, 3, 4].map(number => ({ episode_number: number, title: "합성 회차 " + number, air_date: "2026-01-01" })), released_episodes_source: "db", released_episode_number: 4, episodes: [] });
      if (pathname.endsWith("/functions/v1/get-watch-providers")) {
        const body = request.postDataJSON();
        const target = catalogue.find(item => item.external_source === body.api_source && item.external_id === body.external_id);
        assert.ok(target, "Availability lookup must preserve its actual fixture identity");
        return fulfill({ lookup_version: 2, requested_season_number: body.season_number ?? null, provider_scope: body.season_number == null ? "work" : "season", external_source: target.external_source, external_id: target.external_id, region: "KR", providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-01-01" });
      }
      if (["search-people", "search-person-content", "personalized-recommendations", "popular-recommendations", "similar-content"].some(name => pathname.endsWith("/functions/v1/" + name))) {
        assert.equal(request.method(), "POST");
        return fulfill({ results: [], items: [], recommendations: [], total: 0, failedSources: [], failed_sources: [], has_more: false, hasNextPage: false });
      }
      assert.ok(!pathname.includes("/functions/"), "Unexpected function request: " + pathname);
      assert.ok(["GET", "HEAD"].includes(request.method()), "Unexpected write: " + pathname);
      return fulfill(single ? null : []);
    } catch (error) { errors.push({ pathname, message: error.message }); return route.abort(); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("dialog", async dialog => { dialogs.push({ type: dialog.type(), message: dialog.message() }); await dialog.dismiss(); });
  page.on("console", message => { if (["error", "warning"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  return { context, page, rows, originalRows, reads, adds, patches, errors, blocked, pageErrors, dialogs, hydration,
    setSearchMode(value) { searchMode = value; }, setDetailMode(value) { detailMode = value; }, setAddMode(value) { addMode = value; },
    releaseDetail() { for (const resolve of detailGates.splice(0)) resolve(); }, releaseAdd() { for (const resolve of addGates.splice(0)) resolve(); },
    async switchAccount() { await page.evaluate(value => { localStorage.setItem("qa116-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, sessionB); },
    async close() { for (const resolve of detailGates.splice(0)) resolve(); for (const resolve of addGates.splice(0)) resolve(); await context.close(); }
  };
}
function runCase(name, width, run, options = {}) {
  const profile = profiles.find(item => item.width === width);
  test("provider season " + mode + " " + name + " " + width, { timeout: 60000 }, async () => {
    const report = { name, mode, ...profile, passed: false, mockedOrigin: api, guiOrCaptureUsed: false, operatingRequests: 0 }; let f;
    try { f = await fixture(profile, options); await run(f, report); assert.deepEqual(f.errors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.dialogs, []); assert.deepEqual(f.hydration, []); report.passed = true; }
    catch (error) { if (f) report.visibleButtonDiagnostics = await f.page.locator("button,[role=button]").evaluateAll(nodes => nodes.filter(node => node.textContent.includes("합성") || (node.getAttribute("aria-label") || "").includes("합성")).map(node => ({ text: node.textContent, label: node.getAttribute("aria-label"), outer: node.outerHTML.slice(0, 1400), parentText: node.parentElement?.innerText, hiddenAncestors: [...(function* () { for (let current = node; current; current = current.parentElement) if (current.hasAttribute("aria-hidden") || current.hasAttribute("inert")) yield { tag: current.tagName, ariaHidden: current.getAttribute("aria-hidden"), inert: current.getAttribute("inert") }; })()] }))).catch(() => []); report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 2500) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, adds: f.adds, patches: f.patches, originalRows: f.originalRows, rows: f.rows.map(row => ({ id: row.id, content_id: row.content_id, user_id: row.user_id, season_number: row.season_number, manual_watched_episode_number: row.manual_watched_episode_number })), fixtureErrors: f.errors, blocked: f.blocked, pageErrors: f.pageErrors, dialogs: f.dialogs, hydration: f.hydration }); reports.push(report); fs.writeFileSync(path.join(artifacts, "provider-season-detail-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}
async function search(f, query = "탱크체어") {
  const p = f.page; await p.goto(base + "/search");
  const field = p.getByRole("textbox", { name: "콘텐츠 검색어", exact: true }); await field.waitFor();
  await p.waitForFunction(() => { const el = document.querySelector('input[aria-label="콘텐츠 검색어"]'); return el && !el.readOnly; });
  await field.fill(query); await field.press("Enter");
  await eventually(() => f.reads.some(read => read.path.endsWith("/search-content") && read.body?.query === query), "The actual keyword search entry must issue its request");
}
async function openLookup(f) { await tap(button(f.page, "작품 주소로 찾기")); await f.page.getByRole("textbox", { name: "작품 주소", exact: true }).waitFor(); }
async function lookup(f, target, retry = false) {
  const p = f.page, field = p.getByRole("textbox", { name: "작품 주소", exact: true });
  if (!retry) await field.fill(addressOf(target));
  await tap(button(p, retry ? "주소 다시 확인" : "주소 확인"));
  await panelButton(p, target, "상세 보기").waitFor(); await settle(p);
}
async function assertNoOverflow(page) { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "The page must not overflow horizontally"); }


if (mode === "baseline") runCase("selected season two detail registration preserves exact identity", 390, async (f, report) => {
  const target = catalogue[1], p = f.page;
  await search(f, "합성 동명 시리즈");
  await eventually(() => f.reads.some(read => read.path.endsWith("/user_library_items")), "The existing library request must issue before lookup");
  await settle(p);
  await openLookup(f); await lookup(f, target);
  const two = p.getByRole("radio", { name: "시즌 2", exact: true });
  await two.focus(); await p.keyboard.press("Enter");
  assert.equal(await two.getAttribute("aria-checked"), "true");
  await tap(panelButton(p, target, "상세 보기"));
  await p.waitForURL(url => url.pathname.startsWith("/content/") && url.searchParams.get("season") === "2");
  report.selectedDetailUrl = p.url();
  const add = button(p, "보고 싶음"); await add.waitFor();
  assert.equal(await add.getAttribute("aria-pressed"), "false", "Existing season one must not mark season two as registered");
  await tap(add);
  await eventually(() => f.adds.length === 1 && f.rows.length === 3, "The explicit detail registration must return one row");
  await eventually(() => p.url().includes(target.contentId), "The saved content ID must replace the external route");
  await settle(p);
  assert.equal(f.adds[0].body.api_source, "tmdb");
  assert.equal(f.adds[0].body.external_id, target.external_id);
  assert.equal(f.adds[0].body.media_type, "tv");
  const created = f.rows.find(row => !f.originalRows.some(old => old.id === row.id));
  assert.ok(created); assert.equal(created.content_id, target.contentId); assert.equal(created.user_id, userA.id);
  for (const old of f.originalRows) assert.deepEqual(f.rows.find(row => row.id === old.id), old, "Existing old work and season one remain unchanged");
  report.observedSeason = { requested: 2, requestBody: f.adds[0].body, stored: created.season_number };
  report.afterRegistrationBody = (await p.locator("body").innerText()).slice(0, 4500);
  if (mode === "baseline") {
    assert.equal(f.adds[0].body.season_number, undefined, "Baseline observes the missing selected season");
    assert.equal(created.season_number, null, "Baseline observes a whole-work row instead of season two");
    report.reproducedWrongWholeWorkRegistration = true;
  } else {
    assert.equal(f.adds[0].body.season_number, 2);
    assert.equal(created.season_number, 2);
    report.reproducedWrongWholeWorkRegistration = false;
  }
  assert.equal(f.adds.length, 1); assert.deepEqual(f.patches, []); await assertNoOverflow(p);
});

const titleButton = (page, target, ending = "상세 보기") => page.getByRole("button", { name: new RegExp("^" + quoted(target.title_primary) + ".*" + ending + "$") });
async function chooseSeason(f, number) {
  const choice = f.page.getByRole("radio", { name: "시즌 " + number, exact: true });
  await choice.focus(); await f.page.keyboard.press("Enter");
  assert.equal(await choice.getAttribute("aria-checked"), "true");
}
function assertSeedRows(f) {
  for (const old of f.originalRows) assert.deepEqual(f.rows.find(row => row.id === old.id), old, "The prior season and same-title old work remain byte-equivalent");
}
async function openSelectedDetail(f, target, season = null, fromSearch = false) {
  const p = f.page;
  await tap(fromSearch ? titleButton(p, target) : panelButton(p, target, "상세 보기"));
  await p.waitForURL(url => url.pathname.startsWith("/content/") && url.searchParams.get("externalId") === target.external_id && url.searchParams.get("season") === (season === null ? null : String(season)));
  const add = button(p, "보고 싶음"); await add.waitFor();
  assert.equal(await add.getAttribute("aria-pressed"), "false", "Another season or same-title work must not mark this exact scope registered");
  return add;
}
async function expectAddedScope(f, target, season, expectedAddCount = 1) {
  const p = f.page;
  await eventually(() => f.adds.length === expectedAddCount && f.rows.some(row => row.content_id === target.contentId && row.season_number === season), "The exact selected provider/content/season must be stored");
  const added = f.adds.at(-1); assert.equal(added.actor, userA.id); assert.equal(added.body.api_source, target.external_source); assert.equal(added.body.external_id, target.external_id);
  assert.equal(added.body.media_type, target.content_type === "movie" ? "movie" : "tv");
  assert.equal(added.body.season_number, season === null ? undefined : season);
  await eventually(() => new URL(p.url()).pathname === "/content/" + target.contentId, "The response content ID must replace the external detail");
  await eventually(() => button(p, "보고 싶음").getAttribute("aria-pressed").then(v => v === "true"), "The exact saved scope must be shown registered");
  assertSeedRows(f); assert.deepEqual(f.patches, []);
}
async function verifyLibraryAndReload(f, report, target = catalogue[1], season = 2) {
  const p = f.page, row = f.rows.find(item => item.content_id === target.contentId && item.season_number === season);
  assert.ok(row); const beforeWrites = f.adds.length;
  await tap(p.getByRole("button", { name: /목록으로$/ })); await p.waitForURL(url => url.pathname === "/library");
  const fixtureItems = f.rows.filter(item => item.user_id === row.user_id).map(item => ({
    ...item.contents, library_item_id: item.id, season_number: item.season_number
  }));
  const cardItem = withLibraryRegistrationLabels(fixtureItems).find(item => item.library_item_id === row.id);
  assert.ok(cardItem);
  const libraryTitle = createLibraryCardDisplay({
    ...cardItem,
    title_primary: createLibraryDisplayTitle(cardItem, null)
  }).accessibilityTitle;
  // Exact accessible identity; exclude the image-only sibling by its empty text.
  const exactCard = p.getByRole("button", { name: libraryTitle + " 상세 보기", exact: true }).filter({ hasText: target.title_primary }).first();
  await exactCard.waitFor();
  const cardContext = await exactCard.locator("..").innerText();
  assert.ok(cardContext.includes(String(target.air_year)), "The card metadata retains its expected release year");
  report.libraryCardText = cardContext;
  await tap(exactCard);
  await p.waitForURL(url => url.pathname === "/content/" + target.contentId && url.searchParams.get("libraryItemId") === row.id && url.searchParams.get("season") === (season === null ? null : String(season)));
  await eventually(() => button(p, "보고 싶음").getAttribute("aria-pressed").then(value => value === "true"), "The reopened exact library row must show its saved status");
  const readsBefore = f.reads.length; await p.reload(); await button(p, "보고 싶음").waitFor();
  await eventually(() => button(p, "보고 싶음").getAttribute("aria-pressed").then(v => v === "true"), "Reload must resolve the exact saved library scope");
  assert.equal(new URL(p.url()).searchParams.get("libraryItemId"), row.id);
  assert.equal(new URL(p.url()).searchParams.get("season"), season === null ? null : String(season));
  assert.ok(f.reads.slice(readsBefore).some(read => read.path.endsWith("/user_library_items")), "Reload performs an authenticated library GET");
  assert.equal(f.adds.length, beforeWrites, "Navigation and reload never add again"); assertSeedRows(f); await assertNoOverflow(p);
  report.libraryReopened = { id: row.id, content_id: row.content_id, external_id: target.external_id, season_number: season, reloadUrl: p.url() };
}
if (mode === "candidate") {
  for (const width of [320, 390, 1440]) runCase("address season two detail registers exact scope and reopens from library", width, async (f, report) => {
    const target = catalogue[1]; await search(f, "합성 동명 시리즈"); await openLookup(f); await lookup(f, target); await chooseSeason(f, 2);
    const add = await openSelectedDetail(f, target, 2); await add.focus(); await f.page.keyboard.press("Enter");
    await expectAddedScope(f, target, 2); await verifyLibraryAndReload(f, report);
    assert.equal(f.adds.length, 1); assert.equal(f.rows.length, 3);
  });
  runCase("search season card opens exact season detail before registration", 390, async (f, report) => {
    await search(f, "합성 동명 시리즈 시즌 2"); const add = await openSelectedDetail(f, catalogue[1], 2, true);
    await tap(add); await expectAddedScope(f, catalogue[1], 2); await verifyLibraryAndReload(f, report); assert.equal(f.adds.length, 1);
  }, { searchMode: "season" });
  runCase("late old same-title metadata cannot replace the newly selected work and season", 390, async (f, report) => {
    const p = f.page; await search(f, "합성 동명 시리즈"); await openLookup(f);
    f.setDetailMode("hold"); const field = p.getByRole("textbox", { name: "작품 주소", exact: true });
    await field.fill(addressOf(catalogue[0])); await tap(button(p, "주소 확인"));
    await eventually(() => f.reads.some(read => read.path.endsWith("/get-content-detail") && read.body?.external_id === catalogue[0].external_id), "The old work lookup must be pending");
    f.setDetailMode("normal"); await field.fill(addressOf(catalogue[1])); await tap(button(p, "주소 확인"));
    await panelButton(p, catalogue[1], "상세 보기").waitFor(); await chooseSeason(f, 2);
    f.releaseDetail(); await settle(p);
    assert.ok(await panel(p).getByText("2026", { exact: false }).count() > 0, "The selected newer work remains visible");
    const add = await openSelectedDetail(f, catalogue[1], 2); await tap(add); await expectAddedScope(f, catalogue[1], 2);
    await verifyLibraryAndReload(f, report); assert.equal(f.adds.length, 1); report.lateOldMetadataIgnored = true;
  });
  runCase("whole work and movie remain seasonless through detail registration", 390, async (f, report) => {
    const whole = catalogue[3];
    await search(f, "합성 전체 등록 시리즈"); await openLookup(f); await lookup(f, whole);
    assert.equal(await f.page.getByRole("radio", { name: "작품 전체", exact: true }).getAttribute("aria-checked"), "true");
    await tap(await openSelectedDetail(f, whole)); await expectAddedScope(f, whole, null);
    await verifyLibraryAndReload(f, report, whole, null);
    await search(f, "합성 영화"); await openLookup(f); await lookup(f, catalogue[2]);
    assert.equal(await f.page.getByRole("radiogroup", { name: "등록할 시즌", exact: true }).count(), 0);
    await tap(await openSelectedDetail(f, catalogue[2])); await expectAddedScope(f, catalogue[2], null, 2);
    await verifyLibraryAndReload(f, report, catalogue[2], null); assert.equal(f.adds.length, 2); assert.equal(f.rows.length, 4);
  });
  runCase("detail registration failure preserves selected season for explicit retry", 390, async (f, report) => {
    await search(f, "합성 동명 시리즈 시즌 2"); await openLookup(f); await lookup(f, catalogue[1]); await chooseSeason(f, 2);
    const add = await openSelectedDetail(f, catalogue[1], 2); f.setAddMode("503"); await tap(add);
    await eventually(() => f.adds.length === 1 && f.adds[0].status === 503, "The first explicit registration fails before saving");
    await f.page.getByText("내 목록에 추가하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).waitFor();
    await eventually(() => add.isEnabled(), "The retry action becomes available");
    assert.equal(f.rows.length, 2); assert.equal(f.adds[0].body.season_number, 2); assertSeedRows(f);
    f.setAddMode("normal"); await tap(add); await expectAddedScope(f, catalogue[1], 2, 2);
    await verifyLibraryAndReload(f, report); assert.deepEqual(f.adds.map(entry => entry.status), [503, 200]); assert.equal(f.rows.length, 3);
  });
}
