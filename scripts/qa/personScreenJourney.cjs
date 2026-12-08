// Synthetic person-screen journeys: headless, ephemeral loopback, no captures or live APIs.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_PERSON_MODE || "baseline";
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
const uid = "10000000-0000-4000-8000-000000000133", personId = "99313300";
const user = { id: uid, email: "person133@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const auth = { access_token: "synthetic-only", refresh_token: "synthetic-refresh", token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 7200, user };
const credit = (n, type = "movie", id = String(99313300 + n)) => ({ external_source: "tmdb", external_id: id, title: `P133-${String(n).padStart(3, "0")} 긴 한국어 출연 작품과 주인공의 오래된 기억을 찾아가는 이야기`, original_title: `Synthetic Person Work ${n}`, poster_url: null, content_type: type, air_year: 2026, air_date: "2026-01-01", role: "합성 주연 배역" });
const works = Array.from({ length: 50 }, (_, i) => credit(i + 1));
const identity = work => `${work.external_source}:${work.content_type === "movie" ? "movie" : "tv"}:${work.external_id}`;
const uuid = n => `13300000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const contentIndexes = new Map(works.map((work, index) => [identity(work), index + 1]));
function content(work) { const key = identity(work); if (!contentIndexes.has(key)) contentIndexes.set(key, contentIndexes.size + 1); return { id: uuid(contentIndexes.get(key)), source_api: work.external_source, source_id: work.external_id, external_source: work.external_source, external_id: work.external_id, content_type: work.content_type, title_primary: work.title, title_original: work.original_title, overview: "합성 출연 작품입니다.", poster_url: null, air_year: 2026, air_date: "2026-01-01", end_date: work.content_type === "movie" ? "2026-01-01" : null, has_seasons: work.content_type !== "movie", episode_count: null, content_genres: [], cast: [], crew: [] }; }
function libraryRow(work, status, index) { const c = content(work, index); return { id: uuid(1000 + index), user_id: uid, content_id: c.id, status, status_flags: [status], watch_count: status === "completed" ? 1 : 0, season_number: null, first_watched_at: null, last_watched_at: null, manual_watched_season_number: null, manual_watched_episode_number: null, manual_progress_updated_at: null, added_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z", contents: c }; }
async function fixture(report, options = {}) {
  const context = await browser.newContext({ viewport: report.viewport, isMobile: report.viewport.width < 500, hasTouch: report.viewport.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  await context.addInitScript(value => localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)), auth);
  let favorite160 = options.nameSync?.favorite;
  let credits = options.credits || works, libraryError = Boolean(options.libraryError), libraryHold = false, rows = structuredClone(options.rows || []), phase = "setup", closing = false;
  const requests = [], blocked = [], fixtureErrors = [], pageErrors = [], hydration = [], cancellations = [], gates = [], heldIds = new Set(options.heldIds || []), addCalls = [], deleteCalls = [], createdRowIds = new Set(), addFailures = new Map(Object.entries(options.addFailures || {}));
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), name = url.pathname, method = req.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname: name }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,PATCH,OPTIONS", "access-control-expose-headers": "content-range,retry-after", "retry-after": "0", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const body = req.postData() ? req.postDataJSON() : undefined, entry = { phase, name, method, body, at: Date.now(), status: null, held: false, delivered: false }; requests.push(entry);
    const single = (req.headers().accept || "").includes("pgrst.object"), shape = data => single ? data[0] ?? null : data;
    const readOnly = () => assert.ok(["GET", "HEAD"].includes(method), `Unexpected ${method} ${name}`);
    let status = 200, data = [];
    try {
      assert.equal(req.headers().authorization, "Bearer synthetic-only");
      if (name.endsWith("/auth/v1/user")) { readOnly(); data = user; }
      else if (name.endsWith("/functions/v1/get-person-detail")) {
        assert.equal(method, "POST"); assert.equal(body.source, "tmdb"); assert.equal(body.external_id, personId); assert.equal(body.category, "actor"); entry.kind = "person";
        data = { source: "tmdb", external_id: personId, category: "actor", name: "합성 배우133 긴 한국어 이름", original_name: "Synthetic Actor133", native_name: null, profile_url: null, birthday: null, age: null, birthplace: null, biography: "격리된 로컬 합성 배우입니다.", credits: structuredClone(credits) }; entry.creditIdentities = credits.map(identity);
        if (options.nameSync) {
          Object.assign(data, { name: favorite160.name, original_name: favorite160.original_name,
            name_ko: options.nameSync.detailName, name_ko_source: "kana" });
          if (options.nameSync.detailError) { status = 503; data = { message: "합성 인물 조회 실패" }; }
        }
      } else if (name.endsWith("/favorite_people") && options.nameSync) {
        if (method === "PATCH") {
          entry.kind = "name-sync";
          assert.equal(url.searchParams.get("id"), "eq." + favorite160.id);
          assert.equal(url.searchParams.get("or"), "(name_ko_source.is.null,name_ko_source.in.(kana,romaji))");
          assert.deepEqual(Object.keys(body).sort(), ["name_ko", "name_ko_checked_at", "name_ko_source"]);
          assert.ok(Number.isFinite(Date.parse(body.name_ko_checked_at)));
          if (options.nameSync.writeError) { status = 503; data = { message: "합성 이름 저장 실패" }; }
          else { favorite160 = { ...favorite160, ...body }; data = []; }
        } else { readOnly(); data = shape([favorite160]); }
      } else if (name.endsWith("/functions/v1/add-to-library")) {
        assert.equal(method, "POST"); assert.ok(options.allowAdd); assert.equal(body.api_source, "tmdb"); assert.ok(["movie", "tv"].includes(body.media_type)); assert.deepEqual(body.watch_statuses, [body.watch_status]); assert.ok(["completed", "watching", "wishlist"].includes(body.watch_status)); assert.ok(Object.keys(body).every(k => ["api_source", "external_id", "media_type", "watch_status", "watch_statuses"].includes(k)));
        const work = credits.find(c => c.external_id === body.external_id && (c.content_type === "movie" ? "movie" : "tv") === body.media_type); assert.ok(work); entry.kind = "add"; addCalls.push(entry);
        if (heldIds.has(body.external_id)) { entry.held = true; await new Promise(resolve => { const timer = setTimeout(() => { fixtureErrors.push({ phase, message: "Add response gate exceeded 15s" }); resolve(); }, 15000); gates.push({ id: body.external_id, release() { clearTimeout(timer); resolve(); } }); }); }
        const failures = addFailures.get(body.external_id) || 0;
        if (failures > 0) { addFailures.set(body.external_id, failures - 1); status = 503; data = { message: "합성 작품 추가 실패" }; }
        else { const index = credits.indexOf(work) + 1; let row = rows.find(r => r.contents.source_api === work.external_source && r.contents.source_id === work.external_id && r.contents.content_type === work.content_type);
          const alreadyExists = Boolean(row); if (!row) { row = libraryRow(work, body.watch_status, index); rows.push(row); createdRowIds.add(row.id); }
          data = { library_item_id: row.id, content_id: row.content_id, status: row.status, statuses: row.status_flags, watch_count: row.watch_count, ...(alreadyExists ? { already_exists: true } : {}) }; entry.savedRowId = row.id; entry.alreadyExists = alreadyExists; entry.response = structuredClone(data); }
      } else if (name.endsWith("/functions/v1/get-content-detail")) {
        assert.equal(method, "POST"); const work = credits.find(c => c.external_source === body.api_source && c.external_id === body.external_id && (c.content_type === "movie" ? "movie" : "tv") === body.media_type); assert.ok(work); entry.kind = "content"; entry.returnedIdentity = identity(work); data = { content: content(work), seasons: [], from_db: false };
      } else if (name.endsWith("/functions/v1/get-watch-providers")) {
        assert.equal(method, "POST"); assert.ok(credits.some(c => c.external_source === body.api_source && c.external_id === body.external_id)); data = { lookup_version: 2, requested_season_number: body.season_number ?? null, provider_scope: null, external_source: body.api_source, external_id: body.external_id, region: "KR", providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-01-01" };
      } else if (name.endsWith("/user_library_items")) {
        if (method === "DELETE") { entry.kind = "delete"; deleteCalls.push(entry); assert.ok(options.allowNewUndoDeleteFailure); const targetId = url.searchParams.get("id")?.replace(/^eq\./, ""); assert.ok(createdRowIds.has(targetId), "Only a newly added synthetic row may enter failing undo DELETE"); assert.equal(rows.find(r => r.id === targetId)?.user_id, uid); entry.targetId = targetId; status = 503; data = { message: "합성 새 작품 실행 취소 실패" }; }
        else { readOnly(); entry.kind = "library";
          if (libraryHold) { entry.held = true; await new Promise(resolve => { const timer = setTimeout(() => { fixtureErrors.push({ phase, message: "Library read response gate exceeded 15s" }); resolve(); }, 15000); gates.push({ kind: "library", release() { clearTimeout(timer); resolve(); } }); }); }
          status = libraryError ? 503 : 200; data = libraryError ? { message: "합성 서재 조회 실패" } : shape(structuredClone(rows)); entry.rowIds = status === 200 ? rows.map(r => r.id) : null; }
      } else if (name.endsWith("/contents")) { readOnly(); const id = url.searchParams.get("id")?.replace(/^eq\./, ""); data = shape(credits.map((c, i) => content(c, i + 1)).filter(c => !id || c.id === id)); }
      else { readOnly(); data = shape([]); headers["content-range"] = "0-0/0"; }
      entry.status = status; await route.fulfill({ status, headers, body: JSON.stringify(data) }); entry.delivered = true;
    } catch (error) { if (closing || req.failure()?.errorText || /Target.*closed|already handled|invalid interception/i.test(error.message)) cancellations.push({ name, message: error.message }); else fixtureErrors.push({ phase, name, method, message: error.message }); if (!closing) await route.abort().catch(() => {}); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(7000); page.on("pageerror", e => pageErrors.push(e.message)); page.on("console", m => { if (["error", "warning"].includes(m.type()) && /hydrat|server rendered|#418/i.test(m.text())) hydration.push(m.text()); }); page.on("dialog", async d => { fixtureErrors.push({ message: "Unexpected " + d.type() }); await d.dismiss(); });
  return { page, requests, addCalls, deleteCalls, blocked, fixtureErrors, pageErrors, hydration, phase(value) { phase = value; }, serverRows() { return structuredClone(rows); }, setServerRows(value) { rows = structuredClone(value); }, setCredits(value) { credits = value; }, setLibraryError(value) { libraryError = value; }, setLibraryHold(value) { libraryHold = value; if (!value) for (const gate of gates.filter(g => g.kind === "library")) gate.release(); }, release(id) { heldIds.delete(id); for (const gate of gates.filter(g => g.id === id)) gate.release(); },
    async close() { closing = true; for (const gate of gates) gate.release(); report.final = { requests, blocked, fixtureErrors, pageErrors, hydration, cancellations, serverRows: structuredClone(rows) }; await context.close(); } };
}
async function dom(page) { return page.evaluate(() => ({ text: document.body.innerText.slice(-6500), controls: [...document.querySelectorAll('[role="button"],[role="tab"],input')].filter(el => { const b = el.getBoundingClientRect(); return b.width && b.height && !el.closest('[aria-hidden="true"]'); }).map(el => ({ role: el.getAttribute("role"), name: el.getAttribute("aria-label") || el.textContent.trim().slice(0, 140), disabled: el.getAttribute("aria-disabled"), text: el.textContent.trim().slice(0, 140) })) })); }
async function openPerson(f) { assert.equal((await f.page.goto(base + `/people/tmdb:${personId}?source=tmdb&externalId=${personId}&category=actor`)).status(), 200); await button(f.page, "인물 정보 다시 불러오기").waitFor(); await settle(f.page); }
const statusButton = (f, work) => visible(f.page.getByRole("button", { name: new RegExp(work.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " 감상 상태 (추가|변경|확인 필요)$") }));
async function statusSnapshot(f, work) { const target = statusButton(f, work); if (!(await target.count())) return { present: false }; return target.evaluate(el => { const b = el.getBoundingClientRect(); return { present: true, name: el.getAttribute("aria-label"), text: el.textContent.trim(), disabled: el.getAttribute("aria-disabled") === "true" || el.getAttribute("disabled") !== null, busy: el.getAttribute("aria-busy"), focused: document.activeElement === el, width: b.width, height: b.height }; }); }
async function chooseStatus(f, work, label) { await statusButton(f, work).click(); await visible(f.page.getByRole("button", { name: new RegExp(label + "$") })).click(); }
const allProfiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
const profiles = allProfiles.filter(p => (!process.env.SCENENOTE_PERSON_WIDTHS ? mode === "candidate" || p.width === 390 : process.env.SCENENOTE_PERSON_WIDTHS.split(",").map(Number).includes(p.width)));
const registeredCases = [];
function define(name, options, run, only390 = false) { for (const profile of profiles.filter(p => !only390 || p.width === 390)) { registeredCases.push({ name, width: profile.width }); test(`${mode} ${name} ${profile.width}`, { timeout: 45000 }, async () => { const r = { name, mode, viewport: profile, observedIssues: [] }; reports.push(r); let f; try { f = await fixture(r, options); await run(f, r); r.layout = await f.page.evaluate(() => ({ documentWidth: document.documentElement.scrollWidth, width: innerWidth, horizontalOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth) })); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); r.completed = true; } catch (error) { r.completed = false; r.error = { message: error.message, stack: error.stack }; if (f) r.failureDOM = await dom(f.page).catch(() => null); throw error; } finally { await f?.close(); fs.writeFileSync(path.join(artifacts, `${mode}-${name}-${profile.width}.json`), JSON.stringify(r, null, 2)); } }); } }
define("cold-library-read-failure", { credits: [works[0]], rows: [libraryRow(works[0], "completed", 1)], libraryError: true }, async (f, r) => {
  await openPerson(f); await until(() => f.requests.filter(x => x.kind === "library" && x.status === 503 && x.delivered).length >= 8, "Cold library query did not exhaust installed read retries"); await pause(120); r.initial = await dom(f.page); r.existingStatus = await statusSnapshot(f, works[0]); r.serverRows = f.serverRows().map(x => ({ id: x.id, status: x.status, sourceId: x.contents.source_id }));
  if (!r.existingStatus.disabled) { await statusButton(f, works[0]).click(); r.menu = await dom(f.page); await button(f.page, "닫기").click(); }
  r.readRetryControls = r.initial.controls.filter(x => /다시|재시도|실패|확인/.test(x.name)); r.observedIssues.push(...(!r.existingStatus.disabled ? ["Unverified cold-library state permits changing an actually completed work"] : [])); assert.equal(f.addCalls.length, 0); assert.equal(f.serverRows()[0].status, "completed");
  if (mode === "candidate") { assert.equal(r.existingStatus.disabled, true); assert.ok(r.initial.text.includes("감상 기록을 확인하지 못했어요.")); assert.ok(!r.initial.text.includes("감상률 0%")); const retry = button(f.page, "감상 기록 다시 불러오기"); await retry.waitFor(); f.setLibraryError(false); await retry.focus(); await retry.press("Enter"); await until(async () => (await statusSnapshot(f, works[0])).text?.includes("봤어요"), "Successful read retry did not recover stored completed status"); r.recovered = await statusSnapshot(f, works[0]); r.retryFocusedAfterSuccess = await retry.evaluate(el => document.activeElement === el); assert.equal(r.recovered.disabled, false); if (r.viewport.width === 390) assert.equal(r.retryFocusedAfterSuccess, true); assert.equal(f.addCalls.length, 0); assert.equal(f.serverRows()[0].id, r.serverRows[0].id); assert.equal(f.serverRows()[0].status, "completed"); }
});
async function trustedTap(page, target) { await target.scrollIntoViewIfNeeded(); const box = await target.boundingBox(); assert.ok(box && box.width > 0 && box.height > 0); await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); }
define("overlapping-independent-adds", { credits: [works[0], works[1]], allowAdd: true, heldIds: [works[0].external_id] }, async (f, r) => {
  await openPerson(f); await until(() => f.requests.some(x => x.kind === "library" && x.delivered), "Initial library read missing"); f.phase("A-held"); await chooseStatus(f, works[0], "보는 중"); await until(() => f.addCalls.some(x => x.body.external_id === works[0].external_id && x.held), "A did not enter response hold"); r.ADuringHold = await statusSnapshot(f, works[0]); r.BDuringHold = await statusSnapshot(f, works[1]);
  if (mode === "candidate") { assert.equal(r.ADuringHold.disabled, true); assert.equal(r.BDuringHold.disabled, false); await trustedTap(f.page, statusButton(f, works[0])); await trustedTap(f.page, statusButton(f, works[0])); await pause(50); assert.equal(f.addCalls.length, 1); }
  f.phase("B-before-A"); await chooseStatus(f, works[1], "봤어요"); await until(() => f.addCalls.some(x => x.body.external_id === works[1].external_id && x.delivered), "B add did not succeed"); await until(() => f.requests.some(x => x.kind === "library" && x.delivered && x.rowIds?.length === 1), "B library readback missing"); r.AAfterB = await statusSnapshot(f, works[0]); r.BAfterB = await statusSnapshot(f, works[1]);
  f.phase("release-A"); f.release(works[0].external_id); await until(() => f.addCalls.every(x => x.delivered) && f.requests.some(x => x.kind === "library" && x.delivered && x.rowIds?.length === 2), "Both actual saved rows did not read back"); await pause(250); r.AAfterBoth = await statusSnapshot(f, works[0]); r.BAfterBoth = await statusSnapshot(f, works[1]); r.rowsAfterBoth = f.serverRows().map(x => ({ id: x.id, status: x.status, sourceId: x.contents.source_id }));
  assert.equal(f.addCalls.length, 2); assert.equal(f.serverRows().length, 2); assert.equal(new Set(f.serverRows().map(x => x.id)).size, 2); if (r.AAfterBoth.disabled || /저장 중/.test(r.AAfterBoth.text)) r.observedIssues.push("A remains pending after its confirmed success/readback when B was the latest mutation");
  if (mode === "candidate") { assert.equal(r.AAfterBoth.disabled, false); assert.equal(r.BAfterBoth.disabled, false); assert.doesNotMatch(r.AAfterBoth.text, /저장 중/); assert.match(r.AAfterBoth.text, /보는 중/); assert.match(r.BAfterBoth.text, /봤어요/); }
});
const collisionMovie = { ...credit(91, "movie", "99313391"), title: "P133 동일숫자 영화 원본" }, collisionTV = { ...credit(92, "kdrama", "99313391"), title: "P133 동일숫자 TV 별도 작품" };
define("tmdb-movie-tv-numeric-namespace", { credits: [collisionMovie, collisionTV], rows: [libraryRow(collisionMovie, "completed", 91)] }, async (f, r) => {
  await openPerson(f); await until(() => f.requests.some(x => x.kind === "library" && x.delivered), "Movie library read missing"); await pause(150); r.movieFirst = { movie: await statusSnapshot(f, collisionMovie), tv: await statusSnapshot(f, collisionTV), dom: await dom(f.page) };
  f.phase("provider-reorders-credits"); f.setCredits([collisionTV, collisionMovie]); await button(f.page, "인물 정보 다시 불러오기").click(); await until(() => f.requests.some(x => x.kind === "person" && x.body.force_refresh === true && x.delivered), "Actual person refresh request missing"); await pause(150); r.tvFirst = { movie: await statusSnapshot(f, collisionMovie), tv: await statusSnapshot(f, collisionTV), dom: await dom(f.page) };
  r.input = { credits: [collisionMovie, collisionTV].map(identity), existing: identity(collisionMovie), serverRows: f.serverRows().map(x => ({ id: x.id, status: x.status, contentType: x.contents.content_type, sourceId: x.contents.source_id })) }; assert.equal(f.addCalls.length, 0); assert.equal(f.serverRows().length, 1);
  if (!r.movieFirst.tv.present) r.observedIssues.push("TV credit disappears behind same-number movie credit"); if (r.tvFirst.tv.present && /봤어요/.test(r.tvFirst.tv.text)) r.observedIssues.push("Unregistered TV credit inherits completed movie status when provider order reverses");
  if (mode === "candidate") { assert.ok(r.movieFirst.movie.present && r.movieFirst.tv.present && r.tvFirst.movie.present && r.tvFirst.tv.present); assert.match(r.movieFirst.movie.text, /봤어요/); assert.match(r.movieFirst.tv.text, /작품 추가/); assert.match(r.tvFirst.movie.text, /봤어요/); assert.match(r.tvFirst.tv.text, /작품 추가/);
    if (r.viewport.width === 390) { r.details = []; for (const work of [collisionMovie, collisionTV]) { const link = visible(f.page.getByRole("button")).filter({ hasText: work.title }).first(); await link.click(); await f.page.waitForURL(u => u.pathname.startsWith("/content/")); await visible(f.page.getByText(work.title, { exact: true })).waitFor(); const requested = f.requests.filter(x => x.kind === "content").at(-1); r.details.push({ title: work.title, url: f.page.url(), request: requested?.body, returnedIdentity: requested?.returnedIdentity, contentId: content(work).id }); assert.equal(requested?.body.media_type, work.content_type === "movie" ? "movie" : "tv"); assert.equal(requested?.returnedIdentity, identity(work)); await button(f.page, "뒤로").click(); await button(f.page, "인물 정보 다시 불러오기").waitFor(); } assert.notEqual(r.details[0].contentId, r.details[1].contentId); }
  }
});
async function cardSnapshot(page, title) { return page.evaluate(value => { const link = [...document.querySelectorAll('[role="button"]')].find(el => el.textContent.includes(value) && !el.closest('[aria-hidden="true"]')); const active = document.activeElement, b = link?.getBoundingClientRect(); let host = null; for (let el = link?.parentElement; el; el = el.parentElement) if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight) { host = el; break; } return { exists: Boolean(link), top: b?.top ?? null, height: b?.height ?? null, visible: Boolean(b && b.height && b.top >= 0 && b.bottom <= innerHeight), focused: active === link, scrollTop: host?.scrollTop ?? null, active: { role: active?.getAttribute("role"), name: active?.getAttribute("aria-label") || active?.textContent?.trim().slice(0, 100), isBody: active === document.body } }; }, title); }
define("long-credit-list-header-return-control", {}, async (f, r) => {
  await openPerson(f); const next = visible(f.page.getByRole("button", { name: /다음$/ })); await next.click(); await next.click(); const work = works[24], target = visible(f.page.getByRole("button")).filter({ hasText: work.title }).first(); await target.waitFor(); await target.scrollIntoViewIfNeeded(); await settle(f.page); await target.focus(); r.before = await cardSnapshot(f.page, work.title); r.pageBefore = await visible(f.page.getByText("3 / 5", { exact: true })).count(); await target.press("Enter"); await f.page.waitForURL(u => u.pathname.startsWith("/content/")); r.detailURL = f.page.url(); assert.equal(new URL(r.detailURL).searchParams.get("externalId"), work.external_id); await button(f.page, "뒤로").focus(); await button(f.page, "뒤로").press("Enter"); await button(f.page, "인물 정보 다시 불러오기").waitFor(); await settle(f.page); await pause(200); r.after = await cardSnapshot(f.page, work.title); r.pageAfter = await visible(f.page.getByText("3 / 5", { exact: true })).count(); await f.page.keyboard.press("Tab"); r.afterTab = await cardSnapshot(f.page, work.title); assert.equal(r.pageBefore, 1); assert.equal(r.pageAfter, 1); assert.equal(f.addCalls.length, 0); assert.ok(r.after.exists); assert.equal(r.before.visible, true); assert.equal(r.after.visible, true); assert.ok(Math.abs(r.after.top - r.before.top) <= 12); assert.equal(r.after.scrollTop, r.before.scrollTop); if (!r.after.visible || !r.after.focused) r.observedIssues.push("Credit-page state remains but original middle-card visibility/focus requires observation");
}, true);
define("add-failure-explicit-retry", { credits: [works[0], works[1]], allowAdd: true, addFailures: { [works[0].external_id]: 1 } }, async (f, r) => {
  await openPerson(f); await until(() => f.requests.some(x => x.kind === "library" && x.delivered), "Initial library read missing"); f.phase("add-503"); await chooseStatus(f, works[0], "보고 싶어요"); await until(() => f.addCalls.some(x => x.status === 503 && x.delivered), "First add failure missing"); await visible(f.page.getByText("저장하지 못했어요. 다시 시도해 주세요.", { exact: true })).waitFor(); r.afterFailure = { A: await statusSnapshot(f, works[0]), B: await statusSnapshot(f, works[1]), rows: f.serverRows() }; assert.equal(r.afterFailure.rows.length, 0); assert.equal(r.afterFailure.A.disabled, false); assert.match(r.afterFailure.A.text, /작품 추가/); assert.equal(r.afterFailure.B.disabled, false);
  f.phase("explicit-add-retry"); await chooseStatus(f, works[0], "보고 싶어요"); await until(() => f.requests.some(x => x.kind === "library" && x.delivered && x.rowIds?.length === 1), "Retried add did not read back"); await until(async () => !(await statusSnapshot(f, works[0])).disabled, "Retried add stayed pending"); r.afterRetry = { A: await statusSnapshot(f, works[0]), B: await statusSnapshot(f, works[1]), rows: f.serverRows().map(x => ({ id: x.id, sourceId: x.contents.source_id, status: x.status })) }; assert.equal(f.addCalls.length, 2); assert.deepEqual(f.addCalls.map(x => x.status), [503, 200]); assert.deepEqual(f.addCalls[0].body, f.addCalls[1].body); assert.equal(f.serverRows().length, 1); assert.equal(f.serverRows()[0].status, "wishlist"); assert.match(r.afterRetry.A.text, /보고 싶어요/); assert.match(r.afterRetry.B.text, /작품 추가/);
  await f.page.reload(); await button(f.page, "인물 정보 다시 불러오기").waitFor(); await until(async () => (await statusSnapshot(f, works[0])).text?.includes("보고 싶어요"), "Stored retried add did not restore after reload"); r.afterReload = await statusSnapshot(f, works[0]); assert.equal(f.addCalls.length, 2); assert.equal(f.serverRows()[0].id, r.afterRetry.rows[0].id);
}, true);
define("already-existing-race-preserves-record", { credits: [works[0], works[1]], allowAdd: true }, async (f, r) => {
  await openPerson(f); await until(() => f.requests.some(x => x.kind === "library" && x.delivered && x.rowIds?.length === 0), "Initial empty library read missing"); r.before = await statusSnapshot(f, works[0]); const existing = libraryRow(works[0], "completed", 71); f.setServerRows([existing]); f.phase("existing-row-arrives-before-submit"); await chooseStatus(f, works[0], "보는 중"); await until(() => f.addCalls.some(x => x.delivered && x.alreadyExists === true) && f.requests.some(x => x.kind === "library" && x.delivered && x.rowIds?.includes(existing.id)), "Existing-row response/readback missing"); await pause(150); r.after = { A: await statusSnapshot(f, works[0]), B: await statusSnapshot(f, works[1]), dom: await dom(f.page), response: f.addCalls[0].response }; r.undoVisible = await button(f.page, "실행 취소").isVisible().catch(() => false); r.existingToastVisible = await visible(f.page.getByText("이미 내 작품에 있어요. 저장된 감상 상태를 표시해요.", { exact: true })).isVisible(); r.deleteRequests = f.requests.filter(x => x.method === "DELETE"); assert.equal(f.addCalls.length, 1); assert.equal(f.serverRows().length, 1); assert.equal(f.serverRows()[0].id, existing.id); assert.equal(f.serverRows()[0].status, "completed"); assert.deepEqual(f.serverRows()[0].status_flags, ["completed"]); assert.equal(r.deleteRequests.length, 0); assert.match(r.after.B.text, /작품 추가/);
  if (!r.existingToastVisible || r.undoVisible || !/봤어요/.test(r.after.A.text)) r.observedIssues.push("already_exists response preserves server record but UI shows requested/new-add status or destructive new-add undo");
  if (mode === "candidate") { assert.match(r.after.A.text, /봤어요/); assert.equal(r.after.A.disabled, false); assert.equal(r.existingToastVisible, true); assert.equal(r.undoVisible, false); }
}, true);
define("cached-library-read-failure-recovery", { credits: [works[0], works[1]], rows: [libraryRow(works[0], "completed", 1)], allowAdd: true, allowNewUndoDeleteFailure: true }, async (f, r) => {
  await openPerson(f); await until(async () => (await statusSnapshot(f, works[0])).text?.includes("봤어요"), "Initial cached completed status missing"); const query = visible(f.page.getByRole("textbox", { name: "작품 활동 검색", exact: true })); await query.fill("P133-"); r.before = { A: await statusSnapshot(f, works[0]), B: await statusSnapshot(f, works[1]), rows: f.serverRows().map(x => ({ id: x.id, status: x.status })) };
  f.setLibraryError(true); f.setLibraryHold(true); f.phase("new-add-invalidates-library-held"); await chooseStatus(f, works[1], "보는 중"); await until(() => f.addCalls.length === 1 && f.addCalls[0].delivered && f.requests.some(x => x.kind === "library" && x.held && !x.delivered), "New add did not commit before held readback"); r.beforeUndo = { B: await statusSnapshot(f, works[1]), newRowId: f.addCalls[0].savedRowId, rows: f.serverRows().map(x => ({ id: x.id, status: x.status })) };
  const undo = button(f.page, "실행 취소"); await undo.waitFor(); f.phase("new-row-undo-fails-before-read-error"); await undo.click(); await until(() => f.deleteCalls.length === 1 && f.deleteCalls[0].delivered, "New-row undo DELETE failure was not observed"); await pause(100); r.afterUndoFailure = { B: await statusSnapshot(f, works[1]), requests: f.deleteCalls.map(x => ({ targetId: x.targetId, status: x.status })) }; assert.equal(f.serverRows().find(x => x.id === r.beforeUndo.newRowId)?.status, "watching"); if (mode === "candidate") assert.match(r.afterUndoFailure.B.text, /보는 중/);
  f.setLibraryHold(false); await until(() => f.requests.filter(x => x.kind === "library" && x.status === 503 && x.delivered).length >= 8, "Cached library read did not exhaust installed retries"); await pause(1200); r.failed = { A: await statusSnapshot(f, works[0]), B: await statusSnapshot(f, works[1]), query: await query.inputValue(), dom: await dom(f.page) }; r.warningVisible = await visible(f.page.getByText("최신 감상 기록을 불러오지 못했어요. 이전에 불러온 기록을 표시해요.", { exact: true })).isVisible(); const retry = button(f.page, "감상 기록 다시 불러오기"); r.retryVisible = await retry.isVisible().catch(() => false); assert.equal(f.addCalls.length, 1); assert.equal(f.deleteCalls.length, 1); assert.equal(f.serverRows().length, 2); assert.equal(f.serverRows().find(x => x.id === r.before.rows[0].id)?.status, "completed"); assert.equal(r.failed.query, "P133-"); assert.match(r.failed.A.text, /봤어요/);
  if (!r.warningVisible || !r.retryVisible || !r.failed.A.disabled) r.observedIssues.push("Cached library read failure keeps old content without a clear read-only recovery or write guard");
  if (mode === "candidate") { assert.equal(r.warningVisible, true); assert.equal(r.retryVisible, true); assert.equal(r.failed.A.disabled, true); assert.equal(r.failed.B.disabled, true); await trustedTap(f.page, statusButton(f, works[1])); assert.equal(f.addCalls.length, 1); f.setLibraryError(false); await retry.focus(); await retry.press("Enter"); await until(async () => f.requests.some(x => x.kind === "library" && x.delivered && x.rowIds?.length === 2) && !(await statusSnapshot(f, works[0])).disabled, "Cached read retry did not recover"); r.recovered = { A: await statusSnapshot(f, works[0]), B: await statusSnapshot(f, works[1]), query: await query.inputValue() }; assert.match(r.recovered.A.text, /봤어요/); assert.match(r.recovered.B.text, /보는 중/); assert.equal(r.recovered.query, "P133-"); assert.equal(f.addCalls.length, 1); assert.equal(f.deleteCalls.length, 1); assert.equal(f.serverRows().length, 2); }
}, true);

define("158 single-status", { credits: [works[0], works[1]], rows: [libraryRow(works[0], "completed", 1)] }, async (f, r) => {
  await openPerson(f);
  const saved = button(f.page, works[0].title + " 감상 상태 변경");
  await saved.waitFor();
  const row = saved.locator("..");
  const detail = row.getByRole("button").filter({ hasText: works[0].title });
  const unsaved = button(f.page, works[1].title + " 감상 상태 추가");
  await unsaved.waitFor();
  r.saved = {
    occurrences: ((await row.innerText()).match(/봤어요/g) || []).length,
    buttonOccurrences: ((await saved.innerText()).match(/봤어요/g) || []).length,
    linkName: await detail.getAttribute("aria-label")
  };
  assert.equal(r.saved.occurrences, 1);
  assert.equal(r.saved.buttonOccurrences, 1);
  assert.match(r.saved.linkName ?? "", /, 봤어요$/);
  assert.match(await unsaved.innerText(), /작품 추가/);
}, true);

fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "registered-cases.json"), JSON.stringify({ mode, registeredCases }, null, 2));

for (const variant of ["success", "user", "empty", "detail503", "write503"]) {
  define("160 detail-name-sync " + variant, { nameSync: {
    favorite: { id: uuid(777), user_id: uid, source: "tmdb", external_id: personId, category: "actor",
      name: "長瀬智也", original_name: "長瀬智也", name_ko: variant === "user" ? "직접 입력" : null,
      name_ko_source: variant === "user" ? "user" : null, profile_url: null, known_for: [],
      name_ko_checked_at: new Date().toISOString(), created_at: "2026-11-28", updated_at: "2026-11-28" },
    detailName: variant === "empty" ? null : "합성 표기",
    detailError: variant === "detail503", writeError: variant === "write503"
  } }, async f => {
    const writes = () => f.requests.filter(entry => entry.kind === "name-sync");
    await f.page.goto(base + `/people/tmdb:${personId}?source=tmdb&externalId=${personId}&category=actor`);
    await until(() => f.requests.some(entry => entry.kind === "person" && entry.delivered), "Person response missing");
    if (["success", "write503"].includes(variant)) {
      await until(() => writes().some(entry => entry.delivered), "Detail name did not sync");
      assert.equal(writes()[0].body.name_ko, "합성 표기");
      assert.equal(writes()[0].body.name_ko_source, "kana");
    }
    await pause(500);
    const count = variant === "success" || variant === "write503" ? 1 : 0;
    assert.equal(writes().length, count);
    assert.equal(await f.page.getByRole("alert").count(), 0);
    if (variant === "success") {
      await f.page.reload();
      await button(f.page, "인물 정보 다시 불러오기").waitFor();
      await pause(500);
      assert.equal(writes().length, 1);
    }
  }, true);
}
