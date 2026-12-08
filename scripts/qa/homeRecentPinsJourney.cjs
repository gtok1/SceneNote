// Isolated home recent-pin UI QA. Synthetic API, headless, port0, no capture or OS input.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_HOME_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT && process.env.SCENENOTE_UI_ARTIFACTS);
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT), artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS), api = "https://fixture.invalid";
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(fn, message, timeout = 10000) { const end = Date.now() + timeout; while (Date.now() < end) { if (await fn()) return; await pause(25); } throw new Error(message); }
const visible = locator => locator.filter({ visible: true });
const button = (page, name) => visible(page.getByRole("button", { name, exact: true }));
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
let browser, server, base; const reports = [];
before(async () => {
  assert.ok(fs.existsSync(path.join(webRoot, "index.html"))); fs.mkdirSync(artifacts, { recursive: true });
  const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon" };
  server = http.createServer((req, res) => {
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    let relative; try { relative = decodeURIComponent(new URL(req.url, base).pathname).replace(/^\/+/, ""); } catch { return res.writeHead(400).end(); }
    const dynamic = relative.replace(/^(content|pins|people)\/[^/]+/, "$1/[id]");
    const file = [relative, relative + ".html", path.join(relative, "index.html"), dynamic + ".html"].map(name => path.resolve(webRoot, name)).find(name => name.startsWith(webRoot + path.sep) && fs.existsSync(name) && fs.statSync(name).isFile());
    if (!file) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" }); if (req.method === "HEAD") res.end(); else fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); }); base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, ...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE } : {}) });
});
after(async () => { fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, mode + "-summary.json"), JSON.stringify({ mode, webRoot, reports }, null, 2)); await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeAllConnections(); }); });
const uuid = n => `13600000-0000-4000-8000-${String(n).padStart(12, "0")}`, uid = uuid(1);
const user = { id: uid, email: "profile136@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const auth = { access_token: "synthetic-profile136-a", refresh_token: "synthetic-refresh", token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 7200, user };
const userB = { ...user, id: uuid(2), email: "profile136-b@example.invalid" };
const session = actor => ({ ...auth, access_token: actor.id === userB.id ? "synthetic-profile136-b" : "synthetic-profile136-a", user: actor });
const rawLibrary = [
  { status: "completed", type: "movie", source: "tmdb", genre: "Drama", watched: "2026-11-20", airYear: 2010 },
  { status: "watching", type: "anime", source: "anilist", genre: "Action", watched: "2025-03-01", airYear: 2026 },
  { status: "wishlist", type: "kdrama", source: "tmdb", genre: "Comedy", watched: null, airYear: 2024 }
].map((v, i) => ({ id: uuid(100 + i), user_id: uid, content_id: uuid(200 + i), status: v.status, status_flags: [v.status], watch_count: v.status === "completed" ? 1 : 0, season_number: null, first_watched_at: null, last_watched_at: v.watched, manual_watched_season_number: null, manual_watched_episode_number: null, manual_progress_updated_at: null, added_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z", contents: { id: uuid(200 + i), title_primary: `P136-${i + 1} 합성 요약 작품`, title_original: `Synthetic Profile Work ${i + 1}`, source_api: v.source, source_id: String(99513601 + i), content_type: v.type, air_year: v.airYear, air_date: `${v.airYear}-01-01`, end_date: v.type === "movie" ? `${v.airYear}-01-01` : null, poster_url: null, has_seasons: v.type !== "movie", content_genres: [{ genres: { name: v.genre } }] } }));
const seasons = rawLibrary.filter(row => row.contents.has_seasons).map((row, index) => ({ id: uuid(300 + index), content_id: row.content_id, season_number: 1, episode_count: 12, title: "합성 시즌1", air_year: row.contents.air_year }));
const rawLibraryB = ["completed", "completed", "watching", "dropped", "wishlist"].map((status, index) => { const row = structuredClone(rawLibrary[index % rawLibrary.length]); return { ...row, id: uuid(120 + index), user_id: userB.id, content_id: uuid(220 + index), status, status_flags: [status], watch_count: status === "completed" ? 1 : 0, contents: { ...row.contents, id: uuid(220 + index), title_primary: `P136-B${index + 1} 합성 요약 작품`, source_id: String(99513601 + index) } }; });
const seasonsB = rawLibraryB.filter(row => row.contents.has_seasons).map((row, index) => ({ id: uuid(320 + index), content_id: row.content_id, season_number: 1, episode_count: 12, title: "합성 시즌1", air_year: row.contents.air_year }));
const truth = { registered: 3, watched: 2, completed: 1, pins: 4, tags: 2 };
rawLibrary[0].contents.title_primary = "H136 영화 핀 합성 작품";
rawLibrary[1].contents.title_primary = "H136 이어보기 합성 작품";
rawLibrary[1].manual_watched_season_number = 1; rawLibrary[1].manual_watched_episode_number = 1; rawLibrary[1].manual_progress_updated_at = "2026-11-28T00:00:00Z";
rawLibrary[2].contents.title_primary = "H136 곧 방영 합성 작품";
rawLibrary[2].contents.air_date = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
rawLibrary[2].contents.air_year = Number(rawLibrary[2].contents.air_date.slice(0, 4));
const pinRows = [0, 1, 2, 3].map(index => { const item = rawLibrary[index === 1 ? 1 : 0]; return { id: uuid(600 + index), user_id: uid, content_id: item.content_id, episode_id: index === 1 ? uuid(510) : null, timestamp_seconds: [83, 145, 13, 9][index], display_time_label: null, memo: index === 1 ? "H136-SPOILER-SECRET 숨김 메모" : `H136-PIN-${index + 1} 일반 메모`, emotion: "none", is_spoiler: index === 1, created_at: `2026-11-28T00:0${4 - index}:00Z`, updated_at: `2026-11-28T00:0${4 - index}:00Z`, contents: { ...item.contents, crew: [] }, episodes: index === 1 ? { episode_number: 2, title: "합성 2화", seasons: { season_number: 1 } } : null, timeline_pin_tags: [] }; });
async function fixture(report, options = {}) {
  const context = await browser.newContext({ viewport: report.viewport, isMobile: report.viewport.width < 500, hasTouch: report.viewport.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  await context.addInitScript(value => { const selected = "qa136-selected-auth"; if (!localStorage.getItem(selected)) localStorage.setItem(selected, JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(selected)); }, auth);
  let libraryError = Boolean(options.libraryError), pinMode = options.pinMode || (options.pinError ? "error" : "normal"), libraryRows = structuredClone(options.libraryRows ?? rawLibrary), pinCount = options.pinCount ?? truth.pins, phase = "setup", closing = false;
  const requests = [], blocked = [], fixtureErrors = [], pageErrors = [], hydration = [], cancellations = [], heldOwners = new Set(options.holdB ? [userB.id] : []), gates = [];
  let pinReadMode = options.pinReadMode || "normal"; const pinGates = [];
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), name = url.pathname, method = req.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname: name }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,OPTIONS", "access-control-expose-headers": "content-range,retry-after", "retry-after": "0", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const bearer = req.headers().authorization, actor = bearer === "Bearer synthetic-profile136-a" ? user : bearer === "Bearer synthetic-profile136-b" ? userB : null;
    const body = req.postData() ? req.postDataJSON() : undefined, entry = { phase, name, method, query: url.search, body, actor: actor?.id ?? null, at: Date.now(), status: null, delivered: false }; requests.push(entry);
    const single = (req.headers().accept || "").includes("pgrst.object"), shape = rows => single ? rows[0] ?? null : rows;
    const readOnly = () => assert.ok(["GET", "HEAD"].includes(method), `Unexpected write ${method} ${name}`);
    const count = value => { headers["content-range"] = value ? `0-${value - 1}/${value}` : "*/0"; entry.returnedCount = value; };
    let status = 200, data = [];
    try {
      assert.ok(actor, "Only exact synthetic A/B SDK tokens may enter this fixture");
      const scopedRows = actor.id === userB.id ? rawLibraryB : libraryRows;
      if (name.endsWith("/auth/v1/user")) { readOnly(); data = actor; }
      else if (name.endsWith("/profiles")) { readOnly(); if (url.searchParams.has("id")) assert.equal(url.searchParams.get("id"), "eq." + actor.id); data = shape([{ id: actor.id, display_name: actor.id === userB.id ? "합성 프로필136B" : "합성 프로필136", avatar_url: null, subscribed_otts: [], created_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z" }]); }
      else if (name.endsWith("/user_library_items")) {
        readOnly(); if (method === "HEAD") { entry.kind = "library-count"; count(url.searchParams.get("status") === "eq.completed" ? scopedRows.filter(row => row.status === "completed").length : scopedRows.length); }
        else { entry.kind = "library-read"; if (heldOwners.has(actor.id)) { entry.held = true; await new Promise(resolve => { const timer = setTimeout(() => { fixtureErrors.push({ message: "Held synthetic library response exceeded15s", actor: actor.id }); resolve(); }, 15000); gates.push({ owner: actor.id, release() { clearTimeout(timer); resolve(); } }); }); } status = libraryError ? 503 : 200; data = libraryError ? { message: "합성 감상기록 목록 조회 실패" } : shape(structuredClone(scopedRows)); entry.rowIds = libraryError ? null : scopedRows.map(row => row.id); }
      }
      else if (name.endsWith("/timeline_pins") && method !== "HEAD") { readOnly(); const id = url.searchParams.get("id")?.replace(/^eq\./, ""); entry.kind = id ? "pin-detail" : "pin-list"; const selected = (options.emptyPins ? [] : pinRows).filter(pin => pin.user_id === actor.id && (!id || pin.id === id)); if (!id && pinReadMode === "hold") { entry.held = true; await new Promise(resolve => { const timer = setTimeout(() => { fixtureErrors.push({ phase, message: "Pin read gate exceeded15s" }); resolve(); }, 15000); pinGates.push(() => { clearTimeout(timer); resolve(); }); }); } status = !id && pinReadMode === "error" ? 503 : 200; data = status === 503 ? { message: "합성 최근 핀 조회 실패" } : shape(structuredClone(selected)); entry.pinIds = status === 200 ? selected.map(pin => pin.id) : null; }
      else if (name.endsWith("/timeline_pins") && method === "HEAD") { entry.kind = "pin-count"; status = pinMode === "error" ? 503 : 200; if (pinMode === "normal") count(actor.id === userB.id ? 11 : pinCount); else entry.countUnavailable = true; }
      else if (name.endsWith("/tags") && method === "HEAD") { entry.kind = "tag-count"; count(truth.tags); }
      else if (name.endsWith("/rpc/get_genre_stats")) { assert.equal(method, "POST"); assert.ok(!body || Object.keys(body).length === 0); entry.kind = "genre-read-rpc"; data = [{ genre_name: "Drama", count: 1 }, { genre_name: "Action", count: 1 }, { genre_name: "Comedy", count: 1 }]; }
      else if (name.endsWith("/seasons")) { readOnly(); const requested = url.searchParams.get("content_id"); data = shape(structuredClone([...seasons, ...seasonsB].filter(row => !requested || requested.includes(row.content_id)))); }
      else if (name.endsWith("/episodes")) { readOnly(); const episode = { id: uuid(510), content_id: rawLibrary[1].content_id, season_id: seasons[0].id, episode_number: 2, title: "합성 2화", duration_seconds: 1500, air_date: "2026-11-20", seasons: { season_number: 1 } }; const requested = url.searchParams.get("id")?.replace(/^eq\./, ""); const content = url.searchParams.get("content_id"); data = shape(requested === episode.id && (!content || content === "eq." + episode.content_id) ? [episode] : []); entry.kind = "episode-context-read"; }
      else if (name.endsWith("/contents")) { readOnly(); const id = url.searchParams.get("id")?.replace(/^eq\./, ""); data = shape([...rawLibrary, ...rawLibraryB].map(row => ({ ...row.contents, cast: [], crew: [] })).filter(row => !id || row.id === id)); }
      else if (name.endsWith("/functions/v1/get-content-detail")) { assert.equal(method, "POST"); const row = [...rawLibrary, ...rawLibraryB].find(row => row.contents.source_api === body.api_source && row.contents.source_id === body.external_id); assert.ok(row); entry.kind = "content-detail-read"; data = { content: { ...row.contents, content_id: row.content_id, external_source: row.contents.source_api, external_id: row.contents.source_id, cast: [], crew: [] }, seasons: [...seasons, ...seasonsB].filter(season => season.content_id === row.content_id), from_db: true }; }
      else if (name.endsWith("/functions/v1/fetch-episodes")) { assert.equal(method, "POST"); assert.deepEqual(body, { content_id: rawLibrary[1].content_id, season_id: seasons[0].id, availability_only: true }); entry.kind = "episode-availability-read"; data = { released_episodes: [{ episode_number: 1, title: "합성 1화", air_date: "2026-11-20", url: null }], released_episodes_source: "anilist", released_episode_number: 1, upcoming_episode_number: 2, next_air_date: null, episodes: [] }; }
      else if (name.endsWith("/functions/v1/get-watch-providers")) { assert.equal(method, "POST"); assert.ok([...rawLibrary, ...rawLibraryB].some(row => row.contents.source_api === body.api_source && row.contents.source_id === body.external_id)); entry.kind = "providers-read"; data = { lookup_version: 2, requested_season_number: body.season_number ?? null, provider_scope: null, external_source: body.api_source, external_id: body.external_id, region: "KR", providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-11-28" }; }
      else if (name.endsWith("/library_shares")) { readOnly(); assert.equal(url.searchParams.get("owner_user_id"), "eq." + actor.id); data = shape([]); }
      else { readOnly(); data = shape([]); if (method === "HEAD") count(0); }
      entry.status = status; await route.fulfill({ status, headers, body: method === "HEAD" ? "" : JSON.stringify(data) }); entry.delivered = true;
    } catch (error) { if (closing || req.failure()?.errorText || /Target.*closed|already handled|invalid interception/i.test(error.message)) cancellations.push({ name, message: error.message }); else fixtureErrors.push({ phase, name, method, message: error.message }); if (!closing) await route.abort().catch(() => {}); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(7000); page.on("pageerror", e => pageErrors.push(e.message)); page.on("console", m => { if (["error", "warning"].includes(m.type()) && /hydrat|server rendered|#418/i.test(m.text())) hydration.push(m.text()); }); page.on("dialog", async d => { fixtureErrors.push({ message: "Unexpected " + d.type() }); await d.dismiss(); });
  return { page, requests, blocked, fixtureErrors, pageErrors, hydration, setPinReadMode(value) { assert.ok(["normal", "error", "hold"].includes(value)); pinReadMode = value; }, releasePins() { for (const release of pinGates.splice(0)) release(); }, async setOffline(value) { await context.setOffline(value); await page.evaluate(flag => window.dispatchEvent(new Event(flag ? "offline" : "online")), value); }, phase(value) { phase = value; }, setLibraryError(value) { libraryError = value; }, setPinError(value) { pinMode = value ? "error" : "normal"; }, setPinMode(value) { assert.ok(["normal", "error", "missing"].includes(value)); pinMode = value; }, releaseLibrary(owner) { heldOwners.delete(owner); for (const gate of gates.filter(g => g.owner === owner)) gate.release(); }, async switchAccount(actor) { await page.evaluate(value => { localStorage.setItem("qa136-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, session(actor)); }, async close() { closing = true; for (const release of pinGates.splice(0)) release(); for (const gate of gates) gate.release(); report.final = { requests, blocked, fixtureErrors, pageErrors, hydration, cancellations, groundTruth: options.expected ?? truth, rowIds: libraryRows.map(row => row.id) }; await context.close(); } };
}
async function homeSnapshot(page) { return page.evaluate(() => { const shown = el => { const b = el.getBoundingClientRect(); return b.width && b.height && !el.closest('[aria-hidden="true"]'); }; const active = document.activeElement, text = document.body.innerText; return { text: text.slice(-9000), navigatorOnline: navigator.onLine, hasEmptyIntroduction: text.includes("첫 장면을 핀으로 남겨보세요"), recentHeadingCount: [...document.querySelectorAll('div')].filter(el => shown(el) && el.childElementCount === 0 && el.textContent === "최근 핀").length, hasGenericLoadingCopy: /최근 핀.*불러오는 중|최근 핀.*불러오고/.test(text), memo1InText: text.includes("H136-PIN-1 일반 메모"), spoilerSecretInText: text.includes("H136-SPOILER-SECRET"), continuePresent: text.includes("H136 이어보기 합성 작품"), upcomingPresent: text.includes("H136 곧 방영 합성 작품"), active: { role: active?.getAttribute("role"), name: active?.getAttribute("aria-label") || active?.textContent?.trim().slice(0, 100), isBody: active === document.body }, controls: [...document.querySelectorAll('[role="button"]')].filter(shown).map(el => ({ name: el.getAttribute("aria-label") || el.textContent.trim().slice(0, 130), disabled: el.getAttribute("aria-disabled") })) }; }); }
async function openHome(f) { assert.equal((await f.page.goto(base + "/")).status(), 200); await visible(f.page.getByText("SceneNote", { exact: true })).waitFor(); }
async function waitLibrary(f) { await visible(f.page.getByText("H136 이어보기 합성 작품", { exact: true })).waitFor(); await visible(f.page.getByText("H136 곧 방영 합성 작품", { exact: true })).waitFor(); }
// Compare public DOM layout of loading cells with the same three loaded pin cards.
async function recentPinGeometry(page) {
  return page.evaluate(() => {
    const rect = el => { if (!el) return null; const b = el.getBoundingClientRect(), css = getComputedStyle(el); return { x: b.x, y: b.y, width: b.width, height: b.height, bottom: b.bottom, flexDirection: css.flexDirection, gap: css.gap, padding: css.padding }; };
    const shown = el => el.getBoundingClientRect().width && el.getBoundingClientRect().height && !el.closest('[aria-hidden="true"]');
    const root = document.querySelector('[aria-label="최근 핀을 불러오는 중이에요"]');
    const loadingGrid = root?.firstElementChild;
    const cards = [...document.querySelectorAll('[role="button"]')].filter(el => shown(el) && (/H136-PIN-[13] 일반 메모/.test(el.textContent) || (el.textContent.includes("H136 이어보기 합성 작품") && el.textContent.includes("스포일러 포함 · 탭해서 보기"))));
    const heading = [...document.querySelectorAll('div')].find(el => shown(el) && !el.childElementCount && el.textContent === "이어보기");
    return { viewport: { width: innerWidth, height: innerHeight }, skeleton: rect(root), skeletonGrid: rect(loadingGrid), skeletonCells: loadingGrid ? [...loadingGrid.children].map(rect) : [], skeletonShapes: loadingGrid ? [...loadingGrid.children].map(cell => rect(cell.firstElementChild?.firstElementChild)) : [], cards: cards.map(rect), cardGrid: cards[0] ? rect(cards[0].parentElement.parentElement) : null, continueHeading: rect(heading) };
  });
}
function assertRecentPinRows(loading, loaded) {
  assert.equal(loading.skeletonCells.length, 3); assert.equal(loaded.cards.length, 3);
  const rows = cells => new Set(cells.map(cell => Math.round(cell.y))).size;
  assert.equal(rows(loading.skeletonCells), rows(loaded.cards), "Loading placeholders must use the loaded pin-card row arrangement");
  for (let i = 0; i < 3; i++) assert.ok(Math.abs(loading.skeletonCells[i].width - loaded.cards[i].width) <= 0.5, "Loading cell width must match the loaded pin-card width");
}
const requestedWidths = process.env.SCENENOTE_HOME_WIDTHS?.split(",").map(Number);
const widths = requestedWidths || (mode === "baseline" ? [390] : [320, 390, 1440]);
function define(name, options, run, only390 = false, selectedWidths = widths) {
  for (const width of selectedWidths.filter(width => !only390 || width === 390)) {
    test(`${mode} ${name} ${width}`, { timeout: 45000 }, async () => {
      const r = { name, mode, viewport: { width, height: width === 320 ? 640 : width === 390 ? 844 : 900 }, observedIssues: [] }; reports.push(r); let f;
      try {
        f = await fixture(r, options); await run(f, r);
        r.layout = await f.page.evaluate(() => ({ width: innerWidth, documentWidth: document.documentElement.scrollWidth, horizontalOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth) }));
        assert.equal(r.layout.horizontalOverflow, 0); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []);
        r.completed = true;
      } catch (error) { r.completed = false; r.error = { message: error.message, stack: error.stack }; if (f) r.failureDOM = await homeSnapshot(f.page).catch(() => null); throw error; }
      finally { await f?.close(); fs.writeFileSync(path.join(artifacts, `${mode}-${name}-${width}.json`), JSON.stringify(r, null, 2)); }
    });
  }
}
const retryName = mode === "candidate" ? "최근 핀 다시 불러오기" : "다시 시도";
const coldError = mode === "candidate" ? "최근 핀을 불러오지 못했어요. 다시 시도해 주세요." : "최근 핀을 새로 불러오지 못했습니다.";
const cachedError = mode === "candidate" ? "최신 핀을 불러오지 못했어요. 이전에 불러온 핀을 표시해요." : coldError;
function assertRetryFocused(snapshot) { assert.equal(snapshot.active.name, retryName); assert.equal(snapshot.active.isBody, false); }
async function retryGeometry(retry) { const b = await retry.boundingBox(); assert.ok(b); return { ...b, min44: b.width >= 44 && b.height >= 44 }; }
async function failRecentReadBeforeRetry(f) {
  f.phase("prepare-recovery-control");
  f.setPinReadMode("error");
  await f.page.clock.fastForward(31000);
  await f.page.evaluate(() => window.dispatchEvent(new Event("visibilitychange")));
  await button(f.page, retryName).waitFor({ timeout: 12000 });
}
async function expectSameRetry(handle) { assert.equal(await handle.evaluate(el => el.isConnected && document.activeElement === el), true); }

define("first-paused-pin-read-is-not-empty", {}, async (f, r) => {
  assert.equal((await f.page.goto(base + "/profile")).status(), 200);
  await visible(f.page.getByText("합성 프로필136", { exact: true })).waitFor();
  await until(() => f.requests.some(x => x.kind === "library-read" && x.delivered) && f.requests.some(x => x.kind === "pin-count" && x.delivered), "Profile bootstrap reads missing");
  await pause(100); r.pinListReadsBeforeOffline = f.requests.filter(x => x.kind === "pin-list").length; assert.equal(r.pinListReadsBeforeOffline, 0);
  f.phase("Chromium-offline-window-event-before-home"); await f.setOffline(true); await button(f.page, "홈으로 이동").click(); await f.page.waitForURL(url => url.pathname === "/");
  await visible(f.page.getByText("SceneNote", { exact: true })).waitFor(); await pause(150);
  r.offline = await homeSnapshot(f.page); r.offlinePinReads = f.requests.filter(x => x.kind === "pin-list").length;
  assert.equal(r.offline.navigatorOnline, false); assert.equal(r.offlinePinReads, 0);
  if (r.offline.hasEmptyIntroduction) r.observedIssues.push("First offline/paused pin query is incorrectly presented as saved-empty introduction");
  if (mode === "candidate") {
    // Keep this first: the immutable old build must fail on its false empty claim, not on absent new controls.
    assert.equal(r.offline.hasEmptyIntroduction, false, "A paused first read must not claim a saved-empty list");
    assert.equal(r.offline.recentHeadingCount, 1);
    await visible(f.page.getByText("인터넷 연결을 확인한 뒤 다시 시도해 주세요.", { exact: true })).waitFor();
    assert.equal(await f.page.getByLabel("최근 핀을 불러오는 중이에요", { exact: true }).count(), 0);
    const retry = button(f.page, retryName); await retry.focus(); await retry.press("Enter"); await retry.press("Enter"); await pause(60);
    assert.equal(f.requests.filter(x => x.kind === "pin-list").length, 0); r.offlineAfterRetry = await homeSnapshot(f.page); assertRetryFocused(r.offlineAfterRetry);
  }
  f.phase("reconnect-own-context"); await f.setOffline(false); await visible(f.page.getByText("H136-PIN-1 일반 메모", { exact: true })).waitFor();
  r.reconnected = await homeSnapshot(f.page); assert.equal(r.reconnected.hasEmptyIntroduction, false); assert.equal(r.reconnected.spoilerSecretInText, false);
  assert.equal(f.requests.filter(x => x.kind === "pin-list" && x.status === 200 && x.delivered).length, 1);
});

define("pin-read-retry-keyboard-focus", { pinReadMode: "error" }, async (f, r) => {
  await openHome(f); await visible(f.page.getByText(coldError, { exact: true })).waitFor(); await waitLibrary(f); r.initialError = await homeSnapshot(f.page);
  const retry = button(f.page, retryName); const handle = await retry.elementHandle(); r.retryGeometry = await retryGeometry(retry);
  f.setPinReadMode("hold"); f.phase("retry-held-then-refailure"); await retry.focus(); r.beforeRetry = await homeSnapshot(f.page); await retry.press("Enter");
  await until(() => f.requests.some(x => x.kind === "pin-list" && x.phase === "retry-held-then-refailure" && x.held && !x.delivered), "Keyboard retry did not enter actual read hold");
  r.heldFailureRetry = await homeSnapshot(f.page);
  if (mode === "candidate") { assertRetryFocused(r.heldFailureRetry); await expectSameRetry(handle); assert.equal(await retry.getAttribute("aria-busy"), "true"); await retry.press("Enter"); await retry.press("Enter"); assert.equal(f.requests.filter(x => x.kind === "pin-list" && x.phase === "retry-held-then-refailure").length, 1); }
  f.setPinReadMode("error"); f.releasePins(); await until(() => f.requests.filter(x => x.kind === "pin-list" && x.status === 503 && x.delivered).length >= 16, "Re-failed retry did not finish");
  await visible(f.page.getByText(coldError, { exact: true })).waitFor(); r.refailed = await homeSnapshot(f.page);
  if (mode === "candidate") { assertRetryFocused(r.refailed); await expectSameRetry(handle); }
  f.setPinReadMode("hold"); f.phase("retry-held-then-success"); await button(f.page, retryName).focus(); await button(f.page, retryName).press("Enter");
  await until(() => f.requests.some(x => x.kind === "pin-list" && x.phase === "retry-held-then-success" && x.held && !x.delivered), "Success retry did not enter actual read hold");
  r.heldSuccessRetry = await homeSnapshot(f.page); f.setPinReadMode("normal"); f.releasePins(); await visible(f.page.getByText("H136-PIN-1 일반 메모", { exact: true })).waitFor(); r.succeeded = await homeSnapshot(f.page);
  if (mode === "candidate") { assertRetryFocused(r.heldSuccessRetry); assertRetryFocused(r.succeeded); await expectSameRetry(handle); assert.equal(r.retryGeometry.min44, true); }
  else if (r.heldFailureRetry.active.isBody || r.refailed.active.isBody || r.succeeded.active.isBody) r.observedIssues.push("Retry control unmount loses keyboard focus to BODY during/reafter read");
  assert.equal(r.succeeded.continuePresent, true); assert.equal(r.succeeded.upcomingPresent, true); assert.equal(r.succeeded.spoilerSecretInText, false);
});

define("initial-held-pin-read-and-cached-refresh", { pinReadMode: "hold" }, async (f, r) => {
  await f.page.clock.install(); await openHome(f); await until(() => f.requests.some(x => x.kind === "pin-list" && x.held && !x.delivered), "Initial pin query did not enter held read"); await waitLibrary(f);
  r.initialHeld = await homeSnapshot(f.page); assert.equal(r.initialHeld.hasEmptyIntroduction, false);
  if (mode === "candidate") { assert.equal(r.initialHeld.recentHeadingCount, 1); await f.page.getByLabel("최근 핀을 불러오는 중이에요", { exact: true }).waitFor(); }
  if (mode === "candidate") { r.loadingGeometryBeforeSettle = await recentPinGeometry(f.page); await settle(f.page); r.loadingGeometry = await recentPinGeometry(f.page); }
  f.setPinReadMode("normal"); f.releasePins(); await visible(f.page.getByText("H136-PIN-1 일반 메모", { exact: true })).waitFor(); r.cached = await homeSnapshot(f.page);
  if (mode === "candidate") { r.loadedGeometry = await recentPinGeometry(f.page); assertRecentPinRows(r.loadingGeometry, r.loadedGeometry); r.loadingContinueYDelta = r.loadingGeometry.continueHeading.y - r.loadedGeometry.continueHeading.y; }
  f.phase("virtual31s-window-visibility-pin503"); f.setPinReadMode("error"); await f.page.clock.fastForward(31000); await f.page.evaluate(() => window.dispatchEvent(new Event("visibilitychange")));
  await until(() => f.requests.filter(x => x.kind === "pin-list" && x.status === 503 && x.delivered).length >= 4, "First SDK cached pin failure missing"); await f.page.clock.runFor(1200);
  await until(() => f.requests.filter(x => x.kind === "pin-list" && x.status === 503 && x.delivered).length >= 8, "Cached pin failure did not finish"); await visible(f.page.getByText(cachedError, { exact: true })).waitFor();
  r.cachedFailed = await homeSnapshot(f.page); assert.equal(r.cachedFailed.memo1InText, true); assert.equal(r.cachedFailed.continuePresent, true); assert.equal(r.cachedFailed.upcomingPresent, true); assert.equal(r.cachedFailed.spoilerSecretInText, false);
  r.normalControls = "Cached pin cards, continue-watching and upcoming-airing are retained, not a disappearance defect.";
  if (mode === "candidate") {
    f.phase("cached-read-manual-recovery"); const retry = button(f.page, retryName), handle = await retry.elementHandle(); r.retryGeometry = await retryGeometry(retry);
    f.setPinReadMode("hold"); await retry.focus(); await retry.press("Enter"); await until(() => f.requests.some(x => x.phase === "cached-read-manual-recovery" && x.kind === "pin-list" && x.held), "Cached manual retry did not hold");
    r.recoveryHeld = await homeSnapshot(f.page); assertRetryFocused(r.recoveryHeld); assert.equal(r.recoveryHeld.memo1InText, true); await expectSameRetry(handle);
    f.setPinReadMode("normal"); f.releasePins(); await until(() => f.requests.some(x => x.phase === "cached-read-manual-recovery" && x.kind === "pin-list" && x.status === 200 && x.delivered), "Cached retry did not recover");
    await settle(f.page); r.recovered = await homeSnapshot(f.page); assertRetryFocused(r.recovered); await expectSameRetry(handle); assert.equal(r.recovered.memo1InText, true); assert.equal(r.recovered.spoilerSecretInText, false);
    assert.equal(await visible(f.page.getByText(cachedError, { exact: true })).count(), 0);
  }
});

if (mode === "candidate") {
  define("true-empty-and-cached-empty-failure", { emptyPins: true }, async (f, r) => {
    await f.page.clock.install(); await openHome(f); await visible(f.page.getByText("첫 장면을 핀으로 남겨보세요", { exact: true })).waitFor(); await waitLibrary(f);
    r.loadedEmpty = await homeSnapshot(f.page); assert.equal(r.loadedEmpty.hasEmptyIntroduction, true); assert.equal(r.loadedEmpty.recentHeadingCount, 1);
    await failRecentReadBeforeRetry(f);
    f.phase("cached-empty-read-failure"); f.setPinReadMode("error"); const retry = button(f.page, retryName); await retry.focus(); await retry.press("Enter");
    await until(() => f.requests.filter(entry => entry.phase === "cached-empty-read-failure" && entry.kind === "pin-list" && entry.status === 503 && entry.delivered).length >= 8, "Explicit failed read did not finish");
    await until(async () => await retry.getAttribute("aria-busy") !== "true", "Failed read is still active");
    await visible(f.page.getByText(cachedError, { exact: true })).waitFor(); r.cachedEmptyError = await homeSnapshot(f.page);
    assert.equal(r.cachedEmptyError.hasEmptyIntroduction, false); assertRetryFocused(r.cachedEmptyError); await visible(f.page.getByText("이전에 불러온 핀이 없어요.", { exact: true })).waitFor();
    f.phase("empty-recovery"); f.setPinReadMode("normal"); await retry.press("Enter"); await visible(f.page.getByText("첫 장면을 핀으로 남겨보세요", { exact: true })).waitFor();
    r.recoveredEmpty = await homeSnapshot(f.page); assertRetryFocused(r.recoveredEmpty); assert.equal(f.requests.filter(x => x.phase === "empty-recovery" && x.kind === "pin-list").length, 1);
  }, true);
  define("pin-detail-return-and-spoiler-reset", {}, async (f, r) => {
    await openHome(f); await visible(f.page.getByText("H136-PIN-1 일반 메모", { exact: true })).waitFor();
    r.homeInitial = await homeSnapshot(f.page); assert.equal(r.homeInitial.spoilerSecretInText, false); assert.equal(await f.page.getByText("H136-PIN-4 일반 메모", { exact: true }).count(), 0);
    r.recentOrder = await f.page.evaluate(() => [...document.querySelectorAll('[role="button"]')].filter(el => /H136-PIN-[13] 일반 메모/.test(el.textContent) || (el.textContent.includes("H136 이어보기 합성 작품") && el.textContent.includes("스포일러 포함 · 탭해서 보기"))).map(el => el.textContent));
    assert.equal(r.recentOrder.length, 3); assert.match(r.recentOrder[0], /H136-PIN-1/); assert.match(r.recentOrder[1], /스포일러/); assert.match(r.recentOrder[2], /H136-PIN-3/);
    await visible(f.page.getByRole("button")).filter({ hasText: "H136-PIN-1 일반 메모" }).click(); await f.page.waitForURL(url => url.pathname === "/pins/" + pinRows[0].id);
    await visible(f.page.getByText("H136-PIN-1 일반 메모", { exact: true })).waitFor(); await visible(f.page.getByText("영화 · 01:23", { exact: true })).waitFor();
    r.firstDetail = { url: f.page.url(), snapshot: await homeSnapshot(f.page) }; await button(f.page, "뒤로").click(); await f.page.waitForURL(url => url.pathname === "/");
    await button(f.page, "스포일러 포함 · 탭해서 보기").click(); await visible(f.page.getByText("H136-SPOILER-SECRET 숨김 메모", { exact: true })).waitFor();
    r.homeRevealed = await homeSnapshot(f.page); await visible(f.page.getByRole("button")).filter({ hasText: "H136-SPOILER-SECRET 숨김 메모" }).click(); await f.page.waitForURL(url => url.pathname === "/pins/" + pinRows[1].id);
    await button(f.page, "스포일러 포함 · 보기").waitFor(); assert.equal(await f.page.getByText("H136-SPOILER-SECRET 숨김 메모", { exact: true }).count(), 0);
    await button(f.page, "스포일러 포함 · 보기").click(); await visible(f.page.getByText("H136-SPOILER-SECRET 숨김 메모", { exact: true })).waitFor();
    r.spoilerDetail = { url: f.page.url(), snapshot: await homeSnapshot(f.page) }; await button(f.page, "뒤로").click(); await f.page.waitForURL(url => url.pathname === "/");
    await button(f.page, "스포일러 포함 · 탭해서 보기").waitFor(); r.returned = await homeSnapshot(f.page); assert.equal(r.returned.spoilerSecretInText, false); assert.equal(r.returned.memo1InText, true);
    assert.deepEqual(f.requests.filter(x => x.kind === "pin-detail" && x.status === 200).map(x => x.pinIds[0]), [pinRows[0].id, pinRows[1].id]);
  }, true);
  define("account-boundary-held-read-a-b-a", {}, async (f, r) => {
    await f.page.clock.install(); await openHome(f); await visible(f.page.getByText("H136-PIN-1 일반 메모", { exact: true })).waitFor();
    await failRecentReadBeforeRetry(f);
    f.phase("A-held-before-account-change"); f.setPinReadMode("hold"); await button(f.page, retryName).focus(); await button(f.page, retryName).press("Enter");
    await until(() => f.requests.some(x => x.phase === "A-held-before-account-change" && x.kind === "pin-list" && x.held && !x.delivered), "A manual read not held");
    f.setPinReadMode("normal"); f.phase("sdk-switch-to-B"); await f.switchAccount(userB);
    await until(() => f.requests.some(x => x.phase === "sdk-switch-to-B" && x.kind === "pin-list" && x.actor === userB.id && x.status === 200 && x.delivered), "B pin list not delivered through SDK account event");
    await visible(f.page.getByText("첫 장면을 핀으로 남겨보세요", { exact: true })).waitFor(); r.B = await homeSnapshot(f.page); assert.equal(r.B.memo1InText, false); assert.equal(r.B.spoilerSecretInText, false);
    await failRecentReadBeforeRetry(f);
    f.setPinReadMode("normal");
    f.phase("B-retry-before-old-A-delivery"); await button(f.page, retryName).focus(); await button(f.page, retryName).press("Enter");
    await until(() => f.requests.some(x => x.phase === "B-retry-before-old-A-delivery" && x.kind === "pin-list" && x.actor === userB.id && x.status === 200 && x.delivered), "B retry incorrectly retained old owner lock");
    f.releasePins(); await settle(f.page); r.BAfterAResponse = await homeSnapshot(f.page); assert.equal(r.BAfterAResponse.memo1InText, false); assert.equal(r.BAfterAResponse.hasEmptyIntroduction, true);
    f.phase("sdk-return-to-A"); await f.switchAccount(user); await visible(f.page.getByText("H136-PIN-1 일반 메모", { exact: true })).waitFor(); r.AAgain = await homeSnapshot(f.page); assert.equal(r.AAgain.spoilerSecretInText, false);
  }, true);
}

define("160 home-order-retry", {}, async (f, r) => {
  const recent = button(f.page, "최근 핀 다시 불러오기");
  const continuation = button(f.page, "이어보기 다시 불러오기");
  const title = text => visible(f.page.getByText(text, { exact: true })).first();
  await openHome(f);
  await title("H136 이어보기 합성 작품").waitFor();
  await title("H136 곧 방영 합성 작품").waitFor();
  await title("H136-PIN-1 일반 메모").waitFor();
  const y = async locator => (await locator.boundingBox()).y;
  assert.ok(await y(title("이어보기")) < await y(title("최근 핀")));
  assert.ok(await y(title("최근 핀")) < await y(title("곧 방영 시작")));
  assert.equal(await recent.count(), 0);
  assert.equal(await continuation.count(), 0);
  const pinsTab = button(f.page, "핀으로 이동");
  const card = title("H136 이어보기 합성 작품").locator('xpath=ancestor::*[@role="button"][1]');
  r.firstFold = { card: await y(card), tab: await y(pinsTab) };
  assert.ok(r.firstFold.card < r.firstFold.tab);
  f.setPinReadMode("error");
  await f.page.reload();
  await recent.waitFor({ timeout: 15000 });
  assert.equal(await recent.count(), 1);
  assert.equal(await continuation.count(), 0);
  f.setPinReadMode("hold");
  const handle = await recent.elementHandle();
  await recent.focus();
  await recent.press("Enter");
  await until(() => f.requests.some(entry => entry.kind === "pin-list" && entry.held), "Pin recovery was not held");
  f.setPinReadMode("normal");
  f.releasePins();
  await title("H136-PIN-1 일반 메모").waitFor();
  await expectSameRetry(handle);
  assert.notEqual(await recent.getAttribute("aria-busy"), "true");
  await pinsTab.click();
  await button(f.page, "홈으로 이동").click();
  await title("H136-PIN-1 일반 메모").waitFor();
  assert.equal(await recent.count(), 0);
  assert.equal(await continuation.count(), 0);
}, false, widths.filter(width => width !== 320));

define("160 home-order-retry empty continue watching", { libraryRows: [] }, async f => {
  await openHome(f);
  const empty = visible(f.page.getByText("보는 중인 작품이 없어요", { exact: true }));
  const pins = visible(f.page.getByText("최근 핀", { exact: true }));
  await empty.waitFor();
  assert.ok((await empty.boundingBox()).y < (await pins.boundingBox()).y);
  assert.equal(await button(f.page, "이어보기 다시 불러오기").count(), 0);
  assert.equal(await button(f.page, "최근 핀 다시 불러오기").count(), 0);
}, true);
