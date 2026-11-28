import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
const migrationPath=process.env.SCENENOTE_MANUAL_MIGRATION;
const modulePath=process.env.SCENENOTE_PGLITE_MODULE;
assert.ok(migrationPath && modulePath, 'Set SCENENOTE_MANUAL_MIGRATION and SCENENOTE_PGLITE_MODULE to local SQL and PGlite ESM paths.');
const moduleURL=modulePath.startsWith('file:') ? modulePath : pathToFileURL(path.resolve(modulePath)).href;
const packageInfo=JSON.parse(await fs.readFile(new URL('../package.json',moduleURL),'utf8'));
assert.equal(packageInfo.name,'@electric-sql/pglite','Use the official PGlite package ESM entry.');
assert.ok(['0.3.6','0.5.16'].includes(packageInfo.version),'Use pinned PGlite 0.3.6 (PG17) or 0.5.16 (PG18).');
const { PGlite }=await import(moduleURL);
const reportPath=process.env.SCENENOTE_MANUAL_RLS_REPORT;
const bootstrapSQL="CREATE ROLE anon NOLOGIN NOSUPERUSER NOBYPASSRLS;\nCREATE ROLE authenticated NOLOGIN NOSUPERUSER NOBYPASSRLS;\nCREATE ROLE service_role NOLOGIN NOSUPERUSER BYPASSRLS;\nCREATE SCHEMA auth;\nCREATE TABLE auth.users (id uuid PRIMARY KEY);\nCREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$ SELECT nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;\nREVOKE ALL ON FUNCTION auth.uid() FROM PUBLIC;\nGRANT USAGE ON SCHEMA auth TO authenticated;\nGRANT EXECUTE ON FUNCTION auth.uid() TO authenticated;\nCREATE TYPE public.watch_status AS ENUM ('wishlist','watching','completed','dropped','recommended','not_recommended');\nINSERT INTO auth.users VALUES ('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222');\n";
const migrationSQL=await fs.readFile(migrationPath,'utf8');
const A='11111111-1111-4111-8111-111111111111', B='22222222-2222-4222-8222-222222222222';
const db=new PGlite();
const tests=[];
let AID,BID,currentUid;
const rows=async(sql,p=[]) => (await db.query(sql,p)).rows;
const scalar=async(sql,p=[]) => Object.values((await rows(sql,p))[0])[0];
async function role(name,id='') { currentUid=id; await db.exec('RESET ROLE'); await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]); await db.exec('SET ROLE '+name); }
async function test(name,fn) { try {await fn();tests.push({name,pass:true});}catch(e){tests.push({name,pass:false,code:e.code??null,message:e.message});throw e;} }
async function denied(sql,p=[],code='42501') { await assert.rejects(()=>db.query(sql,p), e=>e.code===code); }
async function create(title='Tank Chair',category='anime',edition='') {return scalar('select public.create_user_manual_content($1,$2,$3,$4)',[title,category,currentUid || null,edition]);}
try {
 await db.exec(bootstrapSQL);
 await db.exec(migrationSQL);
 const version=await scalar('select version()');
 await test('roles are non-superuser and authenticated cannot bypass RLS',async()=>{
  const r=await rows("select rolname,rolsuper,rolbypassrls from pg_roles where rolname in ('anon','authenticated') order by rolname");assert.equal(r.length,2);assert.ok(r.every(x=>!x.rolsuper&&!x.rolbypassrls));
 });
 await test('table RLS enabled and forced',async()=>assert.deepEqual(await rows("select relrowsecurity,relforcerowsecurity from pg_class where oid='public.user_manual_contents'::regclass"),[{relrowsecurity:true,relforcerowsecurity:true}]));
 await test('RPC is invoker, derives owner and requires expected account',async()=>{
  const r=(await rows("select prosecdef,proargnames,proconfig from pg_proc where oid='public.create_user_manual_content(text,text,uuid,text)'::regprocedure"))[0];assert.equal(r.prosecdef,false);assert.deepEqual(r.proargnames,['p_title','p_category','p_expected_owner','p_edition']);assert.ok(r.proconfig.some(x=>x.startsWith('search_path=')));
 });
 await role('authenticated',A);
 await test('role A rejects expected owner B before creating',async()=>denied('select public.create_user_manual_content($1,$2,$3,$4)',['Wrong account A','anime',B,'']));
 await test('null expected owner rejects authenticated create',async()=>denied('select public.create_user_manual_content($1,$2,$3,$4)',['Missing expected account','anime',null,'']));
 await test('A RPC creates owner-derived UUID with defaults',async()=>{
  AID=await create('  Tank   Chair  '); const r=(await rows('select * from public.user_manual_contents where id=$1',[AID]))[0]; assert.equal(r.user_id,A);assert.equal(r.title,'Tank Chair');assert.equal(r.status,'wishlist');assert.equal(r.watched_episode_count,null);assert.equal(r.normalized_title,'tank chair');assert.ok(r.created_at);
 });
 await test('A updates own status and cumulative count',async()=>{
  const r=await rows("update public.user_manual_contents set status='watching',watched_episode_count=7 where id=$1 returning status,watched_episode_count",[AID]);assert.deepEqual(r,[{status:'watching',watched_episode_count:7}]);
 });
 await test('duplicate normalized title/category/edition returns same ID without overwriting progress',async()=>{
  assert.equal(await create('\tTANK   CHAIR\n'),AID);const r=(await rows('select status,watched_episode_count,title from public.user_manual_contents where id=$1',[AID]))[0];assert.deepEqual(r,{status:'watching',watched_episode_count:7,title:'Tank Chair'});
 });
 await test('same title with different edition or category remains distinct',async()=>{const n=await create('Tank Chair','anime','2026');assert.notEqual(n,AID);assert.notEqual(await create('Tank Chair','drama',''),AID);assert.equal(await create('tank chair','anime','  2026 '),n);});
 await test('A direct INSERT allowed only for own minimal fields with generated identity',async()=>{const r=(await rows('insert into public.user_manual_contents(user_id,title,category,edition) values($1,$2,$3,$4) returning id,normalized_title',[A,'  DIRECT  Title ','drama','Original']))[0];assert.ok(r.id);assert.equal(r.normalized_title,'direct title');});
 await test('direct INSERT cannot spoof other owner',async()=>denied("insert into public.user_manual_contents(user_id,title,category,edition) values($1,'Stolen','anime','')",[B]));
 await test('direct INSERT cannot spoof ID',async()=>denied("insert into public.user_manual_contents(id,user_id,title,category,edition) values('99999999-9999-4999-8999-999999999999',$1,'Spoof','anime','')",[A]));
 await test('direct INSERT cannot spoof timestamps',async()=>denied("insert into public.user_manual_contents(user_id,title,category,edition,created_at) values($1,'Spoof','anime','','2000-01-01')",[A]));
 await test('direct INSERT cannot set status or progress',async()=>denied("insert into public.user_manual_contents(user_id,title,category,edition,status,watched_episode_count) values($1,'Spoof','anime','','completed',10)",[A]));
 await test('direct INSERT raw title stays bounded even if normalized title is short',async()=>denied('insert into public.user_manual_contents(user_id,title,category,edition) values($1,$2,$3,$4)',[A,'x'+' '.repeat(200),'anime',''],'23514'));
 await test('direct INSERT cannot bypass generated duplicate identity',async()=>denied("insert into public.user_manual_contents(user_id,title,category,edition) values($1,'  TANK  CHAIR ','anime','')",[A],'23505'));
 await test('direct UPDATE cannot transfer ownership',async()=>denied('update public.user_manual_contents set user_id=$1 where id=$2',[B,AID]));
 await test('direct UPDATE cannot spoof ID/timestamp/title',async()=>{for (const q of ["update public.user_manual_contents set id='99999999-9999-4999-8999-999999999999' where id=$1","update public.user_manual_contents set updated_at='2000-01-01' where id=$1","update public.user_manual_contents set title='Hidden rename' where id=$1"])await denied(q,[AID]);});
 await test('recommendation-only statuses are rejected for private watch record',async()=>{for (const status of ['recommended','not_recommended'])await denied('update public.user_manual_contents set status=$1 where id=$2',[status,AID],'23514');});
 await test('count accepts unknown/zero/9999; rejects invalid bounds',async()=>{
  for (const n of [null,0,9999])assert.equal((await rows('update public.user_manual_contents set watched_episode_count=$1 where id=$2 returning watched_episode_count',[n,AID]))[0].watched_episode_count,n);
  for (const n of [-1,10000])await denied('update public.user_manual_contents set watched_episode_count=$1 where id=$2',[n,AID],'23514');
  await denied('update public.user_manual_contents set watched_episode_count=$1 where id=$2',['1.5',AID],'22P02');
 });
 await test('blank/overlong title, unsupported category and overlong edition rejected',async()=>{for (const args of [['  \t','anime',''],['x'.repeat(201),'anime',''],['Normal','movie',''],['Normal','anime','x'.repeat(81)]])await denied('select public.create_user_manual_content($1,$2,$3,$4)',[args[0],args[1],A,args[2]],'23514');});
 await role('authenticated',B);
 await test('role B rejects expected owner A before creating',async()=>denied('select public.create_user_manual_content($1,$2,$3,$4)',['Wrong account B','anime',A,'']));
 await test('B known A UUID SELECT is empty',async()=>assert.deepEqual(await rows('select * from public.user_manual_contents where id=$1',[AID]),[]));
 await test('B known A UUID UPDATE is empty',async()=>assert.deepEqual(await rows("update public.user_manual_contents set status='dropped' where id=$1 returning id",[AID]),[]));
 await test('B known A UUID DELETE is empty',async()=>assert.deepEqual(await rows('delete from public.user_manual_contents where id=$1 returning id',[AID]),[]));
 await test('B cannot INSERT for A',async()=>denied("insert into public.user_manual_contents(user_id,title,category,edition) values($1,'Foreign','drama','')",[A]));
 await test('B same title RPC produces distinct private ID',async()=>{BID=await create('Tank Chair');assert.notEqual(BID,AID);assert.equal((await rows('select user_id from public.user_manual_contents'))[0].user_id,B);assert.equal((await rows('select id from public.user_manual_contents')).length,1);});
 await test('B owns normal UPDATE and DELETE',async()=>{
  assert.deepEqual(await rows("update public.user_manual_contents set status='completed',watched_episode_count=12 where id=$1 returning id",[BID]),[{id:BID}]);
  const id=await create('Typo to remove');assert.deepEqual(await rows('delete from public.user_manual_contents where id=$1 returning id',[id]),[{id}]);assert.deepEqual(await rows('select id from public.user_manual_contents where id=$1',[id]),[]);
 });
 await role('authenticated','');
 await test('authenticated without uid cannot read or create',async()=>{assert.deepEqual(await rows('select id from public.user_manual_contents'),[]);await denied("select public.create_user_manual_content('Missing uid','anime',null,'')");await denied("insert into public.user_manual_contents(user_id,title,category,edition) values($1,'Missing uid','anime','')",[A]);});
 await role('anon','');
 await test('anon SELECT/INSERT/UPDATE/DELETE/RPC all denied',async()=>{await denied('select * from public.user_manual_contents');await denied("insert into public.user_manual_contents(user_id,title,category,edition) values($1,'Anon','anime','')",[A]);await denied("update public.user_manual_contents set status='watching' where id=$1",[AID]);await denied('delete from public.user_manual_contents where id=$1',[AID]);await denied("select public.create_user_manual_content('Anon','anime',null,'')");});
 await role('service_role','');
 await test('BYPASSRLS service_role still blocked by explicit table/RPC ACL',async()=>{await denied('select * from public.user_manual_contents');await denied("select public.create_user_manual_content('Service','anime',null,'')");});
 await role('authenticated',A);
 await test('A cannot see B after account switch',async()=>{assert.deepEqual(await rows('select id from public.user_manual_contents where id=$1',[BID]),[]);assert.ok((await rows('select id from public.user_manual_contents')).every(r=>r.id!==BID));});
 await db.exec('RESET ROLE');
 await test('system catalog confirms no public/anon/service role table or function grant',async()=>{
  for(const r of ['anon','service_role']){for(const p of ['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'])assert.equal(await scalar('select has_table_privilege($1,$2,$3)',[r,'public.user_manual_contents',p]),false);assert.equal(await scalar("select has_function_privilege($1,'public.create_user_manual_content(text,text,uuid,text)','EXECUTE')",[r]),false);}
 });
 await test('deleting auth user cascades only that owners records',async()=>{
  assert.ok(Number(await scalar('select count(*) from public.user_manual_contents where user_id=$1',[A]))>0);
  await db.query('delete from auth.users where id=$1',[A]);assert.equal(await scalar('select count(*)::integer from public.user_manual_contents where user_id=$1',[A]),0);assert.equal(await scalar('select count(*)::integer from public.user_manual_contents where user_id=$1',[B]),1);
 });
 const hashes={migration:crypto.createHash('sha256').update(migrationSQL).digest('hex'),bootstrap:crypto.createHash('sha256').update(bootstrapSQL).digest('hex'),proof:crypto.createHash('sha256').update(await fs.readFile(fileURLToPath(import.meta.url))).digest('hex')};
 const report={engine:'PGlite',packageVersion:packageInfo.version,postgresVersion:version,passed:tests.filter(x=>x.pass).length,failed:0,tests,hashes,scope:'Real PostgreSQL SQL roles, ACL, constraints and RLS; synthetic auth.uid fixture and role switching. Not Supabase Auth, JWT verification, PostgREST, network API, concurrency, or production.',command:'SCENENOTE_MANUAL_MIGRATION=/absolute/migration.sql SCENENOTE_PGLITE_MODULE=/absolute/pglite/dist/index.js node scripts/qa/manualContentRls.mjs'};
 if(reportPath)await fs.writeFile(reportPath,JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({passed:tests.length,failed:0,postgresVersion:version,hashes,...(reportPath?{report:reportPath}:{})}));
} catch(e) {
 if(reportPath)await fs.writeFile(reportPath,JSON.stringify({passed:tests.filter(x=>x.pass).length,failed:tests.filter(x=>!x.pass).length,error:{code:e.code??null,message:e.message},tests},null,2)+'\n');console.error(JSON.stringify({error:e.message,code:e.code,tests}));process.exitCode=1;
} finally {await db.close();}
