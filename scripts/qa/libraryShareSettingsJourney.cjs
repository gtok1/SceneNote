// Isolated library share management UI QA. Synthetic API, headless, port0, no capture or OS input.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_SHARE_MODE || "baseline";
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
const uuid = n => `13900000-0000-4000-8000-${String(n).padStart(12, "0")}`, uid = uuid(1);
const user = { id: uid, email: "profile139@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const auth = { access_token: "synthetic-profile139-a", refresh_token: "synthetic-refresh", token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 7200, user };
const userB = { ...user, id: uuid(2), email: "profile139-b@example.invalid" };
const session = actor => ({ ...auth, access_token: actor.id === userB.id ? "synthetic-profile139-b" : "synthetic-profile139-a", user: actor });
const rawLibrary = [
  { status: "completed", type: "movie", source: "tmdb", genre: "Drama", watched: "2026-11-20", airYear: 2010 },
  { status: "watching", type: "anime", source: "anilist", genre: "Action", watched: "2025-03-01", airYear: 2026 },
  { status: "wishlist", type: "kdrama", source: "tmdb", genre: "Comedy", watched: null, airYear: 2024 }
].map((v, i) => ({ id: uuid(100 + i), user_id: uid, content_id: uuid(200 + i), status: v.status, status_flags: [v.status], watch_count: v.status === "completed" ? 1 : 0, season_number: null, first_watched_at: null, last_watched_at: v.watched, manual_watched_season_number: null, manual_watched_episode_number: null, manual_progress_updated_at: null, added_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z", contents: { id: uuid(200 + i), title_primary: `P139-${i + 1} 합성 요약 작품`, title_original: `Synthetic Profile Work ${i + 1}`, source_api: v.source, source_id: String(99513901 + i), content_type: v.type, air_year: v.airYear, air_date: `${v.airYear}-01-01`, end_date: v.type === "movie" ? `${v.airYear}-01-01` : null, poster_url: null, has_seasons: v.type !== "movie", content_genres: [{ genres: { name: v.genre } }] } }));
const seasons = rawLibrary.filter(row => row.contents.has_seasons).map((row, index) => ({ id: uuid(300 + index), content_id: row.content_id, season_number: 1, episode_count: 12, title: "합성 시즌1", air_year: row.contents.air_year }));
const rawLibraryB = ["completed", "completed", "watching", "dropped", "wishlist"].map((status, index) => { const row = structuredClone(rawLibrary[index % rawLibrary.length]); return { ...row, id: uuid(120 + index), user_id: userB.id, content_id: uuid(220 + index), status, status_flags: [status], watch_count: status === "completed" ? 1 : 0, contents: { ...row.contents, id: uuid(220 + index), title_primary: `P139-B${index + 1} 합성 요약 작품`, source_id: String(99513601 + index) } }; });
const seasonsB = rawLibraryB.filter(row => row.contents.has_seasons).map((row, index) => ({ id: uuid(320 + index), content_id: row.content_id, season_number: 1, episode_count: 12, title: "합성 시즌1", air_year: row.contents.air_year }));
const truth = { registered: 3, watched: 2, completed: 1, pins: 7, tags: 2 };
const shareFixtures = [{id:uuid(600),owner_user_id:uid,title:"S139 긴 한국어 공유 목록 첫 번째 감상 기록",item_count:17,created_at:"2026-11-28T00:02:00Z"},{id:uuid(601),owner_user_id:uid,title:"S139 두 번째 공유 목록",item_count:8,created_at:"2026-11-28T00:01:00Z"},{id:uuid(602),owner_user_id:userB.id,title:"S139 B 전용 공유 목록",item_count:3,created_at:"2026-11-28T00:03:00Z"}];
async function fixture(report, options = {}) {
  const context = await browser.newContext({ viewport: report.viewport, isMobile: report.viewport.width < 500, hasTouch: report.viewport.width < 500, reducedMotion: "reduce", serviceWorkers: "block" });
  await context.addInitScript(value => { const selected = "qa139-selected-auth"; if (!localStorage.getItem(selected)) localStorage.setItem(selected, JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", localStorage.getItem(selected)); }, auth);
  let libraryError = Boolean(options.libraryError), pinMode = options.pinMode || (options.pinError ? "error" : "normal"), libraryRows = structuredClone(options.libraryRows ?? rawLibrary), pinCount = options.pinCount ?? truth.pins, phase = "setup", closing = false;
  const requests = [], blocked = [], fixtureErrors = [], pageErrors = [], hydration = [], cancellations = [], heldOwners = new Set(options.holdB ? [userB.id] : []), gates = [];
  let shareMode=options.shareMode||"normal",deleteMode="normal",checkMode="normal";const shareGates=[],deleteGates=[],dialogPlans=[],dialogResults=[];const activeDeletes=new Map(),maxDeletes=new Map();let shareRows=options.emptyShares?[]:structuredClone(shareFixtures);
  const hold=(gates,entry,kind)=>new Promise(resolve=>{entry.held=true;const timer=setTimeout(()=>{fixtureErrors.push({message:kind+" gate exceeded15s"});resolve();},15000);gates.push(()=>{clearTimeout(timer);resolve();});});
  await context.addInitScript(()=>{window.__qaDeliveryAttempts={share:0,clipboard:0};Object.defineProperty(navigator,"share",{configurable:true,value:async()=>{window.__qaDeliveryAttempts.share++;throw new Error("Synthetic QA forbids real share delivery");}});Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{window.__qaDeliveryAttempts.clipboard++;throw new Error("Synthetic QA forbids real clipboard writes");}}});});
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), name = url.pathname, method = req.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push({ origin: url.origin, pathname: name }); return route.abort(); }
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET,HEAD,POST,DELETE,OPTIONS", "access-control-expose-headers": "content-range,retry-after", "retry-after": "0", "content-type": "application/json" };
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const bearer = req.headers().authorization, actor = bearer === "Bearer synthetic-profile139-a" ? user : bearer === "Bearer synthetic-profile139-b" ? userB : null;
    const body = req.postData() ? req.postDataJSON() : undefined, entry = { phase, name, method, query: url.search, body, actor: actor?.id ?? null, at: Date.now(), status: null, delivered: false }; requests.push(entry);
    const single = (req.headers().accept || "").includes("pgrst.object"), shape = rows => single ? rows[0] ?? null : rows;
    const readOnly = () => assert.ok(["GET", "HEAD"].includes(method), `Unexpected write ${method} ${name}`);
    const count = value => { headers["content-range"] = value ? `0-${value - 1}/${value}` : "*/0"; entry.returnedCount = value; };
    let status = 200, data = [];
    try {
      assert.ok(actor, "Only exact synthetic A/B SDK tokens may enter this fixture");
      const scopedRows = actor.id === userB.id ? rawLibraryB : libraryRows;
      if (name.endsWith("/auth/v1/user")) { readOnly(); data = actor; }
      else if (name.endsWith("/profiles")) { readOnly(); if (url.searchParams.has("id")) assert.equal(url.searchParams.get("id"), "eq." + actor.id); data = shape([{ id: actor.id, display_name: actor.id === userB.id ? "합성 프로필139B" : "합성 프로필139", avatar_url: null, subscribed_otts: [], created_at: "2026-11-28T00:00:00Z", updated_at: "2026-11-28T00:00:00Z" }]); }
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
      else if (name.endsWith("/functions/v1/create-library-share") && options.reuse160) {
        assert.equal(method, "POST");
        entry.kind = "share-create";
        data = { id: uuid(880), title: body.title, item_count: body.library_item_ids.length,
          created_at: "2026-12-08T00:00:00Z", scope: "library-item-v1" };
      } else if (name.endsWith("/library_shares") && options.reuse160 && url.searchParams.get("select")?.includes("library_item_ids")) {
        readOnly();
        entry.kind = "share-reuse";
        assert.equal(url.searchParams.get("owner_user_id"), "eq." + actor.id);
        assert.equal(url.searchParams.get("limit"), "20");
        assert.equal(url.searchParams.get("order"), "created_at.desc");
        status = options.reuse160 === "error" ? 503 : 200;
        const ids = [...libraryRows].sort((a, b) => b.contents.air_date.localeCompare(a.contents.air_date)).map(row => row.id);
        data = status === 503 ? { message: "합성 공유 조회 실패" } : [{
          id: uuid(881), title: url.searchParams.get("title")?.slice(3), item_count: ids.length,
          created_at: "2026-12-01T00:00:00Z", expires_at: null,
          library_item_ids: options.reuse160 === "different-order" ? ids.reverse() : ids,
          filters: { statusFilter: "all", contentTypeFilter: "all", genreFilter: "all", ratingFilter: "all",
            searchQuery: "", year: "", sortOrder: "latest" }
        }];
      } else if (name.endsWith("/library_shares")) {
        assert.equal(url.searchParams.get("owner_user_id"),"eq."+actor.id);const id=url.searchParams.get("id")?.replace(/^eq\./,"");
        if(method==="DELETE") { assert.ok(id&&/^13900000-0000-4000-8000-\d{12}$/.test(id));assert.equal(url.searchParams.get("select"),"id");entry.kind="share-delete";activeDeletes.set(actor.id,(activeDeletes.get(actor.id)||0)+1);maxDeletes.set(actor.id,Math.max(maxDeletes.get(actor.id)||0,activeDeletes.get(actor.id)));entry.before=shareRows.filter(x=>x.owner_user_id===actor.id).map(x=>x.id);if(deleteMode==="hold")await hold(deleteGates,entry,"Delete share");status=deleteMode==="error"?503:200;const exists=shareRows.some(x=>x.id===id&&x.owner_user_id===actor.id);if(status===503)data={message:"Synthetic share delete unavailable"};else if(deleteMode==="zero-existing")data=[];else {shareRows=shareRows.filter(x=>x.id!==id||x.owner_user_id!==actor.id);data=deleteMode==="zero-absent"?[]:exists?[{id}]:[];}entry.after=shareRows.filter(x=>x.owner_user_id===actor.id).map(x=>x.id);activeDeletes.set(actor.id,activeDeletes.get(actor.id)-1);}
        else if(id) {readOnly();assert.equal(url.searchParams.get("select"),"id");entry.kind="share-confirm-read";status=checkMode==="error"?503:200;data=status===503?{message:"Synthetic share confirmation unavailable"}:shape(shareRows.filter(x=>x.owner_user_id===actor.id&&x.id===id).map(x=>({id:x.id})));}
        else {readOnly();assert.equal(url.searchParams.get("select"),"id,title,item_count,created_at");assert.equal(url.searchParams.get("order"),"created_at.desc,id.desc");assert.equal(url.searchParams.get("limit"),"100");entry.kind="share-list-read";const snapshot=shareRows.filter(x=>x.owner_user_id===actor.id).sort((a,b)=>b.created_at.localeCompare(a.created_at)||b.id.localeCompare(a.id)).slice(0,100).map(({id,title,item_count,created_at})=>({id,title,item_count,created_at}));if(shareMode==="hold")await hold(shareGates,entry,"Share list");status=shareMode==="error"?503:200;data=status===503?{message:"Synthetic share list unavailable"}:shape(snapshot);entry.rowIds=status===200?snapshot.map(x=>x.id):null;}
      }
      else { readOnly(); data = shape([]); if (method === "HEAD") count(0); }
      if(["share-delete","share-confirm-read"].includes(entry.kind))entry.responseData=structuredClone(data);
      entry.status = status; await route.fulfill({ status, headers, body: method === "HEAD" ? "" : JSON.stringify(data) }); entry.delivered = true;
    } catch (error) { if (closing || req.failure()?.errorText || /Target.*closed|already handled|invalid interception/i.test(error.message)) cancellations.push({ name, message: error.message }); else fixtureErrors.push({ phase, name, method, message: error.message }); if (!closing) await route.abort().catch(() => {}); }
  });
  const page = await context.newPage(); page.setDefaultTimeout(7000); page.on("pageerror", e => pageErrors.push(e.message)); page.on("console", m => { if (["error", "warning"].includes(m.type()) && /hydrat|server rendered|#418/i.test(m.text())) hydration.push(m.text()); }); page.on("dialog", async d => { const plan=dialogPlans.shift();if(!plan){fixtureErrors.push({message:"Unexpected "+d.type()});await d.dismiss();return;}try{assert.equal(d.type(),"confirm");assert.ok(d.message().includes("공유를 멈출까요?")&&d.message().includes("「"+plan.title+"」"));dialogResults.push({type:d.type(),message:d.message(),accepted:plan.accept});if(plan.accept)await d.accept();else await d.dismiss();plan.done=true;}catch(error){fixtureErrors.push({message:error.message});await d.dismiss().catch(()=>{});} });
  return { page, requests, blocked, fixtureErrors, pageErrors, hydration, expectConfirm(title,accept){const plan={title,accept,done:false};dialogPlans.push(plan);return plan;},async deliveryAttempts(){return page.evaluate(()=>window.__qaDeliveryAttempts);},setShareMode(v){shareMode=v;},setDeleteMode(v){deleteMode=v;},setCheckMode(v){checkMode=v;},releaseReads(){for(const release of shareGates.splice(0))release();},releaseDeletes(){for(const release of deleteGates.splice(0))release();},rows(){return structuredClone(shareRows);},phase(value) { phase = value; }, setLibraryError(value) { libraryError = value; }, setPinError(value) { pinMode = value ? "error" : "normal"; }, setPinMode(value) { assert.ok(["normal", "error", "missing"].includes(value)); pinMode = value; }, releaseLibrary(owner) { heldOwners.delete(owner); for (const gate of gates.filter(g => g.owner === owner)) gate.release(); }, async switchAccount(actor) { await page.evaluate(value => { localStorage.setItem("qa139-selected-auth", JSON.stringify(value)); localStorage.setItem("sb-fixture-auth-token", JSON.stringify(value)); const channel = new BroadcastChannel("sb-fixture-auth-token"); channel.postMessage({ event: "SIGNED_IN", session: value }); channel.close(); }, session(actor)); }, async close() { closing = true;for(const release of [...shareGates,...deleteGates])release();report.deliveryAttempts=await page.evaluate(()=>window.__qaDeliveryAttempts).catch(()=>null); for (const gate of gates) gate.release(); report.final = { deliveryAttempts:await page.evaluate(()=>window.__qaDeliveryAttempts).catch(()=>null), requests, blocked, fixtureErrors, pageErrors, hydration, cancellations, shareRows:structuredClone(shareRows),dialogResults,maxConcurrentDeletesByOwner:Object.fromEntries(maxDeletes),groundTruth: options.expected ?? truth, rowIds: libraryRows.map(row => row.id) }; await context.close(); } };
}

const shareTitle="S139 긴 한국어 공유 목록 첫 번째 감상 기록";
const loadError="공유 링크를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
const emptyTitle="만든 공유 링크가 없어요.";
async function snapshot(page){return page.evaluate(()=>{const shown=el=>{const b=el.getBoundingClientRect();return b.width&&b.height&&!el.closest('[aria-hidden="true"]');};const a=document.activeElement;return{url:location.pathname,text:document.body.innerText.slice(-7000),active:{role:a?.getAttribute('role')||a?.tagName,name:a?.getAttribute('aria-label')||a?.textContent?.trim().slice(0,120),isBody:a===document.body},buttons:[...document.querySelectorAll('[role="button"]')].filter(shown).map(el=>({name:el.getAttribute('aria-label')||el.textContent.trim().slice(0,140),disabled:el.getAttribute('aria-disabled'),busy:el.getAttribute('aria-busy')}))};});}
async function openSettings(f){assert.equal((await f.page.goto(base+'/profile')).status(),200);await visible(f.page.getByText('합성 프로필139',{exact:true})).waitFor();await visible(f.page.getByRole('button',{name:/^공유 링크/})).click();await f.page.waitForURL(u=>u.pathname==='/settings/library-shares');}
const retryName=mode==='candidate'?'공유 링크 다시 불러오기':'다시 시도';
const cachedWarning='최신 공유 링크를 불러오지 못했어요. 이전에 불러온 목록을 표시해요.';
const previousEmpty='이전에 불러온 공유 링크가 없어요.';
const stopFailure='공유를 멈추지 못했어요. 잠시 후 다시 시도해 주세요.';
const widths=process.env.SCENENOTE_SHARE_WIDTHS?.split(',').map(Number)||(mode==='baseline'?[390]:[320,390,1440]);
function expectRetryFocus(value){assert.equal(value.active.isBody,false);assert.equal(value.active.name,retryName);}
async function sameFocusedNode(node){assert.equal(await node.evaluate(el=>el.isConnected&&document.activeElement===el),true);}
async function measureControls(page){
 const names=await page.evaluate(()=>[...document.querySelectorAll('[role="button"]')].filter(el=>{const b=el.getBoundingClientRect(),name=el.getAttribute('aria-label')||el.textContent.trim();return b.width&&b.height&&!el.closest('[aria-hidden="true"]')&&/^(공유 링크 다시 불러오기|공유 중지, |다시 보내기, )/.test(name);}).map(el=>el.getAttribute('aria-label')||el.textContent.trim()));const rows=[];
 for(const name of names){const item=button(page,name);await item.scrollIntoViewIfNeeded();const row=await item.evaluate(el=>{const b=el.getBoundingClientRect(),cx=b.x+b.width/2,cy=b.y+b.height/2,hit=document.elementFromPoint(cx,cy);const others=[...document.querySelectorAll('[role="button"]')].filter(n=>n!==el&&!n.closest('[aria-hidden="true"]')&&/^(공유 링크 다시 불러오기|공유 중지, |다시 보내기, )/.test(n.getAttribute('aria-label')||n.textContent.trim())).map(n=>{const r=n.getBoundingClientRect();return{name:n.getAttribute('aria-label')||n.textContent.trim(),rect:r};});return{name:el.getAttribute('aria-label')||el.textContent.trim(),x:b.x,y:b.y,width:b.width,height:b.height,centerInViewport:cx>=0&&cy>=0&&cx<innerWidth&&cy<innerHeight,centerHitsOwnButton:hit?.closest('[role="button"]')===el,overlaps:others.filter(n=>n.rect.width&&n.rect.height&&Math.min(b.right,n.rect.right)>Math.max(b.left,n.rect.left)&&Math.min(b.bottom,n.rect.bottom)>Math.max(b.top,n.rect.top)).map(n=>n.name)};});rows.push(row);assert.ok(row.width>=44&&row.height>=44,'Share control needs >=44px target');assert.equal(row.centerInViewport,true);assert.equal(row.centerHitsOwnButton,true);assert.deepEqual(row.overlaps,[]);}
 return rows;
}
function define(name,options,run,only390=false){for(const width of widths.filter(w=>!only390||w===390))test(`${mode} ${name} ${width}`,{timeout:45000},async()=>{const r={name,mode,viewport:{width,height:width===320?640:width===390?844:900},observedIssues:[]};reports.push(r);let f;try{f=await fixture(r,options);await run(f,r);if(mode==='candidate')r.controlGeometry=await measureControls(f.page);r.layout=await f.page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)}));assert.equal(r.layout.overflow,0);assert.deepEqual(f.fixtureErrors,[]);assert.deepEqual(f.blocked,[]);assert.deepEqual(f.pageErrors,[]);assert.deepEqual(f.hydration,[]);assert.deepEqual(await f.deliveryAttempts(),{share:0,clipboard:0});r.completed=true;}catch(error){r.completed=false;r.error={message:error.message,stack:error.stack};if(f)r.failureDOM=await snapshot(f.page).catch(()=>null);throw error;}finally{await f?.close();fs.writeFileSync(path.join(artifacts,`${mode}-${name}-${width}.json`),JSON.stringify(r,null,2));}});}
const deletes=f=>f.requests.filter(x=>x.kind==='share-delete');
const stopButton = (page, title = shareTitle) => {
  const row = shareFixtures.find(item => item.title === title);
  assert.ok(row, "Stop button target must be a configured share");
  const date = new Date(Date.parse(row.created_at) + 9 * 60 * 60 * 1000).toISOString();
  const created = date.slice(0, 10).replaceAll("-", ".") + " " + date.slice(11, 16);
  return button(page, `공유 중지, ${title}, 작품 ${row.item_count.toLocaleString("ko-KR")}개 · ${created} 만듦`);
};
async function stop(f,title=shareTitle,accept=true){const plan=f.expectConfirm(title,accept);await stopButton(f.page,title).click();await until(()=>plan.done,'Native confirm was not handled');}
define('cached-list-error-retains-confirmed-share-rows',{},async(f,r)=>{
 await f.page.clock.install();await openSettings(f);await visible(f.page.getByText(shareTitle,{exact:true})).waitFor();r.cached=await snapshot(f.page);r.initialRows=f.rows();f.phase('virtual61s-window-visibility-refetch');f.setShareMode('error');await f.page.clock.fastForward(61000);await f.page.evaluate(()=>window.dispatchEvent(new Event('visibilitychange')));await until(()=>f.requests.filter(x=>x.kind==='share-list-read'&&x.status===503&&x.delivered).length>=4,'First SDK list failure missing');await f.page.clock.runFor(1200);await until(()=>f.requests.filter(x=>x.kind==='share-list-read'&&x.status===503&&x.delivered).length>=8,'Share failure retries did not finish');await visible(f.page.getByText(mode==='candidate'?cachedWarning:loadError,{exact:true})).waitFor();r.failed=await snapshot(f.page);r.visibleCachedTitles=await visible(f.page.getByText(shareTitle,{exact:true})).count();r.emptyShown=await visible(f.page.getByText(emptyTitle,{exact:true})).count();assert.deepEqual(f.rows(),r.initialRows);assert.equal(r.emptyShown,0);
 if(mode==='candidate'){
  assert.equal(r.visibleCachedTitles,1);await visible(f.page.getByText('S139 두 번째 공유 목록',{exact:true})).waitFor();const retry=button(f.page,retryName),node=await retry.elementHandle();f.phase('cached-manual-recovery');f.setShareMode('hold');await retry.focus();await retry.press('Enter');await until(()=>f.requests.some(x=>x.kind==='share-list-read'&&x.phase==='cached-manual-recovery'&&x.held),'Cached retry not held');r.recoveryHeld=await snapshot(f.page);expectRetryFocus(r.recoveryHeld);await sameFocusedNode(node);assert.equal(await visible(f.page.getByText(shareTitle,{exact:true})).count(),1);await retry.press('Enter');await retry.press('Enter');assert.equal(f.requests.filter(x=>x.kind==='share-list-read'&&x.phase==='cached-manual-recovery').length,1);f.setShareMode('normal');f.releaseReads();await until(()=>f.requests.some(x=>x.kind==='share-list-read'&&x.phase==='cached-manual-recovery'&&x.status===200&&x.delivered),'Cached retry not recovered');await settle(f.page);r.recovered=await snapshot(f.page);expectRetryFocus(r.recovered);await sameFocusedNode(node);assert.equal(await visible(f.page.getByText(cachedWarning,{exact:true})).count(),0);
 }else if(!r.visibleCachedTitles)r.observedIssues.push('Cached confirmed shares disappear when refreshed list GET fails');assert.equal(deletes(f).length,0);
});
define('cold-read-retry-keyboard-focus-and-true-empty',{shareMode:'error',emptyShares:true},async(f,r)=>{
 await openSettings(f);await visible(f.page.getByText(loadError,{exact:true})).waitFor();r.initialError=await snapshot(f.page);assert.equal(await visible(f.page.getByText(emptyTitle,{exact:true})).count(),0);f.phase('keyboard-read-refailure');f.setShareMode('hold');const retry=button(f.page,retryName),node=await retry.elementHandle();await retry.focus();r.beforeRetry=await snapshot(f.page);await retry.press('Enter');await until(()=>f.requests.some(x=>x.kind==='share-list-read'&&x.phase==='keyboard-read-refailure'&&x.held&&!x.delivered),'Keyboard retry did not hold');r.heldRetry=await snapshot(f.page);if(mode==='candidate'){expectRetryFocus(r.heldRetry);await sameFocusedNode(node);assert.equal(await retry.getAttribute('aria-busy'),'true');await retry.press('Enter');await retry.press('Enter');assert.equal(f.requests.filter(x=>x.kind==='share-list-read'&&x.phase==='keyboard-read-refailure').length,1);}f.setShareMode('error');f.releaseReads();await visible(f.page.getByText(loadError,{exact:true})).waitFor();r.refailed=await snapshot(f.page);if(mode==='candidate'){expectRetryFocus(r.refailed);await sameFocusedNode(node);}
 f.phase('keyboard-read-empty-success');f.setShareMode('hold');await button(f.page,retryName).focus();await button(f.page,retryName).press('Enter');await until(()=>f.requests.some(x=>x.kind==='share-list-read'&&x.phase==='keyboard-read-empty-success'&&x.held&&!x.delivered),'Success retry did not hold');r.successHeld=await snapshot(f.page);f.setShareMode('normal');f.releaseReads();await visible(f.page.getByText(emptyTitle,{exact:true})).waitFor();r.emptySuccess=await snapshot(f.page);if(mode==='candidate'){expectRetryFocus(r.successHeld);expectRetryFocus(r.emptySuccess);await sameFocusedNode(node);}else if([r.heldRetry,r.refailed,r.successHeld,r.emptySuccess].some(x=>x.active.isBody))r.observedIssues.push('Retry unmount loses keyboard focus during read/refailure/empty success');assert.equal(deletes(f).length,0);
});
if(mode==='candidate'){
 define('cached-empty-error-is-not-confirmed-current-empty',{emptyShares:true},async(f,r)=>{
  await f.page.clock.install();await openSettings(f);await visible(f.page.getByText(emptyTitle,{exact:true})).waitFor();r.trueEmpty=await snapshot(f.page);f.setShareMode('error');f.phase('prepare-recovery-control');await f.page.clock.fastForward(61000);await f.page.evaluate(()=>window.dispatchEvent(new Event('visibilitychange')));await button(f.page,retryName).waitFor({timeout:12000});f.phase('cached-empty-error');const retry=button(f.page,retryName),node=await retry.elementHandle();await retry.focus();await retry.press('Enter');await visible(f.page.getByText(cachedWarning,{exact:true})).waitFor();await visible(f.page.getByText(previousEmpty,{exact:true})).waitFor();r.failed=await snapshot(f.page);assert.equal(await visible(f.page.getByText(emptyTitle,{exact:true})).count(),0);expectRetryFocus(r.failed);await sameFocusedNode(node);f.setShareMode('normal');f.phase('cached-empty-recovery');await retry.press('Enter');await visible(f.page.getByText(emptyTitle,{exact:true})).waitFor();r.recovered=await snapshot(f.page);expectRetryFocus(r.recovered);await sameFocusedNode(node);assert.equal(deletes(f).length,0);
 },true);
 define('stop-cancel-hold-failure-retry-confirmed-and-return',{},async(f,r)=>{
  await openSettings(f);await visible(f.page.getByText(shareTitle,{exact:true})).waitFor();r.initialRows=f.rows();await stop(f,shareTitle,false);assert.equal(deletes(f).length,0);assert.equal(await visible(f.page.getByText(shareTitle,{exact:true})).count(),1);
  f.setDeleteMode('hold');f.phase('held-delete-then503');await stop(f);await until(()=>deletes(f).some(x=>x.held),'Delete not held');r.held=await snapshot(f.page);assert.equal(await visible(f.page.getByText(shareTitle,{exact:true})).count(),1);assert.equal(await stopButton(f.page).getAttribute('aria-busy'),'true');assert.equal(await stopButton(f.page).getAttribute('aria-disabled'),'true');assert.notEqual(await stopButton(f.page,'S139 두 번째 공유 목록').getAttribute('aria-disabled'),'true');assert.deepEqual(f.rows(),r.initialRows);f.setDeleteMode('error');f.releaseDeletes();await visible(f.page.getByText(stopFailure,{exact:true})).waitFor();r.failed=await snapshot(f.page);assert.deepEqual(f.rows(),r.initialRows);assert.equal(deletes(f).length,1);
  f.phase('explicit-delete-retry200');f.setDeleteMode('normal');await stop(f);await visible(f.page.getByText('공유를 멈췄어요.',{exact:true})).waitFor();await until(async()=>await visible(f.page.getByText(shareTitle,{exact:true})).count()===0,'Confirmed row not removed');r.stopped=await snapshot(f.page);assert.equal(deletes(f).length,2);assert.deepEqual(deletes(f).map(x=>x.status),[503,200]);assert.equal(f.rows().some(x=>x.id===uuid(600)),false);assert.equal(f.rows().some(x=>x.id===uuid(601)),true);assert.equal(f.rows().some(x=>x.id===uuid(602)),true);
  await button(f.page,'뒤로').click();await f.page.waitForURL(u=>u.pathname==='/profile');r.profile=await snapshot(f.page);await visible(f.page.getByRole('button',{name:/^공유 링크/})).click();await f.page.waitForURL(u=>u.pathname==='/settings/library-shares');await visible(f.page.getByText('S139 두 번째 공유 목록',{exact:true})).waitFor();assert.equal(await visible(f.page.getByText(shareTitle,{exact:true})).count(),0);r.returned=await snapshot(f.page);
 },true);
 define('delete-zero-still-existing-remains-failure',{},async(f,r)=>{
  await openSettings(f);await visible(f.page.getByText(shareTitle,{exact:true})).waitFor();f.setDeleteMode('zero-existing');await stop(f);await visible(f.page.getByText(stopFailure,{exact:true})).waitFor();r.failed=await snapshot(f.page);assert.equal(await visible(f.page.getByText(shareTitle,{exact:true})).count(),1);assert.equal(deletes(f).length,1);assert.equal(f.requests.filter(x=>x.kind==='share-confirm-read').length,1);assert.equal(f.rows().some(x=>x.id===uuid(600)),true);
 },true);
 define('delete-zero-already-absent-confirms-success',{},async(f,r)=>{
  await openSettings(f);await visible(f.page.getByText(shareTitle,{exact:true})).waitFor();f.setDeleteMode('zero-absent');await stop(f);await visible(f.page.getByText('공유를 멈췄어요.',{exact:true})).waitFor();await until(async()=>await visible(f.page.getByText(shareTitle,{exact:true})).count()===0,'Already absent share still visible');r.stopped=await snapshot(f.page);assert.equal(deletes(f).length,1);assert.equal(f.requests.filter(x=>x.kind==='share-confirm-read').length,1);assert.equal(f.rows().some(x=>x.id===uuid(600)),false);assert.equal(f.rows().some(x=>x.id===uuid(601)),true);
 },true);
 define('delete-zero-confirmation-read-error-is-not-success',{},async(f,r)=>{
  await openSettings(f);await visible(f.page.getByText(shareTitle,{exact:true})).waitFor();f.setDeleteMode('zero-existing');f.setCheckMode('error');await stop(f);await visible(f.page.getByText(stopFailure,{exact:true})).waitFor();r.failed=await snapshot(f.page);assert.equal(await visible(f.page.getByText(shareTitle,{exact:true})).count(),1);assert.equal(await visible(f.page.getByText('공유를 멈췄어요.',{exact:true})).count(),0);assert.equal(deletes(f).length,1);assert.ok(f.requests.some(x=>x.kind==='share-confirm-read'&&x.status===503));assert.equal(f.rows().some(x=>x.id===uuid(600)),true);
 },true);
 define('owner-a-pending-delete-late-response-cannot-touch-b',{},async(f,r)=>{
  await openSettings(f);await visible(f.page.getByText(shareTitle,{exact:true})).waitFor();f.setDeleteMode('hold');f.phase('A-delete-held');await stop(f);await until(()=>deletes(f).some(x=>x.actor===uid&&x.held),'A DELETE must enter before account change');f.phase('sdk-B');await f.switchAccount(userB);await until(()=>f.requests.some(x=>x.kind==='share-list-read'&&x.actor===userB.id&&x.delivered),'B list absent');await visible(f.page.getByText('S139 B 전용 공유 목록',{exact:true})).waitFor();r.B=await snapshot(f.page);assert.equal(await visible(f.page.getByText(shareTitle,{exact:true})).count(),0);
  f.phase('late-A-delete-ACK');f.setDeleteMode('normal');f.releaseDeletes();await until(()=>deletes(f).some(x=>x.actor===uid&&x.delivered),'A DELETE response absent');await settle(f.page);r.BAfterA=await snapshot(f.page);assert.equal(await visible(f.page.getByText('S139 B 전용 공유 목록',{exact:true})).count(),1);assert.equal(await visible(f.page.getByText('공유를 멈췄어요.',{exact:true})).count(),0);assert.equal(deletes(f).length,1);assert.equal(f.rows().some(x=>x.id===uuid(602)),true);assert.equal(f.rows().some(x=>x.id===uuid(600)),false);
 },true);
}

for (const variant of ["same", "different-order", "error"]) {
  define("160 share-reuse " + variant, { reuse160: variant }, async f => {
    await f.page.addInitScript(() => {
      Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => {} } });
    });
    await f.page.goto(base + "/library");
    await button(f.page, "라이브러리 공유").click();
    const reused = variant === "same";
    const message = reused ? "같은 목록으로 만든 기존 링크를 클립보드에 복사했어요."
      : "공유 링크를 생성하고 클립보드에 복사했어요.";
    await visible(f.page.getByText(message, { exact: true })).waitFor();
    assert.equal(f.requests.filter(entry => entry.kind === "share-reuse").length, 1);
    assert.equal(f.requests.filter(entry => entry.kind === "share-create" ||
      (entry.name.endsWith("/library_shares") && entry.method === "POST")).length, reused ? 0 : 1);
    await visible(f.page.getByText(base + "/share?id=" + uuid(reused ? 881 : 880), { exact: true })).waitFor();
    if (reused) assert.equal(f.requests.filter(entry => entry.kind === "share-list-read").length, 0);
  }, true);
}
