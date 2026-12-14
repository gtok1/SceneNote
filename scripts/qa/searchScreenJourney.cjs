// Search-screen synthetic UI QA. Headless only, port 0, no capture/trace/OS input.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_SEARCH_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT && process.env.SCENENOTE_UI_ARTIFACTS);
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT), artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS), api = "https://fixture.invalid";
let browser, server, base;
const reports = [];
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(fn, message, timeout = 7000) { const end = Date.now() + timeout; while (Date.now() < end) { if (await fn()) return; await pause(20); } throw new Error(message); }
const visible = locator => locator.filter({ visible: true });
const field = page => visible(page.getByRole("textbox", { name: "콘텐츠 검색어", exact: true }));
const button = (page, name) => visible(page.getByRole("button", { name, exact: true }));
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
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
after(async () => { fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, mode + "-summary.json"), JSON.stringify({ mode, webRoot, reports }, null, 2)); await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); }); });
const uid = "10000000-0000-4000-8000-000000000132";
const user = { id: uid, email: "search132@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const auth = { access_token: "synthetic-only", refresh_token: "synthetic-refresh", token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 7200, user };
const works = Array.from({ length: 50 }, (_, i) => ({ external_source: "anilist", external_id: String(99213200 + i + 1), content_type: "anime", title_primary: `SEARCH132-${String(i + 1).padStart(3, "0")} 긴 한국어 작품 제목과 주인공의 기억을 찾아가는 이야기`, title_original: `Synthetic Search Work ${i + 1}`, poster_url: null, overview: null, air_year: 2026, air_date: "2026-01-01", end_date: null, episode_count: null, has_seasons: true, anime_format: "TV", origin_country: ["JP"], genres: ["Animation"], match_titles: ["긴검색"] }));
const drama = { ...works[0], external_source: "tvmaze", external_id: "99213299", content_type: "kdrama", title_primary: "SEARCH132-DRAMA 현재 드라마 결과", title_original: "Synthetic Drama", origin_country: ["KR"], genres: ["Drama"], anime_format: undefined };
function typeOf(body) { return body.mediaTypes?.length === 1 ? body.mediaTypes[0] : body.media_type || "all"; }
async function fixture(report, options = {}) {
  const context = await browser.newContext({ viewport: report.viewport, isMobile: report.viewport.width < 500, hasTouch: report.viewport.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  await context.addInitScript(value => localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)), auth);
  const requests = [], profileWrites = [], fixtureErrors = [], blocked = [], pageErrors = [], hydration = [], cancellations = [], gates = [], rules = [];
  let filters = {}, phase = "setup", closing = false, profileFailures = options.profileFailures || 0;
  const setRule = (query, type, values) => { const prior = rules.find(r => r.query === query && r.type === type); if (prior) Object.assign(prior, values); else rules.push({ query, type, ...values }); };
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), name = url.pathname, method = req.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, path: name, method }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,OPTIONS", "access-control-expose-headers": "content-range,retry-after", "retry-after": "0", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const body = method === "POST" && req.postData() ? req.postDataJSON() : undefined;
    const entry = { phase, name, method, body, at: Date.now(), status: null, held: false, delivered: false }; requests.push(entry);
    const single = (req.headers().accept || "").includes("pgrst.object"); const shape = rows => single ? rows[0] ?? null : rows;
    const readOnly = () => assert.ok(["GET", "HEAD"].includes(method), `Unexpected ${method}: ${name}`);
    let data = [], status = 200;
    try {
      assert.equal(req.headers().authorization, "Bearer synthetic-only");
      if (name.endsWith("/auth/v1/user")) { readOnly(); data = user; }
      else if (name.endsWith("/profiles")) {
        if (method === "POST") { assert.ok(options.allowFilters); assert.deepEqual(Object.keys(body).sort(), ["id", "search_filters"]); assert.equal(body.id, uid); assert.equal(url.searchParams.get("on_conflict"), "id"); const applied = profileFailures === 0; if (applied) filters = structuredClone(body.search_filters); else { profileFailures--; status = 503; } profileWrites.push({ phase, method, body: structuredClone(body), status, applied }); }
        else readOnly(); data = status === 503 ? { message: "합성 검색 조건 저장 실패. 입력은 유지했어요." } : shape([{ id: uid, search_filters: filters, subscribed_otts: [], subscribed_ott_ids: [] }]);
      } else if (name.endsWith("/functions/v1/search-content") || name.endsWith("/functions/v1/search-person-content")) {
        assert.equal(method, "POST"); assert.equal(typeof body.query, "string");
        const kind = name.endsWith("/search-content") ? "title" : "person"; entry.kind = kind; entry.query = body.query; entry.type = typeOf(body);
        const rule = rules.find(r => r.query === body.query && (r.type === entry.type || r.type === "*"));
        const titlePage = kind === "title" ? rule?.pages?.[body.page || 1] : undefined;
        status = titlePage?.status ?? (kind === "person" ? rule?.personStatus : rule?.titleStatus) ?? rule?.status ?? 200; entry.status = status;
        if (kind === "title" && rule?.hold) { entry.held = true; await new Promise(resolve => { const timer = setTimeout(() => { fixtureErrors.push({ phase, message: "Search response gate exceeded 10 seconds" }); resolve(); }, 10000); gates.push({ query: body.query, type: entry.type, release: () => { clearTimeout(timer); resolve(); } }); }); }
        if (status !== 200) data = { message: "합성 검색 실패. 다시 시도해 주세요." };
        else if (kind === "person") data = { people: [], results: [], failedSources: [], query: body.query, total: 0 };
        else if (titlePage) data = { ...titlePage.response, page: body.page || 1, query: body.query, sources: ["anilist"], failedSources: [], partial: false, cached: false };
        else { const selected = body.query === "가나" ? [] : entry.type === "drama" ? [drama] : works; data = { results: selected, sources: ["anilist", "tvmaze"], failedSources: [], partial: false, cached: false, page: body.page || 1, total: selected.length, hasNextPage: false, query: body.query, normalizedQuery: body.query }; }
      } else if (name.endsWith("/functions/v1/get-content-detail")) {
        assert.equal(method, "POST"); const work = [...works, drama].find(w => w.external_source === body.api_source && w.external_id === body.external_id); assert.ok(work); data = { content: { ...work, cast: [], crew: [] }, seasons: [], from_db: false };
      } else if (name.endsWith("/functions/v1/get-watch-providers")) { assert.equal(method, "POST"); assert.ok([...works, drama].some(w => w.external_source === body.api_source && w.external_id === body.external_id)); data = { lookup_version: 2, requested_season_number: body.season_number ?? null, provider_scope: null, external_source: body.api_source, external_id: body.external_id, region: "KR", providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-01-01" };
      } else if (name.endsWith("/functions/v1/personalized-recommendations")) {
        assert.equal(method, "POST"); data = { discovery_mode: "latest", applied_filters: body, items: [], failed_sources: [], has_more: false, next_cursor: null, is_exhausted: true, profile_mode: "light", partial: false, warnings: [] };
      } else if (["popular-recommendations", "similar-content", "search-people"].some(n => name.endsWith("/functions/v1/" + n))) { assert.equal(method, "POST"); data = { results: [], items: [], total: 0, failedSources: [], failed_sources: [], has_more: false, hasNextPage: false, next_cursor: null, is_exhausted: true }; }
      else { readOnly(); data = shape([]); headers["content-range"] = "0-0/0"; }
      entry.status = status; await route.fulfill({ status, headers, body: JSON.stringify(data) }); entry.delivered = true;
    } catch (error) { if (closing || req.failure()?.errorText || /Target.*closed|already handled|invalid interception/i.test(error.message)) cancellations.push({ name, query: body?.query, message: error.message }); else fixtureErrors.push({ phase, name, method, message: error.message }); if (!closing) await route.abort().catch(() => {}); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(7500);
  page.on("pageerror", e => pageErrors.push(e.message)); page.on("console", m => { if (["error", "warning"].includes(m.type()) && /hydrat|server rendered|#418/i.test(m.text())) hydration.push(m.text()); });
  page.on("dialog", async d => { fixtureErrors.push({ message: "Unexpected " + d.type() }); await d.dismiss(); });
  return { page, context, requests, profileWrites, fixtureErrors, blocked, pageErrors, hydration, rules, report, setRule,
    phase(value) { phase = value; }, storedFilters() { return structuredClone(filters); }, release(query, type) { const rule = rules.find(r => r.query === query && r.type === type); if (rule) rule.hold = false; for (const gate of gates.filter(g => g.query === query && (!type || g.type === type))) gate.release(); },
    async close() { closing = true; for (const gate of gates) gate.release(); report.final = { url: page.url(), requests, profileWrites, fixtureErrors, blocked, pageErrors, hydration, cancellations }; await context.close(); } };
}
async function dom(page) { return page.evaluate(() => ({ text: document.body.innerText.slice(-6500), controls: [...document.querySelectorAll('[role="button"],input,[role="checkbox"]')].filter(el => { const r = el.getBoundingClientRect(); return r.width && r.height && !el.closest('[aria-hidden="true"]'); }).map(el => ({ role: el.getAttribute("role"), label: el.getAttribute("aria-label"), text: el.textContent.trim().slice(0, 100) })) })); }
async function openSearch(f) { assert.equal((await f.page.goto(base + "/library")).status(), 200); await button(f.page, "검색으로 이동").waitFor(); await button(f.page, "검색으로 이동").click(); await field(f.page).waitFor(); await until(() => field(f.page).isEditable(), "Search preferences did not become ready"); f.report.entryDOM = await dom(f.page); }
const searches = f => f.requests.filter(r => r.kind === "title" || r.kind === "person");
const noResults = page => visible(page.getByText("검색 결과가 없어요", { exact: true }));
async function typeQuery(f, query) { await field(f.page).fill(query); await field(f.page).press("Enter"); await until(() => searches(f).some(r => r.query === query), "Actual search request missing"); }
async function snapshot(f) { return { value: await field(f.page).inputValue(), at: Date.now(), titleRequests: searches(f).filter(r => r.kind === "title").map(r => ({ query: r.query, type: r.type, status: r.status, delivered: r.delivered })), personRequests: searches(f).filter(r => r.kind === "person").map(r => ({ query: r.query, status: r.status })), noResultsShown: await noResults(f.page).isVisible().catch(() => false), focusInput: await field(f.page).evaluate(el => document.activeElement === el) }; }

const allProfiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
const includesWidth = ({ width }) => !process.env.SCENENOTE_SEARCH_WIDTHS || process.env.SCENENOTE_SEARCH_WIDTHS.split(",").map(Number).includes(width);
const profiles = allProfiles.filter(includesWidth);
const registeredCases = [];
function define(name, profile, options, run) {
  registeredCases.push({ name, width: profile.width });
  test(`${mode} ${name} ${profile.width}`, { timeout: 45000 }, async () => {
    const report = { name, mode, viewport: profile, observedIssues: [] }; reports.push(report); let f;
    try { f = await fixture(report, options); await run(f, report); report.layout = await f.page.evaluate(() => ({ width: innerWidth, height: innerHeight, documentWidth: document.documentElement.scrollWidth, horizontalOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth) })); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); report.completed = true; }
    catch (error) { report.completed = false; report.error = { message: error.message, stack: error.stack }; if (f) report.failureDOM = await dom(f.page).catch(() => null); throw error; }
    finally { if (f) await f.close(); fs.writeFileSync(path.join(artifacts, `${mode}-${name}-${profile.width}.json`), JSON.stringify(report, null, 2)); }
  });
}
for (const profile of profiles) define("first-input-versus-completed-empty", profile, {}, async (f, r) => {
  await openSearch(f); f.phase("raw-composing-jamo"); await field(f.page).fill("가ㄴ"); await pause(340); await field(f.page).press("Enter"); await settle(f.page); r.jamo = await snapshot(f); r.jamo.composingMessageShown = await visible(f.page.getByText("검색어 입력을 마치면 검색할 수 있어요.", { exact: true })).isVisible().catch(() => false); assert.equal(searches(f).length, 0);
  await button(f.page, "검색어 지우기").click(); assert.equal(await field(f.page).inputValue(), ""); assert.equal(await field(f.page).evaluate(el => document.activeElement === el), true);
  f.setRule("가나", "*", { hold: true }); f.phase("two-completed-characters-before-debounce"); const started = Date.now(); await field(f.page).fill("가나"); await settle(f.page); r.beforeDebounce = { ...await snapshot(f), elapsedMs: Date.now() - started }; r.beforeDebounce.preparingMessageShown = await visible(f.page.getByText("검색을 준비하고 있어요.", { exact: true })).isVisible().catch(() => false); assert.ok(r.beforeDebounce.elapsedMs < 300); assert.equal(searches(f).length, 0);
  await until(() => searches(f).some(x => x.kind === "title" && x.query === "가나" && x.held), "300ms debounce title request did not arrive"); r.pending = await snapshot(f); f.release("가나"); await noResults(f.page).waitFor(); r.completedEmpty = await snapshot(f); assert.ok(searches(f).filter(x => x.kind === "title").every(x => x.query === "가나")); assert.ok(searches(f).every(x => !/[ᄀ-ᇿ㄰-㆏]/.test(x.query))); assert.equal(f.profileWrites.length, 0);
  if (r.jamo.noResultsShown || r.beforeDebounce.noResultsShown) r.observedIssues.push("A zero-result conclusion is shown before any completed-query request exists");
  if (mode === "candidate") { assert.equal(r.jamo.noResultsShown, false); assert.equal(r.jamo.composingMessageShown, true); assert.equal(r.beforeDebounce.noResultsShown, false); assert.equal(r.beforeDebounce.preparingMessageShown, true); assert.equal(r.pending.noResultsShown, false); assert.equal(r.completedEmpty.noResultsShown, true); }
});
for (const profile of [...allProfiles, { width: 768, height: 1024 }].filter(includesWidth)) define("composing-after-completed-search", profile, {}, async (f, r) => {
  await f.context.addInitScript(owner => {
    localStorage.setItem("scenenote-search-history", JSON.stringify({
      version: 1, state: { queriesByUserId: { [owner]: ["예ㅈ"] } }
    }));
  }, uid);
  await openSearch(f);
  const page = f.page, input = field(page);
  await typeQuery(f, "가나");
  await noResults(page).waitFor();
  const before = searches(f).length;

  const hint = visible(page.getByText("검색어 입력을 마치면 검색할 수 있어요.", { exact: true }));
  await input.fill("다ㄴ");
  await input.press("Enter");
  assert.ok(await hint.isVisible(), "164 T-6: Enter on unfinished input shows the composing hint");
  await button(page, "검색").click();
  assert.ok(await hint.isVisible(), "The search button also explains the blocked submit");
  await pause(360);
  r.extraRequests = searches(f).slice(before).map(({ kind, query }) => ({ kind, query }));
  assert.equal(await input.inputValue(), "다ㄴ");
  assert.ok(await noResults(page).isVisible());

  await input.fill("다ㅁ");
  assert.equal(await hint.isVisible(), false, "Typing another unfinished input hides the submit hint");
  await button(page, "검색").click();
  assert.ok(await hint.isVisible(), "Clicking search on the new unfinished input shows its own hint");
  await typeQuery(f, "다나");
  assert.equal(await hint.isVisible(), false, "Completing the input dismisses the composing hint");
  await button(page, works[0].title_primary + " 상세 보기").waitFor();
  assert.deepEqual(searches(f).filter(item => item.query === "다나").map(item => item.kind).sort(), ["person", "title"]);
  await button(page, "검색어 지우기").click();
  const shortcuts = button(page, "최근 검색어와 예시 검색");
  if (await shortcuts.isVisible() && await shortcuts.getAttribute("aria-expanded") === "false") await shortcuts.click();
  await button(page, "다나 검색 기록 삭제").waitFor();
  assert.ok(await button(page, "가나 검색 기록 삭제").isVisible());
  r.incompleteHistory = await button(page, "다ㄴ 검색 기록 삭제").count();
  if (mode === "candidate") assert.deepEqual({ requests: r.extraRequests, historyEntries: r.incompleteHistory }, { requests: [], historyEntries: 0 });

  const beforeHistory = searches(f).length;
  await button(page, "예ㅈ").click();
  assert.equal(await input.inputValue(), "예ㅈ");
  assert.ok(await hint.isVisible(), "Selecting an unfinished history entry shows the composing hint");
  await input.press("Enter");
  assert.ok(await hint.isVisible());
  await pause(360);
  assert.equal(searches(f).length, beforeHistory);
  await typeQuery(f, "예전");
  await button(page, works[0].title_primary + " 상세 보기").waitFor();
});
for (const profile of profiles) define("raw-new-query-fast-retry", profile, {}, async (f, r) => {
  await openSearch(f); const a = "오류작품A", b = "새작품B"; f.setRule(a, "*", { status: 503 }); f.setRule(b, "*", { hold: true }); await typeQuery(f, a);
  const retry = button(f.page, "다시 시도"); await retry.waitFor(); const before = searches(f).length; f.phase("raw-B-immediate-retry"); const started = Date.now(); await field(f.page).fill(b); await retry.click({ force: true }); r.retryClickMs = Date.now() - started; assert.ok(r.retryClickMs < 300, "Harness did not exercise Retry before debounce");
  await pause(160); r.immediateRequests = searches(f).slice(before).map(x => ({ kind: x.kind, query: x.query, atMs: x.at - started })); r.raw = await snapshot(f);
  await until(() => searches(f).some(x => x.kind === "title" && x.query === b), "New query did not eventually request"); f.release(b); await visible(f.page.getByRole("button", { name: `${works[0].title_primary} 상세 보기`, exact: true })).waitFor(); await pause(360); r.afterDebounceRequests = searches(f).slice(before).map(x => ({ kind: x.kind, query: x.query, atMs: x.at - started }));
  if (r.immediateRequests.some(x => x.query === a)) r.observedIssues.push("Retry re-requests old A after input already contains completed B"); assert.ok(searches(f).every(x => !/[ᄀ-ᇿ㄰-㆏]/.test(x.query))); assert.equal(f.profileWrites.length, 0);
  if (mode === "candidate") { for (const kind of ["title", "person"]) { assert.equal(r.immediateRequests.filter(x => x.kind === kind && x.query === b).length, 1); assert.equal(r.afterDebounceRequests.filter(x => x.kind === kind && x.query === b).length, 1); } assert.equal(r.afterDebounceRequests.filter(x => x.query === a).length, 0); }
});
async function openFilters(f) { await visible(f.page.locator('[role="button"][aria-expanded]')).filter({ hasText: /필터/ }).first().click(); await visible(f.page.getByRole("checkbox", { name: "작품 유형: 애니", exact: true })).waitFor(); }
const typeBox = (f, type) => visible(f.page.getByRole("checkbox", { name: "작품 유형: " + (type === "anime" ? "애니" : "드라마"), exact: true }));
async function chooseType(f, selected) { for (const type of ["anime", "drama"]) { const box = typeBox(f, type); if ((await box.getAttribute("aria-checked") === "true") !== (type === selected)) await box.click(); } }
async function waitFiltersClosed(f) { await until(async () => !(await typeBox(f, "anime").isVisible()), "Search filter sheet did not close"); }
async function applyType(f, type) { await openFilters(f); await chooseType(f, type); await button(f.page, "적용").click(); await waitFiltersClosed(f); }
async function detailJourney(f, r, view, back) {
  await openSearch(f); await applyType(f, "anime"); await typeQuery(f, "긴검색"); await visible(f.page.getByRole("button", { name: view === "detail" ? /자세히$/ : /갤러리$/ })).click(); const first = visible(f.page.getByRole("button", { name: `${works[0].title_primary} 상세 보기`, exact: true })); await first.waitFor();
  const host = await first.evaluateHandle(node => { for (let el = node.parentElement; el; el = el.parentElement) if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 100) return el; return null; }); assert.ok(await host.evaluate(el => Boolean(el))); await host.evaluate(el => { el.scrollTop = el.scrollHeight * .53; }); await settle(f.page); await pause(100);
  if (view === "gallery" && r.viewport.width === 320) {
    r.sourcePreparation = await f.page.evaluate(() => { const rows = [...document.querySelectorAll('[role="button"][aria-label]')].filter(el => /SEARCH132-\d{3}.*상세 보기/.test(el.getAttribute("aria-label") || "")).map(el => ({ label: el.getAttribute("aria-label"), top: el.getBoundingClientRect().top, height: el.getBoundingClientRect().height })).filter(row => row.height > 0 && row.height < innerHeight - 280); const near = rows.sort((a, b) => Math.abs(a.top + a.height / 2 - innerHeight / 2) - Math.abs(b.top + b.height / 2 - innerHeight / 2))[0]; return near ? { ...near, alignTop: 200, scrollDelta: near.top - 200 } : null; });
    assert.ok(r.sourcePreparation, "Narrow gallery needs a real mid-list card fitting the existing origin bounds"); await host.evaluate((el, delta) => { el.scrollTop += delta; }, r.sourcePreparation.scrollDelta); await settle(f.page); await pause(100);
  }
  r.before = await f.page.evaluate(() => { const nodes = [...document.querySelectorAll('[role="button"]')].filter(el => /SEARCH132-\d{3}.*상세 보기/.test(el.getAttribute("aria-label") || "")); const row = nodes.find(el => { const b = el.getBoundingClientRect(); return b.top > 180 && b.bottom < innerHeight - 100; }); return row ? { label: row.getAttribute("aria-label"), top: row.getBoundingClientRect().top } : null; }); assert.ok(r.before);
  const target = visible(f.page.getByRole("button", { name: r.before.label, exact: true })); await target.focus(); r.originKeyboardFocus = await keyboardReturnSnapshot(f.page, r.before.label); await target.press("Enter"); await f.page.waitForURL(u => u.pathname.startsWith("/content/")); r.detailURL = f.page.url(); r.expectedExternalId = works[Number(r.before.label.match(/SEARCH132-(\d{3})/)[1]) - 1].external_id; assert.equal(new URL(r.detailURL).searchParams.get("externalId"), r.expectedExternalId);
  if (back === "browser") await f.page.goBack({ waitUntil: "domcontentloaded" }); else { await button(f.page, "뒤로").focus(); r.backKeyboardFocus = await keyboardReturnSnapshot(f.page, r.before.label); await button(f.page, "뒤로").press("Enter"); }
  await field(f.page).waitFor();
  await settle(f.page); await pause(200); r.after = await snapshot(f); r.savedFilters = f.profileWrites.at(-1)?.body.search_filters; r.beforeTab = await keyboardReturnSnapshot(f.page, r.before.label);
  r.returnRow = await target.evaluate(el => { const b = el.getBoundingClientRect(); return { visible: b.top >= 0 && b.bottom <= innerHeight, top: b.top, focused: document.activeElement === el }; }).catch(() => null);
  r.viewSelected = await visible(f.page.getByRole("button", { name: view === "detail" ? /자세히$/ : /갤러리$/ })).getAttribute("aria-pressed");
  await f.page.keyboard.press("Tab"); await settle(f.page); r.afterOneTab = await keyboardReturnSnapshot(f.page, r.before.label);
  assert.equal(r.after.value, "긴검색"); assert.deepEqual(r.savedFilters.mediaTypes, ["anime"]); assert.equal(r.viewSelected, "true"); assert.equal(f.profileWrites.length, 1);
  if (!r.returnRow?.visible || !r.returnRow?.focused) r.observedIssues.push("Search detail return loses middle card visibility or keyboard focus");
  if (mode === "candidate") { assert.ok(r.returnRow?.visible && r.returnRow?.focused); assert.ok(Math.abs(r.returnRow.top - r.before.top) <= 12); const marker = r.before.label.match(/SEARCH132-(\d{3})/)[1]; assert.equal(r.afterOneTab.active.cardMarker, marker); assert.equal(r.afterOneTab.active.isSearchInput, false); assert.match(r.afterOneTab.active.name, /비슷한 작품 찾기|보고 싶음|완료/); assert.equal(r.afterOneTab.target.scrollTop, r.beforeTab.target.scrollTop); }
}
for (const profile of profiles) define("deep-result-detail-header-return", profile, { allowFilters: true }, (f, r) => detailJourney(f, r, "detail", "header"));
for (const profile of profiles.filter(p => p.width !== 390)) define("gallery-detail-browser-return", profile, { allowFilters: true }, (f, r) => detailJourney(f, r, "gallery", "browser"));
const phone = profiles.find(p => p.width === 390);
if (phone) define("late-previous-classification", phone, { allowFilters: true }, async (f, r) => {
  await openSearch(f); const q = "분류찾기"; await typeQuery(f, q); await visible(f.page.getByRole("button", { name: `${works[0].title_primary} 상세 보기`, exact: true })).waitFor(); f.setRule(q, "anime", { hold: true, status: 503 }); await applyType(f, "anime"); await until(() => searches(f).some(x => x.kind === "title" && x.type === "anime" && x.held), "Old classification did not enter hold"); await applyType(f, "drama"); await visible(f.page.getByRole("button", { name: `${drama.title_primary} 상세 보기`, exact: true })).waitFor(); f.release(q, "anime"); await pause(150); r.afterLate = await snapshot(f); r.dramaVisible = await visible(f.page.getByRole("button", { name: `${drama.title_primary} 상세 보기`, exact: true })).isVisible(); assert.equal(r.dramaVisible, true); assert.equal(r.afterLate.value, q); assert.equal(f.profileWrites.length, 2); assert.equal(await visible(f.page.getByText("검색 결과를 불러오지 못했어요.", { exact: true })).count(), 0);
});
if (phone) define("filter-cancel-failure-and-explicit-apply", phone, { allowFilters: true, profileFailures: 1 }, async (f, r) => {
  await openSearch(f); await openFilters(f); await chooseType(f, "anime"); await button(f.page, "필터 취소").click(); await waitFiltersClosed(f); assert.equal(f.profileWrites.length, 0); r.afterCancel = { writes: 0, stored: f.storedFilters() };
  await openFilters(f); assert.equal(await typeBox(f, "anime").getAttribute("aria-checked"), "false"); await chooseType(f, "anime"); await button(f.page, "적용").click(); await button(f.page, "다시 시도").waitFor();
  r.afterFailure = { animeChecked: await typeBox(f, "anime").getAttribute("aria-checked"), stored: f.storedFilters(), writes: f.profileWrites.length }; assert.equal(r.afterFailure.animeChecked, "true"); assert.equal(r.afterFailure.writes, 1); assert.deepEqual(r.afterFailure.stored, {});
  await button(f.page, "다시 시도").click(); await waitFiltersClosed(f); r.finalStored = f.storedFilters(); assert.deepEqual(f.profileWrites.map(x => x.status), [503, 200]); assert.deepEqual(f.profileWrites.map(x => x.applied), [false, true]); assert.deepEqual(f.profileWrites[0].body, f.profileWrites[1].body); assert.deepEqual(r.finalStored.mediaTypes, ["anime"]); assert.equal(f.profileWrites.length, 2);
});
if (phone) define("same-query-retries-only-failed-title", phone, {}, async (f, r) => {
  await openSearch(f); const q = "선택재시도"; f.setRule(q, "*", { titleStatus: 503, personStatus: 200 }); await typeQuery(f, q); await button(f.page, "다시 시도").waitFor(); const count = searches(f).length; f.setRule(q, "*", { titleStatus: 200 }); await button(f.page, "다시 시도").click(); await visible(f.page.getByRole("button", { name: `${works[0].title_primary} 상세 보기`, exact: true })).waitFor(); await pause(360); r.retried = searches(f).slice(count).map(x => ({ kind: x.kind, query: x.query, status: x.status })); assert.deepEqual(r.retried.map(x => x.kind), ["title"]); assert.equal(r.retried[0].query, q); assert.equal(r.retried[0].status, 200); assert.equal(f.profileWrites.length, 0);
});
async function keyboardReturnSnapshot(page, targetLabel) {
  return page.evaluate(label => {
    const active = document.activeElement, name = active?.getAttribute("aria-label") || active?.textContent?.trim().slice(0, 150) || null;
    const target = [...document.querySelectorAll('[role="button"][aria-label]')].find(el => el.getAttribute("aria-label") === label);
    let host = null; for (let el = target?.parentElement; el; el = el.parentElement) if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 100) { host = el; break; }
    const rect = target?.getBoundingClientRect(); const marker = name?.match(/SEARCH132-(\d{3})/)?.[1] || null;
    return { active: { tag: active?.tagName || null, role: active?.getAttribute("role") || null, name, isSearchInput: active?.getAttribute("aria-label") === "콘텐츠 검색어", cardMarker: marker, isBody: active === document.body }, target: { label, top: rect?.top ?? null, visible: Boolean(rect && rect.top >= 0 && rect.bottom <= innerHeight), scrollTop: host?.scrollTop ?? null }, documentScrollY: scrollY };
  }, targetLabel);
}

const pagingProfiles = [{ width: 1440, height: 900 }, { width: 375, height: 812 }];
const secondPageError = "다음 검색 결과를 불러오지 못했어요.";
const limitedDescription = "검색어와 필터는 유지돼요. 다시 불러오기를 눌러 작품 정보를 확인해 주세요.";

function titlePage(results, hasNextPage, country_filter_limited = false) {
  return { response: { results, hasNextPage, country_filter_limited, total: results.length } };
}

async function pagingScrollHost(f) {
  const first = button(f.page, works[0].title_primary + " 상세 보기");
  await first.waitFor();
  const host = await first.evaluateHandle(node => {
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(parent).overflowY) && parent.scrollHeight > parent.clientHeight + innerHeight / 2) return parent;
    }
    return null;
  });
  assert.ok(await host.evaluate(el => el !== null), "T-5 requires a scrollable list of real first-page cards");
  return host;
}

async function scrollPagingList(page, host, end) {
  const distance = await host.evaluate((el, end) => {
    const before = el.scrollTop;
    el.scrollTop = end ? el.scrollHeight : Math.max(0, before - innerHeight);
    return Math.abs(el.scrollTop - before);
  }, end);
  await settle(page);
  await pause(120);
  return distance;
}

async function retryButtonState(locator) {
  return {
    rawAriaDisabled: await locator.getAttribute("aria-disabled"),
    enabled: await locator.isEnabled(),
    opacity: await locator.evaluate(el => getComputedStyle(el).opacity)
  };
}

for (const profile of pagingProfiles.filter(includesWidth)) {
  define("156 T-5 paging failure manual retry offline and limited empty", profile, {}, async (f, r) => {
    const query = "긴검색", emptyQuery = "미확인검색", nextQuery = "새페이지";
    const page = f.page;
    const retry = button(page, "다음 검색 결과 다시 불러오기");
    const failure = visible(page.getByText(secondPageError, { exact: true }));
    const reads = (query, pageNumber) => searches(f).filter(entry => entry.kind === "title" && entry.query === query && entry.body.page === pageNumber);
    const pages = { 1: titlePage(works.slice(0, 20), true), 2: { status: 503 }, 3: { status: 503 } };
    f.setRule(query, "*", { pages });
    f.setRule(emptyQuery, "*", { pages: { 1: titlePage([], false, true) } });
    f.setRule(nextQuery, "*", { pages: { 1: titlePage(works.slice(0, 20), true), 2: titlePage(works.slice(20, 40), false) } });
    await openSearch(f);
    await typeQuery(f, query);
    const host = await pagingScrollHost(f);
    await scrollPagingList(page, host, true);
    await failure.waitFor();
    await retry.waitFor();
    const firstFailureCount = reads(query, 2).length;
    assert.ok(firstFailureCount > 0 && reads(query, 2).every(read => read.status === 503));

    if (profile.width === 1440) {
      r.scrollDistances = [];
      for (let visit = 0; visit < 3; visit++) {
        r.scrollDistances.push(await scrollPagingList(page, host, false));
        await scrollPagingList(page, host, true);
      }
      assert.ok(r.scrollDistances.every(pixels => pixels >= profile.height / 2));
      await pause(1500);
      r.afterScroll = { firstFailureCount, reads: reads(query, 2).length, retryVisible: await retry.isVisible() };
    }
    // Leave the end threshold so focus and Enter can also be exercised on the broken build.
    // Focusing a virtualized footer with a scroll would itself produce another end event.
    await scrollPagingList(page, host, false);
    await retry.waitFor();
    const beforeEnter = reads(query, 2).length;
    await retry.evaluate(el => el.focus({ preventScroll: true }));
    assert.equal(await retry.evaluate(el => el === document.activeElement), true);
    pages[2] = titlePage(works.slice(20, 40), true);
    await page.keyboard.press("Enter");
    await until(() => reads(query, 2).slice(beforeEnter).some(read => read.status === 200 && read.delivered), "Enter must retry page two");
    assert.equal(reads(query, 3).length, 0, "Page three must follow the next end-of-list visit");
    await scrollPagingList(page, host, true);
    await button(page, works[39].title_primary + " 상세 보기").waitFor();
    await failure.waitFor();
    await scrollPagingList(page, host, false);
    await retry.waitFor();
    assert.ok(reads(query, 3).some(read => read.status === 503 && read.delivered));
    await f.context.setOffline(true);
    const offline = visible(page.getByText("오프라인이에요. 저장된 결과를 표시하며, 연결 후 다시 시도할 수 있어요.", { exact: true }));
    await offline.waitFor();
    r.offline = await retryButtonState(retry);
    r.footerOverflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));
    await scrollPagingList(page, host, true);
    await f.context.setOffline(false);
    await offline.waitFor({ state: "hidden" });
    await retry.waitFor();
    await scrollPagingList(page, host, false);
    r.reconnected = await retryButtonState(retry);

    // The enabled button must send a real request, including after reconnection.
    const beforeThirdRetry = reads(query, 3).length;
    await retry.evaluate(el => el.focus({ preventScroll: true }));
    await page.keyboard.press("Enter");
    await until(() => reads(query, 3).slice(beforeThirdRetry).some(read => read.status === 503 && read.delivered), "Reconnected retry must request page three");
    await failure.waitFor();
    await retry.waitFor();
    const afterThirdFailure = reads(query, 3).length;
    await scrollPagingList(page, host, false);
    await scrollPagingList(page, host, true);
    await pause(1500);
    r.afterRepeatedFailure = { previous: afterThirdFailure, current: reads(query, 3).length };

    await typeQuery(f, emptyQuery);
    const info = button(page, "작품 정보 다시 불러오기");
    await info.waitFor();
    assert.equal(await info.innerText(), "다시 불러오기");
    r.description = await visible(page.getByText(/^검색어와 필터는 유지돼요\./)).innerText();
    r.emptyOverflow = await page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - innerWidth));

    if (profile.width === 1440) {
      await typeQuery(f, nextQuery);
      const nextHost = await pagingScrollHost(f);
      await scrollPagingList(page, nextHost, true);
      await until(() => reads(nextQuery, 2).some(read => read.status === 200 && read.delivered), "A new query must automatically request its next page");
      await button(page, works[20].title_primary + " 상세 보기").waitFor();
    }
    // Compare at the end so the pre-fix run records every independent regression.
    const expected = {
      stableAfterScrolling: true, stableAfterFailedManualRetry: true,
      offline: { rawAriaDisabled: "true", enabled: false, opacity: "0.5" },
      onlineAriaDisabled: "false", onlineEnabled: true,
      description: limitedDescription, footerOverflow: 0, emptyOverflow: 0
    };
    assert.deepEqual({
      stableAfterScrolling: !r.afterScroll || (r.afterScroll.firstFailureCount === r.afterScroll.reads && r.afterScroll.retryVisible),
      stableAfterFailedManualRetry: r.afterRepeatedFailure.previous === r.afterRepeatedFailure.current,
      offline: r.offline,
      // RN Web emits aria-disabled only when true. Its missing value means false.
      onlineAriaDisabled: r.reconnected.rawAriaDisabled ?? "false", onlineEnabled: r.reconnected.enabled,
      description: r.description, footerOverflow: r.footerOverflow, emptyOverflow: r.emptyOverflow
    }, expected);
  });
}
