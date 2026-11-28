// Synthetic episode-screen journeys only. Headless, loopback port 0, no screenshots or OS input.
// SCENENOTE_UI_WEB_ROOT=<synthetic export> SCENENOTE_UI_ARTIFACTS=<ownQA> node --test this-file
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_EPISODE_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode));
const group = process.env.SCENENOTE_EPISODE_CASES || "all";
assert.ok(["all", "save", "return", "read", "readback"].includes(group));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT && process.env.SCENENOTE_UI_ARTIFACTS, "Explicit synthetic export and evidence directories required");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS);
const api = "https://fixture.invalid";
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]
  .filter(p => !process.env.SCENENOTE_EPISODE_WIDTHS || process.env.SCENENOTE_EPISODE_WIDTHS.split(",").map(Number).includes(p.width));
assert.ok(profiles.length > 0);
const reports = [];
let server, browser, base;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
  assert.ok(fs.existsSync(path.join(webRoot, "index.html")), "Synthetic static export missing");
  fs.mkdirSync(artifacts, { recursive: true });
  server = http.createServer((req, res) => {
    if (!["GET", "HEAD"].includes(req.method)) return res.writeHead(405).end();
    let relative;
    try { relative = decodeURIComponent(new URL(req.url, base).pathname).replace(/^\/+/, ""); }
    catch { return res.writeHead(400).end(); }
    const dynamic = relative.replace(/^(content|pins|people)\/[^/]+/, "$1/[id]");
    const file = [relative, relative + ".html", path.join(relative, "index.html"), dynamic + ".html"]
      .map(name => path.resolve(webRoot, name)).find(name => name.startsWith(webRoot + path.sep) && fs.existsSync(name) && fs.statSync(name).isFile());
    if (!file) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    if (req.method === "HEAD") res.end(); else fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  base = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, ...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE } : {}) });
});
after(async () => {
  fs.mkdirSync(artifacts, { recursive: true });
  fs.writeFileSync(path.join(artifacts, mode + "-summary.json"), JSON.stringify({ mode, webRoot, base, reports }, null, 2));
  await browser?.close();
  if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});
const id = (group, n) => group + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const uid = id("1", 131), cid = id("2", 131), lid = id("3", 131), sid = id("4", 131);
const content = { id: cid, content_type: "anime", source_api: "anilist", source_id: "991131", source_media_type: "", title_primary: "합성 회차 목록과 긴 한국어 기록 탐색", title_original: "Synthetic Episode Journey", poster_url: null, overview: null, air_year: 2026, air_date: "2026-01-01", end_date: "2026-03-01", has_seasons: true, episode_count: 50, content_genres: [], crew: [] };
const season = { id: sid, content_id: cid, season_number: 1, title: "합성 첫 번째 시즌", episode_count: 50, air_year: 2026, episodes_synced_at: "2026-03-01T00:00:00Z", published_episode_numbers: Array.from({ length: 50 }, (_, i) => i + 1) };
const episodeRows = Array.from({ length: 50 }, (_, i) => ({ id: id("5", 13100 + i + 1), content_id: cid, season_id: sid, episode_number: i + 1, title: "EP131-" + String(i + 1).padStart(3, "0") + " 아주 긴 한국어 회차 제목과 인물들의 이야기 속 마지막 선택을 기록하는 날", air_date: "2026-01-01", duration_seconds: 1440, seasons: { season_number: 1 } }));
const libraryRow = { id: lid, user_id: uid, content_id: cid, season_number: 1, status: "watching", status_flags: ["watching"], watch_count: 1, added_at: "2026-01-01", updated_at: "2026-01-01", manual_watched_season_number: null, manual_watched_episode_number: null, manual_progress_updated_at: null, first_watched_at: null, last_watched_at: null, contents: content };
const user = { id: uid, email: "episode131@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const auth = { access_token: "synthetic-only", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user };
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(predicate, message, ms = 7000) { const end = Date.now() + ms; while (Date.now() < end) { if (await predicate()) return; await pause(30); } throw new Error(message); }
const visible = locator => locator.filter({ visible: true });
const button = (page, name) => visible(page.getByRole("button", { name, exact: true }));
const checkbox = (page, n) => visible(page.getByRole("checkbox", { name: `${n}화 시청 완료`, exact: true }));
const info = (page, n) => visible(page.getByText(`${n}화 ${episodeRows[n - 1].title}`, { exact: true })).locator('xpath=ancestor::*[@role="button"][1]');
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function fixture(profile, report, options = {}) {
  const context = await browser.newContext({ viewport: profile, isMobile: profile.width < 500, hasTouch: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  await context.addInitScript(value => localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)), auth);
  const progress = [], writes = [], reads = [], blocked = [], fixtureErrors = [], pageErrors = [], hydration = [], gates = [], readGates = [];
  const pins = episodeRows.map(e => ({ id: id("6", e.episode_number + 13100), user_id: uid, content_id: cid, episode_id: e.id, timestamp_seconds: 23, display_time_label: null, memo: `EP131-PIN-${e.episode_number} 같은 회차의 합성 메모`, emotion: "none", is_spoiler: false, tags: [], created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" }));
  let phase = "setup", hold = false, holdRead = false, listError = Boolean(options.listFailures), progressFailureRemaining = options.failFirstProgress ? 1 : 0, ownProgressError = false;
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), p = url.pathname, method = req.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ phase, origin: url.origin, path: p, method }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,DELETE,OPTIONS", "access-control-expose-headers": "content-range,retry-after", "content-type": "application/json", "retry-after": "0" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const readRecord = { phase, method, path: p, retryCount: req.headers()["x-retry-count"] || null, query: Object.fromEntries(url.searchParams) }; reads.push(readRecord);
    const eq = k => { const s = url.searchParams.get(k); return s?.startsWith("eq.") ? s.slice(3) : undefined; };
    const select = url.searchParams.get("select") || "";
    const single = (req.headers().accept || "").includes("pgrst.object");
    const filter = rows => rows.filter(row => ["id", "content_id", "season_id", "episode_id", "user_id"].every(k => !eq(k) || row[k] === eq(k)));
    const shape = input => { let rows = filter(input); const total = rows.length; const offset = Number(url.searchParams.get("offset") || 0); const limit = url.searchParams.get("limit"); rows = rows.slice(offset, limit === null ? undefined : offset + Number(limit)); headers["content-range"] = `0-${Math.max(0, rows.length - 1)}/${total}`; return single ? rows[0] ?? null : rows; };
    const readonly = () => assert.ok(["GET", "HEAD"].includes(method), `Unexpected ${method}: ${p}`);
    let data = single ? null : [], status = 200;
    try {
      assert.equal(req.headers().authorization, "Bearer synthetic-only", "Only the synthetic owner is allowed");
      if (p.endsWith("/auth/v1/user")) { readonly(); data = user; }
      else if (p.endsWith("/profiles")) { readonly(); data = shape([{ id: uid, search_filters: {}, subscribed_ott_ids: [] }]); }
      else if (p.endsWith("/contents")) { readonly(); data = shape([content]); }
      else if (p.endsWith("/user_library_items")) { readonly(); data = shape([libraryRow]); }
      else if (p.endsWith("/seasons")) { readonly(); data = shape([season]); }
      else if (p.endsWith("/episodes")) {
        readonly();
        if (eq("season_id") === sid && select === "*" && holdRead) await new Promise(resolve => { const timer = setTimeout(() => { fixtureErrors.push({ phase, message: "Read gate exceeded 10 seconds" }); resolve(); }, 10000); readGates.push(() => { clearTimeout(timer); resolve(); }); });
        if (eq("season_id") === sid && select === "*" && listError) { status = 503; data = { message: "합성 회차 조회 실패. 다시 시도해 주세요." }; }
        else data = shape(episodeRows);
      } else if (p.endsWith("/user_episode_progress")) {
        if (["GET", "HEAD"].includes(method)) {
          if (ownProgressError && select === "*" && eq("content_id") === cid) { status = 503; data = { message: "합성 시청 기록 재조회 실패" }; }
          else data = shape(progress.map(row => ({ ...row, episodes: episodeRows.find(e => e.id === row.episode_id) })));
        }
        else if (method === "POST") {
          const body = req.postDataJSON();
          assert.ok(body && !Array.isArray(body));
          assert.deepEqual(Object.keys(body).sort(), ["content_id", "episode_id", "user_id", "watched_at"]);
          assert.equal(url.searchParams.get("on_conflict"), "user_id,episode_id");
          assert.equal(body.user_id, uid); assert.equal(body.content_id, cid);
          const episode = episodeRows.find(e => e.id === body.episode_id); assert.ok(episode && episode.season_id === sid);
          assert.ok(Number.isFinite(Date.parse(body.watched_at)));
          if (progressFailureRemaining > 0) {
            progressFailureRemaining--;
            status = 503; data = { message: "합성 시청 기록 저장 실패", code: "SYNTHETIC_SAVE_FAILURE" };
            writes.push({ phase, method, path: p, body: structuredClone(body), status, applied: false, storedId: null });
          } else {
            let row = progress.find(row => row.episode_id === body.episode_id);
            if (!row) { row = { id: id("7", episode.episode_number + 13100), ...body, created_at: body.watched_at }; progress.push(row); }
            else Object.assign(row, body);
            status = 201; data = null;
            writes.push({ phase, method, path: p, body: structuredClone(body), status, applied: true, storedId: row.id });
            if (options.failOwnProgressAfterSave) ownProgressError = true;
            if (hold) await new Promise(resolve => { const timer = setTimeout(() => { fixtureErrors.push({ phase, message: "Save gate exceeded 10 seconds" }); resolve(); }, 10000); gates.push(() => { clearTimeout(timer); resolve(); }); });
          }
        } else if (method === "DELETE") {
          const eid = eq("episode_id"); assert.ok(episodeRows.some(e => e.id === eid));
          writes.push({ phase, method, path: p, episodeId: eid });
          for (let i = progress.length - 1; i >= 0; i--) if (progress[i].user_id === uid && progress[i].episode_id === eid) progress.splice(i, 1);
          data = null; status = 204;
        } else throw new Error(`Unexpected ${method}: ${p}`);
      } else if (p.endsWith("/timeline_pins")) {
        readonly(); data = shape(pins.map(pin => ({ ...pin, contents: content, episodes: episodeRows.find(e => e.id === pin.episode_id), timeline_pin_tags: [] })));
      } else if (["reviews", "tags", "favorite_people", "recommendation_feedback", "user_subscribed_otts"].some(name => p.endsWith("/" + name))) { readonly(); data = shape([]); }
      else if (p.endsWith("/functions/v1/get-content-detail")) {
        assert.equal(method, "POST"); const body = req.postDataJSON(); assert.equal(String(body.external_id), content.source_id);
        data = { content: { ...content, external_source: "anilist", external_id: content.source_id, content_id: cid, genres: [], cast: [], crew: [] }, seasons: [season], from_db: true };
      } else if (p.endsWith("/functions/v1/fetch-episodes")) {
        assert.equal(method, "POST"); const body = req.postDataJSON(); assert.equal(body.content_id, cid); assert.equal(body.season_id, sid);
        data = body.availability_only ? { season_id: sid, released_episodes: [], released_episode_number: 50, upcoming_episode_number: null, next_air_date: null, released_episodes_source: "synthetic" } : { episodes: structuredClone(episodeRows), from_db: true, season_id: sid };
      } else if (p.endsWith("/functions/v1/get-watch-providers")) {
        assert.equal(method, "POST"); data = { lookup_version: 2, requested_season_number: 1, provider_scope: "season", external_source: "anilist", external_id: content.source_id, region: "KR", providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-01-01" };
      } else { readonly(); throw new Error(`Unmodeled read: ${p}`); }
      readRecord.status = status;
      if (status === 204 || method === "HEAD") return route.fulfill({ status, headers });
      return route.fulfill({ status, headers, body: JSON.stringify(data) });
    } catch (error) { fixtureErrors.push({ phase, path: p, method, message: error.message }); return route.abort(); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(8000);
  page.on("pageerror", error => pageErrors.push({ phase, message: error.message }));
  page.on("console", message => { if (["error", "warning"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push({ phase, message: message.text() }); });
  page.on("dialog", async dialog => { fixtureErrors.push({ phase, message: "Unexpected browser dialog: " + dialog.type() }); await dialog.dismiss(); });
  return { page, report, progress, writes, reads, blocked, fixtureErrors, pageErrors, hydration,
    setPhase(s) { phase = s; }, setListError(value) { listError = value; }, setOwnProgressError(value) { ownProgressError = value; }, holdRead() { holdRead = true; }, releaseRead() { holdRead = false; for (const release of readGates.splice(0)) release(); }, hold() { hold = true; }, release() { hold = false; for (const release of gates.splice(0)) release(); },
    async close() { this.releaseRead(); this.release(); report.final = { url: page.url(), progress: structuredClone(progress), writes, reads, externalAttempts: blocked, fixtureErrors, pageErrors, hydration }; await context.close(); } };
}
async function goEpisodes(f) {
  f.setPhase("detail-entry");
  assert.equal((await f.page.goto(base + "/content/" + cid + "?libraryItemId=" + lid)).status(), 200);
  const entry = visible(f.page.getByRole("button", { name: /에피소드 보기$/ })).first();
  await entry.waitFor();
  f.report.entryButtons = await f.page.getByRole("button").evaluateAll(nodes => nodes.map(el => ({ label: el.getAttribute("aria-label"), text: el.textContent.trim() })).filter(row => row.text.includes("에피소드 보기")));
  await entry.click();
  await f.page.waitForURL(url => url.pathname === `/content/${cid}/episodes`);
}
async function ready(f) { await checkbox(f.page, 1).waitFor(); await settle(f.page); }
async function layout(page) {
  return page.evaluate(() => {
    const intersects = r => r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight;
    const controls = [...document.querySelectorAll('[role="checkbox"], [role="button"]')].filter(el => !el.closest('[aria-hidden="true"]') && intersects(el.getBoundingClientRect())).map(el => {
      const r = el.getBoundingClientRect(); return { role: el.getAttribute("role"), name: el.getAttribute("aria-label") || el.textContent.trim().slice(0, 90), x: r.x, y: r.y, width: r.width, height: r.height };
    });
    return { viewport: { width: innerWidth, height: innerHeight }, documentOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth), controls, undersized: controls.filter(r => r.width < 43.5 || r.height < 43.5) };
  });
}
async function snapshot(page) {
  return page.evaluate(() => {
    const visible = r => r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight;
    const nodes = [...document.querySelectorAll('[role="button"]')].filter(el => /EP131-\d{3}/.test(el.textContent) && !el.closest('[aria-hidden="true"]'));
    let host;
    for (const node of nodes) { for (let el = node.parentElement; el; el = el.parentElement) { if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 20 && el.clientHeight > 80 && visible(el.getBoundingClientRect())) { host = el; break; } } if (host) break; }
    if (!host) return { missingHost: true, rendered: nodes.length, active: document.activeElement?.textContent?.slice(0, 80) };
    const b = host.getBoundingClientRect();
    const rows = nodes.map(el => { const r = el.getBoundingClientRect(); return { n: Number(el.textContent.match(/EP131-(\d{3})/)[1]), offset: r.top - b.top, height: r.height, visible: visible(r) && r.bottom > b.top && r.top < b.bottom, complete: r.top >= b.top && r.bottom <= b.bottom }; });
    const a = document.activeElement?.closest('[role="button"]');
    return { scrollTop: host.scrollTop, clientHeight: host.clientHeight, scrollHeight: host.scrollHeight, rows, focusedEpisode: Number(a?.textContent?.match(/EP131-(\d{3})/)?.[1]) || null, activeRole: document.activeElement?.getAttribute("role") || null };
  });
}
async function deep(f) {
  await ready(f);
  const host = await info(f.page, 1).evaluateHandle(node => { for (let el = node.parentElement; el; el = el.parentElement) if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 20 && el.clientHeight > 80) return el; return null; });
  assert.ok(await host.evaluate(el => Boolean(el)), "Need a real episode scroll host");
  await host.evaluate(el => { el.scrollTop = el.scrollHeight * 0.54; });
  let previous, repeats = 0, current;
  for (let i = 0; i < 45; i++) { await settle(f.page); current = await snapshot(f.page); const sig = JSON.stringify(current); if (sig === previous) repeats++; else repeats = 0; previous = sig; if (repeats >= 3) break; }
  assert.ok(current.scrollTop > current.clientHeight, "Need a middle-of-list position");
  const candidates = current.rows.filter(row => row.visible && row.complete);
  assert.ok(candidates.length > 0); const target = candidates[Math.floor(candidates.length / 2)];
  return { target, state: current };
}
async function historySnapshot(page) {
  return page.evaluate(() => ({ pathname: location.pathname, search: location.search, historyId: history.state?.id ?? null,
    historyStateShape: history.state && typeof history.state === "object" ? Object.fromEntries(Object.entries(history.state).map(([key, value]) => [key, value === null ? "null" : Array.isArray(value) ? "array" : typeof value])) : typeof history.state }));
}
async function fiberSnapshot(page) {
  return page.evaluate(() => {
    const node = document.querySelector('[id^="episode-return-"]');
    const key = node && Object.keys(node).find(key => key.startsWith("__reactFiber$"));
    let fiber = key ? node[key] : null;
    const found = {};
    const primitives = value => value && typeof value === "object" ? Object.fromEntries(Object.entries(value).filter(([, item]) => item === null || ["string", "number", "boolean"].includes(typeof item))) : value ?? null;
    for (let depth = 0; fiber && depth < 55; depth++, fiber = fiber.return) {
      let hook = fiber.memoizedState;
      for (let n = 0; hook && typeof hook === "object" && n < 100; n++, hook = hook.next) {
        const ref = hook.memoizedState;
        if (!ref || typeof ref !== "object" || !Object.prototype.hasOwnProperty.call(ref, "current")) continue;
        const value = ref.current;
        if (!value || typeof value !== "object") continue;
        if ("scope" in value && "routeKey" in value && "focused" in value) found.current = { scope: primitives(value.scope), routeKey: value.routeKey, focused: value.focused };
        if ("scopeKey" in value && "loaded" in value && "viewport" in value && "content" in value) found.dimensions = { scopeKey: value.scopeKey, loaded: value.loaded, viewport: value.viewport, content: value.content };
        if ("targetEpisodeId" in value && "sourceEntry" in value && "phase" in value) found.departure = { targetEpisodeId: value.targetEpisodeId, sourceEntry: value.sourceEntry, detailEntry: value.detailEntry, phase: value.phase, visit: value.visit, snapshot: { anchorId: value.snapshot?.anchorId ?? null, offset: value.snapshot?.offset ?? null } };
        if ("departure" in value && "attempts" in value && "confirmations" in value) found.job = { attempts: value.attempts, confirmations: value.confirmations, lastOffset: value.lastOffset };
      }
    }
    return { rowNativeId: node?.id ?? null, ...found };
  });
}
function define(name, profile, options, task) {
  test(`${mode} ${name} ${profile.width}`, { timeout: 45000 }, async () => {
    const report = { name, mode, viewport: profile, observedIssues: [] }; reports.push(report);
    let f;
    try {
      f = await fixture(profile, report, options); await task(f, report);
      assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); assert.deepEqual(f.blocked, []);
      report.completed = true;
    } catch (error) { report.completed = false; report.error = { message: error.message, stack: error.stack }; if (f) report.failureDOM = await f.page.evaluate(() => ({ text: document.body.textContent.slice(0, 4000), controls: [...document.querySelectorAll('[role="button"], [role="checkbox"]')].map(el => ({ role: el.getAttribute("role"), label: el.getAttribute("aria-label"), text: el.textContent.trim().slice(0, 160) })) })).catch(() => null); throw error; }
    finally { if (f) await f.close(); fs.writeFileSync(path.join(artifacts, `${mode}-${name}-${profile.width}.json`), JSON.stringify(report, null, 2)); }
  });
}
if (["all", "save"].includes(group)) for (const profile of profiles) define("pending-checkbox", profile, {}, async (f, r) => {
  await goEpisodes(f); await ready(f); r.layout = await layout(f.page);
  f.setPhase("pending-first-save"); f.hold(); const target = checkbox(f.page, 1);
  await target.click(); await until(() => f.writes.length >= 1, "First real progress POST did not arrive");
  r.pendingControl = { disabled: await target.getAttribute("aria-disabled"), checked: await target.getAttribute("aria-checked") };
  r.unrelatedPendingControls = { secondCheckboxEnabled: await checkbox(f.page, 2).isEnabled(), secondPinButtonEnabled: await button(f.page, "2화 핀 추가").isEnabled() };
  assert.equal(r.unrelatedPendingControls.secondCheckboxEnabled, true, "An unrelated episode must remain usable while one saves");
  assert.equal(r.unrelatedPendingControls.secondPinButtonEnabled, true, "An unrelated pin action must remain usable while one saves");
  const b = await target.boundingBox(); assert.ok(b);
  if (profile.width < 500) await f.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await f.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await pause(450); r.pendingPostCount = f.writes.filter(w => w.method === "POST").length;
  if (r.pendingPostCount !== 1) r.observedIssues.push("Same checkbox dispatches multiple progress writes before the first response");
  f.release(); await until(async () => await checkbox(f.page, 1).getAttribute("aria-checked") === "true", "Saved checkbox did not become checked");
  r.afterSave = { count: f.progress.filter(row => row.episode_id === episodeRows[0].id).length, checked: await checkbox(f.page, 1).getAttribute("aria-checked") };
  f.setPhase("explicit-uncheck"); await checkbox(f.page, 1).click();
  await until(async () => f.writes.some(w => w.method === "DELETE") && await checkbox(f.page, 1).getAttribute("aria-checked") === "false", "Explicit DELETE did not restore unchecked state");
  assert.equal(f.progress.length, 0); assert.equal(f.writes.filter(w => w.method === "DELETE").length, 1);
  if (mode === "candidate") { assert.equal(r.pendingPostCount, 1); assert.equal(r.afterSave.count, 1); assert.equal(r.layout.documentOverflow, 0); assert.deepEqual(r.layout.undersized, []); }
});
if (["all", "return"].includes(group)) for (const profile of profiles) for (const journey of ["pin-list-header", "pin-list-browser", "composer-cancel"]) define(journey, profile, {}, async (f, r) => {
  await goEpisodes(f); const { target, state } = await deep(f); r.target = target; r.before = state; r.layout = await layout(f.page);
  const n = target.n; const ep = episodeRows[n - 1];
  f.setPhase("middle-explicit-watch"); await checkbox(f.page, n).click();
  await until(async () => await checkbox(f.page, n).getAttribute("aria-checked") === "true", "Middle episode did not save");
  assert.equal(f.writes.length, 1); assert.equal(f.writes[0].body.episode_id, ep.id);
  const opening = journey === "composer-cancel" ? button(f.page, `${n}화 핀 추가`) : info(f.page, n);
  await opening.focus(); r.before = await snapshot(f.page); r.sourceHistory = await historySnapshot(f.page); if (process.env.SCENENOTE_EPISODE_RETURN_DIAGNOSTIC === "1") r.sourceFiber = await fiberSnapshot(f.page);
  f.setPhase(journey); await opening.press("Enter");
  if (journey === "composer-cancel") {
    await f.page.waitForURL(url => url.pathname === "/pins/new" && url.searchParams.get("episodeId") === ep.id);
    await button(f.page, "취소").waitFor();
    await visible(f.page.getByText(new RegExp(`시즌 1 · ${n}화`))).waitFor();
    await button(f.page, "취소").click();
  } else {
    await f.page.waitForURL(url => url.pathname === `/content/${cid}/pins` && url.searchParams.get("episodeId") === ep.id);
    await visible(f.page.getByText(`EP131-PIN-${n} 같은 회차의 합성 메모`, { exact: true })).waitFor();
    r.pinDetailHistory = await historySnapshot(f.page); if (process.env.SCENENOTE_EPISODE_RETURN_DIAGNOSTIC === "1") r.pinDetailFiber = await fiberSnapshot(f.page);
    if (journey === "pin-list-browser") await f.page.goBack({ waitUntil: "domcontentloaded" }); else await button(f.page, "뒤로").click();
  }
  await f.page.waitForURL(url => url.pathname === `/content/${cid}/episodes`);
  r.returnedHistory = await historySnapshot(f.page);
  const diagnostic = process.env.SCENENOTE_EPISODE_RETURN_DIAGNOSTIC === "1" ? (async () => {
    const started = Date.now(); r.returnTimeline = [];
    for (let index = 0; index <= 20; index++) {
      const remaining = index * 75 - (Date.now() - started); if (remaining > 0) await pause(remaining);
      const [position, history, fiber] = await Promise.all([snapshot(f.page), historySnapshot(f.page), fiberSnapshot(f.page)]);
      r.returnTimeline.push({ elapsedMs: Date.now() - started, position, history, fiber });
    }
  })() : null;
  await settle(f.page); await pause(180);
  r.after = await snapshot(f.page);
  if (diagnostic) await diagnostic; r.targetVisible = r.after.rows?.some(row => row.n === n && row.visible) || false;
  r.focusRestored = r.after.focusedEpisode === n || (journey === "composer-cancel" && await button(f.page, `${n}화 핀 추가`).evaluate(el => document.activeElement === el).catch(() => false));
  r.offsetDelta = (r.after.rows?.find(row => row.n === n)?.offset ?? null) === null ? null : r.after.rows.find(row => row.n === n).offset - r.before.rows.find(row => row.n === n).offset;
  if (!r.targetVisible || !r.focusRestored) r.observedIssues.push("Returning to episodes does not preserve the originating episode visibility and keyboard focus");
  assert.equal(f.progress.length, 1); assert.equal(f.progress[0].episode_id, ep.id); assert.equal(f.progress[0].content_id, cid);
  assert.equal(f.writes.length, 1, "Navigation must not write progress or pins");
  if (mode === "candidate") { assert.ok(r.targetVisible); assert.ok(r.focusRestored); assert.ok(Math.abs(r.offsetDelta) <= 12); assert.equal(r.layout.documentOverflow, 0); assert.deepEqual(r.layout.undersized, []); }
});
async function activeElement(page) {
  return page.evaluate(() => { const el = document.activeElement; return { tag: el?.tagName || null, role: el?.getAttribute("role") || null, label: el?.getAttribute("aria-label") || null, testId: el?.getAttribute("data-testid") || null, text: el?.textContent?.trim().slice(0, 120) || null, isBody: !el || el === document.body || el === document.documentElement }; });
}
if (["all", "read"].includes(group)) for (const profile of profiles) define("initial-read-retry", profile, { listFailures: 2 }, async (f, r) => {
  await goEpisodes(f);
  const listReads = () => f.reads.filter(x => x.method === "GET" && x.path.endsWith("/episodes") && x.query.season_id === "eq." + sid && x.query.select === "*");
  const retry = button(f.page, "다시 시도"); await retry.waitFor();
  r.initial = { readCount: listReads().length, checkboxCount: await f.page.getByRole("checkbox").count(), focus: await activeElement(f.page) };
  assert.equal(r.initial.checkboxCount, 0); assert.ok(r.initial.readCount >= 1);
  f.setPhase("held-explicit-retry-failure"); f.holdRead(); await retry.focus(); r.beforeRetry = await activeElement(f.page); await retry.press("Enter");
  await until(() => listReads().length > r.initial.readCount, "Manual failed retry GET did not start"); await settle(f.page); r.loadingFailure = await activeElement(f.page);
  f.releaseRead(); await retry.waitFor(); await settle(f.page); r.afterFailure = await activeElement(f.page); r.afterFailureGetAttempts = listReads().length;
  assert.equal(await f.page.getByRole("checkbox").count(), 0);
  f.setPhase("held-explicit-retry-success"); f.setListError(false); f.holdRead(); await retry.focus(); await retry.press("Enter");
  await until(() => listReads().length > r.afterFailureGetAttempts, "Manual successful retry GET did not start"); await settle(f.page); r.loadingSuccess = await activeElement(f.page);
  f.releaseRead(); await ready(f); r.afterSuccess = await activeElement(f.page);
  r.retried = { readCount: listReads().length, firstEpisodeId: episodeRows[0].id, checked: await checkbox(f.page, 1).getAttribute("aria-checked") };
  assert.equal(r.retried.checked, "false"); assert.equal(r.retried.readCount, r.afterFailureGetAttempts + 1); assert.deepEqual(f.writes, []);
  r.layout = await layout(f.page);
  if ([r.loadingFailure, r.afterFailure, r.loadingSuccess, r.afterSuccess].some(x => x.isBody)) r.observedIssues.push("Explicit keyboard retry loses its focus to the document during loading, failure, or success");
  if (mode === "candidate") {
    for (const state of [r.loadingFailure, r.afterFailure, r.loadingSuccess, r.afterSuccess]) {
      assert.equal(state.testId, "episode-screen-heading", "Keyboard retry must keep focus on the stable episode heading without moving it after the response");
    }
    assert.equal(r.layout.documentOverflow, 0); assert.deepEqual(r.layout.undersized, []);
  }
});

// One POST fails before commit; a second deliberate click retries the same actual episode.
// Merely checking the other row's availability adds no third write.
if (["all", "save"].includes(group) && profiles.some(p => p.width === 390)) define("save-failure-retry", profiles.find(p => p.width === 390), { failFirstProgress: true }, async (f, r) => {
  await goEpisodes(f); await ready(f);
  f.setPhase("explicit-progress-failure"); await checkbox(f.page, 1).click();
  await visible(f.page.getByText("시청 기록을 저장하지 못했어요. 다시 시도해 주세요.", { exact: true })).waitFor();
  await until(() => f.writes.length === 1, "The failed POST did not arrive");
  r.failed = { checked: await checkbox(f.page, 1).getAttribute("aria-checked"), storedRows: f.progress.length, otherChecked: await checkbox(f.page, 2).getAttribute("aria-checked"), otherEnabled: await checkbox(f.page, 2).isEnabled(), otherPinEnabled: await button(f.page, "2화 핀 추가").isEnabled() };
  assert.deepEqual(r.failed, { checked: "false", storedRows: 0, otherChecked: "false", otherEnabled: true, otherPinEnabled: true });
  assert.equal(f.writes[0].status, 503); assert.equal(f.writes[0].applied, false);
  f.setPhase("explicit-progress-retry"); await checkbox(f.page, 1).click();
  await until(async () => f.writes.length === 2 && await checkbox(f.page, 1).getAttribute("aria-checked") === "true", "Explicit same-episode retry did not save");
  assert.equal(f.writes[1].status, 201); assert.equal(f.writes[1].applied, true);
  assert.deepEqual(f.writes.map(w => w.body.episode_id), [episodeRows[0].id, episodeRows[0].id]);
  assert.deepEqual(f.writes.map(w => w.body.content_id), [cid, cid]);
  assert.equal(f.progress.length, 1); assert.equal(f.progress[0].episode_id, episodeRows[0].id);
  assert.equal(f.progress[0].episodes, undefined, "GET joins must not mutate stored progress");
  r.afterRetry = { id: f.progress[0].id, episodeId: f.progress[0].episode_id, checked: await checkbox(f.page, 1).getAttribute("aria-checked") };
  f.setPhase("reload-confirmed-progress"); await f.page.reload({ waitUntil: "domcontentloaded" }); await ready(f);
  r.afterReload = { checked: await checkbox(f.page, 1).getAttribute("aria-checked"), otherChecked: await checkbox(f.page, 2).getAttribute("aria-checked"), heading: await f.page.getByText("합성 첫 번째 시즌 · 시즌 1", { exact: true }).count(), writes: f.writes.length, storedEpisodeId: f.progress[0].episode_id };
  assert.equal(r.afterReload.checked, "true"); assert.equal(r.afterReload.otherChecked, "false");
  assert.equal(r.afterReload.heading, 1); assert.equal(r.afterReload.writes, 2); assert.equal(r.afterReload.storedEpisodeId, episodeRows[0].id);
  r.layout = await layout(f.page); assert.equal(r.layout.documentOverflow, 0); assert.deepEqual(r.layout.undersized, []);
});

// Separate, explicitly selected diagnostic: do not silently broaden the 16-case final matrix.
if (group === "readback") for (const profile of profiles.filter(p => p.width === 390)) define("successful-save-readback-failure", profile, { failOwnProgressAfterSave: true }, async (f, r) => {
  await goEpisodes(f); await ready(f);
  const target = checkbox(f.page, 1);
  const ownReads = () => f.reads.filter(read => read.method === "GET" && read.path.endsWith("/user_episode_progress") && read.query.select === "*" && read.query.content_id === "eq." + cid);
  f.setPhase("confirmed-save-then-own-read-fails"); await target.click();
  await until(() => f.writes.length === 1 && ownReads().filter(read => read.status === 503).length >= 4, "Expected successful POST followed by SDK-exhausted own-progress GET failure");
  await button(f.page, "다시 시도").waitFor(); await settle(f.page); await pause(120);
  const row = f.progress.find(row => row.episode_id === episodeRows[0].id); assert.ok(row); assert.equal(f.writes[0].status, 201);
  r.afterConfirmedSave = { checked: await target.getAttribute("aria-checked"), ariaDisabled: await target.getAttribute("aria-disabled"), enabled: await target.isEnabled(), storedId: row.id, watchedAt: row.watched_at, rawOwnReadAttempts: ownReads().length, rawFailedReads: ownReads().filter(read => read.status === 503).length, writeCount: f.writes.length, retryAvailable: await button(f.page, "다시 시도").isVisible() };
  const original = structuredClone(row);
  if (mode === "candidate") {
    assert.equal(r.afterConfirmedSave.checked, "false", "Retain the last confirmed cached checkbox while its read fails");
    assert.equal(r.afterConfirmedSave.enabled, false); assert.equal(r.afterConfirmedSave.ariaDisabled, "true");
    assert.equal(await info(f.page, 1).isEnabled(), true); assert.equal(await button(f.page, "1화 핀 추가").isEnabled(), true);
    f.setPhase("disabled-stale-checkbox-touch"); const box = await target.boundingBox(); assert.ok(box);
    await f.page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await settle(f.page); await pause(120);
    assert.equal(f.writes.length, 1, "A failed read must not permit re-saving from the stale checkbox");
  }
  if (r.afterConfirmedSave.checked === "false" && r.afterConfirmedSave.enabled) {
    f.setPhase("stale-checkbox-second-activation"); await target.click();
    await until(() => f.writes.length === 2 && ownReads().filter(read => read.status === 503).length >= 8, "Second POST/readback cycle did not complete");
    await settle(f.page); await pause(120);
  }
  r.afterRepeat = { checked: await target.getAttribute("aria-checked"), enabled: await target.isEnabled(), writeCount: f.writes.length, rowCount: f.progress.length, storedId: row.id, watchedAt: row.watched_at, storedIdPreserved: row.id === original.id, watchedAtChanged: row.watched_at !== original.watched_at };
  if (r.afterRepeat.writeCount > 1) r.observedIssues.push("Confirmed saved episode becomes unchecked and permits a second POST after only its own progress read fails");
  assert.equal(f.progress.length, 1); assert.equal(row.id, original.id); assert.ok(f.writes.every(write => write.method === "POST" && write.status === 201 && write.body.episode_id === episodeRows[0].id));
  const beforeRetryWrites = f.writes.length;
  f.setOwnProgressError(false); f.setPhase("explicit-read-only-recovery");
  const retry = button(f.page, "다시 시도"); await retry.focus(); await retry.press("Enter");
  await until(async () => await target.getAttribute("aria-checked") === "true", "Read-only retry did not recover confirmed checked state");
  assert.equal(f.writes.length, beforeRetryWrites, "Reading the saved record must not resubmit it");
  r.afterReadRecovery = { checked: await target.getAttribute("aria-checked"), enabled: await target.isEnabled(), focus: await activeElement(f.page), storedId: row.id, watchedAt: row.watched_at, writes: f.writes.length, lastOwnRead: ownReads().at(-1), libraryBatchReads: f.reads.filter(read => read.method === "GET" && read.path.endsWith("/user_episode_progress") && read.query.select !== "*").map(read => ({ select: read.query.select, status: read.status })) };
  if (mode === "candidate") {
    assert.equal(r.afterRepeat.writeCount, 1); assert.equal(r.afterRepeat.watchedAtChanged, false);
    assert.equal(r.afterReadRecovery.enabled, true); assert.equal(r.afterReadRecovery.writes, 1);
    assert.equal(r.afterReadRecovery.watchedAt, original.watched_at); assert.equal(r.afterReadRecovery.storedId, original.id);
    assert.equal(r.afterReadRecovery.focus.testId, "episode-screen-heading"); assert.equal(r.afterReadRecovery.lastOwnRead.status, 200);
  }
  r.layout = await layout(f.page);
});
