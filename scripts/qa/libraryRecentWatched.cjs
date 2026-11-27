/* global __dirname */
// Recent-watch112 verification only: actual routes, full paginated synthetic raw responses.
// No derived last_watched_episode fixture, app store/cache injection, GUI or capture.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || 'playwright');
const verification = fs.realpathSync(__dirname);
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, 'Supply the isolated static export');
const webRoot = fs.realpathSync(process.env.SCENENOTE_UI_WEB_ROOT);
const artifacts = path.resolve(process.env.SCENENOTE_UI_ARTIFACTS || path.join(verification, 'results'));
if (path.basename(verification) === 'verification') {
  assert.ok(artifacts.startsWith(verification + path.sep), 'Keep isolated evidence inside verification/');
} else {
  assert.ok(process.env.SCENENOTE_UI_ARTIFACTS, 'For the repository QA script, supply an isolated absolute evidence directory');
  const repositoryRoot = path.resolve(verification, '../..');
  assert.ok(!artifacts.startsWith(repositoryRoot + path.sep), 'Keep generated evidence outside the source repository');
}
const configPath = process.env.SCENENOTE_QA_VERCEL_CONFIG;
const deployment = configPath ? JSON.parse(fs.readFileSync(configPath, 'utf8')) : { cleanUrls: true, rewrites: [] };
const api = process.env.SCENENOTE_QA_API_ORIGIN || 'https://fixture.invalid';
const profiles = [
  { width: 320, height: 640, mobile: true },
  { width: 390, height: 844, mobile: true },
  { width: 768, height: 1024, mobile: false },
  { width: 1440, height: 900, mobile: false }
];
let browser, server, base;
const reports = [];
const metadata = { browserVersion: null, serverModel: 'own port0; filesystem-first and optional selected rewrites/cleanUrls; hosting unverified', productSourceWrites: 0, realBackendRequests: 0, fixtureWritesAreRecordedPerCase: true, guiOrCaptureUsed: false };
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
function destination(pathname) {
  for (const r of deployment.rewrites || []) {
    const expression = '^' + r.source.split('/').map(x => x.startsWith(':') ? '[^/]+' : x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('/') + '$';
    if (new RegExp(expression).test(pathname)) return r.destination.replace(/^\/+/, '');
  }
  // A local Expo dynamic-template serving model when no deployment config is supplied.
  return pathname.replace(/^\/+/, '').replace(/^(content|people|pins)\/[0-9a-f-]{36}(?=\/|$)/, '$1/[id]');
}
before(async () => {
  fs.mkdirSync(artifacts, { recursive: true });
  server = http.createServer((req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end();
    let pathname; try { pathname = decodeURIComponent(new URL(req.url, base || 'http://localhost').pathname); } catch { return res.writeHead(400).end(); }
    const rel = pathname.replace(/^\/+/, ''), dest = destination(pathname);
    const names = [rel, rel + '.html', path.join(rel, 'index.html'), ...(dest ? [dest, dest + '.html', path.join(dest, 'index.html')] : [])];
    const file = names.map(x => path.resolve(webRoot, x)).find(x => x.startsWith(webRoot + path.sep) && fs.existsSync(x) && fs.statSync(x).isFile());
    if (!file) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    if (req.method === 'HEAD') res.end(); else fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  base = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch({ headless: true, executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE });
  metadata.browserVersion = browser.version(); metadata.base = base;
});
after(async () => {
  fs.writeFileSync(path.join(artifacts, 'report.json'), JSON.stringify({ metadata, reports }, null, 2));
  await browser?.close();
  if (server?.listening) await new Promise(resolve => { server.close(resolve); server.closeIdleConnections?.(); });
});
const uid = '10000000-0000-4000-8000-000000000121', uidB = '10000000-0000-4000-8000-000000000122';
const id = (g, n) => g + '0000000-0000-4000-8000-' + String(n).padStart(12, '0');
const contents = Array.from({ length: 1030 }, (_, n) => ({ id: id('2', 12000+n), title_primary: '정렬 검증 작품 '+String(n).padStart(4,'0'), title_original:null, source_api:'kitsu', source_id:String(12000+n), content_type:n===3?'movie':'anime', poster_url:null, air_year:2025, air_date:'2025-01-01', end_date:'2025-12-01', has_seasons:n!==3, crew:[], cast:[], content_genres:[] }));
Object.assign(contents[0],{air_year:2030,air_date:'2030-12-01'});
Object.assign(contents[10],{air_year:1980,air_date:'1980-01-01'});
Object.assign(contents[1029],{air_year:2000,air_date:'2000-01-01'});
contents[1].title_primary='정렬 검증 작품 무시간 비교 valid'; contents[3].title_primary='정렬 검증 작품 무시간 비교 movie'; contents[6].title_primary='정렬 검증 작품 무시간 비교 invalid'; contents[7].title_primary='정렬 검증 작품 무시간 비교 manual'; contents[9].title_primary='정렬 검증 작품 무시간 비교 unset';
contents[2].title_primary='정렬 검증 작품 동률 Z'; contents[4].title_primary='정렬 검증 작품 동률 A';
const seasons=contents.filter(c=>c.content_type!=='movie').flatMap(c=>[1,...(c.id===contents[0].id?[2]:[])].map(n=>({id:id('4',Number(c.id.slice(-12))*10+n),content_id:c.id,season_number:n,episode_count:10,title:'시즌 '+n,air_year:2025,episodes_synced_at:'2026-11-27T12:00:00Z',published_episode_numbers:Array.from({length:10},(_,i)=>i+1)})));
const episodes=seasons.flatMap(s=>Array.from({length:10},(_,i)=>({id:id('5',Number(s.id.slice(-12))*100+i+1),content_id:s.content_id,season_id:s.id,episode_number:i+1,title:'합성 회차 '+(i+1),duration_seconds:3600,air_date:'2025-01-01',seasons:{season_number:s.season_number}})));
function episode(c,s,n){return episodes.find(e=>e.content_id===c.id&&e.seasons.season_number===s&&e.episode_number===n);}
function library(c,owner=uid,scope=null,extra={}){return{id:id('3',Number(c.id.slice(-12))*10+(scope||0)+(owner===uidB?1000000:0)),user_id:owner,content_id:c.id,contents:c,season_number:scope,status:'watching',status_flags:['watching'],watch_count:1,first_watched_at:null,last_watched_at:'2099-12-31',manual_watched_season_number:null,manual_watched_episode_number:null,manual_progress_updated_at:null,updated_at:'2026-01-01T00:00:00Z',added_at:'2026-01-01',...extra};}
const libraryRows=contents.map(c=>library(c));
libraryRows.push(library(contents[0],uid,1),library(contents[0],uid,2));
Object.assign(libraryRows[8],{status:'completed',status_flags:['completed']});
Object.assign(libraryRows[7],{manual_watched_season_number:1,manual_watched_episode_number:9,manual_progress_updated_at:'2099-12-31T00:00:00Z'});
libraryRows.push(library(contents[0],uidB),library(contents[1],uidB));
const progress=(c,s,n,at,owner=uid,serial=n)=>{const e=episode(c,s,n);return{id:id('6',Number(c.id.slice(-12))*100+serial+(owner===uidB?10000000:0)),user_id:owner,content_id:c.id,episode_id:e.id,watched_at:at,episodes:{season_id:e.season_id,episode_number:n}};};
const progressRows=[progress(contents[0],1,2,'2026-11-24T12:00:00Z'),progress(contents[0],2,9,'2026-11-20T12:00:00Z',uid,29),progress(contents[1],1,3,'2026-11-26T12:00:00Z'),progress(contents[2],1,4,'2026-11-25T12:00:00.123456Z'),progress(contents[4],1,7,'2026-11-25T12:00:00.123456Z'),{id:id('6',999991),user_id:uid,content_id:contents[5].id,episode_id:id('5',999991),watched_at:'2026-11-27T12:00:00Z',episodes:null},progress(contents[6],1,4,'not-a-timestamp'),progress(contents[8],1,2,'2026-11-23T12:00:00Z'),progress(contents[1029],1,8,'2026-11-29T12:00:00Z'),progress(contents[0],1,5,'2026-11-30T12:00:00Z',uidB)];
const rawDisplayTitle=row=>row.contents.title_primary+(row.season_number==null?'':' 시즌 '+row.season_number+' · 시즌 '+row.season_number);
const detailLabel=row=>row.contents.title_primary+(row.season_number==null?'':' 시즌 '+row.season_number)+' 상세 보기';
const button=(p,name)=>p.getByRole('button',{name,exact:true});
async function settle(p){await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));}
const session=which=>({access_token:which==='B'?'synthetic-only-b':'synthetic-only',refresh_token:'synthetic-refresh',expires_at:Math.floor(Date.now()/1000)+7200,token_type:'bearer',user:{id:which==='B'?uidB:uid,email:'recentwatch-'+which+'@example.invalid',aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{}}});
async function fixture(profile, result) {
  const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height }, isMobile: profile.mobile, hasTouch: profile.mobile, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const f = { context, profile, result, rows: structuredClone(libraryRows), progress: structuredClone(progressRows), reads: [], writes: [], blocked: [], errors: [], pageErrors: [], hydration: [], phase: 'setup', held: [] };
  let holdNext = false, gateResolve; let gate;
  await context.addInitScript(initial => { const chosen = localStorage.getItem('qa112-auth') || JSON.stringify(initial); localStorage.setItem('qa112-auth', chosen); localStorage.setItem('sb-fixture-auth-token', chosen); }, session('A'));
  await context.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url()), method = request.method();
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { f.blocked.push({ phase: f.phase, origin: url.origin, path: url.pathname }); return route.abort(); }
    const headers = { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,HEAD,POST,OPTIONS' };
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const actor = request.headers().authorization === 'Bearer synthetic-only-b' ? 'B' : request.headers().authorization === 'Bearer synthetic-only' ? 'A' : 'anon';
    const owner = actor === 'B' ? uidB : uid;
    const entry = { phase: f.phase, actor, path: url.pathname, method, query: Object.fromEntries(url.searchParams), at: Date.now() }; f.reads.push(entry);
    const eq = k => url.searchParams.get(k)?.startsWith('eq.') ? url.searchParams.get(k).slice(3) : null;
    const inIds = k => { const value = url.searchParams.get(k); return value?.startsWith('in.(') ? value.slice(4, -1).split(',').map(x => x.replace(/^"|"$/g, '')) : null; };
    const filtered = rows => rows.filter(row => ['id', 'content_id', 'season_id', 'episode_id', 'user_id'].every(k => (!eq(k) || row[k] === eq(k)) && (!inIds(k) || inIds(k).includes(row[k]))));
    const paged = rows => { const ordered=[...rows].sort((a,b)=>{for(const rule of (url.searchParams.get('order')||'').split(',')){const [key,direction]=rule.split('.');if(!key)continue;const aa=a[key]??'',bb=b[key]??'';const cmp=String(aa).localeCompare(String(bb));if(cmp)return direction==='desc'?-cmp:cmp;}return 0;});const start=Number(url.searchParams.get('offset')||0),size=Number(url.searchParams.get('limit')||1000);return ordered.slice(start,start+size); };
    const shape = rows => (request.headers().accept || '').includes('pgrst.object') ? rows[0] || null : rows;
    try {
      let data;
      if (url.pathname.endsWith('/functions/v1/get-content-detail')) {
        assert.equal(method, 'POST'); const input = request.postDataJSON(); const c = contents.find(c => c.source_id === String(input.external_id)); assert.ok(c);
        data = { content: { ...c, cast: [], crew: [], content_id: c.id }, seasons: seasons.filter(s => s.content_id === c.id), from_db: true };
      } else if (url.pathname.endsWith('/functions/v1/get-watch-providers')) { assert.equal(method, 'POST'); data = { lookup_version: 2, provider_scope: null, requested_season_number: null, region: 'KR', providers: {}, link: null }; }
      else {
        if (!['GET', 'HEAD'].includes(method)) { f.writes.push(entry); throw new Error('Unexpected fixture mutation ' + url.pathname); }
        if (url.pathname.endsWith('/auth/v1/user')) data = session(actor).user;
        else if (url.pathname.endsWith('/profiles')) data = shape([{ id: owner, search_filters: {}, subscribed_ott_ids: [] }]);
        else if (url.pathname.endsWith('/user_library_items')) { assert.notEqual(actor, 'anon'); data = shape(paged(filtered(f.rows.filter(r => r.user_id === owner)))); entry.responseCount=Array.isArray(data)?data.length:(data?1:0);entry.containsLaterPageNewest=Array.isArray(data)&&data.some(r=>r.content_id===contents[1029].id); }
        else if (url.pathname.endsWith('/reviews')) data=shape(paged(filtered(f.reviews||[])));
        else if (url.pathname.endsWith('/contents')) data = shape(paged(filtered(contents)));
        else if (url.pathname.endsWith('/seasons')) data = shape(paged(filtered(seasons)));
        else if (url.pathname.endsWith('/episodes')) data = shape(paged(filtered(episodes)));
        else if (url.pathname.endsWith('/user_episode_progress')) {
          assert.notEqual(actor, 'anon'); data = shape(paged(filtered(f.progress.filter(r => r.user_id === owner))));
          // Honor the raw projection: old services do not receive watched_at accidentally.
          if (!url.searchParams.get('select')?.split(',').some(x => x === 'watched_at' || x === '*')) data = Array.isArray(data) ? data.map(({ watched_at, ...row }) => row) : data;
          if (holdNext && actor === 'A') { holdNext = false; entry.held = true; gateResolve(entry); await new Promise(resolve => f.held.push(resolve)); entry.released = true; }
        } else data = shape([]);
      }
      return route.fulfill({ status: 200, headers, body: JSON.stringify(data) });
    } catch (e) { f.errors.push({ phase: f.phase, path: url.pathname, message: e.message }); return route.abort().catch(() => {}); }
  });
  f.page = await context.newPage(); f.page.setDefaultTimeout(10000);
  f.page.on('pageerror', e => f.pageErrors.push(e.message));
  f.page.on('console', m => { if (/hydrat|server rendered|#418/i.test(m.text())) f.hydration.push(m.text()); });
  f.switchAccount = async which => f.page.evaluate(value => { localStorage.setItem('qa112-auth', JSON.stringify(value)); localStorage.setItem('sb-fixture-auth-token', JSON.stringify(value)); const bc = new BroadcastChannel('sb-fixture-auth-token'); bc.postMessage({ event: 'SIGNED_IN', session: value }); bc.close(); }, session(which));
  f.holdNextProgress = () => { holdNext = true; gate = new Promise(resolve => { gateResolve = resolve; }); };
  f.waitForHold = () => gate;
  f.release = () => { for (const resolve of f.held.splice(0)) resolve(); };
  f.close = async () => { f.release(); await context.close(); };
  return f;
}
function journey(name, profile, run) {
  test('recentwatched112 ' + name + ' ' + profile.width, { timeout: 150000 }, async () => {
    const result = { name, ...profile, passed: false }; let f;
    try { f = await fixture(profile, result); await run(f, result); assert.deepEqual(f.errors, []); assert.deepEqual(f.writes, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); result.passed = true; }
    catch (e) { result.failure = { phase: f?.phase, message: e.message, url: f?.page.url(), body: (await f?.page.locator('body').innerText().catch(() => ''))?.slice(0, 2500) }; throw e; }
    finally { if (f) Object.assign(result, { requests: f.reads, writes: f.writes, blocked: f.blocked, fixtureErrors: f.errors, pageErrors: f.pageErrors, hydration: f.hydration, projectionIncludesWatchedAt: f.reads.filter(x => x.path.endsWith('/user_episode_progress')).map(x => x.query.select?.split(',').includes('watched_at')) }); reports.push(result); fs.writeFileSync(path.join(artifacts, 'report.json'), JSON.stringify({ metadata, reports }, null, 2)); await f?.close(); }
  });
}

const rowFor=(n,scope=null,owner=uid)=>libraryRows.find(r=>r.content_id===contents[n].id&&r.season_number===scope&&r.user_id===owner);
const sortNames={latest:'최신순',oldest:'오래된순',recently_watched:'최근 시청순'};
const filterButton=p=>p.getByRole('button',{name:/필터(?: \d+)?$/});
async function click(locator,keyboard=false){await locator.scrollIntoViewIfNeeded();if(keyboard)await locator.press('Enter');else await locator.click();}
async function visibleRows(f){
  const rows=f.rows.filter(r=>r.user_id===(f.owner||uid)).map(r=>({id:r.id,cid:r.content_id,title:rawDisplayTitle(r),label:detailLabel(r)}));
  return f.page.evaluate(known=>{
    const byTitle=new Map(known.map(r=>[r.title,r])),byLabel=new Map(known.map(r=>[r.label,r]));const hits=[];
    for(const el of document.querySelectorAll('[role="button"]')){
      if(el.closest('[aria-hidden="true"]'))continue;
      const item=byLabel.get(el.getAttribute('aria-label'))||byTitle.get(el.innerText?.split('\n')[0]?.trim());if(!item)continue;
      const r=el.getBoundingClientRect();let host=el.parentElement;
      while(host&&!(host.clientHeight>80&&/auto|scroll/.test(getComputedStyle(host).overflowY)))host=host.parentElement;
      const v=host?.getBoundingClientRect()||{top:0,bottom:innerHeight,left:0,right:innerWidth};
      const top=Math.max(0,v.top,r.top),bottom=Math.min(innerHeight,v.bottom,r.bottom),left=Math.max(0,v.left,r.left),right=Math.min(innerWidth,v.right,r.right);
      if(bottom-top<3||right-left<20)continue;const hit=document.elementFromPoint((left+right)/2,(top+bottom)/2);if(hit!==el&&!el.contains(hit))continue;
      hits.push({...item,top:r.top,left:r.left,visibleHeight:bottom-top,hostTop:v.top,scrollTop:host?.scrollTop||0});
    }
    hits.sort((a,b)=>a.top-b.top||a.left-b.left);const seen=new Set();return hits.filter(r=>!seen.has(r.id)&&seen.add(r.id));
  },rows);
}
async function expectTop(f,expected,label){
  let latest,previous='',stable=0;
  for(let i=0;i<120;i++){
    await settle(f.page);latest=await visibleRows(f);const signature=JSON.stringify(latest.slice(0,expected.length).map(r=>r.id));
    stable=signature===previous?stable+1:0;previous=signature;
    if(stable>=3&&expected.every((r,j)=>latest[j]?.id===r.id)){
      (f.result.orderObservations??=[]).push({phase:f.phase,label,expected:expected.map(r=>r.id),actual:latest.slice(0,expected.length),url:f.page.url()});return latest;
    }
  }
  assert.deepEqual(latest?.slice(0,expected.length).map(r=>r.id),expected.map(r=>r.id),'Actual visible first cards: '+label);
}
async function openLibrary(f,view='gallery',sort='latest'){
  f.phase='initial-'+view;const url=new URL('/library',base);url.searchParams.set('view',view);url.searchParams.set('status','all');url.searchParams.set('sort',sort);
  assert.equal((await f.page.goto(url.href)).status(),200);await f.page.getByRole('textbox',{name:'라이브러리 검색',exact:true}).waitFor();
  await expectTop(f,[sort==='recently_watched'?rowFor(1029):sort==='oldest'?rowFor(10):rowFor(0)],'initial full list');
}
async function openFilters(f){
  const p=f.page;
  if(f.profile.width<=767){await click(filterButton(p));const panel=p.getByRole('dialog',{name:'라이브러리 필터',exact:true});await panel.waitFor();return panel;}
  if(!(await p.getByText('상세 필터',{exact:true}).isVisible().catch(()=>false)))await click(filterButton(p));return p;
}
async function option(panel,name){
  // Mobile chips have explicit names; desktop icon-free sort text is exact.
  return panel.getByRole('button',{name,exact:true});
}
async function selectSort(f,value,{cancelFirst=false}={}){
  const p=f.page,name=sortNames[value];f.phase='select-sort-'+value;let panel=await openFilters(f);let chip=await option(panel,name);await chip.waitFor();await chip.scrollIntoViewIfNeeded();
  const rect=await chip.evaluate(el=>{const r=el.getBoundingClientRect();return{left:r.left,right:r.right,width:r.width,height:r.height,viewport:innerWidth,documentOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth)};});
  (f.result.sortControlGeometry??=[]).push({value,...rect});
  assert.ok(rect.width>=44&&rect.height>=44,'Sort control has at least44px target');assert.ok(rect.left>=-1&&rect.right<=rect.viewport+1);assert.equal(rect.documentOverflow,0);
  if(f.profile.width<=767&&cancelFirst){
    const before=p.url();await click(chip);assert.equal(await chip.getAttribute('aria-pressed'),'true');assert.equal(p.url(),before,'Draft selection does not change URL before apply');
    await click(button(panel,'필터 닫기'));await panel.waitFor({state:'hidden'});assert.equal(p.url(),before,'Cancel keeps the previous sort');await expectTop(f,[rowFor(0)],'mobile cancelled recent sort');
    panel=await openFilters(f);assert.equal(await button(panel,sortNames.latest).getAttribute('aria-pressed'),'true','Reopened draft reflects committed latest');chip=await option(panel,name);
  }
  await click(chip,f.profile.width===320);
  if(f.profile.width<=767){await click(button(panel,'적용'),f.profile.width===320);await panel.waitFor({state:'hidden'});}
  await p.waitForURL(url=>url.searchParams.get('sort')===value);
}
async function search(f,text){await f.page.getByRole('textbox',{name:'라이브러리 검색',exact:true}).fill(text);await f.page.waitForURL(url=>(url.searchParams.get('q')||'')===text);await settle(f.page);}
async function switchView(f,view){
  const mobile=f.profile.width<=767,label=view==='detail'?(mobile?'자세히 보기':'자세히'):(mobile?'갤러리 보기':'갤러리');
  const control=mobile?button(f.page,label):f.page.getByRole('button').filter({has:f.page.getByText(label,{exact:true})});await click(control);await f.page.waitForURL(url=>url.searchParams.get('view')===view);
}
async function selectStatus(f,value){
  const name=value==='completed'?'완료':'전체';f.phase='status-'+value;
  if(f.profile.width<=767){const panel=await openFilters(f),section=panel.getByText('시청 상태',{exact:true}).locator('..');await click(button(section,name));await click(button(panel,'적용'));await panel.waitFor({state:'hidden'});}
  else await click(f.page.getByRole('button',{name,exact:true}).first());
  await f.page.waitForURL(url=>url.searchParams.get('status')===value);assert.equal(new URL(f.page.url()).searchParams.get('sort'),'recently_watched');
}
async function selectType(f,value){
  const name=value==='movie'?'영화':'애니';f.phase='type-'+value;
  if(f.profile.width<=767){const panel=await openFilters(f),section=panel.getByText('작품 유형',{exact:true}).locator('..');await click(button(section,name));await click(button(panel,'적용'));await panel.waitFor({state:'hidden'});}
  else await click(button(f.page,name));
  await f.page.waitForURL(url=>url.searchParams.get('libraryType')===value);assert.equal(new URL(f.page.url()).searchParams.get('sort'),'recently_watched');
}
const progressBatches=f=>f.reads.filter(r=>r.path.endsWith('/user_episode_progress')&&r.query.content_id?.startsWith('in.('));
function assertFullRead(f,result){
  const library=f.reads.filter(r=>r.path.endsWith('/user_library_items')&&r.actor==='A');
  assert.equal(library.length,2);assert.equal(library[0].responseCount,1000);assert.equal(library[1].responseCount,32);assert.equal(library[0].containsLaterPageNewest,false);assert.equal(library[1].containsLaterPageNewest,true);
  assert.deepEqual(library.map(r=>Number(r.query.offset||0)),[0,1000]);
  const batches=progressBatches(f);assert.equal(batches.length,11);assert.ok(batches.every(r=>r.query.select.split(',').includes('watched_at')));
  const allProgressGets=f.reads.filter(r=>r.path.endsWith('/user_episode_progress')&&r.method==='GET');assert.equal(allProgressGets.length,batches.length,'No additional per-card progress query');
  const returnedIds=batches.flatMap(r=>r.query.content_id.slice(4,-1).split(',').map(x=>x.replace(/^"|"$/g,'')));const expectedIds=[...new Set(f.rows.filter(r=>r.user_id===uid).map(r=>r.content_id))];assert.equal(returnedIds.length,1030);assert.equal(new Set(returnedIds).size,1030);assert.deepEqual([...new Set(returnedIds)].sort(),expectedIds.sort(),'Batch ID union covers every content exactly once');
  result.fullReadProof={userLibraryPages:library.map(r=>({offset:r.query.offset||'0',count:r.responseCount,containsNewest:r.containsLaterPageNewest})),uniqueContentIds:new Set(returnedIds).size,batchIdMissingOrDuplicate:0,nonBatchProgressGets:allProgressGets.length-batches.length,progressBatchCount:batches.length,batchSizes:batches.map(r=>r.query.content_id.slice(4,-1).split(',').length),newestRawPage:2};
}
for(const profile of profiles)journey('filters full-list recent order',profile,async(f,result)=>{
  await openLibrary(f);assertFullRead(f,result);const before=progressBatches(f).length;
  await selectSort(f,'recently_watched',{cancelFirst:profile.width<=767});await expectTop(f,[rowFor(1029),rowFor(5)],'recent date from later server page and unknown episode with valid time');
  await search(f,'0005');await expectTop(f,[rowFor(5)],'unknown episode still sorted using its valid event time');assert.equal(await f.page.locator('[aria-label^="마지막 시청: "]').count(),0,'Do not invent episode label for unknown join');
  await search(f,'동률');await expectTop(f,[rowFor(2),rowFor(4)],'equal timestamp uses ID, not reverse title order');
  await search(f,'무시간 비교');await expectTop(f,[rowFor(1)],'real event precedes manual/date-only/invalid/unwatched entries');
  await search(f,'');await switchView(f,'detail');await expectTop(f,[rowFor(1029)],'detail preserves recent order');await switchView(f,'gallery');await expectTop(f,[rowFor(1029)],'gallery preserves recent order');
  await selectStatus(f,'completed');await expectTop(f,[rowFor(8)],'completed filter');await selectStatus(f,'all');await selectType(f,'movie');await expectTop(f,[rowFor(3)],'movie filter with no invented time');await selectType(f,'anime');await expectTop(f,[rowFor(1029)],'anime filter');
  assert.equal(progressBatches(f).length,before,'All local sort/search/status/type/view changes reuse the same batch query');
  assert.equal(f.reads.filter(r=>r.path.endsWith('/user_episode_progress')&&r.method==='GET').length,before,'No extra per-card eq query is hidden by the batch-only counter');result.nonBatchProgressGets=0;
  await selectSort(f,'oldest');await expectTop(f,[rowFor(10)],'oldest remains air date');await selectSort(f,'latest');await expectTop(f,[rowFor(0)],'latest remains air date');
});
async function openCard(f,row){const text=f.page.getByText(rawDisplayTitle(row),{exact:true}).filter({visible:true}).first();await text.waitFor();const control=text.locator('xpath=ancestor::*[@role="button"][1]');await click(control);await f.page.waitForURL(url=>url.pathname==='/content/'+row.content_id);await button(f.page,'뒤로').waitFor();}
journey('recent route history reload and changed-search scope',profiles[1],async(f,result)=>{
  await openLibrary(f);await selectSort(f,'recently_watched');await expectTop(f,[rowFor(1029)],'recent before detail');await openCard(f,rowFor(1029));
  f.phase='actual-browser-back';await f.page.goBack();await f.page.waitForURL(url=>url.pathname==='/library');assert.equal(new URL(f.page.url()).searchParams.get('sort'),'recently_watched');await expectTop(f,[rowFor(1029)],'actual browser Back');
  f.phase='actual-browser-forward-detail-reload';await f.page.goForward();await f.page.waitForURL(url=>url.pathname==='/content/'+contents[1029].id);await f.page.reload();await button(f.page,'뒤로').waitFor();
  f.phase='header-back-after-reload';await click(button(f.page,'뒤로'));await f.page.waitForURL(url=>url.pathname==='/library');assert.equal(new URL(f.page.url()).searchParams.get('sort'),'recently_watched');await expectTop(f,[rowFor(1029)],'header Back after Forward and detail reload');
  f.phase='change-sort-during-search';await search(f,'동률');await selectSort(f,'oldest');await search(f,'');await expectTop(f,[rowFor(10)],'old recent-search origin cannot override new oldest scope');assert.equal(new URL(f.page.url()).searchParams.get('sort'),'oldest');
  result.scope='URL, order and actual user entry; no deep-list pixel/focus restoration is inferred';
});
journey('metadata review refresh versus actual event refresh',profiles[3],async(f,result)=>{
  await openLibrary(f);await selectSort(f,'recently_watched');await expectTop(f,[rowFor(1029)],'initial recent');
  f.rows.find(r=>r.id===rowFor(300).id).updated_at='2099-12-31T23:00:00Z';f.rows.find(r=>r.id===rowFor(300).id).last_watched_at='2099-12-31';f.reviews=[{id:id('7',120300),content_id:contents[300].id,rating:10,one_line_review:'합성 리뷰 수정',updated_at:'2099-12-31T23:00:00Z'}];
  f.phase='metadata-only-refresh';await f.page.reload();await expectTop(f,[rowFor(1029)],'updated_at/review/manual watch date do not become viewing event');assert.equal(new URL(f.page.url()).searchParams.get('sort'),'recently_watched');
  f.progress.push(progress(contents[0],1,6,'2026-11-30T23:00:00Z',uid,66));f.phase='new-raw-event-refresh';await f.page.reload();await expectTop(f,[rowFor(0),rowFor(0,1)],'new actual event changes recent order and remains season scoped');
  result.eventSource='Changed synthetic raw user_episode_progress.watched_at; browser reload; no app/backend mutation was issued';
});
journey('SDK account switch ignores late former owner sort data',profiles[1],async(f,result)=>{
  await openLibrary(f);await selectSort(f,'recently_watched');await expectTop(f,[rowFor(1029)],'A recent');f.holdNextProgress();f.phase='A-reload-held-batch';const reload=f.page.reload({waitUntil:'domcontentloaded'});await f.waitForHold();await reload;
  f.phase='SDK-B-signin';const b=f.page.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/user_episode_progress')&&r.request().headers().authorization==='Bearer synthetic-only-b');await f.switchAccount('B');f.owner=uidB;await b;await expectTop(f,[rowFor(0,null,uidB)],'B own event');
  const late=f.page.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/user_episode_progress')&&r.request().headers().authorization==='Bearer synthetic-only');f.release();await late;for(let i=0;i<12;i++)await settle(f.page);await expectTop(f,[rowFor(0,null,uidB)],'B after delayed A response');
  assert.equal(await f.page.getByText(contents[1029].title_primary,{exact:true}).count(),0,'No previous owner later-page item');result.actualBProgressReads=f.reads.filter(r=>r.actor==='B'&&r.path.endsWith('/user_episode_progress')).length;assert.ok(result.actualBProgressReads>0);
});
