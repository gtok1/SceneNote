// Isolated pin tab filters UI QA. Synthetic API, headless, port0, no capture or OS input.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_PINFILTER_MODE || "baseline";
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
const uuid = n => `14000000-0000-4000-8000-${String(n).padStart(12, "0")}`, uid = uuid(1);
const user = { id: uid, email: "profile140@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const auth = { access_token: "synthetic-profile140-a", refresh_token: "synthetic-refresh", token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 7200, user };
const userB = { ...user, id: uuid(2), email: "profile140-b@example.invalid" };
const session = actor => ({ ...auth, access_token: actor.id === userB.id ? "synthetic-profile140-b" : "synthetic-profile140-a", user: actor });
const rawLibrary = [
  { status: "completed", type: "movie", source: "tmdb", genre: "Drama", watched: "2026-11-20", airYear: 2010 },
  { status: "watching", type: "anime", source: "anilist", genre: "Action", watched: "2025-03-01", airYear: 2026 },
  { status: "wishlist", type: "kdrama", source: "tmdb", genre: "Comedy", watched: null, airYear: 2024 }
].map((v, i) => ({ id: uuid(100 + i), user_id: uid, content_id: uuid(200 + i), status: v.status, status_flags: [v.status], watch_count: v.status === "completed" ? 1 : 0, season_number: null, first_watched_at: null, last_watched_at: v.watched, manual_watched_season_number: null, manual_watched_episode_number: null, manual_progress_updated_at: null, added_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z", contents: { id: uuid(200 + i), title_primary: `P140-${i + 1} 합성 요약 작품`, title_original: `Synthetic Profile Work ${i + 1}`, source_api: v.source, source_id: String(99514001 + i), content_type: v.type, air_year: v.airYear, air_date: `${v.airYear}-01-01`, end_date: v.type === "movie" ? `${v.airYear}-01-01` : null, poster_url: null, has_seasons: v.type !== "movie", content_genres: [{ genres: { name: v.genre } }] } }));
const seasons = rawLibrary.filter(row => row.contents.has_seasons).map((row, index) => ({ id: uuid(300 + index), content_id: row.content_id, season_number: 1, episode_count: 12, title: "합성 시즌1", air_year: row.contents.air_year }));
const rawLibraryB = ["completed", "completed", "watching", "dropped", "wishlist"].map((status, index) => { const row = structuredClone(rawLibrary[index % rawLibrary.length]); return { ...row, id: uuid(120 + index), user_id: userB.id, content_id: uuid(220 + index), status, status_flags: [status], watch_count: status === "completed" ? 1 : 0, contents: { ...row.contents, id: uuid(220 + index), title_primary: `P140-B${index + 1} 합성 요약 작품`, source_id: String(99513601 + index) } }; });
const seasonsB = rawLibraryB.filter(row => row.contents.has_seasons).map((row, index) => ({ id: uuid(320 + index), content_id: row.content_id, season_number: 1, episode_count: 12, title: "합성 시즌1", air_year: row.contents.air_year }));
const truth = { registered: 3, watched: 2, completed: 1, pins: 7, tags: 2 };
const tagsA=[{id:uuid(500),user_id:uid,name:"A전용태그",created_at:"2026-11-28T00:00:00Z"},{id:uuid(501),user_id:uid,name:"A다른태그",created_at:"2026-11-28T00:00:00Z"}],tagsB=[{id:uuid(502),user_id:userB.id,name:"B전용태그",created_at:"2026-11-28T00:00:00Z"}];
const makePin=(n,owner,title,memo,genre,emotion,tag)=>({id:uuid(600+n),user_id:owner,content_id:uuid(800+n),episode_id:null,timestamp_seconds:60+n,memo,emotion,is_spoiler:false,display_time_label:null,created_at:`2026-11-28T00:0${5-n}:00Z`,updated_at:"2026-11-28T00:00:00Z",contents:{id:uuid(800+n),title_primary:title,title_original:title,source_api:"tmdb",source_id:String(9914000+n),content_type:"movie",has_seasons:false,poster_url:null,crew:[],content_genres:[{genres:{name:genre}}]},episodes:null,timeline_pin_tags:[{tag_id:tag.id,tags:tag}]});
const pins=[makePin(0,uid,"A전용 첫 작품","A전용 검색 메모 첫 번째","Action","moved",tagsA[0]),makePin(1,uid,"A전용 두 작품","A전용 검색 메모 두 번째","Action","moved",tagsA[0]),makePin(2,uid,"A다른 작품","다른 코미디 메모","Comedy","funny",tagsA[1]),makePin(3,userB.id,"B전용 첫 작품","B만 보는 정상 메모","Comedy","funny",tagsB[0]),makePin(4,userB.id,"B전용 두 작품","B만 보는 다른 메모","Drama","moved",tagsB[0])];
const pinSelect="*,contents(*,content_genres(genres(name))),episodes(episode_number,title,seasons(season_number)),timeline_pin_tags(tag_id,tags(*))";
async function fixture(report, options = {}) {
  const context = await browser.newContext({ viewport: report.viewport, isMobile: report.viewport.width < 500, hasTouch: report.viewport.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  await context.addInitScript(value => { const selected = "qa140-selected-auth"; if (!localStorage.getItem(selected)) localStorage.setItem(selected, JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(selected)); }, auth);
  let libraryError = Boolean(options.libraryError), pinMode = options.pinMode || (options.pinError ? "error" : "normal"), libraryRows = structuredClone(options.libraryRows ?? rawLibrary), pinCount = options.pinCount ?? truth.pins, phase = "setup", closing = false;
  const requests = [], blocked = [], fixtureErrors = [], pageErrors = [], hydration = [], cancellations = [], heldOwners = new Set(options.holdB ? [userB.id] : []), gates = [];
  const fixturePins=options.emptyTags?pins.map(p=>({...p,timeline_pin_tags:[]})):pins;
  let tagsMode=options.tagsMode||"normal";const tagGates=[];const holdTag=entry=>new Promise(resolve=>{entry.held=true;const timer=setTimeout(()=>{fixtureErrors.push({message:"Tags gate exceeded15s"});resolve();},15000);tagGates.push(()=>{clearTimeout(timer);resolve();});});
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), name = url.pathname, method = req.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname: name }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,OPTIONS", "access-control-expose-headers": "content-range,retry-after", "retry-after": "0", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const bearer = req.headers().authorization, actor = bearer === "Bearer synthetic-profile140-a" ? user : bearer === "Bearer synthetic-profile140-b" ? userB : null;
    const body = req.postData() ? req.postDataJSON() : undefined, entry = { phase, name, method, query: url.search, body, actor: actor?.id ?? null, at: Date.now(), status: null, delivered: false }; requests.push(entry);
    const single = (req.headers().accept || "").includes("pgrst.object"), shape = rows => single ? rows[0] ?? null : rows;
    const readOnly = () => assert.ok(["GET", "HEAD"].includes(method), `Unexpected write ${method} ${name}`);
    const count = value => { headers["content-range"] = value ? `0-${value - 1}/${value}` : "*/0"; entry.returnedCount = value; };
    let status = 200, data = [];
    try {
      assert.ok(actor, "Only exact synthetic A/B SDK tokens may enter this fixture");
      const scopedRows = actor.id === userB.id ? rawLibraryB : libraryRows;
      if (name.endsWith("/auth/v1/user")) { readOnly(); data = actor; }
      else if (name.endsWith("/profiles")) { readOnly(); if (url.searchParams.has("id")) assert.equal(url.searchParams.get("id"), "eq." + actor.id); data = shape([{ id: actor.id, display_name: actor.id === userB.id ? "합성 프로필140B" : "합성 프로필140", avatar_url: null, subscribed_otts: [], created_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z" }]); }
      else if (name.endsWith("/user_library_items")) {
        readOnly(); if (method === "HEAD") { entry.kind = "library-count"; count(url.searchParams.get("status") === "eq.completed" ? scopedRows.filter(row => row.status === "completed").length : scopedRows.length); }
        else { entry.kind = "library-read"; if (heldOwners.has(actor.id)) { entry.held = true; await new Promise(resolve => { const timer = setTimeout(() => { fixtureErrors.push({ message: "Held synthetic library response exceeded15s", actor: actor.id }); resolve(); }, 15000); gates.push({ owner: actor.id, release() { clearTimeout(timer); resolve(); } }); }); } status = libraryError ? 503 : 200; data = libraryError ? { message: "합성 감상기록 목록 조회 실패" } : shape(structuredClone(scopedRows)); entry.rowIds = libraryError ? null : scopedRows.map(row => row.id); }
      } else if (name.endsWith("/timeline_pins") && method === "HEAD") { entry.kind = "pin-count"; status = pinMode === "error" ? 503 : 200; if (pinMode === "normal") count(actor.id === userB.id ? 11 : pinCount); else entry.countUnavailable = true; }
      else if(name.endsWith("/timeline_pins")&&method==="GET"){readOnly();assert.equal(url.searchParams.get("select"),pinSelect);const id=url.searchParams.get("id")?.replace(/^eq\./,"");if(id){entry.kind="pin-detail-read";const matches=fixturePins.filter(p=>p.user_id===actor.id&&p.id===id);data=shape(structuredClone(matches));entry.pinIds=matches.map(p=>p.id);}else{assert.equal(url.searchParams.get("order"),"created_at.desc,id.asc");assert.equal(url.searchParams.get("offset"),"0");assert.equal(url.searchParams.get("limit"),"1000");entry.kind="all-pins-read";data=structuredClone(fixturePins.filter(p=>p.user_id===actor.id));entry.pinIds=data.map(p=>p.id);}}
      else if(name.endsWith("/timeline_pin_tags")){readOnly();assert.equal(url.searchParams.get("select"),"timeline_pins("+pinSelect+")");assert.equal(url.searchParams.get("order"),"pin_id.asc");assert.equal(url.searchParams.get("offset"),"0");assert.equal(url.searchParams.get("limit"),"1000");const tagId=url.searchParams.get("tag_id")?.replace(/^eq\./,"");assert.ok([...tagsA,...tagsB].some(t=>t.id===tagId));entry.kind="tagged-pins-read";entry.tagId=tagId;data=structuredClone(fixturePins.filter(p=>p.user_id===actor.id&&p.timeline_pin_tags.some(t=>t.tag_id===tagId)).map(p=>({timeline_pins:p})));entry.pinIds=data.map(x=>x.timeline_pins.id);}
      else if(name.endsWith("/tags")&&method==="GET"){readOnly();assert.equal(url.searchParams.get("select"),"*");assert.equal(url.searchParams.get("order"),"name.asc");entry.kind="tags-read";if(tagsMode==="hold")await holdTag(entry);status=tagsMode==="error"?503:200;data=status===503?{message:"Synthetic tags unavailable"}:structuredClone((options.emptyTags?[]:actor.id===uid?tagsA:tagsB).sort((a,b)=>a.name.localeCompare(b.name)));entry.tagIds=status===200?data.map(t=>t.id):null;}
      else if (name.endsWith("/tags") && method === "HEAD") { entry.kind = "tag-count"; count(truth.tags); }
      else if (name.endsWith("/rpc/get_genre_stats")) { assert.equal(method, "POST"); assert.ok(!body || Object.keys(body).length === 0); entry.kind = "genre-read-rpc"; data = [{ genre_name: "Drama", count: 1 }, { genre_name: "Action", count: 1 }, { genre_name: "Comedy", count: 1 }]; }
      else if (name.endsWith("/seasons")) { readOnly(); const requested = url.searchParams.get("content_id"); data = shape(structuredClone([...seasons, ...seasonsB].filter(row => !requested || requested.includes(row.content_id)))); }
      else if (name.endsWith("/contents")) { readOnly(); const id = url.searchParams.get("id")?.replace(/^eq\./, ""); data = shape([...rawLibrary, ...rawLibraryB, ...pins.map(pin=>({contents:pin.contents}))].map(row => ({ ...row.contents, cast: [], crew: [] })).filter(row => !id || row.id === id)); }
      else if (name.endsWith("/functions/v1/get-content-detail")) { assert.equal(method, "POST"); const row = [...rawLibrary, ...rawLibraryB].find(row => row.contents.source_api === body.api_source && row.contents.source_id === body.external_id); assert.ok(row); entry.kind = "content-detail-read"; data = { content: { ...row.contents, content_id: row.content_id, external_source: row.contents.source_api, external_id: row.contents.source_id, cast: [], crew: [] }, seasons: [...seasons, ...seasonsB].filter(season => season.content_id === row.content_id), from_db: true }; }
      else if (name.endsWith("/functions/v1/get-watch-providers")) { assert.equal(method, "POST"); assert.ok([...rawLibrary, ...rawLibraryB].some(row => row.contents.source_api === body.api_source && row.contents.source_id === body.external_id)); entry.kind = "providers-read"; data = { lookup_version: 2, requested_season_number: body.season_number ?? null, provider_scope: null, external_source: body.api_source, external_id: body.external_id, region: "KR", providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-11-28" }; }
      else if (name.endsWith("/library_shares")) { readOnly(); assert.equal(url.searchParams.get("owner_user_id"), "eq." + actor.id); data = shape([]); }
      else { readOnly(); data = shape([]); if (method === "HEAD") count(0); }
      if (options.pinDelay && ["all-pins-read", "tagged-pins-read"].includes(entry.kind)) await pause(options.pinDelay);
      entry.status = status; await route.fulfill({ status, headers, body: method === "HEAD" ? "" : JSON.stringify(data) }); entry.delivered = true;
    } catch (error) { if (closing || req.failure()?.errorText || /Target.*closed|already handled|invalid interception/i.test(error.message)) cancellations.push({ name, message: error.message }); else fixtureErrors.push({ phase, name, method, message: error.message }); if (!closing) await route.abort().catch(() => {}); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(7000); page.on("pageerror", e => pageErrors.push(e.message)); page.on("console", m => { if (["error", "warning"].includes(m.type()) && /hydrat|server rendered|#418/i.test(m.text())) hydration.push(m.text()); }); page.on("dialog", async d => { fixtureErrors.push({ message: "Unexpected " + d.type() }); await d.dismiss(); });
  return { page, requests, blocked, fixtureErrors, pageErrors, hydration,setTagsMode(v){tagsMode=v;},releaseTags(){for(const release of tagGates.splice(0))release();}, phase(value) { phase = value; }, setLibraryError(value) { libraryError = value; }, setPinError(value) { pinMode = value ? "error" : "normal"; }, setPinMode(value) { assert.ok(["normal", "error", "missing"].includes(value)); pinMode = value; }, releaseLibrary(owner) { heldOwners.delete(owner); for (const gate of gates.filter(g => g.owner === owner)) gate.release(); }, async switchAccount(actor) { await page.evaluate(value => { localStorage.setItem("qa140-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, session(actor)); }, async close() { closing = true;for(const release of tagGates.splice(0))release(); for (const gate of gates) gate.release(); report.final = { requests, blocked, fixtureErrors, pageErrors, hydration, cancellations, groundTruth: options.expected ?? truth, rowIds: libraryRows.map(row => row.id) }; await context.close(); } };
}

const searchInput=page=>visible(page.getByRole('textbox',{name:'핀 검색',exact:true}));
const filterButton=page=>visible(page.getByRole('button',{name:/^필터(?:,|$)/}));
async function snapshot(page){return page.evaluate(()=>{const shown=el=>{const b=el.getBoundingClientRect();return b.width&&b.height&&!el.closest('[aria-hidden="true"]');};const input=[...document.querySelectorAll('input[aria-label="핀 검색"]')].find(shown),a=document.activeElement;return{url:location.pathname,text:document.body.innerText.slice(-8000),query:input?.value??null,inputFocused:input===a,active:{role:a?.getAttribute('role')||a?.tagName,name:a?.getAttribute('aria-label')||a?.textContent?.trim().slice(0,120),isBody:a===document.body},buttons:[...document.querySelectorAll('[role="button"]')].filter(shown).map(el=>({name:el.getAttribute('aria-label')||el.textContent.trim().slice(0,120),pressed:el.getAttribute('aria-pressed'),expanded:el.getAttribute('aria-expanded'),busy:el.getAttribute('aria-busy')}))};});}
async function openPins(f){assert.equal((await f.page.goto(base+'/pins')).status(),200);await searchInput(f.page).waitFor();await until(()=>f.requests.some(x=>x.kind==='all-pins-read'&&x.delivered),'Initial all pins GET missing');}
async function openPanel(f){if(await filterButton(f.page).getAttribute('aria-expanded')!=='true')await filterButton(f.page).click();}
async function selectA(f){await searchInput(f.page).fill('A전용');await openPanel(f);await button(f.page,'액션').click();await button(f.page,'#A전용태그').click();await until(()=>f.requests.some(x=>x.kind==='tagged-pins-read'&&x.actor===uid&&x.tagId===uuid(500)&&x.delivered),'A tag GET missing');await visible(f.page.getByRole('button',{name:/^감동 \d+개$/})).click();await settle(f.page);}
const widths=process.env.SCENENOTE_PINFILTER_WIDTHS?.split(',').map(Number)||(mode==='baseline'?[390]:[320,390,1440]);
async function focused(node){assert.equal(await node.evaluate(el=>el.isConnected&&document.activeElement===el),true);}
function define(name,options,run,only390=false){for(const width of widths.filter(w=>!only390||w===390))test(`${mode} ${name} ${width}`,{timeout:45000},async()=>{const r={name,mode,viewport:{width,height:width===320?640:width===390?844:900},observedIssues:[]};reports.push(r);let f;try{f=await fixture(r,options);await run(f,r);r.layout=await f.page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)}));assert.equal(r.layout.overflow,0);assert.deepEqual(f.fixtureErrors,[]);assert.deepEqual(f.blocked,[]);assert.deepEqual(f.pageErrors,[]);assert.deepEqual(f.hydration,[]);assert.equal(f.requests.some(x=>!['GET','HEAD','OPTIONS'].includes(x.method)&&x.kind!=='genre-read-rpc'),false);r.completed=true;}catch(error){r.completed=false;r.error={message:error.message,stack:error.stack};if(f)r.failureDOM=await snapshot(f.page).catch(()=>null);throw error;}finally{await f?.close();fs.writeFileSync(path.join(artifacts,`${mode}-${name}-${width}.json`),JSON.stringify(r,null,2));}});}
const selected=(value,name)=>value.buttons.find(b=>b.name===name)?.pressed==='true';
const isTagError=page=>visible(page.getByText('태그를 불러오지 못했어요.',{exact:true}));
const tagHeading=page=>visible(page.getByText('태그',{exact:true}));
if (mode === "candidate") {
  define("uncached-tag-offline-resumes-without-clearing-the-filter", {}, async (f, r) => {
    await openPins(f);
    await openPanel(f);
    const tag = button(f.page, "#A전용태그");
    const taggedCount = visible(f.page.getByText("3개 중 2개", { exact: true }));
    const offlineNotice = visible(f.page.getByText("인터넷 연결을 확인한 뒤 다시 시도해 주세요.", { exact: true }));
    await f.page.context().setOffline(true);
    await f.page.waitForFunction(() => !navigator.onLine);
    await tag.click();
    await settle(f.page);
    assert.equal(await tag.getAttribute("aria-pressed"), "true");
    r.offline = await snapshot(f.page);
    assert.equal(await visible(f.page.getByText("조건에 맞는 핀이 없어요", { exact: true })).count(), 0);
    await offlineNotice.waitFor();
    await button(f.page, "다시 시도").click();
    await settle(f.page);
    assert.equal(await offlineNotice.isVisible(), true);
    assert.equal(f.requests.some(req => req.kind === "tagged-pins-read"), false);

    await f.page.context().setOffline(false);
    await taggedCount.waitFor();
    assert.equal(await tag.getAttribute("aria-pressed"), "true");
    assert.equal(await offlineNotice.count(), 0);
    assert.equal(f.requests.filter(req => req.kind === "tagged-pins-read").length, 1);

    await f.page.context().setOffline(true);
    await tag.click();
    await visible(f.page.getByText("핀 3개", { exact: true })).waitFor();
    await tag.click();
    await taggedCount.waitFor();
    assert.equal(await offlineNotice.count(), 0);
  });
}
define('account-filter-state-does-not-cross-owner',{},async(f,r)=>{
 await openPins(f);if(mode==='candidate')await button(f.page,'목록 보기').click();await selectA(f);r.A=await snapshot(f.page);f.phase('sdk-switch-B');await f.switchAccount(userB);await until(()=>f.requests.some(x=>x.kind==='tags-read'&&x.actor===userB.id&&x.delivered)&&f.requests.some(x=>x.kind==='all-pins-read'&&x.actor===userB.id&&x.delivered),'B real tag/pin GET missing');await settle(f.page);r.B=await snapshot(f.page);r.BTagged=f.requests.filter(x=>x.kind==='tagged-pins-read'&&x.actor===userB.id).map(x=>({tagId:x.tagId,pinIds:x.pinIds}));
 if(mode==='candidate'){
  assert.equal(r.B.query,'','A raw search must not survive owner B');assert.equal(r.BTagged.length,0);assert.equal(r.B.buttons.some(b=>b.name==='액션'&&b.pressed==='true'),false);assert.equal(r.B.buttons.some(b=>/^감동.*개$/.test(b.name)&&b.pressed==='true'),false);assert.equal(selected(r.B,'목록 보기'),true);assert.equal(await filterButton(f.page).getAttribute('aria-expanded'),'false');assert.equal(r.B.text.includes('조건에 맞는 핀이 없어요'),false);assert.ok(f.requests.some(x=>x.kind==='all-pins-read'&&x.actor===userB.id&&x.pinIds?.length===2));
  f.phase('sdk-return-A');await f.switchAccount(user);await until(()=>f.requests.some(x=>x.phase==='sdk-return-A'&&x.kind==='all-pins-read'&&x.actor===uid&&x.delivered),'A fresh return GET missing');await settle(f.page);r.AAgain=await snapshot(f.page);assert.equal(r.AAgain.query,'');assert.equal(selected(r.AAgain,'목록 보기'),true);assert.equal(await filterButton(f.page).getAttribute('aria-expanded'),'false');assert.equal(f.requests.filter(x=>x.kind==='tagged-pins-read'&&x.phase==='sdk-return-A').length,0);
 }else{if(r.B.query==='A전용')r.observedIssues.push('Account B retains account A raw search and local filters');if(r.BTagged.some(x=>x.tagId===uuid(500)))r.observedIssues.push('B performs a tag query with A selected tag ID and receives an owner-scoped empty result');}
});
define('tag-read-retry-keeps-filter-state-and-focus',{tagsMode:'error'},async(f,r)=>{
 await openPins(f);await searchInput(f.page).fill('A전용');await openPanel(f);await button(f.page,'액션').click();await isTagError(f.page).waitFor();r.initialError=await snapshot(f.page);const retry=button(f.page,'태그 다시 시도'),heading=await tagHeading(f.page).elementHandle();f.phase('tags-keyboard-refailure');f.setTagsMode('hold');await retry.focus();await retry.press('Enter');await until(()=>f.requests.some(x=>x.kind==='tags-read'&&x.phase==='tags-keyboard-refailure'&&x.held&&!x.delivered),'Retry tags did not hold');r.held=await snapshot(f.page);if(mode==='candidate'){await focused(heading);assert.equal(r.held.query,'A전용');assert.equal(selected(r.held,'액션'),true);}
 f.setTagsMode('error');f.releaseTags();await isTagError(f.page).waitFor();r.refailed=await snapshot(f.page);if(mode==='candidate')await focused(heading);
 f.phase('tags-keyboard-success');f.setTagsMode('hold');await button(f.page,'태그 다시 시도').focus();await button(f.page,'태그 다시 시도').press('Enter');await until(()=>f.requests.some(x=>x.kind==='tags-read'&&x.phase==='tags-keyboard-success'&&x.held&&!x.delivered),'Success tags retry not held');r.successHeld=await snapshot(f.page);if(mode==='candidate')await focused(heading);f.setTagsMode('normal');f.releaseTags();await button(f.page,'#A전용태그').waitFor();r.recovered=await snapshot(f.page);assert.equal(r.recovered.query,'A전용');assert.equal(selected(r.recovered,'액션'),true);if(mode==='candidate'){await focused(heading);assert.equal(f.requests.filter(x=>x.kind==='tags-read'&&x.phase==='tags-keyboard-success').length,1);}else if([r.held,r.refailed,r.successHeld,r.recovered].some(x=>x.active.isBody))r.observedIssues.push('Conditional tags Retry disappears and loses keyboard focus');
});
define('normal-search-clear-panel-reset-close-and-show-all',{},async(f,r)=>{
 await openPins(f);await searchInput(f.page).fill('A전용');await button(f.page,'검색어 지우기').focus();await button(f.page,'검색어 지우기').press('Enter');r.afterSearchClear=await snapshot(f.page);assert.equal(r.afterSearchClear.query,'');if(mode==='candidate')assert.equal(r.afterSearchClear.inputFocused,true);else if(r.afterSearchClear.active.isBody)r.observedIssues.push('Removing search-clear control loses focus instead of returning to the input');
 await selectA(f);const trigger=await filterButton(f.page).elementHandle();r.beforeReset=await snapshot(f.page);
 if(mode==='candidate'&&r.viewport.width===390){await filterButton(f.page).click();const target=visible(f.page.getByRole('button')).filter({hasText:'A전용 검색 메모 첫 번째'});await target.click();await f.page.waitForURL(u=>u.pathname==='/pins/'+uuid(600));await visible(f.page.getByText('A전용 검색 메모 첫 번째',{exact:true})).waitFor();r.detail={url:f.page.url(),snapshot:await snapshot(f.page)};await button(f.page,'뒤로').click();await f.page.waitForURL(u=>u.pathname==='/pins');await searchInput(f.page).scrollIntoViewIfNeeded();await openPanel(f);r.afterDetail=await snapshot(f.page);assert.equal(r.afterDetail.query,'A전용');assert.equal(selected(r.afterDetail,'액션'),true);assert.equal(selected(r.afterDetail,'#A전용태그'),true);assert.equal(selected(r.afterDetail,'감동 2개'),true);assert.equal(f.requests.filter(x=>x.kind==='pin-detail-read'&&x.pinIds?.[0]===uuid(600)).length,1);}
 await button(f.page,'초기화').focus();await button(f.page,'초기화').press('Enter');r.afterPanelReset=await snapshot(f.page);assert.equal(r.afterPanelReset.query,'A전용');assert.equal(selected(r.afterPanelReset,'감동 2개'),true);assert.equal(selected(r.afterPanelReset,'액션'),false);assert.equal(selected(r.afterPanelReset,'#A전용태그'),false);if(mode==='candidate')await focused(trigger);else if(r.afterPanelReset.active.isBody)r.observedIssues.push('Removing panel reset control loses keyboard focus');
 await filterButton(f.page).focus();await filterButton(f.page).press('Enter');r.closed=await snapshot(f.page);assert.equal(await filterButton(f.page).getAttribute('aria-expanded'),'false');assert.equal(r.closed.query,'A전용');assert.equal(selected(r.closed,'감동 2개'),true);await button(f.page,'전체 보기').focus();await button(f.page,'전체 보기').press('Enter');r.afterShowAll=await snapshot(f.page);assert.equal(r.afterShowAll.query,'');assert.equal(r.afterShowAll.buttons.some(x=>x.pressed==='true'&&/^감동/.test(x.name)),false);if(mode==='candidate')await focused(trigger);else if(r.afterShowAll.active.isBody)r.observedIssues.push('Removing show-all control loses keyboard focus');
});
if(mode==='candidate'){
 define('cached-tags-error-user-focus-and-current-query-win',{},async(f,r)=>{
  await f.page.clock.install();await openPins(f);await selectA(f);r.cached=await snapshot(f.page);f.phase('cached-tags-stale-error');f.setTagsMode('error');await f.page.clock.fastForward(121000);await f.page.evaluate(()=>window.dispatchEvent(new Event('visibilitychange')));await until(()=>f.requests.filter(x=>x.kind==='tags-read'&&x.status===503&&x.delivered).length>=4,'Cached SDK tags failures missing');await f.page.clock.runFor(1200);await until(()=>f.requests.filter(x=>x.kind==='tags-read'&&x.status===503&&x.delivered).length>=8,'Cached tags errors incomplete');await isTagError(f.page).waitFor();r.cachedError=await snapshot(f.page);assert.equal(selected(r.cachedError,'#A전용태그'),true);assert.equal(r.cachedError.query,'A전용');
  f.phase('cached-tags-retry-user-interrupt');f.setTagsMode('hold');const retry=button(f.page,'태그 다시 시도');await retry.focus();await retry.press('Enter');await until(()=>f.requests.some(x=>x.kind==='tags-read'&&x.phase==='cached-tags-retry-user-interrupt'&&x.held),'Cached retry not held');await searchInput(f.page).fill('A전용 첫');r.userMoved=await snapshot(f.page);assert.equal(r.userMoved.inputFocused,true);f.setTagsMode('normal');f.releaseTags();await until(()=>f.requests.some(x=>x.kind==='tags-read'&&x.phase==='cached-tags-retry-user-interrupt'&&x.status===200&&x.delivered),'Cached tags retry not done');await settle(f.page);r.afterResponse=await snapshot(f.page);assert.equal(r.afterResponse.query,'A전용 첫');assert.equal(r.afterResponse.inputFocused,true);assert.equal(selected(r.afterResponse,'#A전용태그'),true);
 },true);
 define('normal-empty-tags-is-not-a-read-error',{emptyTags:true},async(f,r)=>{
  await openPins(f);await openPanel(f);await visible(f.page.getByText('아직 태그가 없어요. 핀을 남길 때 태그를 붙여 보세요.',{exact:true})).waitFor();r.emptyTags=await snapshot(f.page);assert.equal(await isTagError(f.page).count(),0);assert.equal(r.emptyTags.buttons.some(b=>b.name.startsWith('#')),false);await button(f.page,'액션').click();await searchInput(f.page).fill('A전용');r.filtered=await snapshot(f.page);assert.equal(selected(r.filtered,'액션'),true);assert.equal(r.filtered.query,'A전용');assert.equal(f.requests.filter(x=>x.kind==='tagged-pins-read').length,0);
 },true);
 define('hidden-pending-tags-response-keeps-same-owner-context',{tagsMode:'error'},async(f,r)=>{
  await openPins(f);await searchInput(f.page).fill('A전용');await openPanel(f);await button(f.page,'액션').click();await isTagError(f.page).waitFor();f.phase('hidden-pending-tags');f.setTagsMode('hold');await button(f.page,'태그 다시 시도').focus();await button(f.page,'태그 다시 시도').press('Enter');await until(()=>f.requests.some(x=>x.kind==='tags-read'&&x.phase==='hidden-pending-tags'&&x.held),'Hidden tags retry not held');await button(f.page,'프로필로 이동').click();await f.page.waitForURL(u=>u.pathname==='/profile');r.away=await snapshot(f.page);f.setTagsMode('normal');f.releaseTags();await until(()=>f.requests.some(x=>x.kind==='tags-read'&&x.phase==='hidden-pending-tags'&&x.status===200&&x.delivered),'Hidden tags response not complete');await settle(f.page);r.awayAfterResponse=await snapshot(f.page);assert.notEqual(r.awayAfterResponse.active.name,'태그');await button(f.page,'핀으로 이동').click();await f.page.waitForURL(u=>u.pathname==='/pins');await searchInput(f.page).waitFor();r.returned=await snapshot(f.page);assert.equal(r.returned.query,'A전용');assert.equal(selected(r.returned,'액션'),true);await button(f.page,'#A전용태그').waitFor();
 },true);
}


// 157 T-16 / E-18: observe each rendered count, including the first paint before hydration.
define("157 T-16 pending-and-cached-pin-counts", { pinDelay: 1000 }, async (f, r) => {
  await f.page.clock.install();
  await f.page.addInitScript(() => {
    window.firstPinCounts = new Set();
    const observer = new MutationObserver(() => {
      const body = document.body;
      if (!body) return;
      const lines = body.innerText.split(/\r?\n/);
      for (const label of ["핀 0개", "전체 0"]) {
        if (lines.includes(label)) window.firstPinCounts.add(label);
      }
    });
    observer.observe(document, { subtree: true, childList: true, characterData: true });
  });
  await f.page.goto(base + "/pins");
  await until(() => f.requests.some(req => req.kind === "all-pins-read" && !req.delivered), "First pin response must be pending");
  const liveResult = f.page.locator('[aria-live="polite"]').filter({ visible: true }).filter({ hasNot: f.page.locator("*") });
  const pendingChip = button(f.page.locator('[aria-label="감정 필터"]'), "전체");
  r.pending = { unnumbered: await pendingChip.count(), zeroLabels: await f.page.evaluate(() => [...window.firstPinCounts]) };
  const summary = visible(f.page.getByText("핀 3개", { exact: true }));
  await summary.waitFor();
  assert.equal(await summary.getAttribute("aria-live"), "polite");
  r.zeroLabels = await f.page.evaluate(() => [...window.firstPinCounts]);
  assert.deepEqual(r.zeroLabels, []);
  assert.equal(r.pending.unnumbered, 1);

  await openPanel(f);
  await button(f.page, "#A전용태그").click();
  await until(() => f.requests.some(req => req.kind === "tagged-pins-read" && !req.delivered), "First tag response must be pending");
  assert.equal(await pendingChip.count(), 1);
  assert.equal(await liveResult.filter({ hasText: /개 중/ }).count(), 0);
  const taggedResult = visible(f.page.getByText("3개 중 2개", { exact: true }));
  await taggedResult.waitFor();
  f.phase("background-pin-refetch");
  await f.page.clock.fastForward(31000);
  await f.page.evaluate(() => window.dispatchEvent(new Event("visibilitychange")));
  await until(() => f.requests.some(req => req.phase === "background-pin-refetch" && req.kind === "tagged-pins-read" && !req.delivered), "Cached tag refetch must be pending");
  assert.equal(await taggedResult.count(), 1);
  assert.equal(await button(f.page, "전체 2개").count(), 1);
  await until(() => f.requests.some(req => req.phase === "background-pin-refetch" && req.kind === "tagged-pins-read" && req.delivered), "Cached tag refetch did not finish");
  assert.equal(await taggedResult.count(), 1);
}, true);
