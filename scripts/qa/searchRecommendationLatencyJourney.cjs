// Browser timing against a local development server using a synthetic, fully intercepted API.
// Run with Node and the same public Supabase URL as the running Expo app.
const assert = require("node:assert/strict");
const { setTimeout: delay } = require("node:timers/promises");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");

const base = process.env.SCENENOTE_WEB_URL || "http://localhost:8081";
const api = new URL(process.env.EXPO_PUBLIC_SUPABASE_URL || "https://fixture.invalid");
assert.ok(["127.0.0.1", "localhost"].includes(new URL(base).hostname));
assert.notEqual(new URL(base).origin, api.origin, "Use distinct app and API origins so all API requests are intercepted");
const runs = Number(process.env.SCENENOTE_LATENCY_RUNS || 5);
const isBaseline = process.env.SCENENOTE_LATENCY_MODE === "baseline";
const times = { profile: 120, exclusions: 100, library: 200, reviews: 900, seasons: 280, progress: 800, episodes: 700,
  recommendation: Number(process.env.SCENENOTE_LATENCY_RECOMMENDATION_MS || 450) };
const user = { id: "11111111-1111-4111-8111-111111111111", email: "latency@example.invalid", role: "authenticated", aud: "authenticated", app_metadata: {}, user_metadata: {} };
const session = { access_token: "latency-fixture", refresh_token: "latency-fixture-refresh", token_type: "bearer", expires_at: Math.floor(Date.now() / 1000) + 7200, user };
const candidate = index => ({
  title_primary: `합성 추천 작품 ${String(index).padStart(2, "0")}`, title_original: `Synthetic fixture recommendation ${index}`,
  external_source: "anilist", external_id: String(990000 + index), canonical_id: `anilist:${990000 + index}`,
  content_type: "anime", category: "anime", similarity_score: .6, recommendation_reason: "측정용 추천입니다.",
  air_year: 2025, air_date: "2025-11-01", episode_count: 12, genres: ["애니메이션"], origin_country: ["JP"], poster_url: null
});
const work = candidate(0);
const contentId = "22222222-2222-4222-8222-222222222222";
const libraryItem = { id: "33333333-3333-4333-8333-333333333333", user_id: user.id, content_id: contentId, status: "wishlist",
  status_flags: ["wishlist"], season_number: null, watch_count: 0, added_at: "2025-11-01", updated_at: "2025-11-01",
  contents: { id: contentId, source_api: work.external_source, source_id: work.external_id, title_primary: work.title_primary,
    title_original: work.title_original, air_year: work.air_year, content_type: "anime" } };
const feed = Array.from({ length: 13 }, (_, index) => candidate(index));
const firstCard = `${feed[1].title_primary} 빠른 보기`;
const headers = { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET,HEAD,POST,OPTIONS", "access-control-expose-headers": "content-range" };

async function measure(browser) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  const events = [];
  const errors = [];
  const blocked = [];
  const entry = name => events.find(event => event.name === name);
  const page = await context.newPage();
  await context.addInitScript(({ auth, label, registeredLabel, storageKey }) => {
    localStorage.setItem(storageKey, JSON.stringify(auth));
    function checkFirstCard() {
      const labels = Array.from(document.querySelectorAll('[aria-label$="빠른 보기"]')).filter(node => {
        const bounds = node.getBoundingClientRect();
        return bounds.width && bounds.height && bounds.top < innerHeight && bounds.bottom > 0;
      }).map(node => node.getAttribute("aria-label"));
      if (labels.includes(registeredLabel)) window.qaRegisteredCardAppeared = true;
      if (labels.some(name => name.startsWith("합성 추천 작품"))) window.qaAnyCard ??= Date.now();
      if (labels.includes(label)) {
        window.qaFirstCard = Date.now();
        return;
      }
      requestAnimationFrame(checkFirstCard);
    }
    requestAnimationFrame(checkFirstCard);
  }, { auth: session, label: firstCard, registeredLabel: `${work.title_primary} 빠른 보기`,
    storageKey: `sb-${api.hostname.split(".")[0]}-auth-token` });
  await context.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    const table = url.pathname.split("/").at(-1);
    const method = request.method();
    if (url.origin === new URL(base).origin) return route.continue();
    if (url.origin !== api.origin) {
      blocked.push([method, table]);
      return route.abort();
    }
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    const single = request.headers().accept?.includes("pgrst.object");
    const shape = rows => single ? rows[0] ?? null : rows;
    let payload = shape([]);
    let name = table;
    try {
      assert.equal(request.headers().authorization, "Bearer latency-fixture");
      if (table === "user" && url.pathname.includes("/auth/v1/")) payload = user;
      if (table === "profiles") {
        if (url.searchParams.has("id")) assert.equal(url.searchParams.get("id"), `eq.${user.id}`);
        if (url.searchParams.get("select")?.includes("search_filters")) name = "profile";
        payload = shape([{ id: user.id, search_filters: { countryFilters: ["JP"] }, subscribed_otts: [], display_name: "합성 사용자" }]);
      }
      if (table === "user_content_feedback" && url.searchParams.get("action") === "eq.exclude") name = "exclusions";
      if (table === "user_library_items" && method === "GET" && url.searchParams.get("select")?.includes("contents")) {
        name = "library";
        payload = shape([libraryItem]);
      }
      if (table === "user_episode_progress") name = "progress";
      if (table === "personalized-recommendations") {
        const requestBody = request.postDataJSON();
        assert.equal(requestBody.action, "recommend");
        assert.deepEqual(requestBody.countries, ["JP"]);
        name = "recommendation";
        const items = feed.filter(item => !(requestBody.exclude_ids ?? []).includes(item.canonical_id)).slice(0, requestBody.limit);
        payload = { items, next_cursor: null, has_more: false, is_exhausted: true, discovery_mode: "latest", applied_filters: { countries: ["JP"] } };
      } else if (table === "get-content-detail") {
        const item = feed.find(record => record.external_id === String(request.postDataJSON().external_id));
        assert.ok(item);
        payload = { content: { ...item, cast: [], crew: [] }, seasons: [], from_db: false };
      } else if (table === "get-watch-providers") {
        payload = { lookup_version: 2, region: "KR", providers: { flatrate: [], free: [], rent: [], buy: [] }, link: null };
      } else if (table !== "get_genre_stats") {
        assert.ok(["GET", "HEAD"].includes(method), `Unexpected ${method} ${table}`);
      }
      const event = { name, start: Date.now() };
      events.push(event);
      if (times[name]) await delay(times[name]);
      event.ready = Date.now();
      await route.fulfill({ status: 200, headers: method === "HEAD" ? { ...headers, "content-range": "*/0" } : headers,
        ...(method === "HEAD" ? {} : { json: payload }) });
      event.finished = Date.now();
    } catch (error) {
      errors.push(error.message);
      await route.abort().catch(() => {});
    }
  });

  try {
    const navigation = Date.now();
    await page.goto(`${base}/search`, { waitUntil: "commit" });
    const first = await page.waitForFunction(() => window.qaFirstCard, { timeout: 30000 }).then(handle => handle.jsonValue());
    const recommendation = entry("recommendation");
    assert.equal(events.filter(event => event.name === "recommendation").length, 1);
    const necessary = [entry("profile"), entry("exclusions")];
    assert.ok(necessary.every(event => event?.ready <= recommendation.start));
    const firstAnyCard = await page.evaluate(() => window.qaAnyCard);
    assert.equal(await page.evaluate(() => Boolean(window.qaRegisteredCardAppeared)), false);
    assert.equal(await page.getByRole("button", { name: `${work.title_primary} 빠른 보기`, exact: true }).count(), 0);
    assert.ok(entry("reviews")?.ready <= firstAnyCard, "Wait for library metadata before rendering recommendations");
    if (isBaseline) {
      assert.ok(entry("reviews")?.finished <= recommendation.start);
    } else {
      assert.ok(entry("reviews")?.finished === undefined || recommendation.start < entry("reviews").finished,
        "Reviews must not block the first recommendation request");
    }
    assert.deepEqual(blocked, []);
    assert.deepEqual(errors, []);
    const prerequisitesStart = Math.min(...necessary.map(event => event.start), entry("library").start);
    return { navigationToRequestMs: recommendation.start - navigation,
      prerequisitesToRequestMs: recommendation.start - prerequisitesStart,
      responseMs: recommendation.finished - recommendation.start,
      responseToFirstCardMs: first - recommendation.finished,
      navigationToFirstCardMs: first - navigation,
      prerequisitesToFirstCardMs: first - prerequisitesStart,
      prerequisites: events.filter(event => Object.hasOwn(times, event.name)).map(event => ({
        name: event.name, start: event.start - navigation, finish: event.finished === undefined ? null : event.finished - navigation
      })) };
  } catch (error) {
    console.error(JSON.stringify({ events, blocked, errors }, null, 2));
    throw error;
  } finally {
    await context.close();
  }
}

async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE });
  try {
    const measurements = [];
    for (let repeat = 0; repeat < runs; repeat++) measurements.push(await measure(browser));
    console.log(JSON.stringify({ mode: isBaseline ? "baseline" : "candidate", delaysMs: times, measurements }, null, 2));
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
