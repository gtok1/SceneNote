// SCN129 private registration validation QA; synthetic form data only.
// Static export, narrowly scoped create RPC fixture, and Chromium AX read.
// No Query cache injection, forced hook call, GUI/OS focus, capture, real services or data.
/* global __dirname */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const os = require("node:os");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, "Set an immutable synthetic static export");
const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
const configPath = path.resolve(process.env.SCENENOTE_UI_ROUTE_CONFIG || path.join(__dirname, "../../vercel.json"));
const routeConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
const manualRewrite = routeConfig.rewrites.find(rule => rule.source.startsWith("/library/manual/:id("));
assert.ok(manualRewrite && manualRewrite.destination === "/library/manual/[id]");
const pattern = manualRewrite.source.match(/^\/library\/manual\/:id\(([^()]+)\)$/); assert.ok(pattern);
const manualRoute = new RegExp("^library/manual/(?:" + pattern[1] + ")$"); assert.equal(manualRoute.test("library/manual/new"), false);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-manual-register129-ui-")));
const reports = [], api = "https://fixture.invalid";
const mode = process.env.SCENENOTE_MANUAL_REGISTRATION_MODE;
assert.ok(["baseline", "candidate"].includes(mode), "Set the registration baseline or candidate mode explicitly");
const profiles = [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];
let server, browser, base;
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2" };
before(async () => {
  fs.mkdirSync(artifacts, { recursive: true }); assert.ok(fs.existsSync(path.join(webRoot, "index.html")));
  server = http.createServer((request, response) => {
    if (!["GET", "HEAD"].includes(request.method)) { response.writeHead(405).end(); return; }
    let relative;
    try { relative = decodeURIComponent(new URL(request.url, base).pathname).replace(/^\/+/, ""); }
    catch { response.writeHead(400).end(); return; }
    const dynamic = manualRoute.test(relative) ? manualRewrite.destination.slice(1) : relative;
    const file = [relative, relative + ".html", path.join(relative, "index.html"), dynamic + ".html"]
      .map(name => path.resolve(webRoot, name)).find(candidate => candidate.startsWith(webRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile());
    if (!file) { response.writeHead(404).end(); return; }
    response.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    if (request.method === "HEAD") response.end(); else fs.createReadStream(file).pipe(response);
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); }); base = "http://127.0.0.1:" + server.address().port;
  assert.equal(server.address().address, "127.0.0.1", "Only a private loopback server may be bound");
  browser = await chromium.launch({ headless: true, ...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE } : {}) });
});
after(async () => {
  fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, "manual-register129-report.json"), JSON.stringify(reports, null, 2));
  await browser?.close(); if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});

const uid = "10000000-0000-4000-8000-000000129001";
const user = { id: uid, email: "manual129@example.invalid", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
const userB = { ...user, id: "10000000-0000-4000-8000-000000129002", email: "manual129-b@example.invalid" };
const sessionFor = actor => ({ access_token: actor.id === userB.id ? "synthetic-register129-b" : "synthetic-register129-a", refresh_token: "synthetic-refresh", expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user: actor });
const button = (page, name) => page.getByRole("button", { name, exact: true });
const input = (page, name) => page.getByRole("textbox", { name, exact: true });
async function tap(locator) { await locator.scrollIntoViewIfNeeded(); await locator.click(); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
const normalize = value => value.trim().replace(/\s+/g, " ").toLowerCase();
function gate() { let release; const promise = new Promise(resolve => { release = resolve; }); return { promise, release }; }

async function fixture(profile, options = {}) {
  const context = await browser.newContext({ viewport: profile, hasTouch: profile.width < 500, isMobile: profile.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const rows = [], reads = [], writes = [], creates = [], fixtureErrors = [], blocked = [], pageErrors = [], hydration = [], dialogs = []; const holds = new Set(); let createMode = options.createMode || "normal", nextCreate = null;
  await context.addInitScript(value => { const key = "qa129-selected-auth"; if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(key)); }, sessionFor(user));
  await context.route("**/*", async route => {
    const request = route.request(), url = new URL(request.url()), pathname = url.pathname, method = request.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,POST,HEAD,OPTIONS", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const fulfill = (data, status = 200) => route.fulfill({ status, headers, body: JSON.stringify(data) });
    const equal = key => url.searchParams.get(key)?.replace(/^eq\./, ""); const single = (request.headers().accept || "").includes("pgrst.object"), shape = values => single ? values[0] ?? null : values;
    try {
      const authorization = request.headers().authorization; assert.ok(["Bearer synthetic-register129-a", "Bearer synthetic-register129-b"].includes(authorization)); const actor = authorization.endsWith("-b") ? userB : user;
      const body = method === "POST" ? request.postDataJSON() : undefined; reads.push({ actor: actor.id, pathname, method, query: url.search, ...(body ? { body } : {}) });
      if (pathname === "/rest/v1/rpc/create_user_manual_content") {
        assert.equal(method, "POST"); assert.deepEqual(Object.keys(body).sort(), ["p_category", "p_edition", "p_expected_owner", "p_title"]); assert.ok(["anime", "drama"].includes(body.p_category)); assert.equal(typeof body.p_title, "string"); assert.ok(body.p_title.trim() && Array.from(body.p_title).length <= 200); assert.equal(typeof body.p_edition, "string"); assert.ok(Array.from(body.p_edition).length <= 80);
        const result = { actor: actor.id, body, configuredStatus: body.p_expected_owner !== actor.id ? 403 : createMode === "fail503" ? 503 : 200, fulfilled: false }; writes.push({ pathname, method, actor: actor.id, body }); creates.push(result); const wait = nextCreate; nextCreate = null; if (wait) { wait.entry = result; await wait.promise; holds.delete(wait); }
        if (result.configuredStatus !== 200) { await fulfill({ code: "SCN129", message: "합성 직접 등록 실패입니다." }, result.configuredStatus); result.fulfilled = true; return; }
        let row = rows.find(value => value.user_id === actor.id && value.category === body.p_category && normalize(value.title) === normalize(body.p_title) && normalize(value.edition) === normalize(body.p_edition));
        if (!row) { row = { id: "70000000-0000-4000-8000-" + String(129100 + rows.length).padStart(12, "0"), user_id: actor.id, title: body.p_title.trim().replace(/\s+/g, " "), category: body.p_category, edition: body.p_edition.trim().replace(/\s+/g, " "), status: "wishlist", watched_episode_count: null, created_at: "2026-11-27T12:00:00.000Z", updated_at: "2026-11-27T12:00:00.000Z" }; rows.push(row); result.newRow = true; } else result.newRow = false;
        result.id = row.id; await fulfill(row.id); result.fulfilled = true; return;
      }
      if (!["GET", "HEAD"].includes(method)) { writes.push({ pathname, method, actor: actor.id }); assert.fail("Only the exact synthetic create RPC is authorized; all other writes are denied"); }
      if (pathname === "/rest/v1/user_manual_contents") { assert.equal(equal("user_id"), actor.id); return fulfill(shape(rows.filter(value => value.user_id === actor.id && (!equal("id") || value.id === equal("id"))))); }
      if (pathname === "/auth/v1/user") return fulfill(actor);
      if (pathname === "/rest/v1/profiles") return fulfill(shape([{ id: actor.id, search_filters: {}, subscribed_ott_ids: [] }]));
      assert.fail("Unexpected read outside the private registration fixture: " + pathname);
    } catch (error) { fixtureErrors.push({ pathname, method, message: error.message }); await route.abort().catch(() => {}); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(8000);
  page.on("pageerror", error => pageErrors.push(error.message)); page.on("console", message => { if (["warning", "error"].includes(message.type()) && /hydrat|server rendered|#418/i.test(message.text())) hydration.push(message.text()); });
  page.on("dialog", async dialog => { dialogs.push({ type: dialog.type(), message: dialog.message() }); fixtureErrors.push({ message: "Unexpected browser dialog" }); await dialog.dismiss(); });
  return { context, page, rows, reads, writes, creates, fixtureErrors, blocked, pageErrors, hydration, dialogs,
    setCreateMode(value) { assert.ok(["normal", "fail503"].includes(value)); createMode = value; },
    holdNextCreate() { assert.equal(nextCreate, null); const hold = gate(); holds.add(hold); nextCreate = hold; return hold; },
    async switchAccount(actor = userB) { await page.evaluate(value => { localStorage.setItem("qa129-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, sessionFor(actor)); },
    async close() { for (const hold of holds) hold.release(); await context.close(); }
  };
}
async function axControls(page) {
  const cdp = await page.context().newCDPSession(page);
  try {
    const { root } = await cdp.send("DOM.getDocument"), { nodes } = await cdp.send("Accessibility.getFullAXTree"), byId = new Map(nodes.map(node => [node.nodeId, node])); const results = [];
    for (const name of ["작품 제목", "애니", "드라마", "구분 정보 (선택)"]) {
      const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: '[aria-label="' + name + '"]' }); assert.ok(nodeId); const { node } = await cdp.send("DOM.describeNode", { nodeId }); const ax = nodes.find(value => value.backendDOMNodeId === node.backendNodeId && !value.ignored); assert.ok(ax, "Each actual form control must appear in the browser AX tree"); const ancestors = []; let parent = byId.get(ax.parentId), depth = 0; while (parent && depth++ < 25) { ancestors.push({ role: parent.role?.value, name: parent.name?.value, ignored: parent.ignored }); parent = byId.get(parent.parentId); }
      results.push({ control: name, role: ax.role?.value, name: ax.name?.value, description: ax.description?.value || "", invalid: ax.properties?.find(value => value.name === "invalid")?.value?.value, focused: ax.properties?.find(value => value.name === "focused")?.value?.value, pressed: ax.properties?.find(value => value.name === "pressed")?.value?.value, ancestors });
    }
    return results;
  } finally { await cdp.detach(); }
}
async function formObservation(page) {
  return page.evaluate(() => {
    const field = label => document.querySelector('[aria-label="' + label + '"]'), describe = node => ({ role: node?.getAttribute("role"), name: node?.getAttribute("aria-label"), invalid: node?.getAttribute("aria-invalid"), describedBy: node?.getAttribute("aria-describedby"), value: node?.value, pressed: node?.getAttribute("aria-pressed") }); const anime = field("애니");
    return { title: describe(field("작품 제목")), anime: describe(anime), drama: describe(field("드라마")), categoryContainer: describe(anime?.parentElement), edition: describe(field("구분 정보 (선택)")), focus: { tag: document.activeElement?.tagName, name: document.activeElement?.getAttribute("aria-label"), role: document.activeElement?.getAttribute("role") }, liveRegions: [...document.querySelectorAll('[aria-live]')].map(node => ({ live: node.getAttribute("aria-live"), text: node.textContent })), globalText: document.body.innerText };
  });
}
function runCase(name, run, options = {}) {
  const profile = profiles.find(value => value.width === (options.width || 390));
  test("129 " + mode + " " + name + " " + profile.width, { timeout: 40000 }, async () => {
    const report = { name, ...profile, mode, passed: false, guiOrCaptureUsed: false, operatingRequests: 0, realDatabaseRlsProof: false, accessibilityProof: "Synthetic headless Chromium CDP AX read; not an actual screen reader" }; let f;
    try { f = await fixture(profile, options); await run(f, report); assert.ok(f.writes.every(value => value.method === "POST" && value.pathname === "/rest/v1/rpc/create_user_manual_content")); assert.deepEqual(f.fixtureErrors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); assert.deepEqual(f.dialogs, []); report.passed = true; }
    catch (error) { report.failure = { name: error.name, message: error.message, url: f?.page.url(), body: f ? (await f.page.locator("body").innerText().catch(() => "")).slice(0, 3000) : "" }; throw error; }
    finally { if (f) Object.assign(report, { reads: f.reads, writes: f.writes, creates: f.creates, rows: f.rows, fixtureErrors: f.fixtureErrors, blocked: f.blocked, pageErrors: f.pageErrors, hydration: f.hydration, dialogs: f.dialogs }); reports.push(report); fs.writeFileSync(path.join(artifacts, "manual-register129-report.json"), JSON.stringify(reports, null, 2)); await f?.close(); }
  });
}
async function openForm(f) { await f.page.goto(base + "/library/manual/new"); await input(f.page, "작품 제목").waitFor(); await button(f.page, "등록").waitFor(); }

if (mode === "baseline") {
  runCase("blank title only gets a global error with no field link or focus correction", async (f, report) => {
    const p = f.page; await openForm(f); await tap(button(p, "애니")); await input(p, "작품 제목").fill("   "); await input(p, "구분 정보 (선택)").fill("129 합성 구분판"); await tap(button(p, "등록")); await p.getByText("작품 제목을 입력해 주세요.", { exact: true }).waitFor(); await settle(p); report.form = await formObservation(p); report.ax = await axControls(p);
    assert.equal(report.form.title.value, "   "); assert.equal(report.form.edition.value, "129 합성 구분판"); assert.equal(report.form.anime.pressed, "true"); assert.equal(report.form.title.invalid, null); assert.equal(report.form.title.describedBy, null); assert.equal(report.form.focus.name, "등록"); assert.deepEqual(f.creates, []); report.globalErrorHasNoInvalidFieldRelationship = true;
  });
  runCase("missing category only gets a global error with no named group or focus correction", async (f, report) => {
    const p = f.page; await openForm(f); await input(p, "작품 제목").fill("129 제목이 있는 합성 신작"); await input(p, "구분 정보 (선택)").fill("129 동명 구분"); await tap(button(p, "등록")); await p.getByText("애니 또는 드라마를 선택해 주세요.", { exact: true }).waitFor(); await settle(p); report.form = await formObservation(p); report.ax = await axControls(p);
    assert.equal(report.form.title.value, "129 제목이 있는 합성 신작"); assert.equal(report.form.edition.value, "129 동명 구분"); assert.equal(report.form.anime.pressed, "false"); assert.equal(report.form.drama.pressed, "false"); assert.equal(report.form.categoryContainer.role, null); assert.equal(report.form.categoryContainer.name, null); assert.equal(report.form.focus.name, "등록"); assert.ok(report.ax.filter(value => ["애니", "드라마"].includes(value.control)).every(value => !value.ancestors.some(parent => ["group", "radiogroup"].includes(parent.role) && parent.name === "분류"))); assert.deepEqual(f.creates, []); report.globalErrorHasNoCategoryContextOrCorrectionFocus = true;
  });
}

async function eventually(predicate, message, timeoutMs = 8000) { const until = Date.now() + timeoutMs; while (Date.now() < until) { if (await predicate()) return; await new Promise(resolve => setTimeout(resolve, 25)); } assert.fail(message); }
async function linkedError(locator, message) {
  const result = await locator.evaluate((node, message) => { const ids = (node.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean); return { invalid: node.getAttribute("aria-invalid"), ids, targets: ids.map(id => ({ id, text: document.getElementById(id)?.textContent, exists: !!document.getElementById(id) })), focus: node === document.activeElement, descriptionMentionsError: ids.some(id => document.getElementById(id)?.textContent?.includes(message)) }; }, message);
  assert.equal(result.invalid, "true"); assert.ok(result.ids.length && result.targets.every(target => target.exists) && result.descriptionMentionsError, "Each invalid control must reference its real inline error text"); return result;
}
async function noError(locator) { assert.equal(await locator.getAttribute("aria-invalid"), null); assert.equal(await locator.getAttribute("aria-describedby"), null); }
async function focused(locator) { await eventually(() => locator.evaluate(node => node === document.activeElement), "The explicit invalid submission must focus its correction target"); }
async function layout(page) { const value = await page.evaluate(() => ({ viewport: innerWidth, width: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) })); assert.ok(value.width <= value.viewport + 1); return value; }
async function titleError(p, report) {
  const message = "작품 제목을 입력해 주세요.", field = input(p, "작품 제목"); await p.getByText(message, { exact: true }).waitFor(); await focused(field); report.titleRelation = await linkedError(field, message); const ax = (await axControls(p)).find(value => value.control === "작품 제목"); assert.equal(ax.name, "작품 제목"); assert.equal(ax.invalid, "true"); assert.ok(ax.description.includes(message)); report.titleAX = ax;
}
async function categoryError(p, report) {
  const message = "애니 또는 드라마를 선택해 주세요."; await p.getByText(message, { exact: true }).waitFor(); const group = p.getByRole("group", { name: "분류", exact: true }); await group.waitFor(); await focused(button(p, "애니")); report.categoryGroupRelation = await linkedError(group, message); report.categoryButtonRelations = [];
  for (const name of ["애니", "드라마"]) { report.categoryButtonRelations.push(await linkedError(button(p, name), message)); assert.equal(await button(p, name).getAttribute("aria-pressed"), "false", "Focus is not an automatic category selection"); }
  report.categoryAX = (await axControls(p)).filter(value => ["애니", "드라마"].includes(value.control)); assert.ok(report.categoryAX.every(value => value.description.includes(message) && value.invalid === "true" && value.ancestors.some(parent => parent.role === "group" && parent.name === "분류")));
}
async function registered(f, expected, requestCount = 1) {
  const p = f.page; await eventually(() => f.creates.length === requestCount && f.creates.at(-1).fulfilled && f.creates.at(-1).id, "The exact number of explicit create requests must complete"); const result = f.creates.at(-1); assert.equal(result.configuredStatus, 200); assert.deepEqual(result.body, { p_title: expected.title, p_category: expected.category, p_edition: expected.edition, p_expected_owner: uid });
  await p.waitForURL(url => url.pathname === "/library/manual/" + result.id); await input(p, "누적 시청 회차 수").waitFor(); assert.equal(f.rows.length, 1); const row = f.rows[0]; assert.equal(row.user_id, uid); assert.equal(row.id, result.id); assert.equal(row.title, expected.title.trim().replace(/\s+/g, " ")); assert.equal(row.edition, expected.edition.trim().replace(/\s+/g, " ")); assert.equal(row.category, expected.category); assert.equal(row.status, "wishlist"); assert.equal(row.watched_episode_count, null); await p.getByRole("heading", { name: row.title, exact: true }).waitFor(); return { id: result.id, row };
}

if (mode === "candidate") {
  for (const width of [320, 390, 1440]) runCase("blank title correction is linked and focused before a single explicit registration", async (f, report) => {
    const p = f.page, edition = "129 구분판 " + width, title = "129 수정한 합성 제목 " + width; await openForm(f); await tap(button(p, "애니")); await input(p, "작품 제목").fill("   "); await input(p, "구분 정보 (선택)").fill(edition); await tap(button(p, "등록")); await titleError(p, report); report.errorLayout = await layout(p);
    assert.equal(await input(p, "작품 제목").inputValue(), "   "); assert.equal(await input(p, "구분 정보 (선택)").inputValue(), edition); assert.deepEqual(f.creates, []); await input(p, "작품 제목").fill(title); await noError(input(p, "작품 제목")); assert.equal(await input(p, "작품 제목").evaluate(node => node === document.activeElement), true); assert.equal(await button(p, "애니").getAttribute("aria-pressed"), "true"); assert.deepEqual(f.creates, []);
    await tap(button(p, "등록")); report.registration = await registered(f, { title, category: "anime", edition }); report.finalLayout = await layout(p);
  }, { width });

  runCase("missing category exposes its group error then keyboard selection preserves the other inputs", async (f, report) => {
    const p = f.page, title = "129 분류 선택 합성 신작", edition = "129 유지되는 구분"; await openForm(f); await input(p, "작품 제목").fill(title); await input(p, "구분 정보 (선택)").fill(edition); await tap(button(p, "등록")); await categoryError(p, report); assert.deepEqual(f.creates, []);
    await p.keyboard.press("Space"); assert.equal(await button(p, "애니").getAttribute("aria-pressed"), "true"); await noError(button(p, "애니")); await noError(p.getByRole("group", { name: "분류", exact: true })); await p.keyboard.press("Tab"); await focused(button(p, "드라마")); await p.keyboard.press("Enter"); assert.equal(await button(p, "드라마").getAttribute("aria-pressed"), "true"); assert.equal(await button(p, "애니").getAttribute("aria-pressed"), "false"); assert.equal(await input(p, "작품 제목").inputValue(), title); assert.equal(await input(p, "구분 정보 (선택)").inputValue(), edition); assert.deepEqual(f.creates, []);
    await tap(button(p, "등록")); report.registration = await registered(f, { title, category: "drama", edition });
  });

  runCase("both missing fields are corrected in title then category order without invented selection", async (f, report) => {
    const p = f.page, title = "129 순서대로 수정한 제목", edition = "129 순서 구분"; await openForm(f); await input(p, "구분 정보 (선택)").fill(edition); await tap(button(p, "등록")); await titleError(p, report); assert.deepEqual(f.creates, []);
    await input(p, "작품 제목").fill(title); await noError(input(p, "작품 제목")); assert.equal(await button(p, "애니").getAttribute("aria-pressed"), "false"); await tap(button(p, "등록")); const second = {}; await categoryError(p, second); report.secondError = second; assert.equal(await input(p, "구분 정보 (선택)").inputValue(), edition); assert.deepEqual(f.creates, []); await p.keyboard.press("Space"); assert.equal(await button(p, "애니").getAttribute("aria-pressed"), "true"); await tap(button(p, "등록")); report.registration = await registered(f, { title, category: "anime", edition });
  });

  runCase("unrelated edits keep a title error and focus while only a valid correction clears it", async (f, report) => {
    const p = f.page, title = "129 관련 필드만 수정한 제목", edition = " 129 바뀐 구분 "; await openForm(f); await tap(button(p, "드라마")); await tap(button(p, "등록")); await titleError(p, report); await input(p, "구분 정보 (선택)").fill(edition); assert.equal(await input(p, "구분 정보 (선택)").evaluate(node => node === document.activeElement), true); await linkedError(input(p, "작품 제목"), "작품 제목을 입력해 주세요.");
    await input(p, "작품 제목").fill("   "); await linkedError(input(p, "작품 제목"), "작품 제목을 입력해 주세요."); assert.deepEqual(f.creates, []); await input(p, "작품 제목").fill(title); await noError(input(p, "작품 제목")); assert.equal(await input(p, "작품 제목").evaluate(node => node === document.activeElement), true); await p.keyboard.press("Enter"); await focused(input(p, "구분 정보 (선택)")); assert.deepEqual(f.creates, []); await p.keyboard.press("Enter"); report.registration = await registered(f, { title, category: "drama", edition });
  });

  runCase("failed pending registration ignores repeat clicks and retains draft and global server feedback for retry", async (f, report) => {
    const p = f.page, title = "129 실패 전 합성 제목", corrected = "129 명시 재시도 제목", edition = "129 실패 보존 구분", message = "작품을 등록하지 못했어요. 입력은 유지했어요. 잠시 후 다시 시도해 주세요."; await openForm(f); await input(p, "작품 제목").fill(title); await input(p, "구분 정보 (선택)").fill(edition); await tap(button(p, "드라마")); f.setCreateMode("fail503"); const hold = f.holdNextCreate(); await tap(button(p, "등록")); await eventually(() => hold.entry, "The first failed request must be held"); await button(p, "등록 중").waitFor(); assert.equal(await button(p, "등록 중").isDisabled(), true); assert.equal(await input(p, "작품 제목").isEditable(), false); await button(p, "등록 중").evaluate(node => { node.click(); node.click(); }); await p.keyboard.press("Enter"); assert.equal(f.creates.length, 1); hold.release();
    await p.getByText(message, { exact: true }).waitFor(); assert.equal(f.rows.length, 0); assert.equal(await input(p, "작품 제목").inputValue(), title); assert.equal(await input(p, "구분 정보 (선택)").inputValue(), edition); assert.equal(await button(p, "드라마").getAttribute("aria-pressed"), "true"); await noError(input(p, "작품 제목")); await noError(button(p, "드라마")); await input(p, "작품 제목").fill(corrected); await p.getByText(message, { exact: true }).waitFor(); assert.equal(await input(p, "작품 제목").evaluate(node => node === document.activeElement), true); assert.equal(f.creates.length, 1); f.setCreateMode("normal"); await tap(button(p, "등록")); report.registration = await registered(f, { title: corrected, category: "drama", edition }, 2); assert.deepEqual(f.creates.map(value => value.configuredStatus), [503, 200]); assert.equal(f.creates.filter(value => value.newRow).length, 1);
  });

  runCase("raw maximum title and edition lengths remain intact and register exactly once", async (f, report) => {
    const p = f.page, title = "가".repeat(200), edition = "판".repeat(80); await openForm(f); await input(p, "작품 제목").fill(title); await p.keyboard.press("End"); await p.keyboard.type("X"); assert.equal(await input(p, "작품 제목").inputValue(), title); await input(p, "구분 정보 (선택)").fill(edition); await p.keyboard.press("End"); await p.keyboard.type("X"); assert.equal(await input(p, "구분 정보 (선택)").inputValue(), edition); await tap(button(p, "애니")); assert.deepEqual(f.creates, []); await tap(button(p, "등록")); report.registration = await registered(f, { title, category: "anime", edition }); report.layout = await layout(p);
  });
}
