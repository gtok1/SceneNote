// Early-airing episode-count metadata and progress regression. Synthetic static export only.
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
const mode = process.env.SCENENOTE_EARLY_AIRING_MODE || "baseline";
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
  fs.writeFileSync(path.join(artifacts, "early-airing-progress-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close();
  if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});
const uuid = (kind, n) => kind + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const userA = { id: uuid("1", 116001), email: "provider116-a@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const userB = { ...userA, id: uuid("1", 116002), email: "provider116-b@example.invalid" };
const makeSession = (user, suffix = "") => ({ access_token: "synthetic-only" + suffix, refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user });
const sessionA = makeSession(userA), sessionB = makeSession(userB, "-b");
// Every title, provider ID, content/season/episode ID, account, date and write below is synthetic.
// These fixtures do not assert the existence or metadata of any public catalogue work.
function work(source, id, title, year, type = "anime", options = {}) {
  return { external_source: source, external_id: id, content_type: type, title_primary: title,
    title_original: options.original ?? title, poster_url: null, overview: "합성 QA 메타데이터",
    air_year: year, air_date: year ? year + "-01-01" : null, end_date: null,
    has_seasons: type !== "movie", episode_count: year ? 4 : null, genres: [], cast: [], crew: [],
    ...options };
}
const catalogue = [
  work("tmdb", "994201", "합성 기존 시즌 기록", 2020, "jdrama", { seasonNumbers: [2] }),
  work("tmdb", "994202", "합성 방영 초기 드라마", 2026, "jdrama", { seasonNumbers: [1], episode_count: null })
].map((item, index) => ({ ...item, contentId: uuid("2", 132001 + index), index }));
const unrelated = [1, 2].map(n => work("tmdb", "99200" + n, "무관한 합성 결과 " + n, 2018, "anime"));
const quoted = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
    const seasons = numbers.map(number => ({ season_id: uuid("4", 116000 + target.index * 10 + number), season_number: number, title: null, episode_count: target.index === 1 ? (options.initialTotal === undefined ? 0 : options.initialTotal) : target.episode_count, air_year: target.air_year }));
    return { target, seasons };
  });
  if (options.sameWorkSeed) details[1].seasons.push({ season_id: uuid("4", 116012), season_number: 2, title: null, episode_count: 4, air_year: 2026 });
  const rawContent = target => ({ ...target, id: target.contentId, source_api: target.external_source, source_id: target.external_id, source_media_type: target.content_type === "movie" ? "movie" : "tv", content_genres: [] });
  const seedRow = (target, season, n) => ({ id: uuid("3", 131000 + n), user_id: userA.id,
    content_id: target.contentId, season_number: season, status: "wishlist", status_flags: ["wishlist"], watch_count: 0,
    added_at: "2026-01-01", updated_at: "2026-01-01", first_watched_at: null, last_watched_at: null,
    manual_watched_season_number: null, manual_watched_episode_number: null, manual_progress_updated_at: null, contents: rawContent(target) });
  rows.push({ ...seedRow(catalogue[0], 2, 1), status: "watching", status_flags: ["watching"], manual_watched_season_number: 2, manual_watched_episode_number: 2 });
  if (options.sameWorkSeed) rows.push({ ...seedRow(catalogue[1], 2, 2), status: "watching", status_flags: ["watching"], manual_watched_season_number: 2, manual_watched_episode_number: 2 });
  const originalRows = JSON.parse(JSON.stringify(rows));
  const seasonRows = details.flatMap(({ target, seasons }) => seasons.map(season => ({ ...season, id: season.season_id, content_id: target.contentId, episodes_synced_at: "2026-01-01", published_episode_numbers: target.index === 1 && season.season_number === 1 ? [...(options.initialPublished ?? [1])] : [1, 2, 3, 4] })));
  const episodeRows = seasonRows.flatMap((season, index) => season.published_episode_numbers.map(number => ({ id: uuid("5", 116000 + index * 10 + number), content_id: season.content_id, season_id: season.id, episode_number: number, title: "합성 회차 " + number, duration_seconds: 1500, air_date: "2026-01-01", seasons: { season_number: season.season_number } })));
  const metadataHistory = [];
  const captureMetadata = () => ({ contentTotal: catalogue[1].episode_count,
    seasonTotal: seasonRows.find(item => item.content_id === catalogue[1].contentId && item.season_number === 1).episode_count,
    published: [...seasonRows.find(item => item.content_id === catalogue[1].contentId && item.season_number === 1).published_episode_numbers],
    episodeIds: episodeRows.filter(item => item.content_id === catalogue[1].contentId && item.seasons.season_number === 1).map(item => ({ id: item.id, episode_number: item.episode_number })) });
  const setTargetMetadata = (total, published) => {
    assert.ok(total === null || Number.isInteger(total) && total >= 0);
    assert.ok(published.every(number => Number.isInteger(number) && number > 0));
    const season = seasonRows.find(item => item.content_id === catalogue[1].contentId && item.season_number === 1);
    const index = seasonRows.indexOf(season); season.episode_count = total; season.published_episode_numbers = [...published];
    details[1].seasons.find(item => item.season_number === 1).episode_count = total;
    for (let n = episodeRows.length - 1; n >= 0; n--) if (episodeRows[n].season_id === season.id) episodeRows.splice(n, 1);
    episodeRows.push(...published.map(number => ({ id: uuid("5", 116000 + index * 10 + number), content_id: season.content_id, season_id: season.id,
      episode_number: number, title: "합성 회차 " + number, duration_seconds: 1500, air_date: "2026-01-01", seasons: { season_number: 1 } })));
    metadataHistory.push(captureMetadata());
  };
  metadataHistory.push(captureMetadata());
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
      reads.push({ actor: actor.id, path: pathname, query: url.search, method: request.method(), ...(["POST", "PATCH"].includes(request.method()) ? { body: request.postDataJSON() } : {}) });
      const functionName = pathname.startsWith("/functions/v1/") ? pathname.slice("/functions/v1/".length) : null;
      assert.ok(["GET", "HEAD"].includes(request.method()) || (request.method() === "POST" && allowedPosts.has(functionName)) || (request.method() === "PATCH" && pathname === "/rest/v1/user_library_items"), "Forbidden API write: " + request.method() + " " + pathname);
      if (functionName !== null) assert.equal(request.method(), "POST", "Functions use their exact POST contract");
      if (pathname.endsWith("/auth/v1/user")) return fulfill(actor);
      if (pathname.endsWith("/profiles")) return fulfill(shape([{ id: actor.id, search_filters: {}, subscribed_ott_ids: [] }]));
      if (pathname.endsWith("/functions/v1/search-content")) {
        const body = request.postDataJSON();
        if (searchMode === "error") return fulfill({ message: "synthetic title search failure" }, 503);
        const results = searchMode === "season" ? [{ ...catalogue[1], season_number: 1 }] : searchMode === "empty" ? [] : unrelated;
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
        if (request.method() === "PATCH") {
          const body = request.postDataJSON();
          assert.deepEqual(Object.keys(body).sort(), ["manual_progress_updated_at", "manual_watched_episode_number", "manual_watched_season_number"]);
          const row = rows.find(item => item.id === equal("id") && item.user_id === actor.id);
          assert.ok(row && row.content_id === catalogue[1].contentId && row.season_number === 1, "Only the explicitly selected new work/season record may be saved");
          assert.equal(body.manual_watched_season_number, 1); assert.ok(Number.isInteger(body.manual_watched_episode_number) && body.manual_watched_episode_number >= 0 && body.manual_watched_episode_number <= 9999);
          assert.ok(Number.isFinite(Date.parse(body.manual_progress_updated_at)));
          patches.push({ actor: actor.id, id: row.id, content_id: row.content_id, body }); Object.assign(row, body); return fulfill([{ id: row.id }]);
        }
        assert.ok(["GET", "HEAD"].includes(request.method()), "Library writes are forbidden except the add-to-library fixture");
        if (equal("user_id") !== undefined) assert.equal(equal("user_id"), actor.id, "An explicit owner filter must match the authenticated actor");
        return fulfill(shape(filter(rows.filter(row => row.user_id === actor.id))));
      }
      if (pathname.endsWith("/contents")) return fulfill(shape(filter(catalogue.map(rawContent))));
      if (pathname.endsWith("/seasons")) return fulfill(shape(filter(seasonRows)));
      if (pathname.endsWith("/episodes")) return fulfill(shape(filter(episodeRows)));
      if (pathname.endsWith("/functions/v1/fetch-episodes")) {
        const body = request.postDataJSON();
        const season = seasonRows.find(item => item.id === body.season_id && item.content_id === body.content_id);
        assert.ok(season, "Availability must reference the actual synthetic content and season IDs");
        const numbers = season.published_episode_numbers;
        return fulfill({ released_episodes: numbers.map(number => ({ episode_number: number, title: "합성 공개 회차 " + number, air_date: "2026-01-01" })), released_episodes_source: "db", released_episode_number: numbers.at(-1) ?? null, episodes: [] });
      }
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
  return { context, page, rows, originalRows, reads, adds, patches, metadataHistory, setTargetMetadata, errors, blocked, pageErrors, dialogs, hydration,
    setSearchMode(value) { searchMode = value; }, setDetailMode(value) { detailMode = value; }, setAddMode(value) { addMode = value; },
    releaseDetail() { for (const resolve of detailGates.splice(0)) resolve(); }, releaseAdd() { for (const resolve of addGates.splice(0)) resolve(); },
    async switchAccount() { await page.evaluate(value => { localStorage.setItem("qa116-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, sessionB); },
    async close() { for (const resolve of detailGates.splice(0)) resolve(); for (const resolve of addGates.splice(0)) resolve(); await context.close(); }
  };
}
function runCase(name, width, run, options = {}) {
  const profile = profiles.find(item => item.width === width);
  test("early airing " + mode + " " + name + " " + width, { timeout: 60000 }, async () => {
    const report = { name, mode, ...profile, passed: false, mockedOrigin: api, guiOrCaptureUsed: false, operatingRequests: 0 }; let f;
    try { f = await fixture(profile, options); await run(f, report); assert.deepEqual(f.errors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.dialogs, []); assert.deepEqual(f.hydration, []); report.passed = true; }
    catch (error) { if (f) report.visibleButtonDiagnostics = await f.page.locator("button,[role=button]").evaluateAll(nodes => nodes.filter(node => node.textContent.includes("합성") || (node.getAttribute("aria-label") || "").includes("합성")).map(node => ({ text: node.textContent, label: node.getAttribute("aria-label"), outer: node.outerHTML.slice(0, 1400), parentText: node.parentElement?.innerText, hiddenAncestors: [...(function* () { for (let current = node; current; current = current.parentElement) if (current.hasAttribute("aria-hidden") || current.hasAttribute("inert")) yield { tag: current.tagName, ariaHidden: current.getAttribute("aria-hidden"), inert: current.getAttribute("inert") }; })()] }))).catch(() => []); report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 2500) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, adds: f.adds, patches: f.patches, metadataHistory: f.metadataHistory, originalRows: f.originalRows, rows: f.rows.map(row => ({ id: row.id, content_id: row.content_id, user_id: row.user_id, season_number: row.season_number, manual_watched_episode_number: row.manual_watched_episode_number })), fixtureErrors: f.errors, blocked: f.blocked, pageErrors: f.pageErrors, dialogs: f.dialogs, hydration: f.hydration }); reports.push(report); fs.writeFileSync(path.join(artifacts, "early-airing-progress-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}
async function search(f, query = "탱크체어") {
  const p = f.page; await p.goto(base + "/search");
  const field = p.getByRole("textbox", { name: "콘텐츠 검색어", exact: true }); await field.waitFor();
  await p.waitForFunction(() => { const el = document.querySelector('input[aria-label="콘텐츠 검색어"]'); return el && !el.readOnly; });
  await field.fill(query); await field.press("Enter");
  await eventually(() => f.reads.some(read => read.path.endsWith("/search-content") && read.body?.query === query), "The actual keyword search entry must issue its request");
}
async function assertNoOverflow(page) { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "The page must not overflow horizontally"); }



const titleButton = (page, target, ending) => page.getByRole("button", { name: new RegExp("^" + quoted(target.title_primary) + ".*" + ending + "$") });
if (mode === "baseline") runCase("zero provider season total cannot select its actually released first episode", 390, async (f, report) => {
  const p = f.page, target = catalogue[1]; await search(f, "합성 방영 초기 드라마");
  await tap(titleButton(p, target, "보고 싶음"));
  await eventually(() => f.adds.length === 1 && f.rows.length === 2, "A known work and season can register before its total is known");
  const row = f.rows.find(item => item.content_id === target.contentId); assert.ok(row);
  assert.equal(f.adds[0].body.external_id, target.external_id); assert.equal(f.adds[0].body.season_number, 1);
  assert.equal(row.season_number, 1); assert.equal(row.status, "wishlist"); assert.equal(row.manual_watched_episode_number, null);
  await tap(titleButton(p, target, "상세 보기"));
  await p.waitForURL(url => url.searchParams.get("season") === "1" && url.pathname.startsWith("/content/"));
  const first = p.getByRole("radio", { name: "1화까지 봄", exact: true }); await first.waitFor();
  const progress = p.getByText("시청 진행", { exact: true }).locator("../..");
  await progress.getByText("0 / 공개 1화", { exact: true }).waitFor();
  report.beforeSelection = { checked: await first.getAttribute("aria-checked"), text: await progress.innerText(), stored: row.manual_watched_episode_number };
  await first.focus(); await p.keyboard.press("Space"); await settle(p);
  const afterSpace = await first.getAttribute("aria-checked"); await tap(first); await settle(p);
  const afterPointer = await first.getAttribute("aria-checked");
  assert.equal(afterSpace, "false", "Baseline: keyboard first-episode selection clamps to zero");
  assert.equal(afterPointer, "false", "Baseline: pointer first-episode selection also clamps to zero");
  await progress.getByText("0 / 공개 1화", { exact: true }).waitFor();
  assert.equal(await p.getByRole("textbox", { name: "여기까지 본 회차 입력", exact: true }).count(), 0, "The actual released-episode mode has radios, not a direct input");
  assert.equal(row.manual_watched_episode_number, null); assert.deepEqual(f.patches, []); assert.equal(f.adds.length, 1);
  for (const original of f.originalRows) assert.deepEqual(f.rows.find(item => item.id === original.id), original);
  report.afterSelection = { afterSpace, afterPointer, text: await progress.innerText(), stored: row.manual_watched_episode_number };
  report.reproducedReleasedEpisodeSelectionClampedToZero = true; await assertNoOverflow(p);
}, { searchMode: "season" });

const button = (page, name) => page.getByRole("button", { name, exact: true });
const progressCard = page => page.getByText("시청 진행", { exact: true }).locator("../..");
function assertOriginals(f) { for (const old of f.originalRows) assert.deepEqual(f.rows.find(row => row.id === old.id), old, "All original full seed rows remain unchanged"); }
async function registerAndOpen(f) {
  const target = catalogue[1], p = f.page; await search(f, "합성 방영 초기 드라마");
  await tap(titleButton(p, target, "보고 싶음"));
  await eventually(() => f.adds.length === 1 && f.rows.some(row => row.content_id === target.contentId && row.season_number === 1), "The actual search action must create one exact season record");
  const row = f.rows.find(item => item.content_id === target.contentId && item.season_number === 1);
  assert.equal(f.adds[0].body.api_source, "tmdb"); assert.equal(f.adds[0].body.external_id, target.external_id); assert.equal(f.adds[0].body.media_type, "tv"); assert.equal(f.adds[0].body.season_number, 1);
  assert.equal(row.user_id, userA.id); assert.equal(row.status, "wishlist"); assert.equal(row.manual_watched_episode_number, null);
  await tap(titleButton(p, target, "상세 보기"));
  await p.waitForURL(url => url.pathname.startsWith("/content/") && url.searchParams.get("season") === "1");
  await button(p, "보고 싶음").waitFor(); await eventually(() => button(p, "보고 싶음").getAttribute("aria-pressed").then(value => value === "true"), "The registered exact season is resolved");
  assert.equal(await button(p, "완료").getAttribute("aria-pressed"), "false"); assertOriginals(f); return row;
}
async function chooseAndSaveFirst(f, row) {
  const p = f.page, first = p.getByRole("radio", { name: "1화까지 봄", exact: true }); await first.waitFor();
  await first.focus(); await p.keyboard.press("Space"); assert.equal(await first.getAttribute("aria-checked"), "true");
  const card = progressCard(p); await card.getByText("1 / 공개 1화", { exact: true }).waitFor();
  await tap(card.getByRole("button", { name: "저장", exact: true }));
  await eventually(() => f.patches.length === 1 && row.manual_watched_episode_number === 1, "Only explicit save persists episode one");
  assert.equal(f.patches[0].id, row.id); assert.equal(f.patches[0].body.manual_watched_season_number, 1); assert.equal(f.patches[0].body.manual_watched_episode_number, 1);
  await card.getByText("직접 설정함", { exact: true }).waitFor(); assert.equal(row.status, "wishlist"); assertOriginals(f);
}
async function reloadExpect(f, summary, selectedOne) {
  const before = f.reads.length; await f.page.reload(); const card = progressCard(f.page); await card.getByText(summary, { exact: true }).waitFor();
  const first = f.page.getByRole("radio", { name: "1화까지 봄", exact: true }); await first.waitFor();
  assert.equal(await first.getAttribute("aria-checked"), selectedOne ? "true" : "false");
  assert.ok(f.reads.slice(before).some(read => read.method === "GET" && read.path.endsWith("/seasons")), "Reload reads actual fixture season metadata");
  assert.ok(f.reads.slice(before).some(read => read.method === "GET" && read.path.endsWith("/user_library_items")), "Reload re-reads authenticated library state"); assertOriginals(f); return card;
}
async function openLibraryScope(f, row, expectedSummary) {
  const p = f.page, target = catalogue[1]; await tap(p.getByRole("button", { name: /목록으로$/ })); await p.waitForURL(url => url.pathname === "/library");
  const fixtureItems = f.rows.filter(item => item.user_id === row.user_id).map(item => ({
    ...item.contents, library_item_id: item.id, season_number: item.season_number
  }));
  const cardItem = withLibraryRegistrationLabels(fixtureItems).find(item => item.library_item_id === row.id);
  assert.ok(cardItem);
  const name = createLibraryCardDisplay({
    ...cardItem,
    title_primary: createLibraryDisplayTitle(cardItem, null)
  }).accessibilityTitle + " 상세 보기";
  const card = p.getByRole("button", { name, exact: true }).filter({ hasText: target.title_primary }).first(); await card.waitFor(); await tap(card);
  await p.waitForURL(url => url.pathname === "/content/" + row.content_id && url.searchParams.get("libraryItemId") === row.id && url.searchParams.get("season") === String(row.season_number));
  await progressCard(p).getByText(expectedSummary, { exact: true }).waitFor(); assertOriginals(f);
}
if (mode === "candidate") {
  for (const width of [320, 390, 1440]) runCase("zero total released episode can be saved and survives metadata growth", width, async (f, report) => {
    const row = await registerAndOpen(f); const card = progressCard(f.page); await card.getByText("0 / 공개 1화", { exact: true }).waitFor();
    assert.equal(await f.page.getByRole("radio", { name: "1화까지 봄", exact: true }).getAttribute("aria-checked"), "false");
    await chooseAndSaveFirst(f, row); await reloadExpect(f, "1 / 공개 1화", true);
    assert.ok((await progressCard(f.page).innerText()).includes("총 화수 미정")); const writes = f.patches.length;
    f.setTargetMetadata(4, [1]); await reloadExpect(f, "1 / 4화", true);
    assert.equal(row.manual_watched_episode_number, 1); assert.equal(row.manual_watched_season_number, 1); assert.equal(row.status, "wishlist"); assert.equal(f.patches.length, writes);
    await openLibraryScope(f, row, "1 / 4화"); assert.equal(f.adds.length, 1); assert.equal(f.patches.length, 1); await assertNoOverflow(f.page);
    assert.deepEqual(f.metadataHistory.map(item => item.published), [[1], [1]]);
    assert.deepEqual(f.metadataHistory[0].episodeIds, f.metadataHistory[1].episodeIds, "A confirmed total does not create future episode IDs");
    report.exactProgressSurvivedUnknownThenKnownMetadata = { id: row.id, season: row.season_number, saved: row.manual_watched_episode_number };
  }, { searchMode: "season" });
  runCase("unreleased unknown total stays unwatched until first publication and explicit save", 390, async (f, report) => {
    const row = await registerAndOpen(f), p = f.page; const field = p.getByRole("textbox", { name: "여기까지 본 회차 입력", exact: true }); await field.waitFor();
    assert.equal(await field.inputValue(), "0"); await progressCard(p).getByText("0화까지 시청", { exact: true }).waitFor();
    assert.equal(await p.getByRole("radio", { name: "1화까지 봄", exact: true }).count(), 0); assert.equal(f.patches.length, 0);
    f.setTargetMetadata(null, [1]); await reloadExpect(f, "0 / 공개 1화", false); assert.equal(row.manual_watched_episode_number, null); assert.equal(f.patches.length, 0);
    await chooseAndSaveFirst(f, row); await reloadExpect(f, "1 / 공개 1화", true); assert.ok((await progressCard(p).innerText()).includes("총 화수 미정"));
    await openLibraryScope(f, row, "1 / 공개 1화"); assert.equal(f.adds.length, 1); assert.equal(f.patches.length, 1); assertOriginals(f); await assertNoOverflow(p); report.publicationAloneDidNotSave = true;
  }, { searchMode: "season", initialTotal: null, initialPublished: [] });
  runCase("known one episode remains unwatched after growth while another season retains its progress", 390, async (f, report) => {
    const row = await registerAndOpen(f), p = f.page; await progressCard(p).getByText("0 / 1화", { exact: true }).waitFor();
    assert.equal(await button(p, "완료").getAttribute("aria-pressed"), "false"); assert.equal(row.manual_watched_episode_number, null);
    f.setTargetMetadata(4, [1]); await reloadExpect(f, "0 / 4화", false); assert.equal(row.manual_watched_episode_number, null); assert.equal(row.status, "wishlist"); assert.equal(f.patches.length, 0);
    await openLibraryScope(f, row, "0 / 4화"); const other = f.rows.find(item => item.content_id === catalogue[1].contentId && item.season_number === 2); assert.ok(other);
    await openLibraryScope(f, other, "2 / 4화"); assert.equal(other.manual_watched_episode_number, 2); assert.equal(other.manual_watched_season_number, 2);
    await p.reload(); await progressCard(p).getByText("2 / 4화", { exact: true }).waitFor(); assert.equal(f.adds.length, 1); assert.equal(f.patches.length, 0); assertOriginals(f); await assertNoOverflow(p);
    report.unwatchedAndOtherSeasonPreserved = true;
  }, { searchMode: "season", initialTotal: 1, sameWorkSeed: true });
}
