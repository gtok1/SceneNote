// Isolated profile nickname inline form UI QA. Synthetic API, headless, port0, no capture or OS input.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_NAME_MODE || "baseline";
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
const uuid = n => `13800000-0000-4000-8000-${String(n).padStart(12, "0")}`, uid = uuid(1);
const user = { id: uid, email: "profile138@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const auth = { access_token: "synthetic-profile138-a", refresh_token: "synthetic-refresh", token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 7200, user };
const userB = { ...user, id: uuid(2), email: "profile138-b@example.invalid" };
const session = actor => ({ ...auth, access_token: actor.id === userB.id ? "synthetic-profile138-b" : "synthetic-profile138-a", user: actor });
const rawLibrary = [
  { status: "completed", type: "movie", source: "tmdb", genre: "Drama", watched: "2026-11-20", airYear: 2010 },
  { status: "watching", type: "anime", source: "anilist", genre: "Action", watched: "2025-03-01", airYear: 2026 },
  { status: "wishlist", type: "kdrama", source: "tmdb", genre: "Comedy", watched: null, airYear: 2024 }
].map((v, i) => ({ id: uuid(100 + i), user_id: uid, content_id: uuid(200 + i), status: v.status, status_flags: [v.status], watch_count: v.status === "completed" ? 1 : 0, season_number: null, first_watched_at: null, last_watched_at: v.watched, manual_watched_season_number: null, manual_watched_episode_number: null, manual_progress_updated_at: null, added_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z", contents: { id: uuid(200 + i), title_primary: `P138-${i + 1} 합성 요약 작품`, title_original: `Synthetic Profile Work ${i + 1}`, source_api: v.source, source_id: String(99513801 + i), content_type: v.type, air_year: v.airYear, air_date: `${v.airYear}-01-01`, end_date: v.type === "movie" ? `${v.airYear}-01-01` : null, poster_url: null, has_seasons: v.type !== "movie", content_genres: [{ genres: { name: v.genre } }] } }));
const seasons = rawLibrary.filter(row => row.contents.has_seasons).map((row, index) => ({ id: uuid(300 + index), content_id: row.content_id, season_number: 1, episode_count: 12, title: "합성 시즌1", air_year: row.contents.air_year }));
const rawLibraryB = ["completed", "completed", "watching", "dropped", "wishlist"].map((status, index) => { const row = structuredClone(rawLibrary[index % rawLibrary.length]); return { ...row, id: uuid(120 + index), user_id: userB.id, content_id: uuid(220 + index), status, status_flags: [status], watch_count: status === "completed" ? 1 : 0, contents: { ...row.contents, id: uuid(220 + index), title_primary: `P138-B${index + 1} 합성 요약 작품`, source_id: String(99513601 + index) } }; });
const seasonsB = rawLibraryB.filter(row => row.contents.has_seasons).map((row, index) => ({ id: uuid(320 + index), content_id: row.content_id, season_number: 1, episode_count: 12, title: "합성 시즌1", air_year: row.contents.air_year }));
const truth = { registered: 3, watched: 2, completed: 1, pins: 7, tags: 2 };
async function fixture(report, options = {}) {
  const context = await browser.newContext({ viewport: report.viewport, isMobile: report.viewport.width < 500, hasTouch: report.viewport.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  const primary = options.email ? { ...user, email: options.email } : user;
  await context.addInitScript(value => {
    if (location.pathname === "/sign-in") return;
    const selected = "qa138-selected-auth";
    if (!localStorage.getItem(selected)) localStorage.setItem(selected, JSON.stringify(value));
    localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(selected));
  }, session(primary));
  let libraryError = Boolean(options.libraryError), pinMode = options.pinMode || (options.pinError ? "error" : "normal"), libraryRows = structuredClone(options.libraryRows ?? rawLibrary), pinCount = options.pinCount ?? truth.pins, phase = "setup", closing = false;
  const requests = [], blocked = [], fixtureErrors = [], pageErrors = [], hydration = [], cancellations = [], heldOwners = new Set(options.holdB ? [userB.id] : []), gates = [];
  const profileKeys = "id,display_name,avatar_url,created_at,updated_at";
  const rows = new Map([[uid,{id:uid,display_name:options.nickname ?? "합성 이름A",avatar_url:null,created_at:"2026-11-28T00:00:00Z",updated_at:"2026-11-28T00:00:00Z"}],[userB.id,{id:userB.id,display_name:"합성 이름B",avatar_url:null,created_at:"2026-11-28T00:00:00Z",updated_at:"2026-11-28T00:00:00Z"}]]);
  const preservedOtts = new Map([[uid,["netflix"]],[userB.id,["disney"]]]), profileGates=[],writeGates=[],heldProfiles=new Set(); let profileError=false; let writeMode=options.writeMode||"normal",activeWrites=0,maxActiveWrites=0;const activeByOwner=new Map(),maxByOwner=new Map();
  const hold=(gates,entry,kind)=>new Promise(resolve=>{entry.held=true;const timer=setTimeout(()=>{fixtureErrors.push({message:kind+" gate exceeded15s"});resolve();},15000);gates.push({owner:actorForGate(entry),release(){clearTimeout(timer);resolve();}});});
  const actorForGate=entry=>entry.actor;
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), name = url.pathname, method = req.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname: name }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,OPTIONS", "access-control-expose-headers": "content-range,retry-after", "retry-after": "0", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const bearer = req.headers().authorization, actor = bearer === "Bearer synthetic-profile138-a" ? primary : bearer === "Bearer synthetic-profile138-b" ? userB : null;
    const body = req.postData() ? req.postDataJSON() : undefined, entry = { phase, name, method, query: url.search, body, actor: actor?.id ?? null, at: Date.now(), status: null, delivered: false }; requests.push(entry);
    const single = (req.headers().accept || "").includes("pgrst.object"), shape = rows => single ? rows[0] ?? null : rows;
    const readOnly = () => assert.ok(["GET", "HEAD"].includes(method), `Unexpected write ${method} ${name}`);
    const count = value => { headers["content-range"] = value ? `0-${value - 1}/${value}` : "*/0"; entry.returnedCount = value; };
    let status = 200, data = [];
    try {
      assert.ok(actor, "Only exact synthetic A/B SDK tokens may enter this fixture");
      const scopedRows = actor.id === userB.id ? rawLibraryB : libraryRows;
      if (name.endsWith("/auth/v1/user")) { readOnly(); data = actor; }
      else if (name.endsWith("/profiles") && method==="POST") { assert.deepEqual(Object.keys(body).sort(),["display_name","id"]);assert.equal(body.id,actor.id);assert.equal(url.searchParams.get("on_conflict"),"id");assert.equal(url.searchParams.get("select"),profileKeys);assert.equal(body.display_name,body.display_name.trim());assert.ok(body.display_name.length>0&&body.display_name.length<=24);entry.kind="nickname-write";entry.before=structuredClone(rows.get(actor.id));activeWrites++;maxActiveWrites=Math.max(maxActiveWrites,activeWrites);activeByOwner.set(actor.id,(activeByOwner.get(actor.id)||0)+1);maxByOwner.set(actor.id,Math.max(maxByOwner.get(actor.id)||0,activeByOwner.get(actor.id)));if(writeMode==="hold")await hold(writeGates,entry,"Nickname write");status=writeMode==="error"?503:200;if(status===200)rows.set(actor.id,{...rows.get(actor.id),display_name:body.display_name,updated_at:"2026-11-28T01:00:00Z"});data=status===200?shape([structuredClone(rows.get(actor.id))]):{message:"Synthetic nickname storage unavailable"};entry.after=structuredClone(rows.get(actor.id));activeWrites--;activeByOwner.set(actor.id,activeByOwner.get(actor.id)-1); }
      else if (name.endsWith("/profiles") && url.searchParams.get("select")===profileKeys) {
        readOnly();
        assert.equal(url.searchParams.get("id"), "eq."+actor.id);
        entry.kind = "profile-full-read";
        entry.snapshot = structuredClone(rows.get(actor.id));
        if (heldProfiles.has(actor.id)) await hold(profileGates, entry, "Full profile read");
        if (options.profileDelay && !profileError) await pause(options.profileDelay);
        status = profileError ? 503 : 200;
        data = profileError ? { message: "Synthetic profile unavailable" } : shape([entry.snapshot]);
      }
      else if (name.endsWith("/profiles") && url.searchParams.get("select")==="subscribed_otts") {readOnly();assert.equal(url.searchParams.get("id"),"eq."+actor.id);entry.kind="ott-read";data=shape([{subscribed_otts:[...preservedOtts.get(actor.id)]}]);}
      else if (name.endsWith("/profiles")) { readOnly(); throw new Error("Unexpected profile SELECT "+url.searchParams.get("select")); }
      else if (name.endsWith("/user_library_items")) {
        readOnly(); if (method === "HEAD") { entry.kind = "library-count"; count(url.searchParams.get("status") === "eq.completed" ? scopedRows.filter(row => row.status === "completed").length : scopedRows.length); }
        else { entry.kind = "library-read"; if (heldOwners.has(actor.id)) { entry.held = true; await new Promise(resolve => { const timer = setTimeout(() => { fixtureErrors.push({ message: "Held synthetic library response exceeded15s", actor: actor.id }); resolve(); }, 15000); gates.push({ owner: actor.id, release() { clearTimeout(timer); resolve(); } }); }); } status = libraryError ? 503 : 200; data = libraryError ? { message: "합성 감상기록 목록 조회 실패" } : shape(structuredClone(scopedRows)); entry.rowIds = libraryError ? null : scopedRows.map(row => row.id); }
      } else if (name.endsWith("/timeline_pins") && method === "HEAD") { entry.kind = "pin-count"; status = pinMode === "error" ? 503 : 200; if (pinMode === "normal") count(actor.id === userB.id ? 11 : pinCount); else entry.countUnavailable = true; }
      else if (name.endsWith("/tags") && method === "HEAD") { entry.kind = "tag-count"; count(truth.tags); }
      else if (name.endsWith("/rpc/get_genre_stats")) { assert.equal(method, "POST"); assert.ok(!body || Object.keys(body).length === 0); entry.kind = "genre-read-rpc"; data = [{ genre_name: "Drama", count: 1 }, { genre_name: "Action", count: 1 }, { genre_name: "Comedy", count: 1 }]; }
      else if (name.endsWith("/seasons")) { readOnly(); const requested = url.searchParams.get("content_id"); data = shape(structuredClone([...seasons, ...seasonsB].filter(row => !requested || requested.includes(row.content_id)))); }
      else if (name.endsWith("/contents")) { readOnly(); const id = url.searchParams.get("id")?.replace(/^eq\./, ""); data = shape([...rawLibrary, ...rawLibraryB].map(row => ({ ...row.contents, cast: [], crew: [] })).filter(row => !id || row.id === id)); }
      else if (name.endsWith("/functions/v1/get-content-detail")) { assert.equal(method, "POST"); const row = [...rawLibrary, ...rawLibraryB].find(row => row.contents.source_api === body.api_source && row.contents.source_id === body.external_id); assert.ok(row); entry.kind = "content-detail-read"; data = { content: { ...row.contents, content_id: row.content_id, external_source: row.contents.source_api, external_id: row.contents.source_id, cast: [], crew: [] }, seasons: [...seasons, ...seasonsB].filter(season => season.content_id === row.content_id), from_db: true }; }
      else if (name.endsWith("/functions/v1/get-watch-providers")) { assert.equal(method, "POST"); assert.ok([...rawLibrary, ...rawLibraryB].some(row => row.contents.source_api === body.api_source && row.contents.source_id === body.external_id)); entry.kind = "providers-read"; data = { lookup_version: 2, requested_season_number: body.season_number ?? null, provider_scope: null, external_source: body.api_source, external_id: body.external_id, region: "KR", providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-11-28" }; }
      else if (name.endsWith("/library_shares")) { readOnly(); assert.equal(url.searchParams.get("owner_user_id"), "eq." + actor.id); data = shape([]); }
      else { readOnly(); data = shape([]); if (method === "HEAD") count(0); }
      entry.status = status; await route.fulfill({ status, headers, body: method === "HEAD" ? "" : JSON.stringify(data) }); entry.delivered = true;
    } catch (error) { if (closing || req.failure()?.errorText || /Target.*closed|already handled|invalid interception/i.test(error.message)) { entry.cancelled = true; cancellations.push({ name, message: error.message }); } else fixtureErrors.push({ phase, name, method, message: error.message }); if (!closing) await route.abort().catch(() => {}); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(7000); page.on("pageerror", e => pageErrors.push(e.message)); page.on("console", m => { if (["error", "warning"].includes(m.type()) && /hydrat|server rendered|#418/i.test(m.text())) hydration.push(m.text()); }); page.on("dialog", async d => { fixtureErrors.push({ message: "Unexpected " + d.type() }); await d.dismiss(); });
  return { page, requests, blocked, fixtureErrors, pageErrors, hydration, stored(actor=uid){return structuredClone(rows.get(actor));},holdProfile(){heldProfiles.add(uid);},setProfileError(value){profileError=value;},setWriteMode(value){writeMode=value;},releaseWrites(){for(const g of writeGates.splice(0))g.release();},releaseProfiles(owner=uid){heldProfiles.delete(owner);for(const g of profileGates.filter(g=>g.owner===owner))g.release();}, phase(value) { phase = value; }, setLibraryError(value) { libraryError = value; }, setPinError(value) { pinMode = value ? "error" : "normal"; }, setPinMode(value) { assert.ok(["normal", "error", "missing"].includes(value)); pinMode = value; }, releaseLibrary(owner) { heldOwners.delete(owner); for (const gate of gates.filter(g => g.owner === owner)) gate.release(); }, async switchAccount(actor) { await page.evaluate(value => { localStorage.setItem("qa138-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, session(actor)); }, async close() { closing = true; for(const gate of [...profileGates,...writeGates])gate.release(); for (const gate of gates) gate.release(); report.final = { requests, blocked, fixtureErrors, pageErrors, hydration, cancellations, storedProfiles:Object.fromEntries(rows),preservedOtts:Object.fromEntries(preservedOtts),maxActiveWrites,maxActiveWritesByOwner:Object.fromEntries(maxByOwner),groundTruth: options.expected ?? truth, rowIds: libraryRows.map(row => row.id) }; await context.close(); } };
}

const nameInput=page=>visible(page.getByRole('textbox',{name:'닉네임',exact:true}));
const editButton=page=>visible(page.getByRole('button',{name:/닉네임 변경$/}));
async function snapshot(page){return page.evaluate(()=>{const shown=el=>{const b=el.getBoundingClientRect();return b.width&&b.height&&!el.closest('[aria-hidden="true"]');};const a=document.activeElement,input=[...document.querySelectorAll('input[aria-label="닉네임"]')].find(shown);return{url:location.pathname,text:document.body.innerText.slice(-8000),input:input?{value:input.value,disabled:input.disabled,readOnly:input.readOnly,focused:input===a}:null,active:{role:a?.getAttribute('role')||a?.tagName,name:a?.getAttribute('aria-label')||a?.textContent?.trim().slice(0,120),isBody:a===document.body},buttons:[...document.querySelectorAll('[role="button"]')].filter(shown).map(n=>({name:n.getAttribute('aria-label')||n.textContent.trim().slice(0,100),disabled:n.getAttribute('aria-disabled')}))};});}
async function openProfile(f, holdRefresh = false) {
  assert.equal((await f.page.goto(base+'/profile')).status(),200);
  await visible(f.page.getByText('합성 이름A', {exact:true})).waitFor();
  await editButton(f.page).waitFor();
  if (!holdRefresh) return;
  // An editor can race a stale GET once the initial nickname has been read (docs/159 D-4).
  f.holdProfile();
  await f.page.clock.setFixedTime(new Date(Date.now() + 31000));
  await f.page.evaluate(() => window.dispatchEvent(new Event('visibilitychange')));
  await until(() => f.requests.some(q => q.kind==='profile-full-read' && q.held), 'Stale profile refresh not held');
}
const widths=process.env.SCENENOTE_NAME_WIDTHS?.split(',').map(Number)||(mode==='baseline'?[390]:[320,390,1440]);
function define(name,options,run,only390=false){for(const width of widths.filter(width=>(!only390||width===390)&&(!options.widths||options.widths.includes(width))))test(`${mode} ${name} ${width}`,{timeout:45000},async()=>{const r={name,mode,viewport:{width,height:width===320?640:width===390?844:900},observedIssues:[]};reports.push(r);let f;try{f=await fixture(r,options);await run(f,r);r.layout=await f.page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)}));assert.equal(r.layout.overflow,0);assert.deepEqual(f.fixtureErrors,[]);assert.deepEqual(f.blocked,[]);assert.deepEqual(f.pageErrors,[]);assert.deepEqual(f.hydration,[]);r.completed=true;}catch(error){r.completed=false;r.error={message:error.message,stack:error.stack};if(f)r.failureDOM=await snapshot(f.page).catch(()=>null);throw error;}finally{await f?.close();fs.writeFileSync(path.join(artifacts,`${mode}-${name}-${width}.json`),JSON.stringify(r,null,2));}});}
const nameSaveError='닉네임을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.';
function expectNameInputFocused(value){assert.ok(value.input);assert.equal(value.input.focused,true);assert.equal(value.active.name,'닉네임');}
async function expectEditButtonFocused(page){const node=await editButton(page).elementHandle();assert.equal(await node.evaluate(el=>document.activeElement===el),true);}
const nameWrites=f=>f.requests.filter(q=>q.kind==='nickname-write');
function focusRing(input) {
  return input.evaluate(element => {
    const { outlineStyle, outlineWidth } = getComputedStyle(element);
    return { focused: document.activeElement === element, outlineStyle, outlineWidth };
  });
}
define('166 nickname focus ring', { widths: [390, 1440] }, async (f, r) => {
  const { page } = f;
  // Visit sign-in before seeding the synthetic profile session.
  await page.goto(base + '/sign-in');
  const email = visible(page.getByLabel('이메일', { exact: true }));
  await email.focus();
  await settle(page);
  r.loginEmail = await focusRing(email);

  await openProfile(f);
  const edit = editButton(page);
  await until(async () => {
    await page.keyboard.press('Tab');
    return edit.evaluate(element => document.activeElement === element);
  }, 'Tab did not reach the nickname edit button');
  await page.keyboard.press('Enter');
  await nameInput(page).waitFor();
  await settle(page);
  r.nickname = await focusRing(nameInput(page));
  assert.equal(r.nickname.focused, true);
  assert.notEqual(r.nickname.outlineStyle, 'none');
  assert.ok(parseFloat(r.nickname.outlineWidth) > 0);
});
define('validation-failure-retry-and-new-draft-after-ack',{},async(f,r)=>{
 await openProfile(f);await editButton(f.page).click();await nameInput(f.page).waitFor();if(mode==='candidate')await settle(f.page);r.entered=await snapshot(f.page);if(mode==='candidate')expectNameInputFocused(r.entered);else if(!r.entered.input.focused)r.observedIssues.push('Entering nickname edit does not focus the input');
 await nameInput(f.page).fill('   ');await button(f.page,'저장').click();await visible(f.page.getByText('닉네임을 입력해 주세요.',{exact:true})).waitFor();if(mode==='candidate')await settle(f.page);r.blankValidation=await snapshot(f.page);assert.equal(nameWrites(f).length,0);assert.equal(r.blankValidation.input.value,'   ');if(mode==='candidate')expectNameInputFocused(r.blankValidation);
 await nameInput(f.page).fill('실패 후 지킬 초안');f.phase('first-post-fails');f.setWriteMode('error');await button(f.page,'저장').click();await visible(f.page.getByText(nameSaveError,{exact:true})).waitFor();if(mode==='candidate')await settle(f.page);r.failed=await snapshot(f.page);assert.equal(r.failed.input.value,'실패 후 지킬 초안');assert.equal(f.stored().display_name,'합성 이름A');if(mode==='candidate')expectNameInputFocused(r.failed);
 f.phase('retry-submitted-draft-held');f.setWriteMode('hold');await button(f.page,'저장').click();await until(()=>f.requests.some(q=>q.kind==='nickname-write'&&q.phase==='retry-submitted-draft-held'&&q.held&&!q.delivered),'Retry POST not held');await nameInput(f.page).fill('응답 뒤에도 남길 새 초안');r.changedDuringSave=await snapshot(f.page);assert.equal(r.changedDuringSave.input.readOnly,false);assert.equal(await button(f.page,'저장 중').getAttribute('aria-disabled'),'true');await nameInput(f.page).press('Enter');assert.equal(nameWrites(f).length,2);
 f.setWriteMode('normal');f.releaseWrites();await until(()=>f.requests.some(q=>q.kind==='nickname-write'&&q.phase==='retry-submitted-draft-held'&&q.status===200&&q.delivered),'Retry ACK missing');await settle(f.page);r.afterAck=await snapshot(f.page);r.stored=f.stored();assert.equal(r.stored.display_name,'실패 후 지킬 초안');
 if(mode==='candidate'){
  assert.ok(r.afterAck.input,'A submitted older value must not close the newer draft');assert.equal(r.afterAck.input.value,'응답 뒤에도 남길 새 초안');expectNameInputFocused(r.afterAck);assert.equal(nameWrites(f).length,2);await visible(f.page.getByText('실패 후 지킬 초안',{exact:true})).waitFor();
  f.phase('explicit-save-newer-draft');await button(f.page,'저장').click();await until(()=>f.stored().display_name==='응답 뒤에도 남길 새 초안','Newer draft explicit save missing');await editButton(f.page).waitFor();await settle(f.page);r.afterExplicitSave=await snapshot(f.page);assert.equal(r.afterExplicitSave.input,null);await expectEditButtonFocused(f.page);assert.deepEqual(nameWrites(f).map(q=>q.body.display_name),['실패 후 지킬 초안','실패 후 지킬 초안','응답 뒤에도 남길 새 초안']);
 }else if(!r.afterAck.input)r.observedIssues.push('Successful older submission closes the form and discards a newer unsubmitted draft');
});
define('account-a-pending-write-b-draft-late-a-ack',{},async(f,r)=>{
 await openProfile(f);await editButton(f.page).click();await nameInput(f.page).fill('A 보류 제출');f.phase('A-post-held');f.setWriteMode('hold');await button(f.page,'저장').click();await until(()=>f.requests.some(q=>q.kind==='nickname-write'&&q.actor===uid&&q.held),'Actor A POST must enter before switching');await nameInput(f.page).fill('A의 미제출 비밀초안');r.APending=await snapshot(f.page);
 f.phase('sdk-switch-B');await f.switchAccount(userB);await until(()=>f.requests.some(q=>q.kind==='profile-full-read'&&q.actor===userB.id&&q.delivered),'B own full GET missing');await visible(f.page.getByText('합성 이름B',{exact:true})).waitFor();await settle(f.page);r.BBeforeOwnEdit=await snapshot(f.page);
 if(mode==='candidate'){assert.equal(r.BBeforeOwnEdit.input,null,'A editor must not survive into B owner');assert.equal(r.BBeforeOwnEdit.text.includes('A의 미제출 비밀초안'),false);}else if(r.BBeforeOwnEdit.input?.value==='A의 미제출 비밀초안')r.observedIssues.push('A unsaved draft is exposed in B editing screen');
 if(!r.BBeforeOwnEdit.input)await editButton(f.page).click();await nameInput(f.page).fill('B가 작성 중인 이름');r.BOwnDraft=await snapshot(f.page);
 f.phase('late-A-ACK-on-B');f.setWriteMode('normal');f.releaseWrites();await until(()=>f.requests.some(q=>q.kind==='nickname-write'&&q.actor===uid&&q.status===200&&q.delivered),'A ACK missing');await settle(f.page);r.BAfterA=await snapshot(f.page);r.AStored=f.stored();r.BStored=f.stored(userB.id);assert.equal(r.AStored.display_name,'A 보류 제출');assert.equal(r.BStored.display_name,'합성 이름B');assert.equal(nameWrites(f).filter(q=>q.actor===userB.id).length,0);
 if(mode==='candidate'){
  assert.ok(r.BAfterA.input);assert.equal(r.BAfterA.input.value,'B가 작성 중인 이름');expectNameInputFocused(r.BAfterA);assert.equal(r.BAfterA.text.includes('A 보류 제출'),false);await visible(f.page.getByText('합성 이름B',{exact:true})).waitFor();
  f.phase('B-own-explicit-save');await button(f.page,'저장').click();await until(()=>f.stored(userB.id).display_name==='B가 작성 중인 이름','B independent save blocked by old owner');await editButton(f.page).waitFor();r.BOwnSaved=await snapshot(f.page);assert.equal(f.stored().display_name,'A 보류 제출');assert.deepEqual(nameWrites(f).map(q=>({actor:q.actor,id:q.body.id,name:q.body.display_name})),[{actor:uid,id:uid,name:'A 보류 제출'},{actor:userB.id,id:userB.id,name:'B가 작성 중인 이름'}]);
 }else if(!r.BAfterA.input||r.BAfterA.text.includes('A 보류 제출'))r.observedIssues.push('Late A ACK closes B form or replaces B displayed name');
});
define('first-stale-profile-get-cannot-overwrite-save-ack',{},async(f,r)=>{
 await openProfile(f,true);r.initial=await snapshot(f.page);await editButton(f.page).click();await nameInput(f.page).fill('늦은 조회보다 새 확정 이름');f.phase('save-before-first-read-response');await button(f.page,'저장').click();await visible(f.page.getByText('늦은 조회보다 새 확정 이름',{exact:true})).waitFor();r.afterAck=await snapshot(f.page);assert.equal(f.stored().display_name,'늦은 조회보다 새 확정 이름');
 f.phase('release-old-first-read');f.releaseProfiles();await until(()=>f.requests.some(q=>q.kind==='profile-full-read'&&q.held&&(q.delivered||q.cancelled)),'Old profile response not released or cancelled');await settle(f.page);r.afterOldRead=await snapshot(f.page);r.stored=f.stored();r.oldDisplayed=await visible(f.page.getByText('합성 이름A',{exact:true})).count();assert.equal(r.stored.display_name,'늦은 조회보다 새 확정 이름');
 if(mode==='candidate'){assert.equal(r.oldDisplayed,0,'Old first GET must not replace the confirmed saved name');await visible(f.page.getByText('늦은 조회보다 새 확정 이름',{exact:true})).waitFor();assert.equal(nameWrites(f).length,1);}else if(r.oldDisplayed)r.observedIssues.push('Old first GET overwrites the confirmed saved profile name');
});
if(mode==='candidate'){
 define('noedit-cancel-24characters-and-trim-policy',{},async(f,r)=>{
  await openProfile(f);await editButton(f.page).click();await nameInput(f.page).waitFor();await button(f.page,'저장').click();await editButton(f.page).waitFor();await settle(f.page);r.unchanged=await snapshot(f.page);assert.equal(nameWrites(f).length,0);await expectEditButtonFocused(f.page);
  await editButton(f.page).click();await nameInput(f.page).fill('저장하지 않을 이름');await button(f.page,'취소').click();await editButton(f.page).waitFor();await settle(f.page);r.cancelled=await snapshot(f.page);assert.equal(nameWrites(f).length,0);assert.equal(f.stored().display_name,'합성 이름A');await expectEditButtonFocused(f.page);
  await editButton(f.page).click();assert.equal(await nameInput(f.page).getAttribute('maxlength'),'24');await nameInput(f.page).fill('가'.repeat(24));f.phase('save-exact24');await button(f.page,'저장').click();await until(()=>f.stored().display_name==='가'.repeat(24),'24-character name not saved');await editButton(f.page).waitFor();r.exact24=await snapshot(f.page);
  await editButton(f.page).click();await nameInput(f.page).fill('  감상 이름  ');f.phase('save-trimmed');await button(f.page,'저장').click();await until(()=>f.stored().display_name==='감상 이름','Trimmed name not saved');await editButton(f.page).waitFor();r.trimmed=await snapshot(f.page);assert.deepEqual(nameWrites(f).map(q=>q.body.display_name),['가'.repeat(24),'감상 이름']);
 },true);
 define('hidden-tab-failed-submit-no-focus-steal-browser-return',{},async(f,r)=>{
  await openProfile(f);await editButton(f.page).click();await nameInput(f.page).fill('탭 왕복 미저장 이름');f.phase('hidden-tab-save-failure');f.setWriteMode('hold');await button(f.page,'저장').click();await until(()=>nameWrites(f).some(q=>q.held),'Tab control save not held');await button(f.page,'핀으로 이동').click();await f.page.waitForURL(u=>u.pathname==='/pins');r.awayBeforeFailure=await snapshot(f.page);
  f.setWriteMode('error');f.releaseWrites();await visible(f.page.getByText(nameSaveError,{exact:true})).waitFor();await settle(f.page);r.awayAfterFailure=await snapshot(f.page);assert.notEqual(r.awayAfterFailure.active.name,'닉네임','Hidden profile must not take focus after failure');assert.equal(nameWrites(f).length,1);assert.equal(f.stored().display_name,'합성 이름A');
  await button(f.page,'프로필로 이동').click();await f.page.waitForURL(u=>u.pathname==='/profile');await nameInput(f.page).waitFor();r.returned=await snapshot(f.page);assert.equal(r.returned.input.value,'탭 왕복 미저장 이름');assert.equal(nameWrites(f).length,1);
  await visible(f.page.getByRole('button',{name:/^구독 중인 OTT/})).click();await f.page.waitForURL(u=>u.pathname==='/settings/subscribed-otts');r.validStackEntry=await snapshot(f.page);await f.page.goBack();await f.page.waitForURL(u=>u.pathname==='/profile');await nameInput(f.page).waitFor();r.afterStackBack=await snapshot(f.page);assert.equal(r.afterStackBack.input.value,'탭 왕복 미저장 이름');assert.equal(nameWrites(f).length,1);
  await button(f.page,'취소').click();await editButton(f.page).waitFor();assert.equal(nameWrites(f).length,1);r.cancelled=await snapshot(f.page);
 },true);
 define('initial-late-get-preserves-explicit-empty-draft',{},async(f,r)=>{
  await openProfile(f,true);await editButton(f.page).click();await nameInput(f.page).fill('');r.emptyBeforeRead=await snapshot(f.page);f.releaseProfiles();await until(()=>f.requests.some(q=>q.kind==='profile-full-read'&&q.held&&q.delivered),'Delayed first profile read missing');await settle(f.page);r.emptyAfterRead=await snapshot(f.page);assert.equal(r.emptyAfterRead.input.value,'');assert.equal(nameWrites(f).length,0);
  await button(f.page,'저장').click();await visible(f.page.getByText('닉네임을 입력해 주세요.',{exact:true})).waitFor();await settle(f.page);r.validated=await snapshot(f.page);assert.equal(r.validated.input.value,'');expectNameInputFocused(r.validated);assert.equal(nameWrites(f).length,0);await button(f.page,'취소').click();await editButton(f.page).waitFor();assert.equal(f.stored().display_name,'합성 이름A');
 },true);
}

define("159 name-pending", {
  widths: [390, 1440], email: "pending-user@example.invalid", nickname: "저장된닉네임", profileDelay: 1500
}, async (f, r) => {
  const page = f.page;
  const consoleErrors = [];
  page.on("console", message => {
    if (message.type() === "error" && !message.text().startsWith("Failed to load resource: the server responded with a status of 503")) {
      consoleErrors.push(message.text());
    }
  });
  const email = visible(page.getByText("pending-user@example.invalid", { exact: true }));
  const fallback = visible(page.getByText("pending-user", { exact: true }));
  const loading = visible(page.getByLabel("닉네임을 불러오는 중이에요", { exact: true }));
  await page.goto(base + "/profile");
  await email.waitFor();
  await until(() => f.requests.some(q => q.kind === "profile-full-read" && !q.delivered), "Expected a pending profile GET");
  assert.equal(await fallback.count(), 0, "The email prefix must not appear as the pending nickname");
  assert.equal(await editButton(page).count(), 0);
  assert.equal(await loading.getAttribute("aria-busy"), "true");
  const share = button(page, "취향 카드 공유");
  if (await share.count()) assert.ok(await share.isDisabled());
  r.pending = await snapshot(page);

  await visible(page.getByText("저장된닉네임", { exact: true })).waitFor();
  await editButton(page).click();
  await nameInput(page).fill("새로 저장한 닉네임");
  const loadingSelector = '[aria-label="닉네임을 불러오는 중이에요"]';
  await page.evaluate(selector => {
    window.seenNameLoader = false;
    new MutationObserver(records => {
      for (const record of records) {
        if ((record.type === "attributes" && record.target.matches(selector)) ||
            [...record.addedNodes].some(n => n.nodeType === 1 && (n.matches(selector) || n.querySelector(selector)))) {
          window.seenNameLoader = true;
        }
      }
    }).observe(document.body, { childList: true, subtree: true, attributeFilter: ["aria-label"] });
  }, loadingSelector);
  await button(page, "저장").click();
  await visible(page.getByText("새로 저장한 닉네임", { exact: true })).waitFor();
  await editButton(page).waitFor();
  assert.equal(await loading.count(), 0);
  assert.equal(await page.evaluate(() => window.seenNameLoader), false);
  assert.equal(f.stored().display_name, "새로 저장한 닉네임");

  f.setProfileError(true);
  await page.reload();
  await fallback.waitFor();
  await editButton(page).waitFor();
  assert.ok(f.requests.some(q => q.kind === "profile-full-read" && q.status === 503 && q.delivered));
  assert.equal(await loading.count(), 0);
  assert.deepEqual(consoleErrors, []);
});
