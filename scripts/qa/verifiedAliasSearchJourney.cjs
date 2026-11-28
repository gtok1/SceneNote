// SCN118: actual search Edge handler + synthetic providers, exercised through the real web UI.
// This does not validate Deno, real provider responses, Supabase Auth/JWT, PostgREST or RLS.
// Headless only, ephemeral loopback port, no screenshots/video/trace/OS input or external requests.
/* global __dirname */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { createHash } = require("node:crypto");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const { createSearchHarness, catalogue, shows, unrelated } = require("./verifiedAliasSearchHarness.cjs");

assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set a synthetic SCENENOTE_UI_WEB_ROOT");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const edgeEntry = path.resolve(process.env.SCENENOTE_ALIAS_EDGE_ENTRY || path.join(__dirname, "../../supabase/functions/search-content/index.ts"));
const routeConfigPath = path.resolve(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.join(__dirname, "../../vercel.json"));
const routeConfig = JSON.parse(fs.readFileSync(routeConfigPath, "utf8"));
const manualRewrite = routeConfig.rewrites.find(rule => rule.source.startsWith("/library/manual/:id("));
assert.ok(manualRewrite && manualRewrite.destination === "/library/manual/[id]");
const manualPattern = manualRewrite.source.match(/^\/library\/manual\/:id\(([^()]+)\)$/);
assert.ok(manualPattern);
const manualRoute = new RegExp("^library/manual/(?:" + manualPattern[1] + ")$");
assert.equal(manualRoute.test("library/manual/new"), false);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-alias118-ui-")));
const api = "https://fixture.invalid";
const reports = [];
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1440, height: 900 }];
let server, browser, base;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
  assert.ok(fs.existsSync(path.join(webRoot, "index.html")), "Synthetic web export required");
  fs.mkdirSync(artifacts, { recursive: true });
  server = http.createServer((request, response) => {
    if (!["GET", "HEAD"].includes(request.method)) { response.writeHead(405).end(); return; }
    let relative;
    try { relative = decodeURIComponent(new URL(request.url, base).pathname).replace(/^\/+/, ""); }
    catch { response.writeHead(400).end(); return; }
    const dynamic = manualRoute.test(relative) ? manualRewrite.destination.slice(1) : relative.replace(/^(content|pins|people)\/[^/]+/, "$1/[id]");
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
  fs.writeFileSync(path.join(artifacts, "verified-alias118-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close();
  if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const uuid = (kind, n) => kind + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const user = { id: uuid("1", 118001), email: "verified-alias118@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "synthetic-alias118", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const metadata = [
  ...catalogue.map(item => ({ external_source: "anilist", external_id: String(item.id), content_type: "anime", title_primary: item.title.english || item.title.romaji, title_original: item.title.native, poster_url: null, overview: item.description, air_year: item.startDate.year, air_date: [item.startDate.year, String(item.startDate.month).padStart(2, "0"), String(item.startDate.day).padStart(2, "0")].join("-"), end_date: null, has_seasons: true, episode_count: item.episodes, anime_format: item.format, genres: item.genres, cast: [], crew: [] })),
  ...shows.map(item => ({ external_source: "tvmaze", external_id: String(item.id), content_type: "other", title_primary: item.name, title_original: null, poster_url: null, overview: item.summary, air_year: Number(item.premiered.slice(0, 4)), air_date: item.premiered, end_date: null, has_seasons: true, episode_count: null, genres: item.genres, cast: [], crew: [] })),
  ...unrelated.map(item => ({ external_source: "tmdb", external_id: String(item.id), content_type: "kdrama", title_primary: item.name, title_original: item.original_name, poster_url: null, overview: item.overview, air_year: Number(item.first_air_date.slice(0, 4)), air_date: item.first_air_date, end_date: null, has_seasons: true, episode_count: null, genres: [], cast: [], crew: [] }))
].map((item, index) => ({ ...item, contentId: uuid("2", 118001 + index) }));
const tank = metadata.find(item => item.external_source === "anilist" && item.external_id === "209499");
const button = (page, name) => page.getByRole("button", { name, exact: true });
const textbox = (page, name) => page.getByRole("textbox", { name, exact: true });
const quoted = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const titleButton = (page, title, ending = "상세 보기") => page.getByRole("button", { name: new RegExp("^" + quoted(title) + ".*" + ending + "$") });
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function eventually(predicate, message, timeoutMs = 10000) { const until = Date.now() + timeoutMs; while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); } assert.fail(message); }
async function assertNoOverflow(page) { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "No horizontal clipping"); }
async function assertTarget(locator) { await locator.scrollIntoViewIfNeeded(); const box = await locator.boundingBox(); assert.ok(box && box.width >= 44 && box.height >= 44, "A visible 44px target is required"); }

async function fixture(profile, options = {}) {
  const h = await createSearchHarness({ entryPath: edgeEntry, phase2: Boolean(options.phase2) });
  if (options.tmdbFail) h.setProviderMode("tmdb", "503");
  if (options.mangaLookup) { h.setSearchMode("anilist", "empty"); h.setLookupMode("anilist:209499", "manga"); }
  if (options.emptySources) { h.setSearchMode("tmdb", "empty"); h.setSearchMode("anilist", "empty"); }
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500, isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const reads = [], adds = [], rows = [], libraryPatches = [], privateRows = [], privateCreates = [], privatePatches = [], searchReplies = [], errors = [], blocked = [], pageErrors = [], hydration = [], dialogs = [], searchGates = [];
  const heldQueries = new Set(options.heldQueries || []);
  await context.addInitScript(value => { localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); }, session);
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname, method = request.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,PATCH,HEAD,OPTIONS", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const fulfill = (data, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(data) });
    const single = (request.headers().accept || "").includes("pgrst.object");
    const shape = data => { const limit = url.searchParams.get("limit"); const result = limit === null ? data : data.slice(0, Number(limit)); return single ? result[0] ?? null : result; };
    const equal = key => url.searchParams.get(key)?.replace(/^eq\./, "");
    try {
      const body = ["POST", "PATCH"].includes(method) && request.postData() ? request.postDataJSON() : undefined;
      reads.push({ path: pathname, method, query: url.search, ...(body === undefined ? {} : { body }) });
      if (pathname === "/auth/v1/user") return fulfill(user);
      if (pathname.endsWith("/profiles")) { assert.ok(["GET", "HEAD"].includes(method)); return fulfill(shape([{ id: user.id, search_filters: {}, subscribed_ott_ids: [] }])); }
      if (pathname === "/functions/v1/search-content") {
        assert.equal(method, "POST");
        // Never substitute a fixed result array: execute the real Edge handler and adapters.
        const result = await h.search(body.query, body);
        const entry = { query: body.query, request: body, status: result.status, body: result.body, held: heldQueries.has(body.query), delivered: false };
        searchReplies.push(entry);
        if (entry.held) await new Promise(resolve => searchGates.push({ query: body.query, resolve }));
        await fulfill(result.body, result.status); entry.delivered = true; return;
      }
      if (pathname === "/functions/v1/get-content-detail") {
        assert.equal(method, "POST");
        const found = metadata.find(item => item.external_source === body.api_source && item.external_id === body.external_id && (item.external_source !== "tmdb" || body.media_type === "tv"));
        assert.ok(found, "Only known synthetic public identities may be inspected");
        return fulfill({ content: { ...found, ...(rows.some(row => row.content_id === found.contentId) ? { content_id: found.contentId } : {}) }, seasons: [], from_db: false });
      }
      if (pathname === "/functions/v1/add-to-library") {
        assert.equal(method, "POST");
        const found = metadata.find(item => item.external_source === body.api_source && item.external_id === body.external_id && (item.external_source !== "tmdb" || body.media_type === "tv"));
        assert.ok(found, "A registration must identify a known provider work");
        assert.ok(searchReplies.some(reply => reply.body.results?.some(result => result.external_source === found.external_source && result.external_id === found.external_id)), "The registered identity must have come from the actual handler result");
        assert.equal(body.season_number, undefined, "This fixture has no confirmed season records to fabricate");
        adds.push({ body, content_id: found.contentId });
        let row = rows.find(item => item.content_id === found.contentId);
        if (!row) { row = { id: uuid("3", 118001 + rows.length), user_id: user.id, content_id: found.contentId, season_number: null, status: body.watch_status, status_flags: body.watch_statuses, watch_count: 0, added_at: "2026-01-01", updated_at: "2026-01-01", first_watched_at: null, last_watched_at: null, manual_watched_season_number: null, manual_watched_episode_number: null, manual_progress_updated_at: null, contents: { ...found, id: found.contentId, source_api: found.external_source, source_id: found.external_id, source_media_type: found.external_source === "tmdb" ? "tv" : "", content_genres: [] } }; rows.push(row); }
        return fulfill({ library_item_id: row.id, content_id: row.content_id, status: row.status, statuses: row.status_flags, watch_count: row.watch_count });
      }
      if (pathname === "/rest/v1/user_library_items") {
        const scoped = rows.filter(row => (!equal("user_id") || row.user_id === equal("user_id")) && (!equal("id") || row.id === equal("id")) && (!equal("content_id") || row.content_id === equal("content_id")));
        if (method === "PATCH") {
          assert.equal(scoped.length, 1); assert.equal(scoped[0].user_id, user.id);
          assert.deepEqual(Object.keys(body).sort(), ["manual_progress_updated_at", "manual_watched_episode_number", "manual_watched_season_number"]);
          assert.equal(body.manual_watched_season_number, null, "No confirmed season exists in this public fixture");
          assert.ok(Number.isInteger(body.manual_watched_episode_number) && body.manual_watched_episode_number >= 0 && body.manual_watched_episode_number <= 9999);
          libraryPatches.push({ id: scoped[0].id, content_id: scoped[0].content_id, actor: user.id, body }); Object.assign(scoped[0], body); return fulfill(scoped.map(row => ({ id: row.id })));
        }
        assert.ok(["GET", "HEAD"].includes(method)); return fulfill(shape(scoped));
      }
      if (pathname === "/rest/v1/rpc/create_user_manual_content") {
        assert.equal(method, "POST"); assert.deepEqual(Object.keys(body).sort(), ["p_category", "p_edition", "p_expected_owner", "p_title"]);
        assert.ok(["anime", "drama"].includes(body.p_category)); assert.ok(typeof body.p_title === "string" && body.p_title.trim());
        privateCreates.push({ actor: user.id, body });
        if (body.p_expected_owner !== user.id) return fulfill({ message: "synthetic expected-owner mismatch" }, 403);
        const key = value => value.trim().replace(/\s+/g, " ").toLowerCase();
        let row = privateRows.find(item => item.user_id === user.id && item.category === body.p_category && key(item.title) === key(body.p_title) && key(item.edition) === key(body.p_edition));
        if (!row) { row = { id: uuid("7", 118001 + privateRows.length), user_id: user.id, title: body.p_title.trim(), category: body.p_category, edition: body.p_edition.trim(), status: "wishlist", watched_episode_count: null, created_at: "2026-11-27T12:00:00.000Z", updated_at: "2026-11-27T12:00:00.000Z" }; privateRows.push(row); }
        return fulfill(row.id);
      }
      if (pathname === "/rest/v1/user_manual_contents") {
        assert.equal(equal("user_id"), user.id, "Private requests must explicitly include the signed-in account");
        const scoped = privateRows.filter(row => row.user_id === user.id && (!equal("id") || row.id === equal("id")));
        if (method === "PATCH") {
          assert.equal(scoped.length, 1); assert.deepEqual(Object.keys(body).sort(), ["status", "watched_episode_count"]); assert.ok(["wishlist", "watching", "completed", "dropped"].includes(body.status));
          assert.ok(body.watched_episode_count === null || Number.isInteger(body.watched_episode_count) && body.watched_episode_count >= 0 && body.watched_episode_count <= 9999);
          privatePatches.push({ actor: user.id, id: scoped[0].id, body }); Object.assign(scoped[0], body); return fulfill(shape(scoped));
        }
        assert.ok(["GET", "HEAD"].includes(method)); return fulfill(shape(scoped));
      }
      if (pathname === "/functions/v1/get-watch-providers") {
        assert.equal(method, "POST"); assert.ok(metadata.some(item => item.external_source === body.api_source && item.external_id === body.external_id));
        return fulfill({ lookup_version: 2, requested_season_number: body.season_number ?? null, provider_scope: "season", external_source: body.api_source, external_id: body.external_id, region: "KR", providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-11-27T12:00:00.000Z" });
      }
      if (pathname === "/rest/v1/contents") { assert.ok(["GET", "HEAD"].includes(method)); return fulfill(shape(metadata.filter(item => item.contentId === equal("id")).map(item => ({ ...item, id: item.contentId, source_api: item.external_source, source_id: item.external_id })))); }
      if (pathname === "/functions/v1/search-person-content") { assert.equal(method, "POST"); return fulfill({ people: [], results: [], failedSources: [], query: body.query }); }
      if (["search-people", "personalized-recommendations", "popular-recommendations", "similar-content"].some(name => pathname === "/functions/v1/" + name)) { assert.equal(method, "POST"); return fulfill({ results: [], items: [], recommendations: [], total: 0, failedSources: [], failed_sources: [], has_more: false, hasNextPage: false }); }
      assert.ok(!pathname.includes("/functions/") && !pathname.includes("/rpc/"), "Unexpected function: " + pathname);
      assert.ok(["GET", "HEAD"].includes(method), "Unexpected write: " + pathname);
      return fulfill(single ? null : []);
    } catch (error) { errors.push({ pathname, method, message: error.message }); return route.abort(); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(10000);
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("dialog", async dialog => { dialogs.push({ type: dialog.type(), message: dialog.message() }); await dialog.dismiss(); });
  page.on("console", message => { if (["warning", "error"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  return { h, context, page, reads, adds, rows, libraryPatches, privateRows, privateCreates, privatePatches, searchReplies, errors, blocked, pageErrors, hydration, dialogs,
    releaseSearch(query) { heldQueries.delete(query); for (const gate of searchGates.filter(item => item.query === query)) gate.resolve(); for (let i = searchGates.length - 1; i >= 0; i--) if (searchGates[i].query === query) searchGates.splice(i, 1); },
    async close() { for (const gate of searchGates.splice(0)) gate.resolve(); await context.close(); h.close(); }
  };
}

function runCase(name, width, run, options = {}) {
  test("118 " + name + " " + width, { timeout: 60000 }, async () => {
    const profile = profiles.find(item => item.width === width), report = { name, ...profile, passed: false, guiOrCaptureUsed: false, operatingRequests: 0, syntheticPhase2Enabled: Boolean(options.phase2), actualHandlerEntry: edgeEntry, entrySha256: createHash("sha256").update(fs.readFileSync(edgeEntry)).digest("hex"), routeConfig: routeConfigPath }; let f;
    try {
      f = await fixture(profile, options); await run(f, report);
      assert.deepEqual(f.errors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); assert.deepEqual(f.dialogs, []); assert.deepEqual(f.h.unexpectedRequests, []);
      if (!options.phase2) assert.equal(f.h.fetchCalls.some(call => ["tvmaze", "kitsu"].includes(call.source)), false, "Phase 2 sources must remain disabled by default");
      report.passed = true;
    } catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3500) : "" }; throw error; }
    finally {
      if (f) Object.assign(report, { reads: f.reads, adds: f.adds, rows: f.rows.map(row => ({ id: row.id, user_id: row.user_id, content_id: row.content_id, source: row.contents.source_api, external_id: row.contents.source_id, title: row.contents.title_primary, year: row.contents.air_year, manual_watched_episode_number: row.manual_watched_episode_number, manual_watched_season_number: row.manual_watched_season_number })), libraryPatches: f.libraryPatches, privateRows: f.privateRows, privateCreates: f.privateCreates, privatePatches: f.privatePatches, searchReplies: f.searchReplies, providerCalls: f.h.fetchCalls, cacheReads: f.h.cacheReads, cacheWrites: f.h.cacheWrites, providerUnexpectedRequests: f.h.unexpectedRequests, handlerScope: f.h.scope, fixtureErrors: f.errors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs });
      reports.push(report); fs.writeFileSync(path.join(artifacts, "verified-alias118-report.json"), JSON.stringify(reports, null, 2)); await f?.close();
    }
  });
}
async function openSearch(f) { await f.page.goto(base + "/search"); await textbox(f.page, "콘텐츠 검색어").waitFor(); await f.page.waitForFunction(() => { const input = document.querySelector('input[aria-label="콘텐츠 검색어"]'); return input && !input.readOnly; }); }
async function search(f, query) { const beforeCount = f.searchReplies.length; const field = textbox(f.page, "콘텐츠 검색어"); await field.fill(query); await field.press("Enter"); await eventually(() => f.searchReplies.slice(beforeCount).some(reply => reply.query === query), "The actual handler must answer the new keyword"); await settle(f.page); }
async function detailNames(page) { return page.getByRole("button", { name: / 상세 보기$/ }).evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-label"))); }
const responseFor = (f, query) => f.searchReplies.filter(reply => reply.query === query).at(-1);
const exactRows = (reply, id) => (reply?.body.results || []).filter(result => result.external_source === "anilist" && result.external_id === id);

for (const width of [320, 390, 768, 1440]) {
  runCase("Korean verified anime ranks before unrelated newer work and registers one exact identity", width, async (f, report) => {
    const p = f.page, query = width === 390 || width === 1440 ? "탱크 체어" : "탱크체어";
    await openSearch(f); await search(f, query); const target = titleButton(p, tank.title_primary); await target.waitFor();
    await titleButton(p, unrelated[0].name).waitFor();
    const names = await detailNames(p); assert.ok(names[0].startsWith(tank.title_primary), "A title match must rank ahead of the unrelated 2028 card");
    const result = exactRows(responseFor(f, query), "209499"); assert.equal(result.length, 1); assert.equal(result[0].content_type, "anime"); assert.equal(result[0].anime_format, "TV"); assert.equal(result[0].air_year, 2026);
    assert.ok(f.h.fetchCalls.some(call => call.source === "anilist" && call.lookup && call.body?.variables?.id === 209499), "The missing Korean title must trigger the verified ID lookup in the real handler");
    await assertTarget(button(p, "직접 등록")); await assertNoOverflow(p);
    const add = titleButton(p, tank.title_primary, "보고 싶음"); await add.focus(); await p.keyboard.press("Enter");
    await eventually(() => f.adds.length === 1 && f.rows.length === 1, "One explicit add must complete");
    assert.equal(f.adds[0].body.api_source, "anilist"); assert.equal(f.adds[0].body.external_id, "209499"); assert.equal(f.rows[0].contents.content_type, "anime");
    await eventually(() => add.isDisabled(), "The registered exact work must be marked added"); assert.equal(f.adds.length, 1); await assertNoOverflow(p);
    report.verifiedAnime209499RegisteredOnce = true; report.renderedDetailOrder = names;
  });
}

runCase("English and original title variants keep the same anime identity", 390, async f => {
  await openSearch(f);
  for (const query of ["TankChair", "TANK CHAIR-戦車椅子-"]) {
    await search(f, query); await titleButton(f.page, tank.title_primary).waitFor();
    assert.equal(exactRows(responseFor(f, query), "209499").length, 1); assert.equal(exactRows(responseFor(f, query), "157808").length, 0);
    const names = await detailNames(f.page); assert.ok(names[0].startsWith(tank.title_primary));
  }
  assert.deepEqual(f.adds, []);
});

runCase("same name old and new Rayearth remain two release identities", 390, async (f, report) => {
  const query = "Magic Knight Rayearth"; await openSearch(f); await search(f, query);
  await titleButton(f.page, "Magic Knight Rayearth (2026)").waitFor();
  await f.page.getByRole("button", { name: "Magic Knight Rayearth 상세 보기", exact: true }).waitFor();
  const reply = responseFor(f, query), old = exactRows(reply, "435"), fresh = exactRows(reply, "178868");
  assert.equal(old.length, 1); assert.equal(fresh.length, 1); assert.equal(old[0].air_year, 1994); assert.equal(fresh[0].air_year, 2026); assert.equal(old[0].anime_format, "TV"); assert.equal(fresh[0].anime_format, "TV");
  assert.notEqual(old[0].external_id, fresh[0].external_id); assert.equal(exactRows(reply, "157808").length, 0);
  report.distinctReleaseIds = [old[0].external_id, fresh[0].external_id]; await assertNoOverflow(f.page); assert.deepEqual(f.adds, []);
});

runCase("partial provider failure retains accurate anime and both fallback entry points", 390, async f => {
  const query = "탱크체어"; await openSearch(f); await search(f, query); await titleButton(f.page, tank.title_primary).waitFor();
  const reply = responseFor(f, query); assert.equal(reply.status, 200); assert.equal(exactRows(reply, "209499").length, 1); assert.ok(reply.body.partial || reply.body.failedSources?.includes("tmdb"));
  await f.page.getByText("일부 검색 결과를 불러오지 못했어요. 빠진 결과가 있을 수 있어요.", { exact: true }).waitFor();
  await button(f.page, "작품 주소로 찾기").waitFor(); await button(f.page, "직접 등록").waitFor(); assert.deepEqual(f.adds, []);
}, { tmdbFail: true });

runCase("a manga lookup cannot masquerade as the verified TV anime", 390, async f => {
  const query = "탱크체어"; await openSearch(f); await search(f, query);
  await titleButton(f.page, unrelated[0].name).waitFor(); const reply = responseFor(f, query);
  assert.equal(exactRows(reply, "209499").length, 0); assert.equal(exactRows(reply, "157808").length, 0); assert.equal(await titleButton(f.page, tank.title_primary).count(), 0);
  assert.ok(reply.body.partial || reply.body.failedSources?.includes("anilist")); await button(f.page, "작품 주소로 찾기").waitFor(); await button(f.page, "직접 등록").waitFor(); assert.deepEqual(f.adds, []);
}, { mangaLookup: true });

runCase("a late old query never replaces the newer query or its release identities", 390, async f => {
  const oldQuery = "탱크체어", newQuery = "Magic Knight Rayearth"; await openSearch(f); await search(f, oldQuery);
  assert.equal(responseFor(f, oldQuery).held, true); await search(f, newQuery);
  await titleButton(f.page, "Magic Knight Rayearth (2026)").waitFor(); f.releaseSearch(oldQuery);
  await eventually(() => responseFor(f, oldQuery).delivered, "The delayed old response must be released"); await settle(f.page);
  assert.equal(await textbox(f.page, "콘텐츠 검색어").inputValue(), newQuery); assert.equal(await titleButton(f.page, tank.title_primary).count(), 0);
  assert.equal(exactRows(responseFor(f, newQuery), "435").length, 1); assert.equal(exactRows(responseFor(f, newQuery), "178868").length, 1); assert.deepEqual(f.adds, []);
}, { heldQueries: ["탱크체어"] });

runCase("unknown title still permits provider address lookup and manual entry cancellation", 390, async f => {
  await openSearch(f); await search(f, "제공처에 없는 합성 신작"); await titleButton(f.page, unrelated[0].name).waitFor();
  await tap(button(f.page, "작품 주소로 찾기")); await textbox(f.page, "작품 주소").fill("https://anilist.co/anime/209499/"); await tap(button(f.page, "주소 확인"));
  const panel = f.page.getByText("주소에서 확인한 작품", { exact: true }).locator("..");
  await panel.getByRole("button", { name: /^TANK CHAIR.*상세 보기$/ }).waitFor();
  await tap(button(f.page, "직접 등록")); await f.page.waitForURL(url => url.pathname === "/library/manual/new"); await textbox(f.page, "작품 제목").waitFor();
  assert.equal(await textbox(f.page, "작품 제목").inputValue(), ""); await assertNoOverflow(f.page); await tap(button(f.page, "취소"));
  await textbox(f.page, "콘텐츠 검색어").waitFor(); await button(f.page, "직접 등록").waitFor(); assert.deepEqual(f.adds, []);
  assert.equal(f.reads.some(read => read.method === "POST" && read.path.includes("/rpc/")), false, "Entry and cancellation must not create a private work");
});

runCase("disabled phase two does not silently call TVmaze for a Korean drama alias", 390, async f => {
  const query = "100일의거짓말"; await openSearch(f); await search(f, query); await titleButton(f.page, unrelated[0].name).waitFor();
  const reply = responseFor(f, query);
  assert.equal(reply.body.results.some(item => item.external_source === "tvmaze"), false);
  assert.equal(f.h.fetchCalls.some(call => call.source === "tvmaze"), false);
  await button(f.page, "직접 등록").waitFor(); await button(f.page, "작품 주소로 찾기").waitFor(); assert.deepEqual(f.adds, []);
});

runCase("explicit synthetic phase two registers Korean and Japanese drama identities without relabeling", 390, async (f, report) => {
  await openSearch(f);
  for (const [query, id] of [["100일의거짓말", "90249"], ["kiDnap GAME", "93090"]]) {
    await search(f, query); const found = metadata.find(item => item.external_source === "tvmaze" && item.external_id === id);
    await titleButton(f.page, found.title_primary).waitFor();
    const results = responseFor(f, query).body.results.filter(item => item.external_source === "tvmaze" && item.external_id === id);
    assert.equal(results.length, 1); assert.equal(results[0].content_type, "other", "The existing provider category must not be guessed from language");
    await tap(titleButton(f.page, found.title_primary, "보고 싶음"));
    await eventually(() => f.rows.some(row => row.contents.source_api === "tvmaze" && row.contents.source_id === id), "The explicit drama selection must register its exact ID");
    assert.equal(f.rows.find(row => row.contents.source_id === id).contents.content_type, "other");
  }
  assert.equal(f.adds.length, 2); assert.deepEqual(f.adds.map(add => ({ source: add.body.api_source, id: add.body.external_id, media: add.body.media_type })), [{ source: "tvmaze", id: "90249", media: "tv" }, { source: "tvmaze", id: "93090", media: "tv" }]);
  report.phase2WasSyntheticOptInOnly = true; report.operatingPhase2FlagVerified = false; await assertNoOverflow(f.page);
}, { phase2: true });

runCase("integrated Korean alias registration records an unscoped manual episode and reloads", 390, async (f, report) => {
  const p = f.page; await openSearch(f); await search(f, "탱크체어"); await titleButton(p, tank.title_primary).waitFor();
  await tap(titleButton(p, tank.title_primary, "보고 싶음")); await eventually(() => f.rows.length === 1, "The exact anime must register before entering the library");
  const row = f.rows[0]; assert.equal(row.contents.source_api, "anilist"); assert.equal(row.contents.source_id, "209499"); assert.equal(row.contents.episode_count, null); assert.equal(row.season_number, null);
  await p.goto(base + "/library"); await titleButton(p, tank.title_primary).last().waitFor(); await tap(titleButton(p, tank.title_primary).last());
  await p.waitForURL(url => url.pathname === "/content/" + row.content_id);
  const field = textbox(p, "여기까지 본 회차 입력"); await field.waitFor(); await field.fill("2");
  const progress = p.getByText("시청 진행", { exact: true }).locator("../.."); await tap(progress.getByRole("button", { name: "저장", exact: true }));
  await eventually(() => f.libraryPatches.length === 1 && row.manual_watched_episode_number === 2, "One manual progress patch must persist the entered episode");
  assert.equal(f.libraryPatches[0].id, row.id); assert.equal(f.libraryPatches[0].content_id, row.content_id); assert.equal(row.manual_watched_season_number, null);
  await p.reload(); await field.waitFor(); await eventually(() => field.inputValue().then(value => value === "2"), "Refresh must restore the actual saved manual value");
  assert.equal(f.adds.length, 1); assert.equal(f.libraryPatches.length, 1); assert.deepEqual(f.privateCreates, []); assert.deepEqual(f.privatePatches, []);
  assert.equal(f.reads.some(read => ["POST", "PATCH"].includes(read.method) && ["/rest/v1/seasons", "/rest/v1/episodes", "/rest/v1/episode_progress"].includes(read.path)), false, "User-entered progress must not fabricate episode or season records");
  await assertNoOverflow(p); report.manualEpisodeTwoRestoredWithoutSeasonMetadata = true;
});

runCase("integrated old and new Rayearth registrations remain separate library rows after refresh", 1440, async (f, report) => {
  const p = f.page; await openSearch(f); await search(f, "Magic Knight Rayearth");
  for (const id of ["435", "178868"]) {
    const target = metadata.find(item => item.external_source === "anilist" && item.external_id === id);
    const add = p.getByRole("button", { name: target.title_primary + " 보고 싶음", exact: true }); await add.waitFor(); await tap(add);
    await eventually(() => f.rows.some(row => row.contents.source_id === id), "Each release must register under its own provider ID");
    await eventually(() => add.isDisabled(), "Each saved release action must settle before the next registration");
  }
  assert.equal(f.adds.length, 2); assert.deepEqual(f.adds.map(add => add.body.external_id), ["435", "178868"]); assert.equal(f.rows.length, 2);
  await p.goto(base + "/library"); await p.getByText("Magic Knight Rayearth", { exact: true }).waitFor(); await p.getByText("Magic Knight Rayearth (2026)", { exact: true }).waitFor();
  await p.reload(); await p.getByText("Magic Knight Rayearth", { exact: true }).waitFor(); await p.getByText("Magic Knight Rayearth (2026)", { exact: true }).waitFor();
  assert.notEqual(f.rows[0].id, f.rows[1].id); assert.notEqual(f.rows[0].content_id, f.rows[1].content_id);
  assert.deepEqual(f.rows.map(row => ({ source: row.contents.source_api, id: row.contents.source_id, year: row.contents.air_year })), [{ source: "anilist", id: "435", year: 1994 }, { source: "anilist", id: "178868", year: 2026 }]);
  assert.equal(f.adds.length, 2); assert.deepEqual(f.libraryPatches, []); assert.deepEqual(f.privateCreates, []); await assertNoOverflow(p); report.oldAndNewLibraryRowsReloaded = true;
});

runCase("integrated actual empty search creates a private drama and restores its recorded progress", 390, async (f, report) => {
  const p = f.page, title = "아직 제공처에 없는 합성 드라마", edition = "2027년판 합성";
  await openSearch(f); await search(f, title); assert.deepEqual(responseFor(f, title).body.results, []);
  await tap(button(p, "직접 등록")); await p.waitForURL(url => url.pathname === "/library/manual/new"); await textbox(p, "작품 제목").waitFor();
  await textbox(p, "작품 제목").fill(title); await tap(button(p, "드라마")); await textbox(p, "구분 정보 (선택)").fill(edition); await tap(button(p, "등록"));
  await p.waitForURL(url => /^\/library\/manual\/[0-9a-f-]{36}$/.test(url.pathname)); await textbox(p, "누적 시청 회차 수").waitFor();
  assert.equal(f.privateRows.length, 1); const row = f.privateRows[0]; assert.equal(row.user_id, user.id); assert.equal(row.category, "drama"); assert.equal(row.title, title); assert.equal(row.edition, edition); assert.equal(row.watched_episode_count, null);
  assert.equal(f.privateCreates.length, 1); assert.equal(f.privateCreates[0].body.p_expected_owner, user.id);
  await tap(button(p, "보는 중")); await textbox(p, "누적 시청 회차 수").fill("2"); await tap(button(p, "기록 저장"));
  await eventually(() => f.privatePatches.length === 1 && row.watched_episode_count === 2, "Only explicit private progress must be saved"); assert.equal(row.status, "watching");
  await p.reload(); await textbox(p, "누적 시청 회차 수").waitFor(); await eventually(() => textbox(p, "누적 시청 회차 수").inputValue().then(value => value === "2"), "The private progress must survive refresh");
  await p.goto(base + "/library"); await tap(button(p, "직접 등록 작품")); await textbox(p, "직접 등록 작품 검색").waitFor(); await textbox(p, "직접 등록 작품 검색").fill(title);
  await tap(p.getByRole("button", { name: title + " (" + edition + ") 기록 열기", exact: true })); await p.waitForURL(url => url.pathname === "/library/manual/" + row.id); await textbox(p, "누적 시청 회차 수").waitFor();
  assert.equal(await textbox(p, "누적 시청 회차 수").inputValue(), "2"); assert.equal(f.privateCreates.length, 1); assert.equal(f.privatePatches.length, 1); assert.equal(f.privatePatches[0].id, row.id);
  assert.deepEqual(f.adds, []); assert.deepEqual(f.rows, []); assert.deepEqual(f.libraryPatches, []);
  for (const key of ["source_api", "source_id", "external_id", "content_id", "season_number", "episode_id", "episode_count"]) assert.equal(Object.hasOwn(row, key), false, "Private registration must not fabricate " + key);
  await assertNoOverflow(p); report.privateDramaRestoredFromOwnLibrary = true; report.databaseRlsVerifiedByThisUiTest = false;
}, { emptySources: true });
