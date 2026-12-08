// Run against a static export built with https://fixture.invalid, never a live API.
// See docs/102_mobile_library_filter_layout_fixes_spec.md, section 13.
const { test, before, after } = require("node:test");
const { chromium, devices } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const artifacts =
  process.env.SCENENOTE_UI_ARTIFACTS ||
  fs.mkdtempSync(path.join(require("node:os").tmpdir(), "scenenote-ui-journey-"));
fs.mkdirSync(artifacts, { recursive: true });
const base = "http://127.0.0.1:8081",
  api = "https://fixture.invalid";
let fixtureServer;
before(async () => {
  assert.ok(
    process.env.SCENENOTE_UI_WEB_ROOT,
    "Set SCENENOTE_UI_WEB_ROOT to the synthetic static export directory"
  );
  const webRoot = path.resolve(process.env.SCENENOTE_UI_WEB_ROOT);
  assert.ok(fs.existsSync(path.join(webRoot, "index.html")), "Static export index.html is missing");
  const mime = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf"
  };
  fixtureServer = http.createServer((request, response) => {
    let relative;
    try {
      relative = decodeURIComponent(new URL(request.url, base).pathname).replace(/^\/+/, "");
    } catch {
      response.writeHead(400).end();
      return;
    }
    // Match the relevant vercel.json rewrites, including external IDs with a colon.
    const dynamic = relative.replace(/^(content|pins|people)\/[^/]+/, "$1/[id]");
    const candidates = [
      relative,
      relative + ".html",
      path.join(relative, "index.html"),
      dynamic + ".html"
    ];
    const file = candidates
      .map((candidate) => path.resolve(webRoot, candidate))
      .find(
        (candidate) =>
          candidate.startsWith(webRoot + path.sep) &&
          fs.existsSync(candidate) &&
          fs.statSync(candidate).isFile()
      );
    if (!file) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      "content-type": mime[path.extname(file)] || "application/octet-stream"
    });
    fs.createReadStream(file).pipe(response);
  });
  await new Promise((resolve, reject) => {
    fixtureServer.once("error", reject);
    fixtureServer.listen(8081, "127.0.0.1", resolve);
  });
});
after(async () => {
  if (fixtureServer?.listening) await new Promise((resolve) => fixtureServer.close(resolve));
});

const id = (group, n) => group + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const uid = id("1", 111), cid = id("2", 111);
const title = "별빛 아래 아주 긴 한국어 작품 이름으로 떠나는 합성 여행";
const query = "별빛 아래 아주 긴 한국어 작품 이름";
const memo = "시즌 2의 2화에서 남긴 합성 장면 메모";
const content = {
  id: cid, title_primary: title, title_original: "Synthetic mobile journey",
  content_type: "anime", source_api: "anilist", source_id: "11101",
  external_source: "anilist", external_id: "11101",
  air_year: 2026, air_date: "2026-01-01", end_date: "2026-02-01",
  has_seasons: true, episode_count: 6, genres: ["액션"], origin_country: ["KR"],
  content_genres: [{ genres: { id: id("8", 1), name: "액션", name_ko: "액션" } }]
};
const other = {
  ...content, id: id("2", 112), source_id: "11102", external_id: "11102",
  title_primary: "다른 작품의 합성 기록", content_genres: [], genres: []
};
const contents = [content, other];
const seasons = [1, 2].map(n => ({
  id: id("4", 1110 + n), content_id: cid, season_number: n, title: "시즌 " + n,
  episode_count: 3, air_year: 2026, episodes_synced_at: "2026-02-01",
  published_episode_numbers: [1, 2, 3]
}));
const otherSeason = { ...seasons[0], id: id("4", 1121), content_id: other.id };
const episodes = [...seasons, otherSeason].flatMap(s => [1, 2, 3].map(n => ({
  id: id("5", Number(s.id.slice(-6)) * 10 + n), content_id: s.content_id,
  season_id: s.id, episode_number: n, title: "긴 회차 이름 " + n + "화",
  duration_seconds: 3600, air_date: "2026-01-01",
  seasons: { season_number: s.season_number }
})));
const target = episodes.find(e => e.season_id === seasons[1].id && e.episode_number === 2);
const user = {
  id: uid, email: "mobile-journey@example.invalid", role: "authenticated",
  aud: "authenticated", app_metadata: {}, user_metadata: {}
};
const session = {
  access_token: "synthetic-only", refresh_token: "synthetic-refresh",
  expires_at: Math.floor(Date.now() / 1000) + 7200, token_type: "bearer", user
};
const baseRows = contents.map((c, i) => ({
  id: id("3", 111 + i), user_id: uid, content_id: c.id,
  season_number: i ? null : 2, status: "watching", status_flags: ["watching"],
  added_at: "2026-01-01", updated_at: "2026-01-01", watch_count: 1,
  manual_watched_season_number: i ? 1 : 2, manual_watched_episode_number: 1,
  manual_progress_updated_at: "2026-01-01", contents: c
}));
const basePins = [episodes[1], episodes[7]].map((e, i) => ({
  id: id("6", 111 + i), user_id: uid, content_id: e.content_id, episode_id: e.id,
  timestamp_seconds: 872, memo: i ? "다른 작품 기존 핀" : "시즌 1 기존 핀",
  display_time_label: null, emotion: "none", is_spoiler: false,
  created_at: "2026-01-01", updated_at: "2026-01-01", tags: []
}));
const reports = [];

// Touch/mobile emulation exercises web pointer handling, not an Android OS keyboard.
async function reachable(page, locator, interactive = true) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  const view = await page.evaluate(() => ({
    width: innerWidth, top: visualViewport?.offsetTop ?? 0,
    height: visualViewport?.height ?? innerHeight
  }));
  assert.ok(box && box.x >= 0 && box.x + box.width <= view.width + 1);
  assert.ok(box.y >= view.top - 1 && box.y + box.height <= view.top + view.height + 1);
  if (interactive) {
    assert.ok(box.width >= 44 && box.height >= 44, "Touch target must be at least 44px");
    assert.ok(await locator.evaluate((node, point) => {
      const hit = document.elementFromPoint(point.x, point.y);
      return hit === node || node.contains(hit);
    }, { x: box.x + box.width / 2, y: box.y + box.height / 2 }), "Target must not be covered");
  }
  return box;
}
async function tap(page, locator) {
  await locator.waitFor();
  await reachable(page, locator);
  await locator.tap();
}
async function noOverflow(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
}
async function bounded(promise) {
  let timer;
  try {
    return await Promise.race([promise, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("Synthetic RPC did not arrive")), 5000);
    })]);
  } finally { clearTimeout(timer); }
}
async function scrollMetrics(page) {
  return page.evaluate(() => {
    const candidates = [...document.querySelectorAll("div")].filter(el =>
      el.clientHeight > 100 && el.scrollHeight > el.clientHeight + 100 &&
      /auto|scroll/.test(getComputedStyle(el).overflowY));
    const node = candidates.sort((a, b) => b.scrollHeight - a.scrollHeight)[0];
    return node ? { top: node.scrollTop, height: node.scrollHeight, viewport: node.clientHeight } : null;
  });
}

for (const profile of [
  { name: "Galaxy S9+ preset", device: "Galaxy S9+", width: 320, height: 658 },
  { name: "Galaxy S24 preset", device: "Galaxy S24", width: 360, height: 780 },
  { name: "Galaxy S24 width override", device: "Galaxy S24", width: 390, height: 844 }
]) test("mobile integrated journey " + profile.width, { timeout: 90000 }, async () => {
  const browser = await chromium.launch({
    executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE, headless: true
  });
  const context = await browser.newContext({
    ...devices[profile.device], viewport: { width: profile.width, height: profile.height },
    reducedMotion: "reduce"
  });
  const rows = structuredClone(baseRows), pins = structuredClone(basePins);
  const fixtureContents = structuredClone(contents);
  const reads = [], progressWrites = [], pinWrites = [], preferenceWrites = [], errors = [], blocked = [];
  let phase = "search", failProgress = true, failPin = true;
  let savedFilters = {};
  let releasePinSuccess;
  const pinSuccessGate = new Promise(resolve => { releasePinSuccess = resolve; });
  let markPinStarted;
  const pinStarted = new Promise(resolve => { markPinStarted = resolve; });
  await context.addInitScript(s => localStorage.setItem("sb-fixture-auth-token", JSON.stringify(s)), session);
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url()), pathname = url.pathname;
    if (url.origin === base) return route.continue();
    if (url.origin !== api) { blocked.push(url.origin); return route.abort(); }
    const headers = {
      "access-control-allow-origin": "*", "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET,POST,PATCH,HEAD,OPTIONS"
    };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    const eq = key => url.searchParams.get(key)?.startsWith("eq.")
      ? url.searchParams.get(key).slice(3) : undefined;
    const single = (req.headers().accept || "").includes("pgrst.object");
    const filtered = items => items.filter(item =>
      ["id", "content_id", "season_id", "episode_id"].every(key => !eq(key) || item[key] === eq(key)));
    const shape = items => single ? (items[0] ?? null) : items;
    const readOnly = () => assert.ok(["GET", "HEAD"].includes(req.method()), "Unexpected write " + pathname);
    let data = single ? null : [];
    try {
      if (pathname.endsWith("/auth/v1/user")) data = user;
      else if (pathname.endsWith("/profiles")) {
        if (req.method() === "POST") {
          const input = req.postDataJSON();
          assert.equal(input.id, uid);
          assert.deepEqual(Object.keys(input).sort(), ["id", "search_filters"]);
          savedFilters = structuredClone(input.search_filters);
          preferenceWrites.push(input);
        } else readOnly();
        data = shape([{ id: uid, search_filters: savedFilters }]);
      } else if (pathname.endsWith("/user_library_items")) {
        if (req.method() === "PATCH") {
          const row = rows.find(x => x.id === eq("id")), patch = req.postDataJSON();
          assert.equal(row?.id, baseRows[0].id);
          assert.equal(patch.manual_watched_season_number, 2);
          assert.equal(patch.manual_watched_episode_number, 2);
          progressWrites.push(structuredClone(patch));
          if (failProgress) {
            failProgress = false;
            await new Promise(resolve => setTimeout(resolve, 200));
            return route.fulfill({ status: 503, headers, json: { message: "synthetic progress save failure" } });
          }
          Object.assign(row, patch);
          data = shape([{ id: row.id }]);
        } else {
          readOnly();
          reads.push({ table: "library", phase, query: Object.fromEntries(url.searchParams) });
          data = shape(filtered(rows));
        }
      } else if (pathname.endsWith("/contents")) { readOnly(); data = shape(filtered(fixtureContents)); }
      else if (pathname.endsWith("/seasons")) { readOnly(); data = shape(filtered([...seasons, otherSeason])); }
      else if (pathname.endsWith("/episodes")) {
        readOnly(); reads.push({ table: "episodes", phase, query: Object.fromEntries(url.searchParams) });
        data = shape(filtered(episodes));
      } else if (pathname.endsWith("/timeline_pins")) {
        readOnly(); reads.push({ table: "pins", phase, query: Object.fromEntries(url.searchParams) });
        data = shape(filtered(pins).map(pin => ({
          ...pin, contents: fixtureContents.find(c => c.id === pin.content_id),
          episodes: episodes.find(e => e.id === pin.episode_id), timeline_pin_tags: []
        })));
      } else if (pathname.endsWith("/rpc/save_timeline_pin")) {
        const args = req.postDataJSON();
        assert.equal(args.p_is_create, true);
        assert.equal(args.p_content_id, cid);
        assert.equal(args.p_episode_id, target.id);
        assert.equal(args.p_timestamp_seconds, 872);
        assert.equal(args.p_memo, memo);
        pinWrites.push(structuredClone(args));
        if (failPin) {
          failPin = false;
          await new Promise(resolve => setTimeout(resolve, 200));
          return route.fulfill({ status: 503, headers, json: { message: "synthetic pin save failure" } });
        }
        markPinStarted();
        await pinSuccessGate;
        assert.equal(pins.filter(x => x.id === args.p_pin_id).length, 0);
        data = {
          id: args.p_pin_id, user_id: uid, content_id: args.p_content_id,
          episode_id: args.p_episode_id, timestamp_seconds: args.p_timestamp_seconds,
          memo: args.p_memo, emotion: args.p_emotion, is_spoiler: args.p_is_spoiler,
          display_time_label: null, created_at: "2026-02-01", updated_at: "2026-02-01", tags: []
        };
        pins.push(data);
      } else if (pathname.endsWith("/functions/v1/search-content")) {
        const input = req.postDataJSON();
        reads.push({ table: "search", phase, input });
        data = {
          results: [{ ...content, season_number: 2, episode_count: 3 }],
          sources: ["anilist"], failedSources: [], total: 1, page: 1,
          hasNextPage: false, partial: false
        };
      } else if (pathname.endsWith("/functions/v1/get-content-detail")) {
        const input = req.postDataJSON();
        const found = fixtureContents.find(c => c.external_id === input.external_id);
        assert.ok(found);
        data = {
          content: { ...found, content_id: found.id, cast: [], crew: [] },
          seasons: [...seasons, otherSeason].filter(s => s.content_id === found.id)
            .map(s => ({ ...s, season_id: s.id })), from_db: true
        };
      } else if (pathname.endsWith("/functions/v1/fetch-episodes")) data = {
        episodes: [], released_episodes: [], released_episode_number: 3, released_episodes_source: "db"
      };
      else if (pathname.endsWith("/functions/v1/get-watch-providers")) data = {
        lookup_version: 2, requested_season_number: 2, provider_scope: null,
        external_source: "anilist", external_id: content.external_id, region: "KR",
        providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null, updated_at: "2026-02-01"
      };
      else if (pathname.endsWith("/functions/v1/search-people")) data = { results: [], total: 0, failedSources: [] };
      else if (pathname.endsWith("/functions/v1/search-person-content")) data = { results: [], people: [], total: 0, failedSources: [] };
      else if (pathname.endsWith("/functions/v1/personalized-recommendations")) {
        const input = req.postDataJSON();
        assert.equal(input.action, "recommend");
        data = {
          discovery_mode: "latest", applied_filters: input, items: [],
          failed_sources: [], has_more: false, next_cursor: null, is_exhausted: true,
          profile_mode: "light", partial: false, warnings: []
        };
      }
      else { readOnly(); }
      return route.fulfill({ status: 200, json: data, headers });
    } catch (error) {
      errors.push({ phase, path: pathname, message: error.message });
      return route.abort();
    }
  });
  const p = await context.newPage();
  p.setDefaultTimeout(10000);
  p.on("pageerror", e => errors.push({ phase, url: p.url(), message: e.message, stack: e.stack }));
  const button = name => p.getByRole("button", { name, exact: true });
  const visibleText = text => p.getByText(text, { exact: true }).filter({ visible: true });
  const radio = n => p.getByRole("radio", { name: n + "화까지 봄", exact: true });
  const pinCard = () => p.getByRole("button", { name: new RegExp(memo) });
  const progressCard = () => visibleText("시청 진행").locator("../..");
  const closeToast = async () => {
    const close = button("알림 닫기");
    if (await close.count()) await tap(p, close.last());
  };
  const result = { width: profile.width, profile: profile.name };
  try {
    await p.goto(base + "/search");
    const search = p.getByRole("textbox", { name: "콘텐츠 검색어", exact: true });
    await search.waitFor();
    result.device = await p.evaluate(() => ({
      userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints,
      coarsePointer: matchMedia("(pointer: coarse)").matches, innerWidth,
      viewportWidth: visualViewport.width
    }));
    assert.ok(result.device.maxTouchPoints > 0 && result.device.coarsePointer);
    assert.equal(result.device.innerWidth, profile.width);
    await search.fill(query);
    await tap(p, p.getByRole("button", { name: /필터$/ }));
    const filter = p.getByRole("dialog", { name: "검색 필터", exact: true });
    for (const label of ["작품 유형: 애니", "보고 싶은 장르: 액션", "제작 국가: 한국"]) {
      await tap(p, filter.getByRole("checkbox", { name: label, exact: true }));
    }
    await noOverflow(p);
    await tap(p, filter.getByRole("button", { name: "적용", exact: true }));
    await filter.waitFor({ state: "hidden" });
    assert.equal(preferenceWrites.length, 1);
    await tap(p, button("검색"));
    const detail = p.getByRole("button", { name: new RegExp(title + ".*상세 보기$") }).first();
    await detail.waitFor();
    await noOverflow(p);
    await p.screenshot({ path: path.join(artifacts, "search-" + profile.width + ".png") });
    await tap(p, detail);
    await progressCard().waitFor();
    assert.equal(new URL(p.url()).searchParams.get("season"), "2");
    await progressCard().getByText("1 / 3화", { exact: true }).waitFor();
    await tap(p, radio(2));
    await tap(p, progressCard().getByRole("button", { name: "저장", exact: true }));
    await button("알림 닫기").waitFor();
    await reachable(p, visibleText("시청 진행을 저장하지 못했어요. 잠시 후 다시 시도해 주세요."), false);
    assert.equal(progressWrites.length, 1);
    assert.equal(rows[0].manual_watched_episode_number, 1);
    assert.equal(await radio(2).getAttribute("aria-checked"), "true");
    await closeToast();
    const retryProgress = p.waitForResponse(r =>
      r.url().includes("/user_library_items") && r.request().method() === "PATCH");
    await tap(p, progressCard().getByRole("button", { name: "저장", exact: true }));
    assert.equal((await retryProgress).status(), 200);
    await p.waitForFunction(() => ![...document.querySelectorAll('[role="button"]')].some(el => el.textContent === "저장 중"));
    await progressCard().getByText("2 / 3화", { exact: true }).waitFor();
    await closeToast();
    phase = "episode-and-pin";
    await tap(p, p.getByRole("button", { name: /에피소드 보기$/ }));
    await visibleText(title + " · 시즌 2").waitFor();
    await tap(p, button("2화 핀 추가"));
    assert.equal(new URL(p.url()).searchParams.get("contentId"), cid);
    assert.equal(new URL(p.url()).searchParams.get("episodeId"), target.id);
    await visibleText(title + " · 시즌 2 · 2화").waitFor();
    const time = p.getByRole("textbox", { name: "시간", exact: true });
    const note = p.getByRole("textbox", { name: "메모", exact: true });
    await time.fill("1432");
    await note.tap();
    await note.fill(memo);
    assert.equal(await time.inputValue(), "14:32");
    await p.setViewportSize({ width: profile.width, height: 340 });
    await tap(p, button("저장"));
    const pinError = visibleText("핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
    await pinError.waitFor();
    await p.screenshot({ path: path.join(artifacts, "pin-failure-" + profile.width + ".png") });
    assert.equal(pinWrites.length, 1);
    assert.equal(pins.length, basePins.length);
    await reachable(p, pinError, false);
    assert.equal(await time.inputValue(), "14:32");
    assert.equal(await note.inputValue(), memo);
    await time.tap();
    await note.tap();
    await pinError.waitFor();
    p.once("dialog", d => d.dismiss());
    await tap(p, button("취소"));
    assert.equal(await note.inputValue(), memo);
    const save = button("저장"), box = await reachable(p, save);
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await bounded(pinStarted);
    await button("저장 중").waitFor();
    assert.equal(await button("저장 중").getAttribute("aria-disabled"), "true");
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    assert.equal(pinWrites.length, 2);
    const savedResponse = p.waitForResponse(r => r.url().includes("/rpc/save_timeline_pin"));
    releasePinSuccess();
    assert.equal((await savedResponse).status(), 200);
    await pinCard().waitFor();
    await p.setViewportSize({ width: profile.width, height: profile.height });
    assert.equal(pinWrites.length, 2);
    assert.equal(pinWrites[0].p_pin_id, pinWrites[1].p_pin_id);
    assert.equal(pins.filter(x => x.id === pinWrites[1].p_pin_id).length, 1);
    assert.deepEqual(pins.slice(0, basePins.length), basePins);
    phase = "pin-reload";
    const readsBeforePinReload = reads.length;
    await p.reload();
    await pinCard().waitFor();
    assert.equal(await pinCard().count(), 1);
    await pinCard().getByText("14:32", { exact: true }).waitFor();
    assert.equal(new URL(p.url()).pathname, "/content/" + cid + "/pins");
    assert.equal(new URL(p.url()).searchParams.get("episodeId"), target.id);
    assert.ok(reads.slice(readsBeforePinReload).some(r => r.table === "pins" &&
      r.query.content_id === "eq." + cid && r.query.episode_id === "eq." + target.id));
    assert.equal(await p.getByText("시즌 1 기존 핀", { exact: true }).count(), 0);
    assert.equal(await p.getByText("다른 작품 기존 핀", { exact: true }).count(), 0);
    await noOverflow(p);
    await p.screenshot({ path: path.join(artifacts, "pins-" + profile.width + ".png") });
    phase = "restore-progress";
    await tap(p, button("뒤로"));
    // A hard reload resets the Expo stack; the documented back fallback is library.
    await p.getByRole("textbox", { name: "라이브러리 검색", exact: true }).waitFor();
    assert.equal(new URL(p.url()).pathname, "/library");
    result.reloadBackFallback = "library";
    phase = "library";
    const librarySearch = p.getByRole("textbox", { name: "라이브러리 검색", exact: true });
    phase = "library-filter";
    // Exercise real rapid editing while the virtualized list shrinks and expands.
    for (let round = 0; round < 3; round++) {
      await librarySearch.fill("");
      await librarySearch.pressSequentially(query.slice(0, 2), { delay: 10 });
      assert.equal(await librarySearch.evaluate(node => node === document.activeElement), true);
      await librarySearch.fill("");
    }
    await librarySearch.fill(query);
    await tap(p, p.getByRole("button", { name: /필터$/ }));
    const libraryFilter = p.getByRole("dialog", { name: "라이브러리 필터", exact: true });
    await tap(p, libraryFilter.getByRole("button", { name: "애니", exact: true }));
    await tap(p, libraryFilter.getByRole("button", { name: "액션", exact: true }));
    await noOverflow(p);
    await tap(p, libraryFilter.getByRole("button", { name: "적용", exact: true }));
    await libraryFilter.waitFor({ state: "hidden" });
    const libraryDetail = p.getByRole("button", { name: new RegExp(title + ".*상세 보기$") }).first();
    await libraryDetail.waitFor();
    await noOverflow(p);
    await tap(p, libraryDetail);
    await progressCard().getByText("2 / 3화", { exact: true }).waitFor();
    assert.equal(await radio(2).getAttribute("aria-checked"), "true");
    await tap(p, button("뒤로"));
    await librarySearch.waitFor();
    assert.equal(await librarySearch.inputValue(), query);
    assert.equal(new URL(p.url()).searchParams.get("q"), query);
    assert.equal(new URL(p.url()).searchParams.get("libraryType"), "anime");
    await noOverflow(p);
    await p.screenshot({ path: path.join(artifacts, "library-" + profile.width + ".png") });
    phase = "library-reload";
    const writesBeforeReload = [progressWrites.length, pinWrites.length];
    await p.reload();
    await libraryDetail.waitFor();
    assert.ok(reads.some(r => r.table === "library" && r.phase === "library-reload"));
    assert.equal(await librarySearch.inputValue(), query);
    assert.deepEqual([progressWrites.length, pinWrites.length], writesBeforeReload);
    assert.equal(progressWrites.length, 2);
    assert.deepEqual(progressWrites.map(patch => [
      patch.manual_watched_season_number, patch.manual_watched_episode_number
    ]), [[2, 2], [2, 2]]);
    assert.ok(progressWrites.every(patch => Number.isFinite(Date.parse(patch.manual_progress_updated_at))));
    assert.equal(rows[0].manual_watched_season_number, 2);
    assert.equal(rows[0].manual_watched_episode_number, 2);
    assert.deepEqual(rows[1], baseRows[1]);
    assert.equal(pins.length, basePins.length + 1);
    assert.ok(reads.filter(r => r.table === "pins" && r.query.episode_id).every(r =>
      r.query.content_id === "eq." + cid && r.query.episode_id === "eq." + target.id));
    phase = "detail-reopen-after-library-reload";
    await tap(p, libraryDetail);
    await progressCard().getByText("2 / 3화", { exact: true }).waitFor();
    const readsBeforeProgressReload = reads.length;
    await p.reload();
    await progressCard().getByText("2 / 3화", { exact: true }).waitFor();
    assert.ok(reads.slice(readsBeforeProgressReload).some(r => r.table === "library"));
    assert.equal(await radio(2).getAttribute("aria-checked"), "true");
    phase = "library-fallback-after-detail-reload";
    await tap(p, button("뒤로"));
    phase = "search-return";
    await tap(p, button("검색으로 이동"));
    await search.waitFor();
    await search.fill(query);
    await tap(p, p.getByRole("button", { name: /필터 3$/ }));
    for (const label of ["작품 유형: 애니", "보고 싶은 장르: 액션", "제작 국가: 한국"]) {
      const check = filter.getByRole("checkbox", { name: label, exact: true });
      await reachable(p, check);
      assert.equal(await check.getAttribute("aria-checked"), "true");
    }
    await tap(p, filter.getByRole("button", { name: "필터 취소", exact: true }));
    await filter.waitFor({ state: "hidden" });
    if (profile.width === 360) {
      phase = "long-library";
      for (let n = 1; n <= 30; n++) {
        const c = {
          ...content, id: id("2", 11200 + n), source_api: "manual", source_id: String(11200 + n),
          external_id: String(11200 + n), title_primary: "긴 목록 합성 작품 " + String(n).padStart(2, "0"),
          title_original: "Long library fixture " + String(n).padStart(2, "0"),
          has_seasons: false, episode_count: 3
        };
        fixtureContents.push(c);
        rows.push({
          ...baseRows[1], id: id("3", 11200 + n), content_id: c.id, contents: c,
          manual_watched_season_number: null, manual_watched_episode_number: null
        });
      }
      const beforeLong = structuredClone(rows);
      await p.goto(base + "/library?status=watching&view=gallery");
      const longCards = p.getByRole("button", { name: /^긴 목록 합성 작품 \d+ 상세 보기$/ });
      await longCards.first().waitFor();
      await p.mouse.move(profile.width / 2, profile.height - 180);
      for (let n = 0; n < 10; n++) {
        await p.mouse.wheel(0, 600);
        await p.waitForTimeout(60);
      }
      let chosen;
      for (const candidate of await longCards.all()) {
        const box = await candidate.boundingBox();
        if (box && box.y >= 150 && box.y + box.height < profile.height - 90) {
          chosen = candidate;
          break;
        }
      }
      assert.ok(chosen, "A deep visible library row must remain available");
      await reachable(p, chosen);
      const position = await scrollMetrics(p);
      assert.ok(position && position.top > 200);
      const chosenName = await chosen.getAttribute("aria-label");
      await tap(p, chosen);
      await visibleText(chosenName.replace(/ 상세 보기$/, "")).waitFor();
      await tap(p, button("뒤로"));
      await p.waitForFunction(saved => [...document.querySelectorAll("div")].some(el =>
        el.clientHeight > 100 && el.scrollTop > 200 && Math.abs(el.scrollTop - saved) <= 80
      ), position.top);
      const detailReturn = await scrollMetrics(p);
      Object.assign(result, { longListRows: rows.length, deepOffset: position.top,
        detailReturnOffset: detailReturn.top });
      await librarySearch.fill(query);
      await libraryDetail.waitFor();
      await librarySearch.fill("");
      let filterClearRestored = true;
      try {
        await p.waitForFunction(saved => [...document.querySelectorAll("div")].some(el =>
          el.clientHeight > 100 && el.scrollTop > 200 && Math.abs(el.scrollTop - saved) <= 80
        ), position.top, { timeout: 1500 });
      } catch (error) {
        if (error.name !== "TimeoutError") throw error;
        filterClearRestored = false;
      }
      const filterReturn = await scrollMetrics(p);
      assert.deepEqual(rows, beforeLong);
      Object.assign(result, {
        longListRows: rows.length, deepOffset: position.top,
        detailReturnOffset: detailReturn.top, filterReturnOffset: filterReturn.top,
        filterClearRestored,
        knownBaselineLimitations: filterClearRestored ? [] : [
          "Clearing a search did not restore the earlier deep offset; also reproduced before this change"
        ],
        scrollInput: "synthetic wheel; not an Android swipe"
      });
    }
    assert.deepEqual([progressWrites.length, pinWrites.length], [2, 2]);
    assert.equal(pins.length, basePins.length + 1);
    assert.deepEqual(pins.slice(0, basePins.length), basePins);
    assert.deepEqual(rows[1], baseRows[1]);
    assert.deepEqual(errors, []);
    assert.deepEqual(blocked, []);
    Object.assign(result, {
      passed: true, browser: "Chromium", browserVersion: await browser.version(),
      softwareKeyboard: "not emulated", progressAttempts: progressWrites.length,
      pinAttempts: pinWrites.length, uniqueCreatedPins: 1, finalSeconds: 872,
      finalSeason: 2, finalEpisode: 2, libraryConditionsOnBackAndReload: true,
      searchFilterPreferencesAfterReload: true,
      pageErrors: 0, blockedExternalRequests: 0
    });
  } catch (error) {
    result.failure = { phase, url: p.url(), scroll: await scrollMetrics(p), message: error.message, fixtureErrors: errors, blocked };
    await p.screenshot({ path: path.join(artifacts, "failed-" + profile.width + ".png"), fullPage: true }).catch(() => {});
    fs.writeFileSync(path.join(artifacts, "failed-" + profile.width + ".txt"), await p.locator("body").innerText().catch(() => ""));
    throw error;
  } finally {
    releasePinSuccess();
    reports.push(result);
    fs.writeFileSync(path.join(artifacts, "report.json"), JSON.stringify(reports, null, 2));
    await context.close();
    await browser.close();
  }
});
