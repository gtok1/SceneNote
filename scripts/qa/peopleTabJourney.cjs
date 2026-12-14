// Isolated people-tab UI QA. Synthetic API, headless, port0, no capture or OS input.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_PEOPLE_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode));
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT && process.env.SCENENOTE_UI_ARTIFACTS);
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT), artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS), api = "https://fixture.invalid";
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(fn, message, timeout = 10000) { const end = Date.now() + timeout; while (Date.now() < end) { if (await fn()) return; await pause(25); } throw new Error(message); }
const visible = locator => locator.filter({ visible: true });
const button = (page, name) => visible(page.getByRole("button", { name, exact: true }));
const input = page => visible(page.getByRole("textbox", { name: "인물 검색", exact: true }));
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
const uuid = n => `13400000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const userA = { id: uuid(1), email: "people134-a@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} }, userB = { ...userA, id: uuid(2), email: "people134-b@example.invalid" };
const tokenFor = user => user.id === userB.id ? "synthetic-people134-b" : "synthetic-people134-a";
const session = user => ({ access_token: tokenFor(user), refresh_token: "synthetic-refresh", token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 7200, user });
const person = (n, category = "actor") => ({ source: category === "actor" ? "tmdb" : "anilist", external_id: String(99413400 + n), category, name: `P134-${String(n).padStart(3, "0")} 합성 인물의 긴 한국어 이름`, original_name: `Synthetic Person ${n}`, profile_url: null, known_for: [`합성 대표작 ${n}`], name_ko: `P134-${String(n).padStart(3, "0")} 합성 인물의 긴 한국어 이름`, name_ko_source: "user" });
const people = Array.from({ length: 32 }, (_, i) => person(i + 1, i % 4 === 3 ? "voice_actor" : "actor")), newPerson = person(90);
const key = p => `${p.source}:${p.external_id}`;
function favorite(p, owner = userA, n = Number(p.external_id)) { return { ...p, id: uuid(n), user_id: owner.id, name_ko_checked_at: "2026-11-28T00:00:00Z", created_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z" }; }
async function fixture(report, options = {}) {
  const context = await browser.newContext({ viewport: report.viewport, isMobile: report.viewport.width < 500, hasTouch: report.viewport.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  await context.addInitScript(value => { const selection = "qa134-selected-auth"; if (!localStorage.getItem(selection)) localStorage.setItem(selection, JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(selection)); }, session(userA));
  let rows = structuredClone(options.rows || []), readError = false, createFailures = options.createFailures || 0, deleteFailures = options.deleteFailures || 0, phase = "setup", closing = false;
  const requests = [], reads = [], creates = [], deletes = [], blocked = [], fixtureErrors = [], pageErrors = [], hydration = [], cancellations = [];
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), name = url.pathname, method = req.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname: name }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,PATCH,DELETE,OPTIONS", "access-control-expose-headers": "content-range,retry-after", "retry-after": "0", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const auth = req.headers().authorization, actor = auth === "Bearer " + tokenFor(userA) ? userA : auth === "Bearer " + tokenFor(userB) ? userB : null;
    const body = req.postData() ? req.postDataJSON() : undefined, entry = { phase, name, method, actor: actor?.id ?? null, tokenAlias: actor?.id === userB.id ? "B" : actor?.id === userA.id ? "A" : "unknown", body, at: Date.now(), status: null, delivered: false }; requests.push(entry);
    const single = (req.headers().accept || "").includes("pgrst.object"), shape = data => single ? data[0] ?? null : data;
    const readOnly = () => assert.ok(["GET", "HEAD"].includes(method), `Unexpected ${method} ${name}`);
    let status = 200, data = [];
    try {
      assert.ok(actor, "Only exact synthetic A/B bearer tokens are allowed");
      if (name.endsWith("/auth/v1/user")) { readOnly(); data = actor; }
      else if (name.endsWith("/favorite_people")) {
        if (["GET", "HEAD"].includes(method)) { entry.kind = "favorites-read"; reads.push(entry); status = readError ? 503 : 200; const scoped = rows.filter(row => row.user_id === actor.id).sort((a, b) => b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id)); data = readError ? { message: "합성 좋아하는 인물 조회 실패" } : shape(structuredClone(scoped)); entry.rowIds = status === 200 ? scoped.map(row => row.id) : null; }
        else if (method === "POST") {
          entry.kind = "favorite-upsert"; creates.push(entry); assert.ok(options.allowCreate); assert.equal(body.user_id, actor.id); assert.equal(url.searchParams.get("on_conflict"), "user_id,source,external_id"); assert.equal(url.searchParams.get("select"), "*");
          assert.ok(Object.keys(body).every(k => ["user_id", "source", "external_id", "category", "name", "original_name", "profile_url", "known_for", "name_ko", "name_ko_source", "name_ko_checked_at"].includes(k))); assert.equal(body.name_ko_source, "user"); assert.equal(body.profile_url, null); assert.ok(Array.isArray(body.known_for));
          const expected = [newPerson, people[0]].find(p => key(p) === key(body)); assert.ok(expected); assert.equal(body.category, expected.category); assert.equal(body.name, expected.name); assert.equal(body.name_ko, expected.name_ko); assert.deepEqual(body.known_for, expected.known_for);
          if (options.allowOnlyCrossAccountUndo) { assert.equal(actor.id, userB.id); assert.equal(key(body), key(people[0])); } else assert.equal(actor.id, userA.id);
          if (createFailures > 0) { createFailures--; status = 503; data = { message: "합성 좋아하는 인물 추가 실패" }; }
          else { let row = rows.find(r => r.user_id === actor.id && key(r) === key(body)); if (!row) { row = { ...body, id: uuid(500000 + creates.length + (actor.id === userB.id ? 1000 : 0)), created_at: "2026-11-28T00:00:01Z", updated_at: "2026-11-28T00:00:01Z" }; rows.push(row); } else { const originalId = row.id, createdAt = row.created_at; Object.assign(row, body, { id: originalId, created_at: createdAt, updated_at: "2026-11-28T00:00:02Z" }); }
            data = structuredClone(row); entry.savedRowId = row.id; entry.savedOwner = row.user_id; }
        } else if (method === "DELETE") {
          entry.kind = "favorite-delete"; deletes.push(entry); assert.ok(options.allowDelete); assert.equal(actor.id, userA.id); const id = url.searchParams.get("id")?.replace(/^eq\./, ""); const target = rows.find(row => row.id === id && row.user_id === actor.id); assert.ok(target); assert.ok((options.allowedDeleteKeys || [key(people[0])]).includes(key(target))); entry.targetId = id; entry.targetKey = key(target); if (deleteFailures > 0) { deleteFailures--; status = 503; data = { message: "합성 좋아하는 인물 빼기 실패" }; } else { rows = rows.filter(row => row !== target); data = []; }
        } else if (method === "PATCH" && options.backfill) {
          entry.kind = "backfill-write";
          const row = rows.find(row => row.user_id === actor.id && "eq." + row.id === url.searchParams.get("id"));
          assert.ok(row);
          assert.equal(url.searchParams.get("or"), "(name_ko_source.is.null,name_ko_source.in.(kana,romaji))");
          assert.ok(Number.isFinite(Date.parse(body.name_ko_checked_at)));
          Object.assign(row, body);
          data = [];
        } else throw new Error("Only explicit favorite GET/POST/DELETE are allowed; no background PATCH");
      } else if (name.endsWith("/functions/v1/search-person-content")) {
        assert.equal(method, "POST"); assert.equal(typeof body.query, "string"); assert.ok(["all", "actor", "voice_actor"].includes(body.category)); entry.kind = "search"; const hits = [newPerson, ...people.slice(0, 5)].filter(p => body.category === "all" || p.category === body.category); data = { people: hits, results: [], failedSources: [], query: body.query };
      } else if (name.endsWith("/functions/v1/resolve-person-names") && options.backfill) {
        entry.kind = "backfill-read";
        data = { results: options.rows.map((person, index) => ({
          source: person.source, external_id: person.external_id, name_ko: index === 0 ? "합성 이름" : null,
          name_ko_source: index === 0 ? "kana" : null, ...(index === 0 ? {} : { failed: true })
        })).filter(result => body.people.some(person => key(result) === key(person))) };
      } else if (name.endsWith("/functions/v1/classify-people")) {
        assert.equal(method, "POST"); assert.ok(Array.isArray(body.people)); entry.kind = "classify-read"; data = { results: body.people.map(p => { const hit = [newPerson, ...people].find(r => r.external_id === p.external_id); assert.ok(hit); return { external_id: p.external_id, category: hit.category }; }) };
      } else if (name.endsWith("/functions/v1/get-person-detail")) {
        assert.equal(method, "POST"); const p = [...rows, newPerson, ...people].find(p => p.source === body.source && p.external_id === body.external_id); assert.ok(p); assert.equal(body.category, p.category); data = { ...p, birthday: null, age: null, birthplace: null, biography: "인물 탭 왕복용 합성 공개 정보", credits: [] };
      } else { readOnly(); data = shape([]); headers["content-range"] = "0-0/0"; }
      entry.status = status; await route.fulfill({ status, headers, body: JSON.stringify(data) }); entry.delivered = true;
    } catch (error) { if (closing || req.failure()?.errorText || /Target.*closed|already handled|invalid interception/i.test(error.message)) cancellations.push({ name, message: error.message }); else fixtureErrors.push({ phase, name, method, message: error.message }); if (!closing) await route.abort().catch(() => {}); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(7000); page.on("pageerror", e => pageErrors.push(e.message)); page.on("console", m => { if (["error", "warning"].includes(m.type()) && /hydrat|server rendered|#418/i.test(m.text())) hydration.push(m.text()); }); page.on("dialog", async d => { fixtureErrors.push({ message: "Unexpected " + d.type() }); await d.dismiss(); });
  return { page, requests, reads, creates, deletes, blocked, fixtureErrors, pageErrors, hydration, phase(value) { phase = value; }, setReadError(value) { readError = value; }, serverRows() { return structuredClone(rows); }, async switchAccount(user = userB) { await page.evaluate(value => { localStorage.setItem("qa134-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, session(user)); }, async close() { closing = true; report.final = { requests, blocked, fixtureErrors, pageErrors, hydration, cancellations, serverRows: structuredClone(rows) }; await context.close(); } };
}
async function dom(page) { return page.evaluate(() => ({ text: document.body.innerText.slice(-8000), controls: [...document.querySelectorAll('[role="button"],input')].filter(el => { const b = el.getBoundingClientRect(); return b.width && b.height && !el.closest('[aria-hidden="true"]'); }).map(el => ({ role: el.getAttribute("role"), name: el.getAttribute("aria-label") || el.textContent.trim().slice(0, 150), text: el.textContent.trim().slice(0, 150), disabled: el.getAttribute("aria-disabled"), pressed: el.getAttribute("aria-pressed") })) })); }
async function openPeople(f) { assert.equal((await f.page.goto(base + "/people")).status(), 200); await input(f.page).waitFor(); await until(() => f.reads.some(x => x.actor === userA.id && x.delivered && x.status === 200), "Initial A favorites read missing"); await settle(f.page); }
async function search(f, value = "합성검색") { await input(f.page).fill(value); await until(() => f.requests.some(x => x.kind === "search" && x.body.query === value && x.delivered), "Debounced real person search request missing"); }
function addButton(f, p) { const label = p.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); return visible(f.page.getByRole("button", { name: new RegExp(label + " (좋아하는 인물에 추가|추가 중|이미 추가됨|좋아하는 인물 확인 필요)$") })); }
const removeButton = (f, p) => button(f.page, `${p.name} 좋아하는 인물에서 빼기`);
async function actionSnapshot(target) { if (!(await target.count())) return { present: false }; return target.evaluate(el => { const b = el.getBoundingClientRect(); return { present: true, name: el.getAttribute("aria-label"), text: el.textContent.trim(), disabled: el.getAttribute("aria-disabled") === "true" || el.getAttribute("disabled") !== null, focused: document.activeElement === el, top: b.top, height: b.height, width: b.width }; }); }
async function trustedTap(page, target) { await target.scrollIntoViewIfNeeded(); const box = await target.boundingBox(); assert.ok(box && box.width > 0 && box.height > 0); await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); }
async function retryFavorites(f, expectedRows) { const retry = button(f.page, "좋아하는 인물 다시 불러오기"); await retry.waitFor(); const start = f.reads.length; f.phase("explicit-read-retry"); f.setReadError(false); await retry.focus(); await retry.press("Enter"); await until(() => f.reads.slice(start).some(x => x.delivered && x.status === 200 && x.rowIds?.length === expectedRows), "Explicit read retry did not deliver the exact owner rows"); await settle(f.page); await pause(50); return { focused: await retry.evaluate(el => document.activeElement === el), reads: f.reads.slice(start).map(x => ({ actor: x.actor, status: x.status, rowIds: x.rowIds })) }; }
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }].filter(p => !process.env.SCENENOTE_PEOPLE_WIDTHS ? mode === "candidate" || p.width === 390 : process.env.SCENENOTE_PEOPLE_WIDTHS.split(",").map(Number).includes(p.width));
const registeredCases = [];
function define(name, options, run, only390 = false, selectedProfiles = profiles) { for (const profile of selectedProfiles.filter(p => !only390 || p.width === 390)) { registeredCases.push({ name, width: profile.width }); test(`${mode} ${name} ${profile.width}`, { timeout: 45000 }, async () => { const r = { name, mode, viewport: profile, observedIssues: [] }; reports.push(r); let f; try { f = await fixture(r, options); await run(f, r); r.layout = await f.page.evaluate(() => ({ width: innerWidth, documentWidth: document.documentElement.scrollWidth, horizontalOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth) })); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); r.completed = true; } catch (error) { r.completed = false; r.error = { message: error.message, stack: error.stack }; if (f) r.failureDOM = await dom(f.page).catch(() => null); throw error; } finally { await f?.close(); fs.writeFileSync(path.join(artifacts, `${mode}-${name}-${profile.width}.json`), JSON.stringify(r, null, 2)); } }); } }
define("cached-favorites-stale-read-failure", { rows: people.map(p => favorite(p)) }, async (f, r) => {
  await f.page.clock.install(); await openPeople(f); await search(f); await button(f.page, "배우").click(); await until(() => f.requests.some(x => x.kind === "search" && x.body.category === "actor" && x.delivered), "Actor classification search missing"); r.before = { dom: await dom(f.page), remove: await actionSnapshot(removeButton(f, people[0])), query: await input(f.page).inputValue(), category: await button(f.page, "배우").getAttribute("aria-pressed") };
  f.phase("virtual61s-visibility-refetch-503"); f.setReadError(true); await f.page.clock.fastForward(61000); await f.page.evaluate(() => window.dispatchEvent(new Event("visibilitychange"))); await until(() => f.reads.filter(x => x.status === 503 && x.delivered).length >= 4, "First SDK favorites read attempts did not finish"); await f.page.clock.runFor(1200); await until(() => f.reads.filter(x => x.status === 503 && x.delivered).length >= 8, "Stale favorites GET did not exhaust installed read retries"); await pause(150); r.after = { dom: await dom(f.page), remove: await actionSnapshot(removeButton(f, people[0])), query: await input(f.page).inputValue(), category: await button(f.page, "배우").getAttribute("aria-pressed") }; r.retryVisible = await button(f.page, "다시 시도").isVisible().catch(() => false); assert.equal(r.after.query, r.before.query); assert.equal(r.after.category, r.before.category); assert.equal(f.serverRows().length, people.length); assert.equal(f.creates.length, 0); assert.equal(f.deletes.length, 0); if (!r.after.remove.present) r.observedIssues.push("Cached favorite grid disappears after stale read failure while search and classification remain");
  if (mode === "candidate") { assert.equal(r.after.remove.present, true); assert.equal(r.after.remove.disabled, true); r.unknownAdd = await actionSnapshot(addButton(f, newPerson)); assert.equal(r.unknownAdd.disabled, true); assert.match(r.unknownAdd.text, /확인 필요/); r.warningVisible = await visible(f.page.getByText("최신 좋아하는 인물을 불러오지 못했어요. 이전에 불러온 목록과 확인된 변경을 유지해요.", { exact: true })).isVisible(); assert.equal(r.warningVisible, true); r.readRecovery = await retryFavorites(f, people.length); assert.equal(r.readRecovery.focused, true); r.recovered = { remove: await actionSnapshot(removeButton(f, people[0])), query: await input(f.page).inputValue(), category: await button(f.page, "배우").getAttribute("aria-pressed") }; assert.equal(r.recovered.remove.disabled, false); assert.equal(r.recovered.query, r.before.query); assert.equal(r.recovered.category, r.before.category); assert.equal(f.creates.length, 0); assert.equal(f.deletes.length, 0); }
});
define("old-remove-undo-after-account-switch", { rows: [favorite(people[0]), favorite(people[1], userB)], allowDelete: true, allowCreate: true, allowOnlyCrossAccountUndo: true }, async (f, r) => {
  await openPeople(f); await removeButton(f, people[0]).click(); await until(() => f.deletes.length === 1 && f.deletes[0].delivered, "A favorite deletion missing"); const undo = button(f.page, "되돌리기"); await undo.waitFor(); r.afterADelete = { delete: f.deletes.map(x => ({ actor: x.actor, targetId: x.targetId, status: x.status })), undoVisible: true, rows: f.serverRows().map(x => ({ id: x.id, owner: x.user_id, key: key(x) })) };
  f.phase("SDK-SIGNED_IN-B"); await f.switchAccount(); await until(() => f.reads.some(x => x.actor === userB.id && x.delivered), "SDK auth event did not produce a B favorites read"); r.beforeOldUndo = { undoVisible: await undo.isVisible().catch(() => false), dom: await dom(f.page) }; if (r.beforeOldUndo.undoVisible) { f.phase("old-A-toast-undo-under-B"); await undo.click(); await pause(400); } r.afterOldUndo = { creates: f.creates.map(x => ({ actor: x.actor, tokenAlias: x.tokenAlias, owner: x.body.user_id, source: x.body.source, externalId: x.body.external_id, savedRowId: x.savedRowId, status: x.status })), rows: f.serverRows().map(x => ({ id: x.id, owner: x.user_id, key: key(x) })), dom: await dom(f.page) }; assert.equal(f.deletes.length, 1); assert.equal(f.serverRows().filter(row => row.user_id === userA.id).length, 0); assert.ok(f.serverRows().some(row => row.user_id === userB.id && key(row) === key(people[1]))); if (f.creates.length) r.observedIssues.push("An A removal toast restores the old person into B via B SDK token and B body.user_id");
  if (mode === "candidate") { assert.equal(f.creates.length, 0); assert.equal(f.serverRows().filter(row => row.user_id === userB.id).length, 1); const priorAReads = f.reads.filter(x => x.actor === userA.id).length; f.phase("SDK-SIGNED_IN-A-return"); await f.switchAccount(userA); await until(async () => !(await removeButton(f, people[1]).count()), "A reentry did not select its own empty favorite scope"); await settle(f.page); r.afterAReturn = { newFavoriteReads: f.reads.filter(x => x.actor === userA.id).length - priorAReads, query: await input(f.page).inputValue(), allCategory: await button(f.page, "전체").getAttribute("aria-pressed"), undoVisible: await undo.isVisible().catch(() => false), oldPersonRemove: await actionSnapshot(removeButton(f, people[0])), rows: f.serverRows().map(row => ({ id: row.id, owner: row.user_id, key: key(row) })) }; assert.equal(r.afterAReturn.query, ""); assert.equal(r.afterAReturn.allCategory, "true"); assert.equal(r.afterAReturn.undoVisible, false); assert.equal(r.afterAReturn.oldPersonRemove.present, false); assert.equal(f.serverRows().filter(row => row.user_id === userA.id).length, 0); assert.equal(f.creates.length, 0); }
}, true);
define("favorite-add-ack-then-read-failure", { rows: [favorite(people[0])], allowCreate: true }, async (f, r) => {
  await openPeople(f); await search(f); r.before = await actionSnapshot(addButton(f, newPerson)); f.setReadError(true); f.phase("new-favorite-upsert-ACK-read503"); await addButton(f, newPerson).click(); await until(() => f.creates.length === 1 && f.creates[0].delivered && f.reads.filter(x => x.status === 503 && x.delivered).length >= 8, "Successful upsert and failed readback not observed"); await pause(150); r.afterAck = { action: await actionSnapshot(addButton(f, newPerson)), dom: await dom(f.page), savedRowId: f.creates[0].savedRowId, rows: f.serverRows().map(x => ({ id: x.id, owner: x.user_id, key: key(x) })) }; if (r.afterAck.action.present && !r.afterAck.action.disabled) { f.phase("same-committed-person-add-again"); await addButton(f, newPerson).click(); await until(() => f.creates.length === 2 && f.creates[1].delivered, "Enabled action did not submit second upsert"); } r.afterRepeat = { creates: f.creates.map(x => ({ actor: x.actor, status: x.status, rowId: x.savedRowId, externalId: x.body.external_id })), action: await actionSnapshot(addButton(f, newPerson)), rowCount: f.serverRows().length }; assert.equal(f.serverRows().filter(row => key(row) === key(newPerson)).length, 1); assert.equal(f.serverRows().length, 2); assert.ok(f.serverRows().some(row => key(row) === key(people[0]))); if (f.creates.length > 1) r.observedIssues.push("Committed favorite ACK is lost on list-read failure and the same person can be submitted again");
  if (mode === "candidate") { assert.equal(f.creates.length, 1); assert.equal(r.afterAck.action.disabled, true); assert.match(r.afterAck.action.text, /추가됨/); r.confirmedFavorite = await actionSnapshot(removeButton(f, newPerson)); assert.equal(r.confirmedFavorite.present, true); await trustedTap(f.page, addButton(f, newPerson)); await pause(50); assert.equal(f.creates.length, 1); r.readRecovery = await retryFavorites(f, 2); assert.equal(r.readRecovery.focused, true); r.recovered = { action: await actionSnapshot(addButton(f, newPerson)), remove: await actionSnapshot(removeButton(f, newPerson)), query: await input(f.page).inputValue() }; assert.match(r.recovered.action.text, /추가됨/); assert.equal(f.serverRows().find(row => key(row) === key(newPerson))?.id, r.afterAck.savedRowId); assert.equal(f.creates.length, 1); assert.equal(f.deletes.length, 0); }
});
const cardLabel = p => `${p.name}, ${p.category === "actor" ? "배우" : "성우"}, 대표작 ${p.known_for.join(" · ")}, 상세 보기`;
define("165 person detail offline first read", { rows: [favorite(people[0])] }, async (f, r) => {
  const { page } = f;
  const target = people[0];
  const card = button(page, cardLabel(target));
  const missing = visible(page.getByText("인물 정보를 찾을 수 없어요", { exact: true }));
  const offline = visible(page.getByText("인터넷 연결을 확인한 뒤 다시 시도해 주세요.", { exact: true }));
  const detailReads = () => f.requests.filter(req => req.name.endsWith("/get-person-detail"));
  await openPeople(f);
  await card.waitFor();
  await page.context().setOffline(true);
  await page.waitForFunction(() => !navigator.onLine);
  await card.click();
  await page.waitForURL(url => url.pathname === "/people/" + key(target));
  await missing.or(offline).waitFor();
  r.firstMessage = await missing.or(offline).innerText();
  assert.equal(await missing.count(), 0, "An unanswered person read must not report a missing person");
  await offline.waitFor();
  const retry = button(page, "다시 시도");
  await retry.waitFor();
  await retry.click();
  await settle(page);
  await offline.waitFor();
  assert.equal(detailReads().length, 0);
  await page.context().setOffline(false);
  await page.waitForFunction(() => navigator.onLine);
  await visible(page.getByText(target.name, { exact: true })).waitFor();
  assert.ok(detailReads().some(req => req.status === 200 && req.delivered));
  assert.equal(await offline.count(), 0);
  assert.deepEqual(f.creates, []);
  assert.deepEqual(f.deletes, []);
}, true);
async function cardSnapshot(page, p) { return page.evaluate(label => { const target = [...document.querySelectorAll('[role="button"][aria-label]')].find(el => el.getAttribute("aria-label") === label && !el.closest('[aria-hidden="true"]')); const active = document.activeElement, b = target?.getBoundingClientRect(); let host = null; for (let el = target?.parentElement; el; el = el.parentElement) if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 10) { host = el; break; } return { present: Boolean(target), top: b?.top ?? null, height: b?.height ?? null, visible: Boolean(b && b.height > 0 && b.top >= 0 && b.bottom <= innerHeight), scrollTop: host?.scrollTop ?? null, focused: active === target, active: { role: active?.getAttribute("role"), name: active?.getAttribute("aria-label") || active?.textContent?.trim().slice(0, 100), isBody: active === document.body } }; }, cardLabel(p)); }
if (mode === "candidate") define("search-category-person-detail-return", { rows: people.map(p => favorite(p)) }, async (f, r) => {
  await openPeople(f); await search(f); await button(f.page, "배우").click(); await until(() => f.requests.some(x => x.kind === "search" && x.body.category === "actor" && x.delivered), "Classified person results missing"); const p = people[20], target = button(f.page, cardLabel(p)); await target.waitFor(); await target.scrollIntoViewIfNeeded(); await target.focus(); r.before = await cardSnapshot(f.page, p); r.queryBefore = await input(f.page).inputValue(); r.categoryBefore = await button(f.page, "배우").getAttribute("aria-pressed"); await target.press("Enter"); await f.page.waitForURL(url => url.pathname.startsWith("/people/")); r.detailURL = f.page.url(); const detail = new URL(r.detailURL); assert.equal(detail.searchParams.get("source"), p.source); assert.equal(detail.searchParams.get("externalId"), p.external_id); assert.equal(detail.searchParams.get("category"), p.category); await visible(f.page.getByText(p.name, { exact: true })).waitFor(); await button(f.page, "뒤로").focus(); await button(f.page, "뒤로").press("Enter"); await input(f.page).waitFor(); await settle(f.page); await pause(200); r.after = await cardSnapshot(f.page, p); r.queryAfter = await input(f.page).inputValue(); r.categoryAfter = await button(f.page, "배우").getAttribute("aria-pressed"); assert.equal(r.queryAfter, r.queryBefore); assert.equal(r.categoryAfter, r.categoryBefore); assert.equal(r.before.visible, true); assert.equal(r.after.visible, true); assert.ok(Math.abs(r.after.top - r.before.top) <= 12); assert.equal(r.after.scrollTop, r.before.scrollTop); await f.page.keyboard.press("Tab"); r.afterTabObservation = await cardSnapshot(f.page, p); assert.equal(f.creates.length, 0); assert.equal(f.deletes.length, 0); assert.equal(f.serverRows().length, people.length);
});
if (mode === "candidate") define("favorite-write-failure-explicit-retries", { rows: [favorite(people[0])], allowCreate: true, allowDelete: true, allowedDeleteKeys: [key(newPerson)], createFailures: 1, deleteFailures: 1 }, async (f, r) => {
  await openPeople(f); await search(f); const survivorId = f.serverRows()[0].id; await addButton(f, newPerson).click(); await until(() => f.creates.length === 1 && f.creates[0].delivered, "Failed add request missing"); await visible(f.page.getByText("인물을 추가하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true })).waitFor(); r.afterAddFailure = await actionSnapshot(addButton(f, newPerson)); assert.equal(f.creates[0].status, 503); assert.equal(f.serverRows().length, 1); assert.equal(r.afterAddFailure.disabled, false); await addButton(f, newPerson).click(); await until(() => f.creates.length === 2 && f.creates[1].delivered && f.reads.some(x => x.rowIds?.length === 2 && x.delivered), "Explicit add retry did not read back"); await removeButton(f, newPerson).waitFor(); r.createdId = f.creates[1].savedRowId; assert.equal(f.serverRows().find(row => key(row) === key(newPerson))?.id, r.createdId);
  await removeButton(f, newPerson).click(); await until(() => f.deletes.length === 1 && f.deletes[0].delivered, "Failed delete request missing"); await visible(f.page.getByText("인물을 빼지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true })).waitFor(); r.afterRemoveFailure = await actionSnapshot(removeButton(f, newPerson)); assert.equal(f.deletes[0].status, 503); assert.equal(r.afterRemoveFailure.disabled, false); assert.equal(f.serverRows().length, 2); assert.equal(f.serverRows().find(row => row.id === r.createdId)?.user_id, userA.id); await removeButton(f, newPerson).click(); await until(async () => f.deletes.length === 2 && f.deletes[1].delivered && !(await removeButton(f, newPerson).count()), "Explicit delete retry did not remove the new favorite"); assert.deepEqual(f.creates.map(x => x.status), [503, 200]); assert.deepEqual(f.deletes.map(x => x.status), [503, 200]); assert.equal(f.deletes[0].targetId, r.createdId); assert.equal(f.deletes[1].targetId, r.createdId); assert.equal(f.serverRows().length, 1); assert.equal(f.serverRows()[0].id, survivorId); r.afterRetries = { add: await actionSnapshot(addButton(f, newPerson)), rows: f.serverRows().map(row => ({ id: row.id, owner: row.user_id, key: key(row) })) }; assert.equal(r.afterRetries.add.disabled, false);
}, true);
if (mode === "candidate") define("same-owner-delete-ack-read-failure-undo", { rows: [favorite(people[0]), favorite(people[1])], allowCreate: true, allowDelete: true }, async (f, r) => {
  await openPeople(f); const original = f.serverRows().find(row => key(row) === key(people[0])), survivor = f.serverRows().find(row => key(row) === key(people[1])); f.setReadError(true); await removeButton(f, people[0]).click(); await until(() => f.deletes.length === 1 && f.deletes[0].delivered && f.reads.filter(x => x.status === 503 && x.delivered).length >= 8, "Confirmed delete/read failure missing"); const undo = button(f.page, "되돌리기"); await undo.waitFor(); r.afterDeleteAck = { removed: await actionSnapshot(removeButton(f, people[0])), survivor: await actionSnapshot(removeButton(f, people[1])), originalId: original.id, rows: f.serverRows().map(row => ({ id: row.id, owner: row.user_id, key: key(row) })) }; assert.equal(r.afterDeleteAck.removed.present, false); assert.equal(r.afterDeleteAck.survivor.present, true); assert.equal(f.serverRows().length, 1); await undo.click(); await until(() => f.creates.length === 1 && f.creates[0].delivered, "Same-owner known delete undo did not submit"); await removeButton(f, people[0]).waitFor(); r.afterUndo = { restored: await actionSnapshot(removeButton(f, people[0])), rowId: f.creates[0].savedRowId, actor: f.creates[0].actor, owner: f.creates[0].body.user_id, rows: f.serverRows().map(row => ({ id: row.id, owner: row.user_id, key: key(row) })) }; assert.equal(r.afterUndo.actor, userA.id); assert.equal(r.afterUndo.owner, userA.id); assert.equal(f.serverRows().length, 2); assert.equal(f.serverRows().find(row => key(row) === key(people[1]))?.id, survivor.id); assert.ok(!f.serverRows().some(row => row.id === original.id)); await until(() => f.reads.filter(x => x.status === 503 && x.delivered).length >= 16, "Undo read failure did not finish"); r.readRecovery = await retryFavorites(f, 2); r.recovered = { restored: await actionSnapshot(removeButton(f, people[0])), survivor: await actionSnapshot(removeButton(f, people[1])) }; assert.equal(r.recovered.restored.present, true); assert.equal(r.recovered.restored.disabled, false); assert.equal(r.recovered.survivor.present, true); assert.equal(f.creates.length, 1); assert.equal(f.deletes.length, 1); assert.equal(f.serverRows().filter(row => row.user_id === userB.id).length, 0); assert.equal(f.serverRows().find(row => key(row) === key(people[0]))?.id, r.afterUndo.rowId);
}, true);
fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "registered-cases.json"), JSON.stringify({ mode, registeredCases }, null, 2));

const japanese160 = people.slice(0, 5).map((person, index) => ({
  ...favorite(person), name: ["長瀬智也", "松本潤", "堺雅人", "花江夏樹", "山田孝之"][index],
  original_name: null, name_ko: null, name_ko_source: null, name_ko_checked_at: new Date().toISOString()
}));
define("160 missing-name-link", { rows: [...japanese160, ...people.slice(5, 7).map(person => favorite(person))] }, async f => {
  await openPeople(f);
  await visible(f.page.getByText("한글 이름이 없는 인물 5명은 인물 상세에서 이름을 넣을 수 있어요.", { exact: true })).waitFor();
  const links = visible(f.page.getByRole("button", { name: / 한글 이름 넣기$/ }));
  assert.deepEqual(await links.evaluateAll(nodes => nodes.map(node => node.getAttribute("aria-label"))),
    japanese160.slice(0, 3).map(row => row.name + " 한글 이름 넣기"));
  assert.equal(await visible(f.page.getByText("외 2명", { exact: true })).count(), 1);
  await links.first().click();
  await f.page.waitForURL(url => url.pathname === "/people/tmdb:" + japanese160[0].external_id);
  await f.page.goBack();
  await links.first().waitFor();
  assert.equal(await links.count(), 3);
  assert.equal(f.requests.filter(entry => entry.name.endsWith("/resolve-person-names")).length, 0);
}, false, profiles.filter(profile => profile.width !== 320));

define("160 backfill-failed", { backfill: true, rows: japanese160.slice(0, 2).map(row => ({ ...row, name_ko_checked_at: null })) }, async f => {
  const writes = () => f.requests.filter(entry => entry.kind === "backfill-write");
  const reads = () => f.requests.filter(entry => entry.kind === "backfill-read");
  await openPeople(f);
  await visible(f.page.getByText(/長瀬智也.*합성 이름/)).first().waitFor();
  assert.equal(writes().length, 1);
  assert.equal(writes()[0].body.name_ko, "합성 이름");
  assert.equal(f.serverRows()[1].name_ko_checked_at, null);
  await pause(2000);
  assert.equal(writes().length, 1);
  assert.ok(reads().length <= 2);
  const before = reads().length;
  await f.page.reload();
  await until(() => reads().length > before && reads().at(-1).delivered, "Failed name was not retried on reload");
  assert.deepEqual(reads().at(-1).body.people.map(person => person.external_id), [japanese160[1].external_id]);
  assert.equal(writes().length, 1);
}, true);
