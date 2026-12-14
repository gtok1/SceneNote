/* global __dirname, __filename */
// Isolated ordinary detail library-add UI journeys: synthetic API, headless, loopback port 0 only.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), http = require("node:http"), crypto = require("node:crypto");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const mode = process.env.SCENENOTE_LIBRARYADD_MODE || "baseline";
assert.ok(["baseline", "candidate"].includes(mode));
if(mode==="candidate")assert.ok(process.env.SCENENOTE_UI_SOURCE_MANIFEST,"Candidate mode requires SCENENOTE_UI_SOURCE_MANIFEST");
assert.ok(process.env.SCENENOTE_UI_WEB_ROOT && process.env.SCENENOTE_UI_ARTIFACTS);
const webRoot=path.resolve(process.env.SCENENOTE_UI_WEB_ROOT),artifacts=path.resolve(process.env.SCENENOTE_UI_ARTIFACTS),api="https://fixture.invalid";
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(fn,message,timeout=10000){const end=Date.now()+timeout;while(Date.now()<end){if(await fn())return;await pause(25);}throw new Error(message);}
const visible=locator=>locator.filter({visible:true});
const button=(page,name)=>visible(page.getByRole("button",{name,exact:true}));
async function settle(page){await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));}
const widths=process.env.SCENENOTE_LIBRARYADD_WIDTHS?.split(",").map(Number)||(mode==="baseline"?[390]:[320,390,1440]);
const reports=[];let server,browser,base,provenanceBefore;
const sha=file=>crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
function assets(){const out={};const walk=dir=>{for(const item of fs.readdirSync(dir,{withFileTypes:true})){const file=path.join(dir,item.name);if(item.isDirectory())walk(file);else if(/\.(html|js|css)$/.test(item.name))out[path.relative(webRoot,file)]=sha(file);}};walk(webRoot);return out;}
function provenance(){const root=path.resolve(__dirname,"../.."),manifest=JSON.parse(fs.readFileSync(path.resolve(process.env.SCENENOTE_UI_SOURCE_MANIFEST),"utf8"));for(const [file,expected] of Object.entries(manifest))assert.equal(sha(path.join(root,file)),expected,"Frozen candidate source changed: "+file);return{webRoot,qaSHA256:sha(__filename),sourceCount:Object.keys(manifest).length,sourceManifest:manifest,assets:assets()};}
before(async()=>{
 assert.ok(fs.existsSync(path.join(webRoot,"index.html")));fs.mkdirSync(artifacts,{recursive:true});if(mode==="candidate"){provenanceBefore=provenance();fs.writeFileSync(path.join(artifacts,"provenance-before.json"),JSON.stringify(provenanceBefore,null,2));}
 const mime={".html":"text/html; charset=utf-8",".js":"text/javascript",".css":"text/css",".json":"application/json",".ttf":"font/ttf",".woff":"font/woff",".woff2":"font/woff2",".svg":"image/svg+xml",".png":"image/png",".ico":"image/x-icon"};
 server=http.createServer((req,res)=>{if(!["GET","HEAD"].includes(req.method))return res.writeHead(405).end();let relative;try{relative=decodeURIComponent(new URL(req.url,base).pathname).replace(/^\/+/,"");}catch{return res.writeHead(400).end();}const dynamic=relative.replace(/^(content|pins|people)\/[^/]+/,"$1/[id]");const file=[relative,relative+".html",path.join(relative,"index.html"),dynamic+".html"].map(s=>path.resolve(webRoot,s)).find(s=>s.startsWith(webRoot+path.sep)&&fs.existsSync(s)&&fs.statSync(s).isFile());if(!file)return res.writeHead(404).end();res.writeHead(200,{"content-type":mime[path.extname(file)]||"application/octet-stream","cache-control":"no-store"});if(req.method==="HEAD")res.end();else fs.createReadStream(file).pipe(res);});
 await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(0,"127.0.0.1",resolve);});base="http://127.0.0.1:"+server.address().port;
 browser=await chromium.launch({headless:true,...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE?{executablePath:process.env.SCENENOTE_CHROMIUM_EXECUTABLE}:{})});
});
after(async()=>{fs.mkdirSync(artifacts,{recursive:true});fs.writeFileSync(path.join(artifacts,mode+"-summary.json"),JSON.stringify({mode,webRoot,qaSHA256:crypto.createHash("sha256").update(fs.readFileSync(__filename)).digest("hex"),reports},null,2));await browser?.close();if(server?.listening)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});if(mode==="candidate"){const after=provenance();fs.writeFileSync(path.join(artifacts,"provenance-after.json"),JSON.stringify(after,null,2));assert.deepEqual(after,provenanceBefore,"Source/QA/assets changed during QA");}fs.writeFileSync(path.join(artifacts,"cleanup.json"),JSON.stringify({ownBrowserClosed:true,ownServerClosed:!server?.listening}));});


const uuid=n=>`14600000-0000-4000-8000-${String(n).padStart(12,"0")}`,uid=uuid(1),actorId="993146001";
const user={id:uid,email:"libraryadd146@example.invalid",role:"authenticated",aud:"authenticated",app_metadata:{},user_metadata:{}};
const userB={...user,id:uuid(2),email:"libraryadd146-b@example.invalid"};
const session=actor=>({access_token:actor.id===uid?"synthetic-libraryadd146-a":"synthetic-libraryadd146-b",refresh_token:"synthetic-refresh",token_type:"bearer",expires_at:Math.floor(Date.now()/1000)+7200,user:actor});
const cast=[{id:Number(actorId),name:"R146 합성 배우",character:"합성 주연",profile_path:null,profile_url:null}];
const works=[0,1].map(i=>({content_id:uuid(10+i),external_source:"tmdb",external_id:String(993146010+i),content_type:"movie",title_primary:`R146-${i===0?"A":"B"} 합성 영화의 긴 한국어 작품 이름`,title_original:`Synthetic Library Add ${i===0?"A":"B"}`,poster_url:null,overview:"격리된 합성 영화입니다.",air_year:2026,air_date:"2026-11-01",end_date:"2026-11-01",episode_count:null,has_seasons:false,origin_country:["KR"],genres:["Drama"],cast,crew:[]}));
const series={...works[0],content_id:uuid(12),external_id:"993146012",content_type:"kdrama",title_primary:"R146 선택 시즌 합성 드라마",title_original:"Synthetic Selected Season",has_seasons:true,episode_count:24,air_date:"2026-01-01",end_date:null};
const allWorks=[...works,series];
const seasonRows=[1,2].map(number=>({id:uuid(20+number),content_id:series.content_id,season_number:number,title:"합성 시즌 "+number,episode_count:12,air_year:2026,episodes_synced_at:"2026-11-28T00:00:00Z",published_episode_numbers:Array.from({length:12},(_,i)=>i+1)}));
assert.equal(new Set(allWorks.map(work=>work.content_id)).size,allWorks.length);assert.equal(new Set(allWorks.map(work=>work.external_source+":"+work.external_id)).size,allWorks.length);assert.equal(new Set(seasonRows.map(row=>row.id)).size,2);
const rawContent=work=>({id:work.content_id,source_api:work.external_source,source_id:work.external_id,...work,content_genres:[]});
const libraryRow=(work,status,owner=uid,season=null)=>({id:uuid(100+allWorks.indexOf(work)+(owner===uid?0:10)+(season===null?0:season*100)),user_id:owner,content_id:work.content_id,status,status_flags:[status],watch_count:status==="completed"?1:0,season_number:season,first_watched_at:null,last_watched_at:null,manual_watched_season_number:null,manual_watched_episode_number:null,manual_progress_updated_at:null,added_at:"2026-11-28T00:00:00Z",updated_at:"2026-11-28T00:00:00Z",contents:rawContent(work)});
function matchFilter(value,filter){if(!filter)return true;if(filter.startsWith("eq."))return value===filter.slice(3);if(filter.startsWith("in.(")&&filter.endsWith(")"))return filter.slice(4,-1).split(",").map(x=>x.replace(/^"|"$/g,"")).includes(value);throw new Error("Unexpected identity filter");}
async function fixture(report,options={}){
 const context=await browser.newContext({viewport:report.viewport,isMobile:report.viewport.width<500,hasTouch:report.viewport.width<500,reducedMotion:"reduce",serviceWorkers:"block"});await context.addInitScript(value=>{const key="qa146-selected-auth";if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(value));localStorage.setItem("sb-fixture-auth-token",localStorage.getItem(key));},session(user));
 const requests=[],addCalls=[],blocked=[],fixtureErrors=[],pageErrors=[],hydration=[],cancellations=[],gates=[];let rows=structuredClone(options.rows||[]),phase="setup",libraryError=Boolean(options.libraryError),libraryHold=Boolean(options.libraryHold),closing=false;const catalog=options.includeSeries?allWorks:works;const heldAdds=new Set(options.heldAdds||[]),addFailures=new Map(Object.entries(options.addFailures||{}));
 const hold=(entry,id=entry.body?.external_id)=>new Promise(resolve=>{entry.held=true;const timer=setTimeout(()=>{fixtureErrors.push({phase,message:"Synthetic add response exceeded15s"});resolve();},15000);gates.push({id,release(){clearTimeout(timer);resolve();}});});
 await context.route("**/*",async route=>{
  const req=route.request(),url=new URL(req.url()),name=url.pathname,method=req.method();if(url.origin===base)return route.continue();if(url.origin!==api){blocked.push({origin:url.origin,name,method});return route.abort();}
  const headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"GET,HEAD,POST,OPTIONS","access-control-expose-headers":"content-range,retry-after","retry-after":"0","content-type":"application/json"};if(method==="OPTIONS")return route.fulfill({status:204,headers});
  const actor=req.headers().authorization==="Bearer synthetic-libraryadd146-a"?user:req.headers().authorization==="Bearer synthetic-libraryadd146-b"?userB:null,body=req.postData()?req.postDataJSON():undefined,entry={phase,name,method,query:url.search,body,actor:actor?.id??null,status:null,delivered:false};requests.push(entry);const single=(req.headers().accept||"").includes("pgrst.object"),shape=values=>single?values[0]??null:values,readOnly=()=>assert.ok(["GET","HEAD"].includes(method),"Unallowed user write "+method+" "+name);let data=[],status=200;
  try{
   assert.ok(actor,"Only fake A/B actors may enter");
   if(name.endsWith("/auth/v1/user")){readOnly();data=actor;}
   else if(name.endsWith("/profiles")){readOnly();if(url.searchParams.has("id"))assert.equal(url.searchParams.get("id"),"eq."+actor.id);data=shape([{id:actor.id,display_name:"합성 등록 사용자",search_filters:{},subscribed_otts:options.subscribedOtts162??[]}]);}
   else if(name.endsWith("/user_library_items")){readOnly();entry.kind="library-read";if(libraryHold)await hold(entry,"library");if(url.searchParams.has("user_id"))assert.equal(url.searchParams.get("user_id"),"eq."+actor.id);status=libraryError?503:200;const selected=rows.filter(row=>row.user_id===actor.id&&matchFilter(row.id,url.searchParams.get("id"))&&matchFilter(row.content_id,url.searchParams.get("content_id")));data=libraryError?{message:"합성 서재 조회 실패"}:shape(structuredClone(selected));entry.rowIds=status===200?selected.map(row=>row.id):null;}
   else if(name.endsWith("/contents")){readOnly();data=shape(catalog.map(work=>({...rawContent(work),...options.storedDetail})).filter(content=>matchFilter(content.id,url.searchParams.get("id"))));entry.kind="content-db-read";}
   else if(name.endsWith("/seasons")){readOnly();data=shape((options.includeSeries?seasonRows:[]).filter(row=>matchFilter(row.id,url.searchParams.get("id"))&&matchFilter(row.content_id,url.searchParams.get("content_id"))));}
   else if(["reviews","user_episode_progress","episodes","favorite_people","tags","timeline_pins","user_content_feedback","content_external_ids"].some(table=>name.endsWith("/"+table))){readOnly();data=single?null:[];if(method==="HEAD")headers["content-range"]="*/0";}
   else if(name.endsWith("/functions/v1/search-content")){assert.equal(method,"POST");assert.equal(typeof body.query,"string");entry.kind="search-read";data={results:catalog.map(work=>work===series?{...work,season_number:2}:work),sources:["tmdb"],failedSources:[],partial:false,cached:false,page:1,total:catalog.length,hasNextPage:false,query:body.query,normalizedQuery:body.query};}
   else if(name.endsWith("/functions/v1/search-person-content")){assert.equal(method,"POST");entry.kind="person-search-read";data={people:[],results:[],failedSources:[],query:body.query,total:0};}
   else if(name.endsWith("/functions/v1/get-content-detail")){assert.equal(method,"POST");entry.kind="external-detail-read";assert.equal(body.api_source,"tmdb");const work=catalog.find(work=>work.external_id===body.external_id);assert.ok(work);assert.equal(body.media_type,work.content_type==="movie"?"movie":"tv");if(options.detail161?.hold)await hold(entry,"detail");status=options.detail161?.status??200;data=status===503?{message:"합성 작품 상세 조회 실패"}:{content:{...work,...options.detail161?.content},seasons:work===series?seasonRows:[],from_db:true};entry.returnedContentId=work.content_id;}
   else if(name.endsWith("/functions/v1/get-person-detail")){assert.equal(method,"POST");assert.deepEqual(body,{source:"tmdb",external_id:actorId,category:"actor",force_refresh:body.force_refresh===true});entry.kind="person-detail-read";data={source:"tmdb",external_id:actorId,category:"actor",name:"R146 합성 배우",original_name:"Synthetic Actor146",native_name:null,profile_url:null,birthday:null,deathday:null,age:null,birthplace:null,biography:"합성 배우 소개",credits:works.map(work=>({external_source:work.external_source,external_id:work.external_id,title:work.title_primary,original_title:work.title_original,poster_url:null,content_type:"movie",air_year:2026,air_date:work.air_date,role:"합성 주연"}))};}
   else if(name.endsWith("/functions/v1/get-watch-providers")){assert.equal(method,"POST");entry.kind="providers-read";assert.equal(body.api_source,"tmdb");const providerWork=catalog.find(work=>work.external_id===body.external_id);assert.ok(providerWork);assert.equal(body.media_type,providerWork.content_type==="movie"?"movie":"tv");const fixture=options.providers162;
    if(fixture){entry.heldSince=Date.now();await hold(entry,body.force_refresh?"providers-refresh":"providers-initial");}
    data={lookup_version:2,requested_season_number:body.season_number??null,provider_scope:fixture&&body.season_number!=null?"season":null,external_source:body.api_source,external_id:body.external_id,region:"KR",providers:{flatrate:fixture?.flatrate??[],free:[],rent:[],buy:[]},link:null,updated_at:"2026-11-28"};}
   else if(name.endsWith("/functions/v1/add-to-library")){assert.equal(method,"POST");assert.equal(body.api_source,"tmdb");assert.ok(Object.keys(body).every(key=>["api_source","external_id","media_type","watch_status","watch_statuses","season_number"].includes(key)));assert.ok(["wishlist","watching","completed"].includes(body.watch_status));assert.deepEqual(body.watch_statuses,[body.watch_status]);const work=catalog.find(work=>work.external_id===body.external_id);assert.ok(work);assert.equal(body.media_type,work.content_type==="movie"?"movie":"tv");if(work.content_type==="movie")assert.equal(Object.hasOwn(body,"season_number"),false);else if(Object.hasOwn(body,"season_number"))assert.ok([1,2].includes(body.season_number));entry.kind="mock-library-add";addCalls.push(entry);const failures=addFailures.get(body.external_id)||0;if(failures){addFailures.set(body.external_id,failures-1);status=503;data={error:"SYNTHETIC_ADD_FAILURE",message:"합성 내 목록 추가 실패"};}else{let row=rows.find(row=>row.user_id===actor.id&&row.content_id===work.content_id&&row.season_number===(body.season_number??null));const existed=Boolean(row);if(!row){row=libraryRow(work,body.watch_status,actor.id,body.season_number??null);rows.push(row);}status=existed?200:201;data={library_item_id:row.id,content_id:row.content_id,status:row.status,statuses:row.status_flags,...(existed?{already_exists:true}:{watch_count:row.watch_count})};entry.mockPersistedRow=structuredClone(row);entry.response=structuredClone(data);}entry.status=status;if(heldAdds.has(body.external_id))await hold(entry);}
   else if(name.endsWith("/functions/v1/personalized-recommendations")){assert.equal(method,"POST");assert.equal(body.action,"recommend");entry.kind="recommendation-read";data={discovery_mode:"latest",items:[],next_cursor:null,has_more:false,is_exhausted:true,scan_budget_reached:false,providers_blocked:false,broadened:false,profile_mode:"cold_start",partial:false,filter_limited:false,failed_sources:[],warnings:[],taste_fill_count:0,applied_filters:{year:body.year??null,genres:body.genres??[],countries:body.countries??[],media_types:body.mediaTypes??[]}};}
   else if(name.endsWith("/rpc/get_genre_stats")){assert.equal(method,"POST");entry.kind="genre-read-rpc";data=[];}
   else throw new Error("Unmodeled API "+method+" "+name);
   entry.status=status;await route.fulfill({status,headers,...(method==="HEAD"?{}:{body:JSON.stringify(data)})});entry.delivered=true;
  }catch(error){if(closing||req.failure()?.errorText||/Target.*closed|already handled|invalid interception/i.test(error.message))cancellations.push({phase,name,method});else fixtureErrors.push({phase,name,method,message:error.message});if(!closing)await route.abort().catch(()=>{});}
 });
 if(options.observeHero)await context.addInitScript(()=>{
   window.heroShifts161=[];
   window.heroTargets161=[];
   new PerformanceObserver(list=>{
     for(const entry of list.getEntries()){
       if(entry.hadRecentInput)continue;
       const expected=entry.sources.some(({node})=>node&&window.heroTargets161.some(target=>target===node||target.contains(node)));
       window.heroShifts161.push({startTime:entry.startTime,value:entry.value,expected});
     }
   }).observe({type:"layout-shift",buffered:true});
 });
 const page=await context.newPage();page.setDefaultTimeout(8000);page.on("pageerror",error=>pageErrors.push(error.message));page.on("console",message=>{if(["error","warning"].includes(message.type())&&/hydrat|server rendered|#418/i.test(message.text()))hydration.push(message.text());});page.on("dialog",async dialog=>{fixtureErrors.push({phase,message:"Unexpected "+dialog.type()});await dialog.dismiss();});
 return{page,requests,addCalls,blocked,fixtureErrors,pageErrors,hydration,phase(value){phase=value;},serverRows(){return structuredClone(rows);},setLibraryError(value){libraryError=value;},setLibraryHold(value){libraryHold=value;if(!value)for(const gate of gates.filter(gate=>gate.id==="library"))gate.release();},setAddHold(id,value){if(value)heldAdds.add(id);else this.release(id);},release(id){heldAdds.delete(id);for(const gate of gates.filter(gate=>gate.id===id))gate.release();},async switchAccount(actor){await page.evaluate(value=>{localStorage.setItem("qa146-selected-auth",JSON.stringify(value));localStorage.setItem("sb-fixture-auth-token",JSON.stringify(value));const channel=new BroadcastChannel("sb-fixture-auth-token");channel.postMessage({event:"SIGNED_IN",session:value});channel.close();},session(actor));},async close(){closing=true;for(const gate of gates)gate.release();report.final={requests,addCalls,serverRows:structuredClone(rows),blocked,fixtureErrors,pageErrors,hydration,cancellations};await context.close();}};
}
async function snapshot(page){return page.evaluate(()=>{const shown=el=>{const b=el.getBoundingClientRect();return b.width>0&&b.height>0&&!el.closest('[aria-hidden="true"]');},active=document.activeElement;return{url:location.pathname+location.search,text:document.body.innerText.slice(-8500),active:{role:active?.getAttribute("role"),name:active?.getAttribute("aria-label")||active?.textContent?.trim().slice(0,100),isBody:active===document.body},buttons:[...document.querySelectorAll('[role="button"]')].filter(shown).map(el=>({name:el.getAttribute("aria-label")||el.textContent.trim().slice(0,140),disabled:el.getAttribute("aria-disabled")==="true"||el.getAttribute("disabled")!==null,pressed:el.getAttribute("aria-pressed"),busy:el.getAttribute("aria-busy")})),overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};});}
async function openSearchDetail(f,index=0){const target=index===2?series:works[index];assert.equal((await f.page.goto(base+"/search")).status(),200);const field=visible(f.page.getByRole("textbox",{name:"콘텐츠 검색어",exact:true}));await field.waitFor();await field.fill("합성영화");await field.press("Enter");await button(f.page,target.title_primary+" 상세 보기").waitFor();await button(f.page,target.title_primary+" 상세 보기").click();await f.page.waitForURL(url=>url.pathname.startsWith("/content/")&&url.searchParams.get("externalId")===target.external_id);await visible(f.page.getByText(target.title_primary,{exact:true})).first().waitFor();await until(()=>f.requests.some(entry=>entry.kind==="external-detail-read"&&entry.body.external_id===target.external_id&&entry.delivered),"Selected detail did not read");await settle(f.page);}
function define(name,options,fn,only390=false){for(const width of widths.filter(width=>(!only390||width===390)&&(!options.widths||options.widths.includes(width))))test(name+" "+width,{timeout:45000},async()=>{const report={name,width,mode,viewport:{width,height:width===320?640:width===390?844:900},completed:false,observedIssues:[]};reports.push(report);const f=await fixture(report,options);try{await fn(f,report);assert.deepEqual(f.blocked,[]);assert.deepEqual(f.fixtureErrors,[]);assert.deepEqual(f.pageErrors,[]);assert.deepEqual(f.hydration,[]);report.completed=true;}catch(error){report.failure=await snapshot(f.page).catch(()=>null);throw error;}finally{await f.close();fs.writeFileSync(path.join(artifacts,name+"-"+width+".json"),JSON.stringify(report,null,2));}});}
async function openOtherWorkThroughCast(f,index=1){await button(f.page,"R146 합성 배우 인물 상세 보기").click();await f.page.waitForURL(url=>url.pathname.startsWith("/people/"));await button(f.page,"인물 정보 다시 불러오기").waitFor();await visible(f.page.getByRole("button")).filter({hasText:works[index].title_primary}).first().click();await f.page.waitForURL(url=>url.pathname.startsWith("/content/")&&url.searchParams.get("externalId")===works[index].external_id);await visible(f.page.getByText(works[index].title_primary,{exact:true})).first().waitFor();}
async function trustedTap(page,target){await target.scrollIntoViewIfNeeded();const box=await target.boundingBox();assert.ok(box&&box.width>0&&box.height>0);await page.mouse.click(box.x+box.width/2,box.y+box.height/2);}
define("late-success-must-not-replace-new-work-detail",{heldAdds:[works[0].external_id]},async(f,r)=>{
 await openSearchDetail(f);r.beforeSubmit=await snapshot(f.page);await button(f.page,"보는 중").click();await until(()=>f.addCalls.some(entry=>entry.held&&entry.status===201),"A successful mock row was not held");r.pending=await snapshot(f.page);assert.equal(f.serverRows().filter(row=>row.content_id===works[0].content_id).length,1);f.phase("A-held-open-cast");await openOtherWorkThroughCast(f);r.newWorkBeforeRelease=await snapshot(f.page);f.phase("A-ACK-released-under-B-detail");f.release(works[0].external_id);await until(()=>f.addCalls.every(entry=>entry.delivered),"A ACK did not deliver");await settle(f.page);await pause(150);r.afterRelease=await snapshot(f.page);r.wrongReplacement=!(new URL(f.page.url()).searchParams.get("externalId")===works[1].external_id);if(r.wrongReplacement)r.observedIssues.push("A library-add success replaces B detail after actual internal cast/person/work navigation");if(mode==="candidate")assert.equal(r.wrongReplacement,false);assert.equal(f.addCalls.length,1);assert.equal(f.serverRows()[0].content_id,works[0].content_id);assert.equal(f.serverRows()[0].status,"watching");
});
define("cold-library-error-must-not-offer-unverified-add",{rows:[libraryRow(works[0],"completed")],libraryError:true,libraryHold:true},async(f,r)=>{
 await openSearchDetail(f);await until(()=>f.requests.some(entry=>entry.kind==="library-read"&&entry.held),"Cold library read was not held");r.initialHeld=await snapshot(f.page);if(mode==="candidate"){assert.equal(await button(f.page,"보는 중").count(),1);assert.equal(await button(f.page,"보는 중").getAttribute("aria-disabled"),"true");assert.equal(await visible(f.page.getByText("내 목록에 추가",{exact:true})).count(),0);assert.ok(r.initialHeld.text.includes("내 목록 등록 여부를 확인하고 있어요."));}f.setLibraryHold(false);await until(()=>f.requests.filter(entry=>entry.kind==="library-read"&&entry.status===503&&entry.delivered).length>=8,"Installed cold-library read retry budget did not complete");await settle(f.page);r.failedRead=await snapshot(f.page);r.addOffered=await visible(f.page.getByText("내 목록에 추가",{exact:true})).count()>0;r.watchingEnabled=await button(f.page,"보는 중").count()>0&&!(await button(f.page,"보는 중").isDisabled());
 if(mode==="candidate"){assert.equal(r.watchingEnabled,false);assert.equal(r.addOffered,false);assert.equal(f.addCalls.length,0);assert.ok(r.failedRead.text.includes("내 목록 등록 여부를 확인하지 못했어요. 다시 불러온 뒤 추가해 주세요."));f.phase("explicit-library-read-retry-held");f.setLibraryError(false);f.setLibraryHold(true);const retry=button(f.page,"내 목록 다시 불러오기");await retry.focus();await retry.press("Enter");await until(()=>f.requests.some(entry=>entry.phase==="explicit-library-read-retry-held"&&entry.held),"Explicit library retry not held");r.retryHeld=await snapshot(f.page);const heldCount=f.requests.filter(entry=>entry.phase==="explicit-library-read-retry-held"&&entry.kind==="library-read").length;await retry.press("Enter");await settle(f.page);assert.equal(f.requests.filter(entry=>entry.phase==="explicit-library-read-retry-held"&&entry.kind==="library-read").length,heldCount);f.setLibraryHold(false);await until(async()=>await button(f.page,"완료").getAttribute("aria-pressed")==="true","Stored completed status was not recovered");r.recovered=await snapshot(f.page);r.retryFocusAfterRecovery=await retry.evaluate(el=>document.activeElement===el);assert.equal(r.retryFocusAfterRecovery,true);assert.equal(f.addCalls.length,0);}
 else if(r.addOffered&&r.watchingEnabled){await button(f.page,"보는 중").click();await until(()=>f.addCalls.some(entry=>entry.delivered),"Enabled ordinary add did not request");r.afterUnnecessaryAdd=await snapshot(f.page);r.observedIssues.push("Unknown library read failure shows an enabled add action despite an existing completed row");}
 r.existingRow=f.serverRows()[0];assert.equal(r.existingRow.status,"completed");assert.equal(f.serverRows().length,1);if(f.addCalls.length){assert.equal(f.addCalls.length,1);assert.equal(f.addCalls[0].response.already_exists,true);assert.equal(f.addCalls[0].response.status,"completed");}
});
define("explicit503-retry-keeps-exact-work-and-deduplicates-pending",{addFailures:{[works[0].external_id]:1}},async(f,r)=>{
 await openSearchDetail(f);await button(f.page,"보는 중").focus();await button(f.page,"보는 중").press("Enter");await until(()=>f.addCalls.length===1&&f.addCalls[0].status===503&&f.addCalls[0].delivered,"First explicit add503 missing");await visible(f.page.getByText("내 목록에 추가하지 못했어요. 잠시 후 다시 시도해 주세요.",{exact:true})).waitFor();r.failed=await snapshot(f.page);if(mode==="candidate"){assert.equal(r.failed.active.isBody,false);assert.equal(r.failed.active.role,"heading");assert.equal(r.failed.active.name,"내 목록에 추가");}assert.equal(f.serverRows().length,0);assert.equal(await button(f.page,"보는 중").isDisabled(),false);assert.equal(f.addCalls.length,1);f.phase("manual-add-retry-held");f.setAddHold(works[0].external_id,true);await button(f.page,"보는 중").focus();await button(f.page,"보는 중").press("Enter");await until(()=>f.addCalls.length===2&&f.addCalls[1].held&&f.addCalls[1].status===201,"Explicit retry201 not held");r.pendingRetry=await snapshot(f.page);if(mode==="candidate"){assert.equal(r.pendingRetry.active.isBody,false);assert.equal(r.pendingRetry.active.role,"heading");assert.equal(r.pendingRetry.active.name,"내 목록에 추가");}assert.equal(await button(f.page,"보는 중").isDisabled(),true);await trustedTap(f.page,button(f.page,"보는 중"));await trustedTap(f.page,button(f.page,"완료"));await f.page.keyboard.press("Enter");await settle(f.page);assert.equal(f.addCalls.length,2);assert.equal(f.serverRows().length,1);f.release(works[0].external_id);await f.page.waitForURL(url=>url.pathname==="/content/"+works[0].content_id);await until(async()=>await button(f.page,"보는 중").getAttribute("aria-pressed")==="true","Saved watching status was not read back");r.saved=await snapshot(f.page);assert.equal(f.addCalls.length,2);assert.deepEqual(f.addCalls.map(entry=>entry.body.external_id),[works[0].external_id,works[0].external_id]);assert.deepEqual(f.addCalls.map(entry=>entry.status),[503,201]);assert.equal(f.serverRows()[0].content_id,works[0].content_id);assert.equal(f.serverRows()[0].status,"watching");
});
define("normal-movie-and-selected-season-remain-distinct",{includeSeries:true,rows:[libraryRow(series,"completed",uid,1)]},async(f,r)=>{
 await openSearchDetail(f);await button(f.page,"보고 싶음").click();await f.page.waitForURL(url=>url.pathname==="/content/"+works[0].content_id);await until(async()=>await button(f.page,"보고 싶음").getAttribute("aria-pressed")==="true","Movie wishlist not read back");r.movie=await snapshot(f.page);assert.equal(Object.hasOwn(f.addCalls[0].body,"season_number"),false);assert.equal(f.serverRows().find(row=>row.content_id===works[0].content_id).season_number,null);await button(f.page,"뒤로").click();await visible(f.page.getByRole("textbox",{name:"콘텐츠 검색어",exact:true})).waitFor();await button(f.page,series.title_primary+" 상세 보기").click();await f.page.waitForURL(url=>url.searchParams.get("externalId")===series.external_id&&url.searchParams.get("season")==="2");await button(f.page,"보는 중").waitFor();r.selectedSeason=await snapshot(f.page);await button(f.page,"보는 중").click();await f.page.waitForURL(url=>url.pathname==="/content/"+series.content_id&&url.searchParams.get("season")==="2");await until(async()=>await button(f.page,"보는 중").getAttribute("aria-pressed")==="true","Selected season watching status not read back");r.seasonSaved=await snapshot(f.page);assert.equal(f.addCalls.length,2);assert.equal(f.addCalls[1].body.external_id,series.external_id);assert.equal(f.addCalls[1].body.media_type,"tv");assert.equal(f.addCalls[1].body.season_number,2);const scoped=f.serverRows().filter(row=>row.content_id===series.content_id);assert.deepEqual(scoped.map(row=>[row.season_number,row.status]).sort(),[[1,"completed"],[2,"watching"]]);
},true);
define("late503-must-not-toast-over-another-work",{heldAdds:[works[0].external_id],addFailures:{[works[0].external_id]:1}},async(f,r)=>{
 await openSearchDetail(f);await button(f.page,"보는 중").click();await until(()=>f.addCalls.some(entry=>entry.held&&entry.status===503),"A503 not held");await openOtherWorkThroughCast(f);r.beforeRelease=await snapshot(f.page);f.release(works[0].external_id);await until(()=>f.addCalls.every(entry=>entry.delivered),"A503 not delivered");await settle(f.page);await pause(80);r.afterRelease=await snapshot(f.page);assert.equal(new URL(f.page.url()).searchParams.get("externalId"),works[1].external_id);assert.equal(await visible(f.page.getByText("내 목록에 추가하지 못했어요. 잠시 후 다시 시도해 주세요.",{exact:true})).count(),0);assert.equal(f.addCalls.length,1);assert.equal(f.serverRows().length,0);
},true);
define("old-owner-add-ACK-cannot-replace-new-owner-screen",{heldAdds:[works[0].external_id]},async(f,r)=>{
 await openSearchDetail(f);await button(f.page,"보는 중").click();await until(()=>f.addCalls.some(entry=>entry.held&&entry.status===201),"A owner201 not held");await f.switchAccount(userB);await until(()=>f.requests.some(entry=>entry.actor===userB.id&&entry.kind==="library-read"&&entry.status===200&&entry.delivered),"B library did not read");await openOtherWorkThroughCast(f);r.BBeforeRelease=await snapshot(f.page);f.release(works[0].external_id);await until(()=>f.addCalls.every(entry=>entry.delivered),"A owner ACK not delivered");await settle(f.page);await pause(80);r.BAfterRelease=await snapshot(f.page);assert.equal(new URL(f.page.url()).searchParams.get("externalId"),works[1].external_id);assert.equal(f.addCalls.length,1);assert.equal(f.addCalls[0].actor,uid);assert.equal(f.serverRows().filter(row=>row.user_id===userB.id).length,0);assert.equal(f.serverRows()[0].user_id,uid);
},true);
define("Back-unmount-preserves-search-and-confirmed-add-on-reentry",{heldAdds:[works[0].external_id]},async(f,r)=>{
 await openSearchDetail(f);await button(f.page,"보는 중").click();await until(()=>f.addCalls.some(entry=>entry.held),"Back case add not held");await button(f.page,"뒤로").click();const field=visible(f.page.getByRole("textbox",{name:"콘텐츠 검색어",exact:true}));await field.waitFor();assert.equal(await field.inputValue(),"합성영화");f.release(works[0].external_id);await until(()=>f.addCalls.every(entry=>entry.delivered),"Unmounted add ACK not delivered");await settle(f.page);await pause(80);r.searchAfterACK=await snapshot(f.page);assert.equal(new URL(f.page.url()).pathname,"/search");assert.equal(await field.inputValue(),"합성영화");await button(f.page,works[0].title_primary+" 상세 보기").click();await f.page.waitForURL(url=>url.searchParams.get("externalId")===works[0].external_id);await until(async()=>await button(f.page,"보는 중").getAttribute("aria-pressed")==="true","Confirmed add missing on actual reentry");r.reentered=await snapshot(f.page);assert.equal(f.addCalls.length,1);assert.equal(f.serverRows().length,1);
},true);

for (const failure of [false, true]) {
  define("160 db-route-status-slot " + (failure ? "error" : "loading"), {
    rows: [libraryRow(works[0], "completed")], libraryHold: !failure, libraryError: failure
  }, async (f, report) => {
    await f.page.goto(base + "/content/" + works[0].content_id);
    const status = button(f.page, "완료");
    const pins = visible(f.page.getByRole("button", { name: /핀 목록/ }));
    const busy = status.locator('xpath=ancestor::*[@aria-busy="true"]');
    const retry = button(f.page, "내 목록 다시 불러오기");
    if (failure) {
      await visible(f.page.getByText("내 상태를 불러오지 못했어요. 다시 불러와 주세요.", { exact: true })).waitFor({ timeout: 15000 });
      assert.equal(await status.count(), 0);
      f.setLibraryError(false);
      await retry.focus();
      await retry.press("Enter");
    } else {
      await pins.waitFor();
      assert.equal(await status.count(), 1);
      assert.equal(await status.getAttribute("aria-disabled"), "true");
      assert.equal(await busy.count(), 1);
      assert.equal(await visible(f.page.getByText("내 목록 등록 여부를 확인하고 있어요.", { exact: true })).count(), 1);
      const before = await pins.boundingBox();
      assert.ok(before);
      await trustedTap(f.page, status);
      assert.equal(f.addCalls.length, 0);
      assert.equal(f.requests.filter(entry => entry.name.endsWith("/user_library_items") && !["GET", "HEAD"].includes(entry.method)).length, 0);
      f.setLibraryHold(false);
      await until(async () => await status.getAttribute("aria-pressed") === "true", "Completed status did not become active");
      const after = await pins.boundingBox();
      assert.ok(after);
      report.statusSlotY = { before: before.y, after: after.y };
      assert.ok(Math.abs(before.y - after.y) <= 1);
    }
    await until(async () => await status.getAttribute("aria-pressed") === "true", "Completed status did not recover");
    assert.equal(await busy.count(), 0);
    if (failure) assert.equal(await retry.evaluate(el => document.activeElement === el), true);
  });
}

const crew161 = [{ id: 9001, name: "합성 감독", original_name: null, role: "director", job: "Director", profile_url: null }];
const exact161 = (page, name) => visible(page.getByText(name, { exact: true })).first();
const skeleton161 = page => page.getByLabel("작품 상세를 불러오는 중이에요.", { exact: true });

async function observeAfter161(status, coverHero) {
  return status.evaluate((node, coverHero) => {
    const statusGroup = node.parentElement.parentElement.parentElement;
    let hero = statusGroup;
    if (coverHero) while (hero.parentElement && !hero.textContent.includes("목록으로")) hero = hero.parentElement;
    if (coverHero) while (hero.parentElement && !hero.textContent.includes("R146 선택 시즌 합성 드라마")) hero = hero.parentElement;
    window.heroTargets161 = [statusGroup, ...(coverHero ? [hero] : [])];
    return performance.now();
  }, coverHero);
}
const shifts161 = (page, from) => page.evaluate(from =>
  window.heroShifts161.filter(entry => entry.startTime >= from), from);

for (const variant of ["complete", "no-crew", "error"]) {
  define("161 external-hero-lines " + variant, {
    widths: [390, 1440], observeHero: true,
    detail161: { hold: true, status: variant === "error" ? 503 : 200,
      content: { genres: ["Drama", "Thriller"], crew: variant === "no-crew" ? [] : crew161 } }
  }, async (f, report) => {
    const work = works[0];
    const params = new URLSearchParams({
      source: "tmdb", externalId: work.external_id, title: work.title_primary, originalTitle: work.title_original,
      contentType: work.content_type, airYear: String(work.air_year), airDate: work.air_date
    });
    await f.page.goto(base + "/content/tmdb:" + work.external_id + "?" + params);
    await until(() => f.requests.some(entry => entry.kind === "external-detail-read" && entry.held), "Provider detail was not delayed");
    const genres = f.page.getByTestId("detail-genres-placeholder");
    const crew = f.page.getByTestId("detail-crew-placeholder");
    const status = button(f.page, "보고 싶음");
    await exact161(f.page, "내 목록에 추가").waitFor();
    assert.equal(await genres.getAttribute("aria-hidden", { timeout: 2500 }), "true");
    assert.equal(await genres.getByText("장르", { exact: true }).count(), 2);
    assert.equal(await crew.getAttribute("aria-hidden"), "true");
    await settle(f.page);
    const before = await status.boundingBox();
    const from = await observeAfter161(status, false);
    f.release("detail");
    if (variant === "error") {
      await exact161(f.page, "상세 정보 일부를 불러오지 못해 검색 결과 기준으로 표시해요.").waitFor({ timeout: 15000 });
    } else {
      await exact161(f.page, "드라마").last().waitFor();
      await exact161(f.page, "스릴러").waitFor();
      if (variant === "complete") await exact161(f.page, "감독 합성 감독").waitFor();
      else assert.equal(await exact161(f.page, "감독 합성 감독").count(), 0);
    }
    assert.equal(await genres.count(), 0);
    assert.equal(await crew.count(), 0);
    if (variant === "complete") {
      await settle(f.page);
      const after = await status.boundingBox();
      assert.ok(before && after);
      report.heroStatusY = { before: before.y, after: after.y };
      assert.ok(Math.abs(after.y - before.y) <= 1, JSON.stringify(report.heroStatusY));
      report.shifts = await shifts161(f.page, from);
      assert.equal(report.shifts.filter(entry => entry.expected).length, 0);
    }
  });
}

for (const failure of [false, true]) {
  const row = libraryRow(series, "completed", uid, 1);
  row.contents.crew = crew161;
  define("161 db-cold-sections " + (failure ? "error" : "loading"), {
    widths: [390, 1440], observeHero: true, includeSeries: true, rows: [row],
    libraryHold: !failure, libraryError: failure, storedDetail: { crew: crew161 },
    detail161: { hold: !failure, content: { crew: crew161 } }
  }, async (f, report) => {
    await f.page.goto(base + "/content/" + series.content_id + "?libraryItemId=" + row.id + "&season=1");
    const pins = visible(f.page.getByRole("button", { name: /핀 목록/ }));
    const status = button(f.page, "완료");
    const skeleton = skeleton161(f.page);
    const providers = exact161(f.page, "보러가기");
    const overview = exact161(f.page, "줄거리");
    await pins.waitFor();
    if (failure) {
      await exact161(f.page, "내 상태를 불러오지 못했어요. 다시 불러와 주세요.").waitFor({ timeout: 15000 });
      assert.equal(await skeleton.count(), 0);
      await providers.waitFor();
      await overview.waitFor();
      await button(f.page, "내 목록 다시 불러오기").waitFor();
      return;
    }
    await until(() => f.requests.some(entry => entry.kind === "library-read" && entry.held), "Library read was not delayed");
    await exact161(f.page, "감독 합성 감독").waitFor({ timeout: 2500 });
    await skeleton.waitFor();
    assert.equal(await providers.count(), 0);
    assert.equal(await overview.count(), 0);
    await settle(f.page);
    const before = await pins.boundingBox();
    const from = await observeAfter161(status, true);
    f.setLibraryHold(false);
    await skeleton.waitFor({ state: "hidden" });
    const headings = ["시청 진행", "본 횟수", "보러가기", "줄거리", "내 감상"];
    await Promise.all(headings.map(text => exact161(f.page, text).waitFor()));
    const order = await f.page.evaluate(headings => Array.from(document.querySelectorAll("div"))
      .filter(node => node.childElementCount === 0 && headings.includes(node.textContent) && node.getBoundingClientRect().height)
      .map(node => node.textContent), headings);
    assert.deepEqual(order, report.width < 500 ? headings : ["시청 진행", "줄거리", "내 감상", "보러가기", "본 횟수"]);
    await settle(f.page);
    const after = await pins.boundingBox();
    assert.ok(before && after);
    report.heroActionsY = { before: before.y, after: after.y };
    assert.ok(Math.abs(after.y - before.y) <= 1, JSON.stringify(report.heroActionsY));
    report.shifts = await shifts161(f.page, from);
    assert.equal(report.shifts.filter(entry => entry.expected).length, 0);
    f.release("detail");
  });
}

const dbRow162 = libraryRow(series, "completed", uid, 1);
dbRow162.contents.crew = [];
const dbUrl162 = "/content/" + series.content_id + "?libraryItemId=" + dbRow162.id + "&season=1";

for (const variant of ["complete", "empty", "error"]) {
  define("162 db-crew-reserve " + variant, {
    widths: [390, 1440], observeHero: true, includeSeries: true, rows: [dbRow162], storedDetail: { crew: [] },
    detail161: { hold: true, status: variant === "error" ? 503 : 200,
      content: { crew: variant === "complete" ? crew161 : [] } }
  }, async (f, report) => {
    await f.page.goto(base + dbUrl162);
    const status = button(f.page, "완료");
    const crew = f.page.getByTestId("detail-crew-placeholder");
    await crew.waitFor({ timeout: 2500 });
    assert.equal(await crew.getAttribute("aria-hidden"), "true");
    await until(async () => await status.getAttribute("aria-pressed") === "true", "Library status did not settle");
    await until(() => f.requests.some(entry => entry.kind === "external-detail-read" && entry.held), "Detail response was not held");
    await settle(f.page);
    const before = await status.boundingBox();
    const from = await observeAfter161(status, true);
    f.release("detail");
    await crew.waitFor({ state: "hidden" });
    if (variant === "complete") {
      await exact161(f.page, "감독 합성 감독").waitFor();
      await settle(f.page);
      const after = await status.boundingBox();
      assert.ok(before && after);
      report.heroStatusY = { before: before.y, after: after.y };
      assert.ok(Math.abs(before.y - after.y) <= 1, JSON.stringify(report.heroStatusY));
      report.shifts = await shifts161(f.page, from);
      assert.equal(report.shifts.filter(entry => entry.expected).length, 0);
    } else if (variant === "error") {
      await exact161(f.page, "작품 정보를 새로 불러오지 못해 저장된 정보로 표시하고 있어요.").waitFor();
    } else {
      assert.equal(await exact161(f.page, "감독 합성 감독").count(), 0);
    }
    assert.equal(await crew.count(), 0);
  });
}

const crew163Long = [
  ["director", "합성 감독", "James Smith"], ["writer", "합성 작가", "Jane Doe"],
  ["original", "합성 원작", "Alex Brown"], ["creator", "합성 제작", "Chris Kim"]
].flatMap(([role, ...names], group) => names.map((name, index) => ({
  id: 9100 + group * 2 + index, name, original_name: null, role, job: role, profile_url: null
})));
const crew163Groups = ["감독 합성 감독, James Smith", "작가 합성 작가, Jane Doe",
  "원작 합성 원작, Alex Brown", "크리에이터 합성 제작, Chris Kim"];
const poster163 = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

for (const variant of ["short-library", "long-library", "long-search"]) {
  const short = variant === "short-library";
  const search = variant === "long-search";
  const work = search ? works[0] : series;
  define("163 crew-line " + variant, {
    widths: [390, 1440], includeSeries: true, rows: search ? [] : [dbRow162],
    storedDetail: { crew: [], poster_url: poster163 },
    detail161: { hold: true, content: { poster_url: poster163, crew: short ? crew161 : crew163Long } }
  }, async (f, report) => {
    const params = new URLSearchParams({
      source: "tmdb", externalId: work.external_id, title: work.title_primary, originalTitle: work.title_original,
      contentType: work.content_type, airYear: String(work.air_year), airDate: work.air_date, posterUrl: poster163
    });
    await f.page.goto(base + (search ? "/content/tmdb:" + work.external_id + "?" + params : dbUrl162));
    const status = button(f.page, search ? "보고 싶음" : "완료");
    const placeholder = f.page.getByTestId("detail-crew-placeholder");
    const poster = button(f.page, work.title_primary + " 포스터 확대");
    await placeholder.waitFor({ timeout: 2500 });
    assert.equal(await placeholder.getAttribute("aria-hidden"), "true");
    if (!search) await until(async () => await status.getAttribute("aria-pressed") === "true", "Library status did not settle");
    await until(() => f.requests.some(entry => entry.kind === "external-detail-read" && entry.held), "Detail response was not held");
    await settle(f.page);
    const before = await status.boundingBox();
    const reserved = await placeholder.boundingBox();
    f.release("detail");
    const crewText = short ? "감독 합성 감독" : crew163Groups.join(" · ");
    const crew = exact161(f.page, crewText);
    await crew.waitFor();
    await settle(f.page);
    const after = await status.boundingBox();
    const crewBox = await crew.boundingBox();
    const posterBox = await poster.boundingBox();
    assert.ok(before && reserved && after && crewBox && posterBox);
    const label = await crew.getAttribute("aria-label");
    report.crewLayout = { statusDelta: after.y - before.y, reserved, crew: crewBox, poster: posterBox, label };
    assert.equal(await placeholder.count(), 0);
    assert.equal(label, short ? crewText : crew163Groups.join(", "));
    assert.ok(Math.abs(after.y - before.y) <= 1, JSON.stringify(report.crewLayout));
    assert.ok(crewBox.height <= reserved.height + 1, JSON.stringify(report.crewLayout));
    assert.ok(report.width === 390 ? crewBox.y >= posterBox.y + posterBox.height - 1 :
      crewBox.x >= posterBox.x + posterBox.width - 1, JSON.stringify(report.crewLayout));
  });
}

const netflix162 = { provider_id: 8, provider_name: "넷플릭스", logo_url: null, service_type: "flatrate",
  service_type_label: "정액제", display_priority: 1, link: "https://www.netflix.com/search?q=synthetic" };

for (const variant of ["ready", "no-match", "deadline", "refresh"]) {
  define("162 watch-hold " + variant, {
    widths: [390, 1440], includeSeries: true, rows: [dbRow162], storedDetail: { crew: [] },
    detail161: { content: { crew: crew161 } }, subscribedOtts162: ["netflix"],
    providers162: { flatrate: variant === "no-match" ? [] : [netflix162] }
  }, async (f, report) => {
    await f.page.goto(base + dbUrl162);
    await until(() => f.requests.some(entry => entry.kind === "providers-read" && entry.held), "Initial providers response was not held");
    const initial = f.requests.find(entry => entry.kind === "providers-read" && entry.held);
    assert.equal(initial.body.season_number, 1);
    const skeleton = skeleton161(f.page);
    const progress = exact161(f.page, "시청 진행");
    const providers = exact161(f.page, "보러가기");
    const watch = visible(f.page.getByRole("link", { name: "넷플릭스에서 보기", exact: true }));
    const reloadDetail = button(f.page, "작품 정보 다시 불러오기");
    const reloadProviders = button(f.page, "시청 정보 다시 불러오기");
    await skeleton.waitFor({ timeout: 1200 });
    assert.equal(await progress.count(), 0);
    assert.equal(await providers.count(), 0);
    assert.equal(await reloadDetail.count(), 0);
    assert.equal(await watch.count(), 0);
    if (variant === "deadline") {
      await progress.waitFor({ timeout: 3000 });
      report.heldMs = Date.now() - initial.heldSince;
      assert.ok(report.heldMs >= 1000 && report.heldMs <= 3000, String(report.heldMs));
      assert.equal(await skeleton.count(), 0);
      assert.equal(await watch.count(), 0);
    }
    if (variant === "ready") {
      await f.page.evaluate(() => {
        const samples = [];
        window.watchFrames162 = samples;
        function sample() {
          const title = Array.from(document.querySelectorAll("div")).find(el =>
            el.childElementCount === 0 && el.textContent === "시청 진행" && el.getBoundingClientRect().height);
          samples.push({ y: title?.getBoundingClientRect().y ?? null,
            link: Boolean(document.querySelector('[role="link"][aria-label="넷플릭스에서 보기"]')) });
          if (samples.length < 150) requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      });
    }
    f.release("providers-initial");
    await progress.waitFor();
    await providers.waitFor();
    assert.equal(await skeleton.count(), 0);
    assert.equal(await reloadDetail.count(), 1);
    if (variant === "no-match") assert.equal(await watch.count(), 0);
    else await watch.waitFor();
    const headings = ["시청 진행", "본 횟수", "보러가기", "줄거리", "내 감상"];
    await Promise.all(headings.map(text => exact161(f.page, text).waitFor()));
    const order = await f.page.evaluate(headings => Array.from(document.querySelectorAll("div"))
      .filter(node => node.childElementCount === 0 && headings.includes(node.textContent) && node.getBoundingClientRect().height)
      .map(node => node.textContent), headings);
    assert.deepEqual(order, report.width < 500 ? headings : ["시청 진행", "줄거리", "내 감상", "보러가기", "본 횟수"]);
    if (variant === "ready") {
      await settle(f.page);
      const frames = await f.page.evaluate(() => window.watchFrames162);
      const shown = frames.filter(frame => frame.y !== null);
      assert.ok(shown.length);
      assert.equal(shown[0].link, true);
      assert.ok(shown.every(frame => Math.abs(frame.y - shown[0].y) <= 1), JSON.stringify(shown));
      report.progressFrame = shown[0];
    }
    if (variant === "refresh") {
      await reloadProviders.click();
      await until(() => f.requests.some(entry => entry.kind === "providers-read" && entry.body.force_refresh === true && entry.held), "Refresh response was not held");
      assert.equal(await watch.count(), 1);
      assert.equal(await skeleton.count(), 0);
      f.release("providers-refresh");
      await until(() => f.requests.some(entry => entry.kind === "providers-read" && entry.body.force_refresh === true && entry.delivered), "Refresh did not finish");
      await settle(f.page);
      assert.equal(await watch.count(), 1);
    }
    report.providerRequests = f.requests.filter(entry => entry.kind === "providers-read").length;
    assert.equal(report.providerRequests, variant === "refresh" ? 2 : 1);
  });
}
