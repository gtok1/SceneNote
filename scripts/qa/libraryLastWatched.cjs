/* global __dirname */
// Verification only: real app routes, synthetic raw PostgREST responses.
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
const uid = '10000000-0000-4000-8000-000000000111', uidB = '10000000-0000-4000-8000-000000000112';
const id = (g, n) => g + '0000000-0000-4000-8000-' + String(n).padStart(12, '0');
const content = (n, title, type = 'anime') => ({ id: id('2', n), title_primary: title, title_original: null, source_api: 'kitsu', source_id: String(n), content_type: type, poster_url: null, air_year: 2025, air_date: '2025-01-01', end_date: '2025-12-01', has_seasons: type !== 'movie', crew: [], cast: [], content_genres: [] });
const contents = [
  content(11101, '최근 비교 작품'), content(11102, '단일 시즌 작품'), content(11103, '합성 영화', 'movie'),
  content(11104, '미시청 작품'), content(11105, '최신 회차 미확정'), content(11106, '동률 회차 미확정'),
  content(11107, '직접 설정만 존재'), content(11108, '완료 기록 작품'),
  ...Array.from({ length: 101 }, (_, n) => content(11200 + n, '배치 합성 작품 ' + String(n).padStart(3, '0')))
];
const seasons = contents.filter(x => x.content_type !== 'movie').flatMap(c => [1, ...(c.id === contents[0].id ? [2] : [])].map(n => ({ id: id('4', Number(c.id.slice(-12)) * 10 + n), content_id: c.id, season_number: n, episode_count: 10, title: '시즌 ' + n, air_year: 2025, episodes_synced_at: '2026-11-27T12:00:00Z', published_episode_numbers: Array.from({ length: 10 }, (_, k) => k + 1) })));
const episodes = seasons.flatMap(s => Array.from({ length: 10 }, (_, n) => ({ id: id('5', Number(s.id.slice(-12)) * 100 + n + 1), content_id: s.content_id, season_id: s.id, episode_number: n + 1, title: '합성 회차 ' + (n + 1), duration_seconds: 3600, air_date: '2025-01-01', seasons: { season_number: s.season_number } })));
function episode(c, s, n) { return episodes.find(e => e.content_id === c.id && e.seasons.season_number === s && e.episode_number === n); }
function library(c, owner = uid, scope = null, extra = {}) {
  return { id: id('3', Number(c.id.slice(-12)) * 10 + (scope || 0) + (owner === uidB ? 1000000 : 0)), user_id: owner, content_id: c.id, contents: c, season_number: scope, status: 'watching', status_flags: ['watching'], watch_count: 1, first_watched_at: null, last_watched_at: '2020-01-01', manual_watched_season_number: null, manual_watched_episode_number: null, manual_progress_updated_at: null, updated_at: '2026-11-27T12:00:00Z', added_at: '2026-01-01', ...extra };
}
const libraryRows = contents.map(c => library(c));
libraryRows.push(library(contents[0], uid, 1), library(contents[0], uid, 2));
libraryRows.find(r => r.content_id === contents[6].id).manual_watched_season_number = 1;
libraryRows.find(r => r.content_id === contents[6].id).manual_watched_episode_number = 6;
Object.assign(libraryRows.find(r => r.content_id === contents[7].id), { status: 'completed', status_flags: ['completed'] });
libraryRows.push(library(contents[0], uidB));
const progress = (c, s, n, at, owner = uid, serial = n) => {
  const e = episode(c, s, n);
  return { id: id('6', Number(c.id.slice(-12)) * 100 + serial + (owner === uidB ? 10000000 : 0)), user_id: owner, content_id: c.id, episode_id: e.id, watched_at: at, episodes: { season_id: e.season_id, episode_number: n } };
};
const progressRows = [
  progress(contents[0], 2, 9, '2026-11-01T12:00:00Z', uid, 29),
  progress(contents[0], 1, 2, '2026-11-26T12:00:00Z'),
  progress(contents[1], 1, 4, '2026-11-26T12:00:00Z'),
  progress(contents[4], 1, 3, '2026-11-01T12:00:00Z'),
  { id: id('6', 999991), user_id: uid, content_id: contents[4].id, episode_id: id('5', 999991), watched_at: '2026-11-27T12:00:00Z', episodes: null },
  progress(contents[5], 1, 3, '2026-11-26T12:00:00Z'), progress(contents[5], 1, 7, '2026-11-26T12:00:00Z'),
  progress(contents[7], 1, 2, '2026-11-26T12:00:00Z'), progress(contents[0], 1, 5, '2026-11-27T12:00:00Z', uidB)
];
function displayTitle(row) { return row.contents.title_primary; } // 현재 기준(155 카드 이름): Kitsu는 시즌 등록에도 저장된 제목을 쓴다.
const expectedLabel = (s, n) => `시즌 ${s} · ${n}화까지 시청`;
const byLabel = (p, text) => p.locator('[aria-label=' + JSON.stringify('마지막 시청: ' + text) + ']');
const button = (p, name) => p.getByRole('button', { name, exact: true });
async function settle(p) { await p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); }
const session = which => ({ access_token: which === 'B' ? 'synthetic-only-b' : 'synthetic-only', refresh_token: 'synthetic-refresh', expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: 'bearer', user: { id: which === 'B' ? uidB : uid, email: 'lastwatched-' + which + '@example.invalid', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {} } });
async function fixture(profile, result) {
  const context = await browser.newContext({ viewport: { width: profile.width, height: profile.height }, isMobile: profile.mobile, hasTouch: profile.mobile, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const f = { context, profile, result, rows: structuredClone(libraryRows), progress: structuredClone(progressRows), reads: [], writes: [], blocked: [], errors: [], pageErrors: [], hydration: [], phase: 'setup', held: [] };
  let holdNext = false, gateResolve; let gate;
  await context.addInitScript(initial => { const chosen = localStorage.getItem('qa111-auth') || JSON.stringify(initial); localStorage.setItem('qa111-auth', chosen); localStorage.setItem('sb-fixture-auth-token', chosen); }, session('A'));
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
    const paged = rows => { const start = Number(url.searchParams.get('offset') || 0), size = Number(url.searchParams.get('limit') || 1000); return rows.slice(start, start + size); };
    const shape = rows => (request.headers().accept || '').includes('pgrst.object') ? rows[0] || null : rows;
    try {
      let data;
      if (url.pathname.endsWith('/user_episode_progress') && method === 'POST' && f.allowEpisodeToggle) {
        assert.equal(actor, 'A'); const input = request.postDataJSON();
        assert.equal(input.user_id, uid); assert.equal(input.content_id, contents[0].id);
        assert.equal(input.episode_id, episode(contents[0], 1, 6).id); assert.ok(Number.isFinite(Date.parse(input.watched_at)));
        f.writes.push({ ...entry, payload: structuredClone(input), syntheticEpisodeToggle: true });
        const existing = f.progress.find(r => r.user_id === input.user_id && r.episode_id === input.episode_id);
        const e = episode(contents[0], 1, 6); const value = { ...input, id: existing?.id || id('6', 999998), episodes: { season_id: e.season_id, episode_number: e.episode_number } };
        if (existing) Object.assign(existing, value); else f.progress.push(value);
        return route.fulfill({ status: 204, headers });
      } else if (url.pathname.endsWith('/functions/v1/get-content-detail')) {
        assert.equal(method, 'POST'); const input = request.postDataJSON(); const c = contents.find(c => c.source_id === String(input.external_id)); assert.ok(c);
        data = { content: { ...c, cast: [], crew: [], content_id: c.id }, seasons: seasons.filter(s => s.content_id === c.id), from_db: true };
      } else if (url.pathname.endsWith('/functions/v1/get-watch-providers')) { assert.equal(method, 'POST'); data = { lookup_version: 2, provider_scope: null, requested_season_number: null, region: 'KR', providers: {}, link: null }; }
      else {
        if (!['GET', 'HEAD'].includes(method)) { f.writes.push(entry); throw new Error('Unexpected fixture mutation ' + url.pathname); }
        if (url.pathname.endsWith('/auth/v1/user')) data = session(actor).user;
        else if (url.pathname.endsWith('/profiles')) data = shape([{ id: owner, search_filters: {}, subscribed_ott_ids: [] }]);
        else if (url.pathname.endsWith('/user_library_items')) { assert.notEqual(actor, 'anon'); data = shape(paged(filtered(f.rows.filter(r => r.user_id === owner)))); }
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
  f.switchAccount = async which => f.page.evaluate(value => { localStorage.setItem('qa111-auth', JSON.stringify(value)); localStorage.setItem('sb-fixture-auth-token', JSON.stringify(value)); const bc = new BroadcastChannel('sb-fixture-auth-token'); bc.postMessage({ event: 'SIGNED_IN', session: value }); bc.close(); }, session(which));
  f.holdNextProgress = () => { holdNext = true; gate = new Promise(resolve => { gateResolve = resolve; }); };
  f.waitForHold = () => gate;
  f.release = () => { for (const resolve of f.held.splice(0)) resolve(); };
  f.close = async () => { f.release(); await context.close(); };
  return f;
}
async function openLibrary(f, view = 'detail', query = '최근 비교 작품') {
  f.phase = 'open-library-' + view;
  const url = new URL('/library', base); url.searchParams.set('status', 'all'); url.searchParams.set('view', view); if (query) url.searchParams.set('q', query);
  assert.equal((await f.page.goto(url.href)).status(), 200);
  await f.page.getByRole('textbox', { name: '라이브러리 검색', exact: true }).waitFor();
  await f.page.getByText('최근 비교 작품', { exact: true }).first().waitFor();
}
async function search(f, query) {
  await f.page.getByRole('textbox', { name: '라이브러리 검색', exact: true }).fill(query);
  await f.page.waitForURL(url => (url.searchParams.get('q') || '') === query);
  for (let n = 0; n < 4; n++) await settle(f.page);
}
async function card(f, row) {
  if (row.season_number != null) { // 현재 기준(155 카드 이름): 두 시즌 등록의 표시 제목이 같다.
    const nextEpisode = row.season_number === 1 ? 3 : 10; // 현재 기준(155 카드 이름): 합성 기록의 이어보기 회차로 등록을 구분한다.
    const resume = f.page.getByRole('button', { name: new RegExp('Kitsu 10화 중 .*다음은 ' + nextEpisode + '화예요') }); // 현재 기준(155 카드 이름): 해당 등록의 이어보기 버튼.
    return button(resume.locator('..'), displayTitle(row) + ', Kitsu 상세 보기'); // 현재 기준(155 카드 이름): 같은 카드 안의 상세 버튼.
  } // 현재 기준(155 카드 이름): 작품 전체 등록은 아래에서 제목으로 찾는다.
  const title = f.page.getByText(displayTitle(row), { exact: true }).filter({ visible: true }).first();
  await title.waitFor();
  return title.locator('xpath=ancestor::*[@role="button"][1]');
}
async function expectCard(f, row, expected, options = {}) {
  await search(f, row.contents.title_primary);
  const c = await card(f, row); await c.scrollIntoViewIfNeeded();
  const labels = c.locator('[aria-label^="마지막 시청: "]');
  if (expected) { await labels.filter({ hasText: expected }).waitFor(); assert.equal(await labels.count(), 1); assert.equal(await labels.innerText(), expected); assert.equal(await labels.getAttribute('aria-label'), '마지막 시청: ' + expected); }
  else assert.equal(await labels.count(), 0, 'Do not invent last viewing from progress or incomplete records');
  if (expected) {
    const geometry = await labels.evaluate(el => { const r = el.getBoundingClientRect(), s = getComputedStyle(el); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height, viewport: innerWidth, documentOverflow: Math.max(0, document.documentElement.scrollWidth - innerWidth), fontSize: s.fontSize, fontVariantNumeric: s.fontVariantNumeric, tabIndex: el.tabIndex, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }; });
    assert.ok(geometry.left >= -1 && geometry.right <= geometry.viewport + 1, 'Label stays within viewport');
    assert.equal(geometry.documentOverflow, 0); assert.notEqual(geometry.tabIndex, 0, 'Informative label adds no tab stop');
    assert.ok(geometry.scrollWidth <= geometry.clientWidth + 1, 'Wrap instead of horizontal clipping');
    (f.result.cardObservations ??= []).push({ phase: f.phase, itemId: row.id, title: displayTitle(row), expected, geometry });
  } else (f.result.cardObservations ??= []).push({ phase: f.phase, itemId: row.id, title: displayTitle(row), expected: null });
  if (options.continueText) assert.ok((await c.locator('..').innerText()).includes(options.continueText), 'Existing maximum progress/continue copy remains separate');
  return c;
}
function batchContract(f) {
  const requests = f.reads.filter(r => r.path.endsWith('/user_episode_progress'));
  assert.ok(requests.length > 0); assert.ok(requests.every(r => r.query.select?.split(',').includes('watched_at')), 'Library batch projection includes watched_at');
  assert.ok(requests.every(r => r.query.content_id?.startsWith('in.(')), 'Never fetch progress per card');
  return requests.map(r => ({ actor: r.actor, phase: r.phase, inCount: r.query.content_id.slice(4, -1).split(',').length, select: r.query.select, offset: r.query.offset || '0', limit: r.query.limit || '1000' }));
}
function journey(name, profile, run) {
  test('lastwatched111 ' + name + ' ' + profile.width, { timeout: 150000 }, async () => {
    const result = { name, ...profile, passed: false }; let f;
    try { f = await fixture(profile, result); await run(f, result); assert.deepEqual(f.errors, []); assert.deepEqual(f.writes, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); result.passed = true; }
    catch (e) { result.failure = { phase: f?.phase, message: e.message, url: f?.page.url(), body: (await f?.page.locator('body').innerText().catch(() => ''))?.slice(0, 2500) }; throw e; }
    finally { if (f) Object.assign(result, { requests: f.reads, writes: f.writes, blocked: f.blocked, fixtureErrors: f.errors, pageErrors: f.pageErrors, hydration: f.hydration, projectionIncludesWatchedAt: f.reads.filter(x => x.path.endsWith('/user_episode_progress')).map(x => x.query.select?.split(',').includes('watched_at')) }); reports.push(result); fs.writeFileSync(path.join(artifacts, 'report.json'), JSON.stringify({ metadata, reports }, null, 2)); await f?.close(); }
  });
}
for (const profile of profiles) journey('list gallery raw chronology and boundaries', profile, async (f, result) => {
  for (const view of ['detail', 'gallery']) {
    await openLibrary(f, view); f.phase = 'matrix-' + view;
    await expectCard(f, libraryRows[0], expectedLabel(1, 2), { continueText: '다음: 20화 · 19/20화' });
    await expectCard(f, libraryRows.find(r => r.content_id === contents[0].id && r.season_number === 1), expectedLabel(1, 2));
    await expectCard(f, libraryRows.find(r => r.content_id === contents[0].id && r.season_number === 2), expectedLabel(2, 9));
    await expectCard(f, libraryRows[1], expectedLabel(1, 4));
    for (const i of [2, 3, 4, 5, 6]) await expectCard(f, libraryRows[i], null);
    await expectCard(f, libraryRows[7], expectedLabel(1, 2));
    result['batch-' + view] = batchContract(f);
  }
  result.compact = 'No production route passes ContentCard compact=true; no test-only route injected';
});
journey('changed server refresh and real detail back', profiles[1], async (f, result) => {
  await openLibrary(f, 'gallery'); await expectCard(f, libraryRows[0], expectedLabel(1, 2));
  f.progress.push(progress(contents[0], 1, 4, '2026-11-28T12:00:00Z', uid, 44));
  f.phase = 'browser-reload-new-server-record'; await f.page.reload(); await expectCard(f, libraryRows[0], expectedLabel(1, 4));
  const before = { path: new URL(f.page.url()).pathname, q: new URL(f.page.url()).searchParams.get('q'), view: new URL(f.page.url()).searchParams.get('view') };
  const c = await card(f, libraryRows[0]); await c.click(); await f.page.waitForURL(url => url.pathname === '/content/' + contents[0].id);
  await button(f.page, '뒤로').waitFor(); f.phase = 'header-back-current-card'; await button(f.page, '뒤로').click(); await f.page.waitForURL(url => url.pathname === '/library');
  assert.equal(new URL(f.page.url()).searchParams.get('q'), before.q); assert.equal(new URL(f.page.url()).searchParams.get('view'), before.view);
  await expectCard(f, libraryRows[0], expectedLabel(1, 4)); result.batch = batchContract(f);
});
journey('SDK account switch delayed previous batch', profiles[1], async (f, result) => {
  await openLibrary(f, 'gallery'); await expectCard(f, libraryRows[0], expectedLabel(1, 2));
  f.holdNextProgress(); f.phase = 'reload-A-held'; const reload = f.page.reload({ waitUntil: 'domcontentloaded' }); await f.waitForHold(); await reload;
  f.phase = 'SDK-switch-B'; const bRead = f.page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/user_episode_progress') && r.request().headers().authorization === 'Bearer synthetic-only-b'); await f.switchAccount('B'); await bRead;
  await byLabel(f.page, expectedLabel(1, 5)).waitFor(); const late = f.page.waitForResponse(r => new URL(r.url()).pathname.endsWith('/user_episode_progress') && r.request().headers().authorization === 'Bearer synthetic-only'); f.release(); await late;
  for (let i = 0; i < 12; i++) await settle(f.page);
  assert.equal(await byLabel(f.page, expectedLabel(1, 2)).count(), 0); await byLabel(f.page, expectedLabel(1, 5)).waitFor();
  result.actualBProgressRequests = f.reads.filter(x => x.actor === 'B' && x.path.endsWith('/user_episode_progress')).length; assert.ok(result.actualBProgressRequests > 0); result.batch = batchContract(f);
});
journey('batch reuse no card query or writes', profiles[3], async (f, result) => {
  await openLibrary(f, 'detail'); await expectCard(f, libraryRows[0], expectedLabel(1, 2));
  const before = f.reads.filter(x => x.path.endsWith('/user_episode_progress')).length;
  for (const i of [1, 3, 7, 10]) await search(f, libraryRows[i].contents.title_primary);
  await search(f, ''); await f.page.getByRole('button').filter({ has: f.page.getByText('갤러리', { exact: true }) }).click(); await f.page.waitForURL(url => url.searchParams.get('view') === 'gallery'); await expectCard(f, libraryRows[0], expectedLabel(1, 2));
  assert.equal(f.reads.filter(x => x.path.endsWith('/user_episode_progress')).length, before, 'Search/view/render reuse one library query');
  result.batch = batchContract(f); assert.equal(before, 2, '109 distinct content IDs use two100-ID batches, not one request per card');
});

// Separate existing write-flow regression: the original seven read-only cases
// still assert writes=[] above; only this case permits one synthetic upsert.
test('lastwatched111 actual episode checkbox invalidates current card 390', { timeout: 45000 }, async () => {
  const result = { name: 'actual episode checkbox invalidates current card', ...profiles[1], passed: false, expectedSyntheticEpisodeWrites: 1 }; let f;
  try {
    f = await fixture(profiles[1], result); f.allowEpisodeToggle = true;
    await openLibrary(f, 'detail'); await expectCard(f, libraryRows[0], expectedLabel(1, 2));
    let documentRequests = 0; f.page.on('request', request => { if (request.isNavigationRequest() && request.resourceType() === 'document') documentRequests++; });
    f.phase = 'actual-continue-entry';
    await button(f.page, '최근 비교 작품, Kitsu 20화 중 19화까지 시청했어요. 다음은 20화예요.').click();
    await f.page.waitForURL(url => url.pathname === '/content/' + contents[0].id + '/episodes');
    await button(f.page, '시즌 1').click(); // 현재 기준(157 시즌 선택): 다음 회차로 열린 목록에서 검사할 시즌 1을 선택한다.
    await f.page.getByTestId('episode-screen-heading').filter({ hasText: '시즌 1' }).waitFor(); // 현재 기준(157 시즌 선택): 시즌 전환 뒤 6화를 찾는다.
    const check = f.page.getByRole('checkbox', { name: '6화 시청 완료', exact: true }); await check.waitFor(); assert.equal(await check.isChecked(), false);
    f.phase = 'actual-episode-six-check';
    const saved = f.page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/user_episode_progress') && response.request().method() === 'POST');
    await check.click(); assert.equal((await saved).status(), 204); await f.page.waitForFunction(() => document.querySelector('[role="checkbox"][aria-label="6화 시청 완료"]')?.getAttribute('aria-checked') === 'true');
    assert.equal(f.writes.length, 1);
    f.phase = 'header-back-no-reload-current-label'; await button(f.page, '뒤로').click(); await f.page.waitForURL(url => url.pathname === '/library');
    await expectCard(f, libraryRows[0], expectedLabel(1, 6), { continueText: '다음: 20화 · 19/20화' });
    assert.equal(documentRequests, 0, 'UI transition and cache invalidation need no document reload');
    assert.equal(f.writes.length, 1); assert.equal(f.progress.filter(r => r.user_id === uid && r.episode_id === episode(contents[0], 1, 6).id).length, 1);
    assert.ok(f.progress.some(r => r.user_id === uid && r.episode_id === episode(contents[0], 2, 9).id));
    const batchesAfterSave = f.reads.filter(r => r.path.endsWith('/user_episode_progress') && r.method === 'GET' && r.query.content_id?.startsWith('in.(') && r.at >= f.writes[0].at);
    assert.ok(batchesAfterSave.length > 0, 'Mutation invalidates the shared batch query'); result.batchesAfterSave = batchesAfterSave.length; result.documentNavigationsAfterEntry = documentRequests;
    assert.deepEqual(f.errors, []); assert.deepEqual(f.blocked, []); assert.deepEqual(f.pageErrors, []); assert.deepEqual(f.hydration, []); result.passed = true;
  } catch (e) { result.failure = { phase: f?.phase, message: e.message, url: f?.page.url(), body: (await f?.page.locator('body').innerText().catch(() => ''))?.slice(0, 2500) }; throw e; }
  finally { if (f) Object.assign(result, { requests: f.reads, writes: f.writes, blocked: f.blocked, fixtureErrors: f.errors, pageErrors: f.pageErrors, hydration: f.hydration }); reports.push(result); fs.writeFileSync(path.join(artifacts, 'report.json'), JSON.stringify({ metadata, reports }, null, 2)); await f?.close(); }
});
