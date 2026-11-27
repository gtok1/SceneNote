// Run against a static export built with https://fixture.invalid, never a live API.
// See docs/97_episode_pin_content_scope_fixes_spec.md, section 13.
const { test, before, after } = require("node:test");
const { chromium } = require(process.env.SCENENOTE_PLAYWRIGHT_MODULE || "playwright");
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

const user = {
  id: "10000000-0000-4000-8000-000000000097",
  email: "scope@example.invalid",
  role: "authenticated",
  aud: "authenticated",
  app_metadata: {},
  user_metadata: {}
};
const session = {
  access_token: "synthetic-only",
  refresh_token: "synthetic-refresh",
  expires_at: Math.floor(Date.now() / 1000) + 7200,
  token_type: "bearer",
  user
};
const makeId = (group, suffix) => group + "0000000-0000-4000-8000-" + suffix.padStart(12, "0");
const contents = ["A", "B"].map((name, i) => ({
  id: makeId("2", String(971 + i)),
  title_primary: "합성 작품 " + name,
  content_type: "anime",
  source_api: "anilist",
  source_id: String(97001 + i),
  external_source: "anilist",
  external_id: String(97001 + i),
  air_year: 2026,
  air_date: "2026-01-01",
  end_date: "2026-01-02",
  episode_count: 2,
  has_seasons: false,
  genres: [],
  content_genres: []
}));
const seasons = contents.map((c, i) => ({
  id: makeId("4", String(971 + i)),
  content_id: c.id,
  season_number: 1,
  title: "시즌 1",
  episode_count: 2,
  episodes_synced_at: "2026-01-03",
  published_episode_numbers: [1, 2]
}));
const episodes = contents.flatMap((c, i) =>
  [1, 2].map((n) => ({
    id: makeId("5", String(9710 + i * 2 + n)),
    content_id: c.id,
    season_id: seasons[i].id,
    episode_number: n,
    title: (i ? "B" : "A") + " " + n + "화",
    duration_seconds: 3600,
    air_date: "2026-01-01",
    seasons: { season_number: 1 }
  }))
);
const library = contents.map((c, i) => ({
  id: makeId("3", String(971 + i)),
  user_id: user.id,
  content_id: c.id,
  season_number: null,
  status: "watching",
  status_flags: ["watching"],
  added_at: "2026-01-01",
  updated_at: "2026-01-01",
  watch_count: 1,
  contents: c,
  manual_watched_episode_number: 1,
  manual_watched_season_number: 1
}));
const initialPins = episodes.flatMap((e, i) =>
  Array.from({ length: i === 0 ? 3 : 1 }, (_, j) => ({
    id: makeId("6", String(i * 10 + j + 971)),
    user_id: user.id,
    content_id: e.content_id,
    episode_id: e.id,
    timestamp_seconds: i === 0 ? (j === 2 ? null : 872) : 90,
    display_time_label: null,
    memo: (i < 2 ? "A" : "B") + " " + e.episode_number + "화 장면 " + (j + 1),
    emotion: "none",
    is_spoiler: false,
    created_at: "2026-01-01T00:00:0" + j + "Z",
    updated_at: "2026-01-01",
    tags: []
  }))
);
const reports = [];
for (const width of [360, 390, 1440])
  test("work → episode → pins scope " + width, { timeout: 90000 }, async () => {
    const browser = await chromium.launch({
      executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE,
      headless: true
    });
    const context = await browser.newContext({
      viewport: { width, height: 812 },
      reducedMotion: "reduce"
    });
    await context.addInitScript(
      (s) => localStorage.setItem("sb-fixture-auth-token", JSON.stringify(s)),
      session
    );
    const pins = structuredClone(initialPins),
      reads = [],
      writes = [],
      errors = [],
      blocked = [];
    let phase = "search";
    await context.route("**/*", async (route) => {
      const req = route.request(),
        u = new URL(req.url()),
        p = u.pathname;
      if (u.origin === base) return route.continue();
      if (u.origin !== api) {
        blocked.push(u.origin);
        return route.abort();
      }
      const headers = {
        "access-control-allow-origin": "*",
        "access-control-allow-headers": "*",
        "access-control-allow-methods": "GET,POST,HEAD,OPTIONS"
      };
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
      const eq = (k) => u.searchParams.get(k)?.replace(/^eq\./, ""),
        single = (req.headers().accept || "").includes("pgrst.object");
      let data = single ? null : [];
      const filtered = (rows) =>
        rows.filter((x) =>
          ["id", "content_id", "season_id", "episode_id"].every((k) => !eq(k) || x[k] === eq(k))
        );
      const shape = (rows) => (single ? (rows[0] ?? null) : rows);
      if (p.endsWith("/auth/v1/user")) data = user;
      else if (p.endsWith("/contents")) data = shape(filtered(contents));
      else if (p.endsWith("/user_library_items")) data = shape(filtered(library));
      else if (p.endsWith("/seasons")) data = shape(filtered(seasons));
      else if (p.endsWith("/episodes")) {
        reads.push({ phase, table: "episodes", query: Object.fromEntries(u.searchParams) });
        data = shape(filtered(episodes));
      } else if (p.endsWith("/timeline_pins")) {
        reads.push({ phase, table: "pins", query: Object.fromEntries(u.searchParams) });
        const rows = filtered(pins)
          .sort(
            (a, b) =>
              (a.timestamp_seconds ?? Infinity) - (b.timestamp_seconds ?? Infinity) ||
              a.created_at.localeCompare(b.created_at)
          )
          .map((x) => ({
            ...x,
            contents: contents.find((c) => c.id === x.content_id),
            episodes: episodes.find((e) => e.id === x.episode_id),
            timeline_pin_tags: []
          }));
        data = shape(rows);
      } else if (p.endsWith("/functions/v1/search-content"))
        data = {
          results: contents,
          sources: ["anilist"],
          failedSources: [],
          total: 2,
          page: 1,
          hasNextPage: false,
          partial: false
        };
      else if (p.endsWith("/functions/v1/get-content-detail")) {
        const input = req.postDataJSON(),
          c = contents.find((x) => x.external_id === input.external_id) || contents[0],
          season = seasons.find((s) => s.content_id === c.id);
        data = {
          content: { ...c, content_id: c.id, cast: [], crew: [] },
          seasons: [{ ...season, season_id: season.id }],
          from_db: true
        };
      } else if (p.endsWith("/functions/v1/fetch-episodes"))
        data = {
          episodes: [],
          released_episodes: [],
          released_episode_number: 2,
          released_episodes_source: "anilist"
        };
      else if (p.endsWith("/functions/v1/get-watch-providers"))
        data = {
          lookup_version: 2,
          requested_season_number: null,
          provider_scope: null,
          external_source: "tmdb",
          external_id: "97001",
          region: "KR",
          providers: { flatrate: [], free: [], rent: [], buy: [] },
          link: null,
          updated_at: "2026-01-01"
        };
      else if (p.endsWith("/rpc/save_timeline_pin")) {
        const a = req.postDataJSON();
        writes.push(a);
        assert.equal(a.p_is_create, false);
        const pin = pins.find((x) => x.id === a.p_pin_id);
        assert.ok(pin);
        Object.assign(pin, {
          memo: a.p_memo,
          timestamp_seconds: a.p_timestamp_seconds,
          emotion: a.p_emotion,
          is_spoiler: a.p_is_spoiler
        });
        data = pin;
      } else if (p.includes("/functions/"))
        data = { results: [], items: [], recommendations: [], failedSources: [], has_more: false };
      else if (!["GET", "HEAD"].includes(req.method()))
        throw new Error("Unexpected fixture write " + p);
      return route.fulfill({ status: 200, json: data, headers });
    });
    const p = await context.newPage();
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push({ phase, message: e.message }));
    const button = (name) => p.getByRole("button", { name, exact: true });
    const card = (memo) => p.getByRole("button", { name: new RegExp(memo) });
    const press = async (locator) => {
      await locator.focus();
      await p.keyboard.press("Enter");
    };
    const visibleTitle = (c) =>
      p.getByText(c.title_primary, { exact: true }).filter({ visible: true });
    const assertList = async (expected) => {
      for (const pin of initialPins)
        assert.equal(
          await card(pin.memo).count(),
          expected.some((x) => x.id === pin.id) ? 1 : 0,
          pin.memo + " must match the current work and episode"
        );
    };
    const openEpisode = async (c, index = 1) => {
      await press(button(c.title_primary + " 상세 보기"));
      await press(p.getByRole("button", { name: /에피소드 보기$/ }));
      const e = episodes.find((e) => e.content_id === c.id && e.episode_number === index);
      await press(p.getByRole("button", { name: new RegExp("^" + index + "화 " + e.title) }));
      await visibleTitle(c).waitFor();
      assert.equal(new URL(p.url()).pathname, "/content/" + c.id + "/pins");
      assert.equal(new URL(p.url()).searchParams.get("episodeId"), e.id);
      await card(initialPins.find((x) => x.episode_id === e.id).memo).waitFor();
      await assertList(initialPins.filter((x) => x.episode_id === e.id));
      return e;
    };
    const backToSearch = async () => {
      for (let i = 0; i < 3; i++) await press(button("뒤로"));
      await button(contents[0].title_primary + " 상세 보기").waitFor();
    };
    const navigateClient = async (c, e) => {
      // Simulate a stale in-app link after warming the real screen cache.
      await p.evaluate(
        (path) => {
          history.pushState(null, "", path);
          dispatchEvent(new PopStateEvent("popstate"));
        },
        "/content/" + c.id + "/pins?episodeId=" + e.id
      );
      await visibleTitle(c).waitFor();
    };
    const result = { width };
    try {
      await p.goto(base + "/search");
      await p.getByRole("textbox", { name: "콘텐츠 검색어", exact: true }).fill("합성 작품");
      await p.getByRole("textbox", { name: "콘텐츠 검색어", exact: true }).press("Enter");
      phase = "normal-B";
      const b = await openEpisode(contents[1]);
      await backToSearch();
      phase = "normal-A";
      const a = await openEpisode(contents[0]);
      assert.equal(await card(initialPins[0].memo).getByText("14:32", { exact: true }).count(), 1);
      assert.equal(await card(initialPins[1].memo).getByText("14:32", { exact: true }).count(), 1);
      await card(initialPins[2].memo).getByText("시간 미지정", { exact: true }).waitFor();
      const ordered = await p
        .getByRole("button")
        .filter({ hasText: /A 1화 장면/ })
        .allTextContents();
      assert.equal(ordered.length, 3);
      for (let i = 0; i < 3; i++) assert.ok(ordered[i].includes(initialPins[i].memo));
      phase = "normal-A-second-episode";
      await press(button("뒤로"));
      await press(p.getByRole("button", { name: /^2화 A 2화/ }));
      await card(initialPins[3].memo).waitFor();
      await assertList(initialPins.filter((x) => x.episode_id === episodes[1].id));
      await press(button("뒤로"));
      await press(p.getByRole("button", { name: /^1화 A 1화/ }));
      await card(initialPins[0].memo).waitFor();
      phase = "mismatched-A-B";
      await navigateClient(contents[0], b);
      await p.waitForTimeout(200);
      await assertList([]);
      await p.getByText("아직 핀이 없어요", { exact: true }).filter({ visible: true }).waitFor();
      await p.screenshot({
        path: path.join(artifacts, "mismatched-" + width + ".png"),
        fullPage: true
      });
      phase = "valid-B-after-mismatch";
      await navigateClient(contents[1], b);
      await card(initialPins.find((x) => x.episode_id === b.id).memo).waitFor();
      await assertList(initialPins.filter((x) => x.episode_id === b.id));
      phase = "mismatched-B-A";
      await navigateClient(contents[1], a);
      await p.waitForTimeout(200);
      await assertList([]);
      phase = "valid-A-after-mismatch";
      await navigateClient(contents[0], a);
      await card(initialPins[0].memo).waitFor();
      await assertList(initialPins.filter((x) => x.episode_id === a.id));
      phase = "edit-cached-A";
      await press(card(initialPins[0].memo));
      await press(button("핀 편집"));
      await p.getByRole("textbox", { name: "메모", exact: true }).fill("A 수정된 장면 메모");
      assert.equal(await button("시간 지우기").count(), 1);
      await press(button("저장"));
      await button("핀 편집").waitFor();
      await press(button("뒤로"));
      await card("A 수정된 장면 메모").waitFor();
      assert.equal(await card(initialPins[0].memo).count(), 0);
      await card(initialPins[1].memo).waitFor();
      await p.screenshot({
        path: path.join(artifacts, "restored-" + width + ".png"),
        fullPage: true
      });
      assert.equal(writes.length, 1);
      assert.equal(writes[0].p_pin_id, initialPins[0].id);
      assert.equal(writes[0].p_timestamp_seconds, 872);
      assert.deepEqual(pins, [
        { ...initialPins[0], memo: "A 수정된 장면 메모" },
        ...initialPins.slice(1)
      ]);
      const scopedReads = reads.filter((x) => x.table === "pins" && x.query.episode_id);
      assert.ok(scopedReads.length >= 4);
      assert.ok(
        scopedReads.every((x) => x.query.content_id),
        "Every episode pin read must include the work filter"
      );
      assert.ok(
        reads.filter((x) => x.table === "episodes").every((x) => x.query.content_id),
        "Episode selection must be scoped to the work"
      );
      assert.deepEqual(blocked, []);
      assert.deepEqual(errors, []);
      Object.assign(result, {
        passed: true,
        normalWorkSelection: true,
        cachedMismatchesEmpty: true,
        sameTimePinsPreserved: true,
        memoEditRefreshed: true,
        otherSavedPinsUnchanged: true,
        scopedReads: scopedReads.length,
        pageErrors: 0,
        blockedExternalRequests: 0
      });
    } catch (error) {
      result.error = error.message;
      result.phase = phase;
      await p
        .screenshot({ path: path.join(artifacts, "failure-" + width + ".png"), fullPage: true })
        .catch(() => {});
      throw error;
    } finally {
      reports.push(result);
      fs.writeFileSync(
        path.join(artifacts, "pin-scope-report.json"),
        JSON.stringify(reports, null, 2)
      );
      await context.close();
      await browser.close();
    }
  });
