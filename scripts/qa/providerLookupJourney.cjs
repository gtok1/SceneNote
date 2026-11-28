// SCN116 provider-address recovery. Run serially on a synthetic static export only.
// Headless Chromium, loopback, no screenshots/video/trace/OS input or real services.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const base = "http://127.0.0.1:8081", api = "https://fixture.invalid";
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "A synthetic static export is required");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-provider116-")));
const reports = [];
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
  // EADDRINUSE fails; never stop a pre-existing listener or switch ports silently.
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(8081, "127.0.0.1", resolve); });
  browser = await chromium.launch({ headless: true, ...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE } : {}) });
});
after(async () => {
  fs.mkdirSync(artifacts, { recursive: true });
  fs.writeFileSync(path.join(artifacts, "provider-lookup116-report.json"), JSON.stringify(reports, null, 2));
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
  work("anilist", "209499", "TANK CHAIR", 2026, "anime", { original: "TANK CHAIR-戦車椅子-" }),
  work("tvmaze", "90249", "100 Days of Deception", 2026, "kdrama", { original: "100일의 거짓말" }),
  work("anilist", "435", "Magic Knight Rayearth", 1994),
  work("anilist", "178868", "Magic Knight Rayearth", 2026),
  work("tmdb", "991116", "합성 TV 네임스페이스", 2026, "jdrama"),
  work("tmdb", "991116", "합성 영화 네임스페이스", 2026, "movie"),
  work("anilist", "991117", "합성 발표작 날짜 미정", null),
  work("anilist", "991118", "합성 다중 시즌", 2026, "anime", { seasonNumbers: [1, 2] })
].map((item, index) => ({ ...item, contentId: uuid("2", 116001 + index), index }));
const addressOf = target => target.external_source === "anilist" ? "https://anilist.co/anime/" + target.external_id + "/fixture-slug" : target.external_source === "tvmaze" ? "https://www.tvmaze.com/shows/" + target.external_id + "/fixture-slug" : "https://www.themoviedb.org/" + (target.content_type === "movie" ? "movie" : "tv") + "/" + target.external_id + "-fixture-slug";
const unrelated = [1, 2].map(n => work("tmdb", "99200" + n, "무관한 합성 결과 " + n, 2018, "anime"));
const button = (page, name) => page.getByRole("button", { name, exact: true });
const quoted = value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const titleButton = (page, target, ending) => page.getByRole("button", { name: new RegExp("^" + quoted(target.title_primary) + ".*" + ending + "$") });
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
  let detailMode = options.detailMode ?? "normal", addMode = options.addMode ?? "normal", failDetailCount = options.failDetailOnce ? 1 : 0, searchMode = options.searchMode ?? "two";
  const details = catalogue.map(target => {
    const numbers = target.has_seasons ? target.seasonNumbers ?? (target.air_year ? [1] : []) : [];
    const seasons = numbers.map(number => ({ season_id: uuid("4", 116000 + target.index * 10 + number), season_number: number, title: null, episode_count: target.episode_count, air_year: target.air_year }));
    return { target, seasons };
  });
  const rawContent = target => ({ ...target, id: target.contentId, source_api: target.external_source, source_id: target.external_id, source_media_type: target.content_type === "movie" ? "movie" : "tv", content_genres: [] });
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
    const actor = request.headers().authorization === "Bearer synthetic-only-b" ? userB : userA;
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
      reads.push({ actor: actor.id, path: pathname, method: request.method(), ...(request.method() === "POST" ? { body: request.postDataJSON() } : {}) });
      if (pathname.endsWith("/auth/v1/user")) return fulfill(actor);
      if (pathname.endsWith("/profiles")) return fulfill(shape([{ id: actor.id, search_filters: {}, subscribed_ott_ids: [] }]));
      if (pathname.endsWith("/functions/v1/search-content")) {
        const body = request.postDataJSON();
        if (searchMode === "error") return fulfill({ message: "synthetic title search failure" }, 503);
        return fulfill({ results: searchMode === "empty" ? [] : unrelated, sources: ["tmdb"], failedSources: searchMode === "partial" ? ["anilist"] : [], partial: searchMode === "partial", page: 1, hasNextPage: false, total: searchMode === "empty" ? 0 : 2, query: body.query, normalizedQuery: body.query });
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
          const row = rows.find(row => row.id === equal("id") && row.user_id === actor.id); assert.ok(row, "A patch must stay inside its account/library item");
          const body = request.postDataJSON(); patches.push({ actor: actor.id, id: row.id, body }); Object.assign(row, body); return fulfill([{ id: row.id }]);
        }
        assert.ok(["GET", "HEAD"].includes(request.method())); return fulfill(shape(filter(rows.filter(row => row.user_id === actor.id))));
      }
      if (pathname.endsWith("/contents")) return fulfill(shape(filter(catalogue.map(rawContent))));
      if (pathname.endsWith("/seasons")) return fulfill(shape(filter(seasonRows)));
      if (pathname.endsWith("/episodes")) return fulfill(shape(filter(episodeRows)));
      if (pathname.endsWith("/functions/v1/fetch-episodes")) return fulfill({ released_episodes: [1, 2, 3, 4].map(number => ({ episode_number: number, title: "합성 회차 " + number, air_date: "2026-01-01" })), released_episodes_source: "db", released_episode_number: 4, episodes: [] });
      if (pathname.endsWith("/functions/v1/get-watch-providers")) return fulfill({ lookup_version: 2, requested_season_number: request.postDataJSON().season_number ?? null, provider_scope: "season", external_source: "anilist", external_id: "209499", region: "KR", providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-01-01" });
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
  return { context, page, rows, reads, adds, patches, errors, blocked, pageErrors, dialogs, hydration,
    setSearchMode(value) { searchMode = value; }, setDetailMode(value) { detailMode = value; }, setAddMode(value) { addMode = value; },
    releaseDetail() { for (const resolve of detailGates.splice(0)) resolve(); }, releaseAdd() { for (const resolve of addGates.splice(0)) resolve(); },
    async switchAccount() { await page.evaluate(value => { localStorage.setItem("qa116-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, sessionB); },
    async close() { for (const resolve of detailGates.splice(0)) resolve(); for (const resolve of addGates.splice(0)) resolve(); await context.close(); }
  };
}
function runCase(name, width, run, options = {}) {
  const profile = profiles.find(item => item.width === width);
  test("116 " + name + " " + width, { timeout: 60000 }, async () => {
    const report = { name, ...profile, passed: false, mockedOrigin: api, guiOrCaptureUsed: false, operatingRequests: 0 }; let f;
    try { f = await fixture(profile, options); await run(f, report); assert.deepEqual(f.errors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.dialogs, []); assert.deepEqual(f.hydration, []); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 2500) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, adds: f.adds, patches: f.patches, rows: f.rows.map(row => ({ id: row.id, content_id: row.content_id, user_id: row.user_id, season_number: row.season_number, manual_watched_episode_number: row.manual_watched_episode_number })), fixtureErrors: f.errors, blocked: f.blocked, pageErrors: f.pageErrors, dialogs: f.dialogs, hydration: f.hydration }); reports.push(report); fs.writeFileSync(path.join(artifacts, "provider-lookup116-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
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
const detailReads = f => f.reads.filter(read => read.path.endsWith("/get-content-detail") && catalogue.some(target => target.external_source === read.body?.api_source && target.external_id === read.body?.external_id));
async function assertNoOverflow(page) { assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "The page must not overflow horizontally"); }

for (const width of [320, 390, 1440]) {
  runCase("keyword with unrelated results recovers exact provider work then registers records and reloads", width, async (f, report) => {
    const target = catalogue[0], p = f.page; await search(f); await titleButton(p, unrelated[0], "상세 보기").waitFor(); await titleButton(p, unrelated[1], "상세 보기").waitFor();
    await openLookup(f); await lookup(f, target); await panel(p).getByText(target.title_original, { exact: true }).waitFor(); await assertNoOverflow(p);
    assert.equal(await p.getByRole("radio", { name: "시즌 1", exact: true }).getAttribute("aria-checked"), "true");
    await panelButton(p, target, "보고 싶음").focus(); await p.keyboard.press("Enter");
    await eventually(() => f.adds.length === 1 && f.rows.length === 1, "One explicit registration must finish");
    assert.equal(f.adds[0].body.external_id, "209499"); assert.equal(f.adds[0].body.api_source, "anilist"); assert.equal(f.adds[0].body.season_number, 1);
    await eventually(() => panelButton(p, target, "보고 싶음").isDisabled(), "The registered action must lock");
    // Open the actual library route and its newly registered card, not only cached lookup state.
    await p.goto(base + "/library"); const card = p.getByRole("button").filter({ hasText: target.title_primary }); await card.waitFor(); await tap(card);
    await p.waitForURL(url => url.pathname === "/content/" + target.contentId);
    const second = p.getByRole("radio", { name: "2화까지 봄", exact: true }); await second.waitFor(); await second.focus(); await p.keyboard.press("Space");
    const progress = p.getByText("시청 진행", { exact: true }).locator("../.."); await tap(progress.getByRole("button", { name: "저장", exact: true }));
    await eventually(() => f.patches.some(write => write.body.manual_watched_episode_number === 2), "A user-selected progress value must be persisted");
    assert.equal(f.patches.filter(write => "manual_watched_episode_number" in write.body).length, 1); assert.equal(f.patches[0].id, f.rows[0].id); assert.equal(f.patches[0].body.manual_watched_season_number, 1);
    const priorWrites = f.patches.length; await p.reload(); await second.waitFor(); await eventually(() => second.getAttribute("aria-checked").then(value => value === "true"), "Reload must restore the selected episode");
    assert.equal(f.patches.length, priorWrites); assert.equal(f.adds.length, 1); await assertNoOverflow(p); report.exactIdRegistrationAndProgressRestored = true;
  });
}
for (const searchMode of ["empty", "partial", "error"]) {
  runCase("address fallback remains available after title search " + searchMode, 390, async f => {
    await search(f); await openLookup(f); await lookup(f, catalogue[1]);
    await tap(panelButton(f.page, catalogue[1], "보고 싶음")); await eventually(() => f.rows.length === 1, "The drama must be registerable despite title-search state");
    assert.equal(f.adds.length, 1); assert.equal(f.adds[0].body.api_source, "tvmaze"); assert.equal(f.adds[0].body.external_id, "90249");
  }, { searchMode });
}
runCase("same-title old and new anime keep separate provider IDs and years", 390, async f => {
  await search(f, "마법기사 레이어스"); await openLookup(f);
  for (const target of [catalogue[2], catalogue[3]]) { await lookup(f, target); assert.ok((await panel(f.page).innerText()).includes(String(target.air_year))); await tap(panelButton(f.page, target, "보고 싶음")); await eventually(() => f.rows.some(row => row.content_id === target.contentId), "Distinct remakes must be registered separately"); }
  assert.equal(f.rows.length, 2); assert.deepEqual(f.adds.map(write => write.body.external_id), ["435", "178868"]); assert.notEqual(f.rows[0].content_id, f.rows[1].content_id);
});
runCase("TMDB equal numeric IDs preserve movie and TV namespaces", 390, async f => {
  await search(f, "합성 동번호"); await openLookup(f);
  for (const target of [catalogue[4], catalogue[5]]) { await lookup(f, target); await tap(panelButton(f.page, target, "보고 싶음")); await eventually(() => f.rows.some(row => row.content_id === target.contentId), "Both namespaces must remain registerable"); }
  assert.deepEqual(f.adds.map(write => write.body.media_type), ["tv", "movie"]); assert.equal(f.rows.length, 2);
  assert.deepEqual(detailReads(f).map(read => read.body.media_type), ["tv", "movie"]);
});
runCase("invalid foreign and manga URLs never issue metadata or registration requests", 390, async f => {
  await search(f); await openLookup(f);
  const field = f.page.getByRole("textbox", { name: "작품 주소", exact: true });
  for (const input of ["https://anilist.co/manga/157808/", "https://anilist.co.evil.invalid/anime/209499", "https://user:secret@anilist.co/anime/209499", "http://127.0.0.1:8081/content/209499", "https://www.themoviedb.org/person/123"]) {
    await field.fill(input); await tap(button(f.page, "주소 확인")); await f.page.getByText("AniList 애니, TMDB TV·영화 또는 TVmaze 작품의 https 주소를 입력해 주세요.", { exact: true }).waitFor();
  }
  assert.deepEqual(detailReads(f), []); assert.deepEqual(f.adds, []);
});
runCase("temporary metadata failure retries the same identity with explicit refresh", 390, async f => {
  await search(f); await openLookup(f); const field = f.page.getByRole("textbox", { name: "작품 주소", exact: true }); await field.fill(addressOf(catalogue[0])); await tap(button(f.page, "주소 확인"));
  await button(f.page, "주소 다시 확인").waitFor(); await lookup(f, catalogue[0], true);
  const reads = detailReads(f); assert.equal(reads.length, 2); assert.equal(reads[0].body.external_id, "209499"); assert.equal(reads[0].body.force_refresh, undefined); assert.equal(reads[1].body.force_refresh, true); assert.deepEqual(f.adds, []);
}, { failDetailOnce: true });
runCase("changing address ignores a late response for the previous work", 390, async f => {
  await search(f); await openLookup(f); const field = f.page.getByRole("textbox", { name: "작품 주소", exact: true }); await field.fill(addressOf(catalogue[0])); await tap(button(f.page, "주소 확인")); await eventually(() => detailReads(f).length === 1, "The pending request must exist");
  await field.fill(addressOf(catalogue[1])); f.setDetailMode("normal"); f.releaseDetail(); await settle(f.page);
  assert.equal(await f.page.getByText("주소에서 확인한 작품", { exact: true }).count(), 0); await lookup(f, catalogue[1]); assert.equal(await panelButton(f.page, catalogue[0], "상세 보기").count(), 0); assert.deepEqual(f.adds, []);
}, { detailMode: "hold" });
runCase("account transition discards the previous account pending lookup", 390, async f => {
  await search(f); await openLookup(f); await f.page.getByRole("textbox", { name: "작품 주소", exact: true }).fill(addressOf(catalogue[0])); await tap(button(f.page, "주소 확인")); await eventually(() => detailReads(f).length === 1, "The pending request must exist");
  await f.switchAccount(); await eventually(() => f.reads.some(read => read.actor === userB.id && read.path.endsWith("/user_library_items")), "Account B must load its own library"); f.setDetailMode("normal"); f.releaseDetail(); await settle(f.page);
  const searchInput = f.page.getByRole("textbox", { name: "콘텐츠 검색어", exact: true }); await searchInput.fill("탱크체어"); await searchInput.press("Enter");
  await openLookup(f); assert.equal(await f.page.getByRole("textbox", { name: "작품 주소", exact: true }).inputValue(), ""); assert.equal(await f.page.getByText("주소에서 확인한 작품", { exact: true }).count(), 0); assert.deepEqual(f.adds, []);
}, { detailMode: "hold" });
runCase("query replacement invalidates a pending lookup without leaking its result", 390, async f => {
  await search(f); await openLookup(f); await f.page.getByRole("textbox", { name: "작품 주소", exact: true }).fill(addressOf(catalogue[0])); await tap(button(f.page, "주소 확인")); await eventually(() => detailReads(f).length === 1, "The pending request must exist");
  await f.page.getByRole("textbox", { name: "콘텐츠 검색어", exact: true }).fill("다른 합성 검색"); f.setDetailMode("normal"); f.releaseDetail(); await settle(f.page); assert.equal(await f.page.getByText("주소에서 확인한 작품", { exact: true }).count(), 0); assert.deepEqual(f.adds, []);
}, { detailMode: "hold" });
runCase("registration lock blocks a double click and failure permits one deliberate retry", 390, async f => {
  await search(f); await openLookup(f); await lookup(f, catalogue[0]); const add = panelButton(f.page, catalogue[0], "보고 싶음"); await add.dblclick(); await eventually(() => f.adds.length === 1, "The first registration must begin"); assert.equal(await add.isDisabled(), true); assert.equal(f.rows.length, 0);
  f.releaseAdd(); await eventually(() => add.isEnabled(), "A failed registration must allow retry"); assert.equal(f.rows.length, 0); f.setAddMode("normal"); await tap(add); await eventually(() => f.rows.length === 1, "A deliberate retry must register one row"); assert.equal(f.adds.length, 2); await eventually(() => add.isDisabled(), "The registered work must lock");
}, { addMode: "hold503" });
runCase("unknown-year announced metadata remains unknown and missing IDs cannot be registered", 390, async f => {
  await search(f, "合成 발표작"); await openLookup(f); await lookup(f, catalogue[6]); assert.equal(await f.page.getByRole("radiogroup", { name: "등록할 시즌", exact: true }).count(), 0);
  await tap(panelButton(f.page, catalogue[6], "보고 싶음")); await eventually(() => f.rows.length === 1, "An identified provider work may be wishlisted before dates are known"); assert.equal(f.rows[0].contents.air_year, null); assert.equal(f.rows[0].contents.air_date, null); assert.equal(f.adds[0].body.season_number, undefined);
  await f.page.getByRole("textbox", { name: "작품 주소", exact: true }).fill("https://anilist.co/anime/999999999/"); await tap(button(f.page, "주소 확인")); await button(f.page, "주소 다시 확인").waitFor(); assert.equal(await f.page.getByText("주소에서 확인한 작품", { exact: true }).count(), 0); assert.equal(f.adds.length, 1);
});
runCase("only a user-selected supplied season is sent to registration", 390, async f => {
  await search(f, "합성 시즌"); await openLookup(f); await lookup(f, catalogue[7]); const two = f.page.getByRole("radio", { name: "시즌 2", exact: true }); await two.focus(); await f.page.keyboard.press("Enter"); assert.equal(await two.getAttribute("aria-checked"), "true");
  await tap(panelButton(f.page, catalogue[7], "보고 싶음")); await eventually(() => f.rows.length === 1, "The selected season must register"); assert.equal(f.adds[0].body.season_number, 2); assert.equal(f.rows[0].season_number, 2);
});
runCase("a response with a different provider identity is never offered for registration", 390, async f => {
  await search(f); await openLookup(f); await f.page.getByRole("textbox", { name: "작품 주소", exact: true }).fill(addressOf(catalogue[0])); await tap(button(f.page, "주소 확인")); await button(f.page, "주소 다시 확인").waitFor(); assert.equal(await f.page.getByText("주소에서 확인한 작품", { exact: true }).count(), 0); assert.deepEqual(f.adds, []);
}, { detailMode: "mismatch" });

runCase("leaving the search screen prevents a late lookup from replacing its return state", 390, async f => {
  await search(f); await openLookup(f); await f.page.getByRole("textbox", { name: "작품 주소", exact: true }).fill(addressOf(catalogue[0])); await tap(button(f.page, "주소 확인")); await eventually(() => detailReads(f).length === 1, "The pending lookup must exist");
  await tap(titleButton(f.page, unrelated[0], "상세 보기")); await f.page.waitForURL(url => url.pathname.startsWith("/content/")); f.setDetailMode("normal"); f.releaseDetail(); await settle(f.page);
  await tap(button(f.page, "뒤로")); await f.page.getByRole("textbox", { name: "콘텐츠 검색어", exact: true }).waitFor(); await settle(f.page);
  assert.equal(await f.page.getByText("주소에서 확인한 작품", { exact: true }).count(), 0); assert.deepEqual(f.adds, []);
}, { detailMode: "hold" });
runCase("late account A registration never marks the same work registered for account B", 390, async f => {
  await search(f); await openLookup(f); await lookup(f, catalogue[0]); await tap(panelButton(f.page, catalogue[0], "보고 싶음")); await eventually(() => f.adds.length === 1, "Account A registration must be pending");
  assert.equal(f.adds[0].actor, userA.id); await f.switchAccount(); await eventually(() => f.reads.some(read => read.actor === userB.id && read.path.endsWith("/user_library_items")), "Account B must load its own library");
  f.setAddMode("normal"); f.releaseAdd(); await eventually(() => f.rows.some(row => row.user_id === userA.id), "The original synthetic response must finish for A"); assert.equal(f.rows.filter(row => row.user_id === userB.id).length, 0);
  const field = f.page.getByRole("textbox", { name: "콘텐츠 검색어", exact: true }); await field.fill("탱크체어"); await field.press("Enter"); await openLookup(f); await lookup(f, catalogue[0]);
  const add = panelButton(f.page, catalogue[0], "보고 싶음"); await eventually(() => add.isEnabled(), "A's late response must not lock B's unregistered work"); await tap(add); await eventually(() => f.rows.some(row => row.user_id === userB.id), "B must be able to register its own row explicitly");
  assert.equal(f.adds.length, 2); assert.equal(f.adds[1].actor, userB.id); assert.equal(f.rows.filter(row => row.user_id === userB.id).length, 1);
}, { addMode: "hold200" });

runCase("drama address registration can be found in the library and restores its recorded progress", 390, async f => {
  const target = catalogue[1], p = f.page;
  await search(f, "100일의거짓말"); await openLookup(f); await lookup(f, target);
  await tap(panelButton(p, target, "보고 싶음"));
  await eventually(() => f.adds.length === 1 && f.rows.length === 1, "The drama registration must finish once");
  assert.equal(f.adds[0].body.api_source, "tvmaze"); assert.equal(f.adds[0].body.external_id, "90249"); assert.equal(f.adds[0].body.season_number, 1);
  await p.goto(base + "/library");
  const card = p.getByRole("button").filter({ hasText: target.title_primary }); await card.waitFor(); await tap(card);
  await p.waitForURL(url => url.pathname === "/content/" + target.contentId);
  const second = p.getByRole("radio", { name: "2화까지 봄", exact: true }); await second.waitFor();
  await second.focus(); await p.keyboard.press("Space");
  const progress = p.getByText("시청 진행", { exact: true }).locator("../..");
  await tap(progress.getByRole("button", { name: "저장", exact: true }));
  await eventually(() => f.patches.some(write => write.body.manual_watched_episode_number === 2), "The drama progress must be saved");
  assert.equal(f.patches.length, 1); assert.equal(f.patches[0].id, f.rows[0].id); assert.equal(f.patches[0].body.manual_watched_season_number, 1);
  await p.reload(); await second.waitFor();
  await eventually(() => second.getAttribute("aria-checked").then(value => value === "true"), "Reload must restore the drama progress");
  assert.equal(f.patches.length, 1); assert.equal(f.adds.length, 1); await assertNoOverflow(p);
});
