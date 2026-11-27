// Run against a static export built with https://fixture.invalid, never a live API.
// See docs/95_progress_draft_and_status_confirmation_fixes_spec.md, section 13.
const { test, before, after } = require('node:test');
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const artifacts = process.env.SCENENOTE_UI_ARTIFACTS || fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'scenenote-ui-journey-'));
fs.mkdirSync(artifacts, { recursive: true });
const base = 'http://127.0.0.1:8081', api = 'https://fixture.invalid';
let fixtureServer;
before(async () => {
    assert.ok(process.env.SCENENOTE_UI_WEB_ROOT, 'Set SCENENOTE_UI_WEB_ROOT to the synthetic static export directory');
    const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
    assert.ok(fs.existsSync(path.join(webRoot, 'index.html')), 'Static export index.html is missing');
    const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
    fixtureServer = http.createServer((request, response) => {
        let relative;
        try {
            relative = decodeURIComponent(new URL(request.url, base).pathname).replace(/^\/+/, '');
        } catch {
            response.writeHead(400).end();
            return;
        }
        // Match the relevant vercel.json rewrites, including external IDs with a colon.
        const dynamic = relative.replace(/^(content|pins|people)\/[^/]+/, '$1/[id]');
        const candidates = [relative, relative + '.html', path.join(relative, 'index.html'), dynamic + '.html'];
        const file = candidates.map(candidate => path.resolve(webRoot, candidate)).find(candidate =>
            candidate.startsWith(webRoot + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile());
        if (!file) {
            response.writeHead(404).end();
            return;
        }
        response.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream' });
        fs.createReadStream(file).pipe(response);
    });
    await new Promise((resolve, reject) => {
        fixtureServer.once('error', reject);
        fixtureServer.listen(8081, '127.0.0.1', resolve);
    });
});
after(async () => {
    if (fixtureServer?.listening) await new Promise(resolve => fixtureServer.close(resolve));
});
const ids = { user: '10000000-0000-4000-8000-000000000096', content: '20000000-0000-4000-8000-000000000096', library: '30000000-0000-4000-8000-000000000096', season: '40000000-0000-4000-8000-000000000096' };
const result = { external_source: 'anilist', external_id: '950096', content_type: 'anime', title_primary: '별의 여행', title_original: 'Synthetic journey', poster_url: null, overview: '합성 계정으로 검증하는 시청 기록', air_year: 2026, air_date: '2026-01-01', end_date: '2026-04-01', has_seasons: false, episode_count: 12, genres: [] };
const content = { id: ids.content, source_api: 'anilist', source_id: '950096', ...result, content_genres: [] };
const user = { id: ids.user, email: 'journey@example.invalid', role: 'authenticated', aud: 'authenticated', app_metadata: {}, user_metadata: {} };
const session = { access_token: 'synthetic-only', refresh_token: 'synthetic-refresh', expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: 'bearer', user };
const reports = [];
// Layout viewport changes are a Chromium fallback, not a native iOS keyboard.
async function reachableControl(page, locator) {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    const viewport = await page.evaluate(() => ({ top: window.visualViewport?.offsetTop ?? 0, height: window.visualViewport?.height ?? innerHeight, width: innerWidth }));
    assert.ok(box && box.y >= viewport.top && box.y + box.height <= viewport.top + viewport.height);
    assert.ok(box.x >= 0 && box.x + box.width <= viewport.width);
    assert.ok(await locator.evaluate((node, point) => {
        const hit = document.elementFromPoint(point.x, point.y);
        return hit === node || node.contains(hit);
    }, { x: box.x + box.width / 2, y: box.y + box.height / 2 }), 'The control must not be covered');
}
async function testJourney(browser, width) {
    const ctx = await browser.newContext({ viewport: { width, height: 812 }, reducedMotion: 'reduce' });
    const row = { id: ids.library, user_id: ids.user, content_id: ids.content, season_number: null, status: 'wishlist', status_flags: ['wishlist'], added_at: '2026-01-01', updated_at: '2026-01-01', watch_count: 1, manual_watched_season_number: null, manual_watched_episode_number: 1, manual_progress_updated_at: '2026-01-01', contents: content };
    const writes = [], reads = [], errors = [], blocked = [];
    let failNextProgress = false;
    await ctx.addInitScript(s => localStorage.setItem('sb-fixture-auth-token', JSON.stringify(s)), session);
    await ctx.route('**/*', async (route) => {
        const req = route.request(), url = new URL(req.url()), path = url.pathname;
        if (url.origin === base)
            return route.continue();
        if (url.origin !== api) {
            blocked.push(url.origin);
            return route.abort();
        }
        const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,PATCH,HEAD,OPTIONS' };
        if (req.method() === 'OPTIONS')
            return route.fulfill({ status: 204, headers });
        const single = (req.headers().accept || '').includes('pgrst.object');
        let data = single ? null : [];
        if (path.endsWith('/auth/v1/user'))
            data = user;
        if (path.endsWith('/user_library_items')) {
            if (req.method() === 'PATCH') {
                const patch = req.postDataJSON();
                assert.equal(url.searchParams.get('id'), 'eq.' + ids.library);
                writes.push(patch);
                if (failNextProgress && 'manual_watched_episode_number' in patch) {
                    failNextProgress = false;
                    await new Promise(resolve => setTimeout(resolve, 150));
                    return route.fulfill({ status: 503, json: { message: 'synthetic progress save failure' }, headers });
                }
                Object.assign(row, patch);
                data = single ? { id: ids.library } : [{ id: ids.library }];
            }
            else
                data = single ? row : [row];
        }
        else if (path.endsWith('/functions/v1/search-content')) {
            const body = req.postDataJSON();
            reads.push({ name: 'search-content', body });
            data = { results: [result], sources: ['anilist'], failedSources: [], total: 1, page: 1, hasNextPage: false, partial: false };
        }
        else if (path.endsWith('/functions/v1/get-content-detail')) {
            reads.push({ name: 'get-content-detail', body: req.postDataJSON() });
            data = { content: { ...result, content_id: ids.content, cast: [], crew: [] }, seasons: [{ season_id: ids.season, season_number: 1, title: '시즌1', episode_count: 12, air_year: 2026 }], from_db: true };
        }
        else if (path.endsWith('/functions/v1/fetch-episodes')) {
            reads.push({ name: 'fetch-episodes', body: req.postDataJSON() });
            data = { released_episodes: Array.from({ length: 12 }, (_, i) => ({ episode_number: i + 1, title: (i + 1) + '화', air_date: '2026-01-01', url: 'https://example.invalid/' + (i + 1) })), released_episodes_source: 'anilist', released_episode_number: 12, episodes: [] };
        }
        else if (path.endsWith('/functions/v1/get-watch-providers')) {
            reads.push({ name: 'get-watch-providers', body: req.postDataJSON() });
            data = { lookup_version: 2, requested_season_number: null, provider_scope: null, external_source: 'tmdb', external_id: '950096', region: 'KR', providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: '2026-01-01' };
        }
        else if (path.endsWith('/functions/v1/search-people'))
            data = { results: [], total: 0, failedSources: [] };
        else if (path.includes('/functions/'))
            data = { results: [], items: [], recommendations: [], failedSources: [], has_more: false };
        else if (path.endsWith('/contents'))
            data = single ? content : [content];
        else if (path.endsWith('/seasons'))
            data = [{ id: ids.season, content_id: ids.content, season_number: 1, episode_count: 12, title: '시즌1' }];
        else if (req.method() !== 'GET' && req.method() !== 'HEAD') {
            errors.push('unexpected write ' + path);
            return route.abort();
        }
        return route.fulfill({ status: 200, json: data, headers });
    });
    let phase = 'search';
    const p = await ctx.newPage();
    p.setDefaultTimeout(15000);
    p.on('pageerror', e => errors.push({ message: e.message, phase }));
    const radio = n => p.getByRole('radio', { name: n + '화까지 봄', exact: true });
    const button = name => p.getByRole('button', { name, exact: true });
    const search = () => p.getByRole('textbox', { name: '콘텐츠 검색어', exact: true });
    const open = async () => { const target = button('별의 여행 상세 보기'); await target.waitFor(); await target.focus(); await p.keyboard.press('Enter'); await radio(row.manual_watched_episode_number).waitFor(); };
    const back = async () => { await button('뒤로').focus(); await p.keyboard.press('Enter'); await search().waitFor(); assert.equal(await search().inputValue(), '별의 여행'); await button('별의 여행 상세 보기').waitFor(); };
    const selected = async (n) => assert.equal(await radio(n).getAttribute('aria-checked'), 'true');
    const stateWrites = () => writes.filter(x => 'status' in x || 'status_flags' in x);
    const progressWrites = () => writes.filter(x => 'manual_watched_episode_number' in x);
    try {
        await p.goto(base + '/search');
        await search().fill('별의 여행');
        await search().press('Enter');
        await button('별의 여행 상세 보기').waitFor();
        assert.ok(reads.some(x => x.name === 'search-content' && x.body.query === '별의 여행'));
        await p.screenshot({ path: artifacts + '/search-' + width + '.png', fullPage: true });
        await open();
        const externalUrl = p.url();
        assert.match(externalUrl, /anilist(?:%3A|:)950096/);
        assert.ok(reads.some(x => x.name === 'get-content-detail' && x.body.external_id === '950096'));
        await selected(1);
        await radio(4).focus();
        await p.keyboard.press('Space');
        await selected(4);
        await p.getByText('저장 전', { exact: true }).waitFor();
        const draftCard = p.getByText('시청 진행', { exact: true }).locator('../..');
        for (const height of [400, 300, 812]) {
            await p.setViewportSize({ width, height });
            await radio(4).focus();
            await selected(4);
            await reachableControl(p, draftCard.getByRole('button', { name: '저장', exact: true }));
            await reachableControl(p, draftCard.getByRole('button', { name: '되돌리기', exact: true }));
            assert.equal(writes.length, 0);
        }
        await p.setViewportSize({ width: width === 360 ? 390 : 360, height: 812 });
        await p.waitForTimeout(150);
        await selected(4);
        assert.equal(writes.length, 0);
        await p.setViewportSize({ width, height: 812 });
        p.once('dialog', dialog => dialog.dismiss());
        await button('되돌리기').focus();
        await p.keyboard.press('Enter');
        await selected(4);
        assert.equal(writes.length, 0);
        await back();
        assert.equal(writes.length, 0);
        await open();
        await selected(1);
        assert.equal(writes.length, 0);
        // Save one value, reject the status suggestion, then reopen and confirm the saved value.
        await radio(2).focus();
        await p.keyboard.press('Space');
        const card = p.getByText('시청 진행', { exact: true }).locator('../..');
        await card.getByRole('button', { name: '저장', exact: true }).focus();
        await p.keyboard.press('Enter');
        await button('보는 중으로 변경').waitFor();
        assert.equal(progressWrites().length, 1);
        assert.equal(progressWrites()[0].manual_watched_episode_number, 2);
        assert.equal(progressWrites()[0].manual_watched_season_number, null);
        assert.equal(stateWrites().length, 0);
        await button('알림 닫기').focus();
        await p.keyboard.press('Enter');
        assert.equal(row.status, 'wishlist');
        await back();
        await open();
        await selected(2);
        assert.equal(row.status, 'wishlist');
        assert.equal(writes.length, 1);
        // A second explicit save may offer the action again. Accepting it is the sole status write.
        await radio(3).focus();
        await p.keyboard.press('Space');
        await card.getByRole('button', { name: '저장', exact: true }).focus();
        await p.keyboard.press('Enter');
        await button('보는 중으로 변경').waitFor();
        assert.equal(stateWrites().length, 0);
        await button('보는 중으로 변경').focus();
        await p.keyboard.press('Enter');
        await p.waitForTimeout(200);
        assert.equal(stateWrites().length, 1);
        assert.equal(row.status, 'watching');
        assert.equal(row.manual_watched_episode_number, 3);
        await back();
        await open();
        await selected(3);
        const writeCount = writes.length;
        // Full reload must restore from API instead of only the in-memory Query cache.
        phase = 'reload-external-detail';
        const reloadResponse = await p.reload();
        assert.equal(reloadResponse.status(), 200);
        await radio(3).waitFor();
        await selected(3);
        assert.equal(writes.length, writeCount);
        const reloadExtraWrites = writes.length - writeCount;
        assert.equal(await button('보는 중').getAttribute('aria-pressed'), 'true');
        assert.equal(await card.getByRole('button', { name: '저장', exact: true }).isDisabled(), true);
        // A failed optimistic save must retain the draft while stored data rolls back.
        failNextProgress = true;
        await radio(5).focus();
        await p.keyboard.press('Space');
        await card.getByRole('button', { name: '저장', exact: true }).focus();
        await p.keyboard.press('Enter');
        await p.getByText('시청 진행을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.', { exact: true }).waitFor();
        assert.equal(row.manual_watched_episode_number, 3);
        await selected(5);
        assert.equal(await card.getByRole('button', { name: '저장', exact: true }).isDisabled(), false);
        await p.setViewportSize({ width, height: 300 });
        await radio(5).focus();
        await selected(5);
        await reachableControl(p, button('알림 닫기'));
        await button('알림 닫기').focus();
        await p.keyboard.press('Enter');
        await selected(5);
        await reachableControl(p, card.getByRole('button', { name: '저장', exact: true }));
        await p.screenshot({ path: path.join(artifacts, 'failed-save-draft-' + width + '.png'), fullPage: true });
        const retryResponse = p.waitForResponse(response => response.url().includes('/user_library_items') && response.request().method() === 'PATCH' && response.status() === 200);
        await card.getByRole('button', { name: '저장', exact: true }).focus();
        await p.keyboard.press('Enter');
        await retryResponse;
        await p.setViewportSize({ width, height: 812 });
        await p.waitForFunction(() => document.querySelector('[role="radio"][aria-checked="true"]')?.getAttribute('aria-label') === '5화까지 봄');
        await p.getByRole('button', { name: '보는 중', exact: true }).waitFor();
        await card.getByRole('button', { name: '저장', exact: true }).waitFor({ state: 'visible' });
        await p.waitForFunction(() => [...document.querySelectorAll('[role="button"]')].some(el => el.textContent === '저장' && el.getAttribute('aria-disabled') === 'true'));
        assert.equal(row.manual_watched_episode_number, 5);
        const writesAfterRetry = writes.length;
        await p.reload();
        await radio(5).waitFor();
        await selected(5);
        assert.equal(writes.length, writesAfterRetry);
        const progressBeforeCompletion = progressWrites().length;
        await radio(6).click();
        await button('완료').click();
        await p.getByText('완료로 표시됨', { exact: true }).waitFor();
        await button('보는 중').click();
        await selected(5);
        assert.equal(progressWrites().length, progressBeforeCompletion);
        assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        if (errors.length)
            fs.writeFileSync(artifacts + '/page-errors-' + width + '.json', JSON.stringify(errors, null, 2));
        assert.deepEqual(blocked, []);
        await p.screenshot({ path: artifacts + '/restored-' + width + '.png', fullPage: true });
        reports.push({ width, searchToExternalDetail: true, queryRestoredOnBack: true, unsavedResizeRetained: true, resetCancelledWrites: 0, unsavedReopenEpisode: 1, statusRejectedSavedEpisode: 2, confirmedSavedEpisode: 3, progressWrites: progressWrites().length, statusWrites: stateWrites().length, reloadExtraWrites, failedSaveDraftRetained: true, retryPersistedEpisode: row.manual_watched_episode_number, completedTransitionRestoresSavedValue: true, reducedViewportDraftAndControls: true, errorToastDismissThenRetry: true, browserEngine: 'Chromium', browserVersion: await browser.version(), softwareKeyboard: 'not emulated', pageErrors: errors.length, blockedExternalRequests: blocked.length });
        assert.deepEqual(errors, []);
    }
    finally {
        await ctx.close();
    }
}
for (const width of [360, 390]) {
    test(`search → external detail → progress → reopen at ${width}px`, { timeout: 90000 }, async () => {
        const browser = await chromium.launch({
            ...(process.env.SCENENOTE_CHROMIUM_EXECUTABLE ? { executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE } : {}),
            headless: true
        });
        try {
            await testJourney(browser, width);
        }
        finally {
            await browser.close();
            fs.writeFileSync(path.join(artifacts, 'report.json'), JSON.stringify(reports, null, 2));
        }
    });
}
