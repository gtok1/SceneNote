// Run against a static export built with https://fixture.invalid, never a live API.
// See docs/99_season_progress_completion_suggestion_fixes_spec.md, section 13.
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

const makeId = (group, n) => group + "0000000-0000-4000-8000-" + String(n).padStart(12, "0");
const uid = makeId("1", 99),
  cid = makeId("2", 99),
  title = "합성 두 시즌";
const user = {
  id: uid,
  email: "seasons@example.invalid",
  role: "authenticated",
  aud: "authenticated",
  app_metadata: {},
  user_metadata: {}
};
const auth = {
  access_token: "synthetic-only",
  refresh_token: "synthetic-refresh",
  expires_at: Math.floor(Date.now() / 1000) + 7200,
  token_type: "bearer",
  user
};
const content = {
  id: cid,
  title_primary: title,
  content_type: "jdrama",
  source_api: "manual",
  source_id: "99",
  air_year: 2026,
  air_date: "2026-01-01",
  end_date: "2026-02-01",
  episode_count: 20,
  content_genres: []
};
const seasons = [1, 2].map((n) => ({
  id: makeId("4", 990 + n),
  content_id: cid,
  season_number: n,
  title: "시즌 " + n,
  episode_count: 10,
  air_year: 2026,
  episodes_synced_at: "2026-02-01",
  published_episode_numbers: Array.from({ length: 10 }, (_, i) => i + 1)
}));
const episodes = seasons.flatMap((s) =>
  Array.from({ length: 10 }, (_, i) => ({
    id: makeId("5", s.season_number * 100 + i + 1),
    content_id: cid,
    season_id: s.id,
    episode_number: i + 1,
    title: "S" + s.season_number + " " + (i + 1),
    duration_seconds: 3600,
    air_date: "2026-01-01",
    seasons: { season_number: s.season_number }
  }))
);
const baseRows = [null, 1, 2].map((season, i) => ({
  id: makeId("3", 990 + i),
  user_id: uid,
  content_id: cid,
  season_number: season,
  status: "watching",
  status_flags: ["watching"],
  watch_count: 1,
  added_at: "2026-01-01",
  updated_at: "2026-01-01",
  manual_watched_season_number: null,
  manual_watched_episode_number: null,
  manual_progress_updated_at: null,
  contents: content
}));
const basePins = [
  {
    id: makeId("6", 991),
    user_id: uid,
    content_id: cid,
    episode_id: episodes[10].id,
    timestamp_seconds: 872,
    display_time_label: null,
    memo: "시즌2 첫 핀",
    emotion: "none",
    is_spoiler: false,
    created_at: "2026-01-01T00:00:01Z",
    updated_at: "2026-01-01",
    tags: []
  },
  {
    id: makeId("6", 992),
    user_id: uid,
    content_id: cid,
    episode_id: episodes[10].id,
    timestamp_seconds: 872,
    display_time_label: null,
    memo: "시즌2 둘째 핀",
    emotion: "none",
    is_spoiler: false,
    created_at: "2026-01-01T00:00:02Z",
    updated_at: "2026-01-01",
    tags: []
  }
];
const reports = [];
async function fixture(width, seasonTwoWatched) {
  const browser = await chromium.launch({
    executablePath: process.env.SCENENOTE_CHROMIUM_EXECUTABLE,
    headless: true
  });
  const context = await browser.newContext({
    viewport: { width, height: 900 },
    reducedMotion: "reduce"
  });
  await context.addInitScript(
    (s) => localStorage.setItem("sb-fixture-auth-token", JSON.stringify(s)),
    auth
  );
  const rows = structuredClone(baseRows),
    pins = structuredClone(basePins),
    writes = [],
    reads = [],
    errors = [],
    blocked = [];
  const progress = episodes
    .filter((e) => e.season_id === seasons[0].id || e.episode_number <= seasonTwoWatched)
    .map((e) => ({
      id: makeId("7", Number(e.id.slice(-6))),
      user_id: uid,
      content_id: cid,
      episode_id: e.id,
      watched_at: "2026-01-01",
      created_at: "2026-01-01",
      episodes: { season_id: e.season_id, episode_number: e.episode_number }
    }));
  const baseline = structuredClone({ rows, pins, progress });
  let phase = "library";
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
      "access-control-allow-methods": "GET,POST,PATCH,HEAD,OPTIONS"
    };
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    const eq = (k) =>
        u.searchParams.get(k)?.startsWith("eq.") ? u.searchParams.get(k).slice(3) : undefined,
      single = (req.headers().accept || "").includes("pgrst.object");
    const filter = (items) =>
      items.filter((x) =>
        ["id", "content_id", "episode_id", "season_id"].every((k) => !eq(k) || x[k] === eq(k))
      );
    const shape = (items) => (single ? (items[0] ?? null) : items);
    let data = single ? null : [];
    if (p.endsWith("/auth/v1/user")) data = user;
    else if (p.endsWith("/contents")) data = shape(filter([content]));
    else if (p.endsWith("/user_library_items")) {
      if (req.method() === "PATCH") {
        const row = rows.find((x) => x.id === eq("id"));
        assert.ok(row);
        const patch = req.postDataJSON();
        writes.push({ id: row.id, patch, phase });
        Object.assign(row, patch);
        data = single ? { id: row.id } : [{ id: row.id }];
      } else data = shape(filter(rows));
    } else if (p.endsWith("/seasons")) data = shape(filter(seasons));
    else if (p.endsWith("/episodes")) {
      reads.push({ table: "episodes", phase, query: Object.fromEntries(u.searchParams) });
      data = shape(filter(episodes));
    } else if (p.endsWith("/user_episode_progress")) {
      reads.push({ table: "progress", phase, query: Object.fromEntries(u.searchParams) });
      data = shape(filter(progress));
    } else if (p.endsWith("/timeline_pins"))
      data = shape(
        filter(pins).map((pin) => ({
          ...pin,
          contents: content,
          episodes: episodes.find((e) => e.id === pin.episode_id),
          timeline_pin_tags: []
        }))
      );
    else if (p.endsWith("/functions/v1/fetch-episodes"))
      data = {
        episodes: [],
        released_episodes: [],
        released_episode_number: 10,
        released_episodes_source: "db"
      };
    else if (!["GET", "HEAD"].includes(req.method())) {
      writes.push({ path: p, method: req.method(), phase });
      return route.abort();
    }
    return route.fulfill({ status: 200, json: data, headers });
  });
  const p = await context.newPage();
  p.setDefaultTimeout(10000);
  p.on("pageerror", (e) => errors.push({ phase, message: e.message }));
  return {
    p,
    rows,
    pins,
    progress,
    baseline,
    writes,
    reads,
    errors,
    blocked,
    setPhase: (value) => (phase = value),
    close: async () => {
      await context.close();
      await browser.close();
    }
  };
}
const button = (p, name) => p.getByRole("button", { name, exact: true });
const press = async (p, el) => {
  await el.waitFor();
  await p.waitForFunction(
    (node) => node.isConnected && !node.disabled && node.getAttribute("aria-disabled") !== "true",
    await el.elementHandle()
  );
  await el.focus();
  await p.keyboard.press("Enter");
};
const visible = (p, text) => p.getByText(text, { exact: true }).filter({ visible: true });
const progressCard = (p) => visible(p, "시청 진행").locator("../..");
const itemAccessibleTitle = (season) => season === null
  ? title + ", 작품 전체 · 직접 등록"
  : title + " 시즌 " + season + ", 시즌 " + season + " · 직접 등록";
const itemButton = (p, season) => button(p, itemAccessibleTitle(season) + " 상세 보기").first();
async function library(p) {
  await p.goto(base + "/library?status=watching");
  await itemButton(p, null).waitFor();
}
async function openItem(p, season) {
  await press(p, itemButton(p, season));
  await progressCard(p).waitFor();
  assert.equal(
    new URL(p.url()).searchParams.get("libraryItemId"),
    baseRows[season === null ? 0 : season].id
  );
}
async function summary(p, value) {
  await progressCard(p).getByText(value, { exact: true }).waitFor();
}
function patchResponse(p, predicate = () => true) {
  return p.waitForResponse(
    (r) =>
      r.url().includes("/user_library_items") &&
      r.request().method() === "PATCH" &&
      predicate(r.request().postDataJSON())
  );
}
async function status(p, label, value) {
  const response = patchResponse(p, (patch) => patch.status_flags?.includes(value));
  await press(p, button(p, label));
  await response;
}
async function seasonChecks(p, watched) {
  const first = p.getByRole("checkbox", { name: "1화 시청 완료", exact: true });
  await first.waitFor();
  const states = new Map();
  const capture = async () => {
    for (const [label, checked] of await p
      .getByRole("checkbox")
      .evaluateAll((nodes) =>
        nodes.map((node) => [node.getAttribute("aria-label"), node.getAttribute("aria-checked")])
      )) {
      states.set(Number(label.match(/^(\d+)화/)[1]), checked === "true");
    }
  };
  await capture();
  const scroller = await first.evaluateHandle((node) => {
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      if (
        /auto|scroll/.test(getComputedStyle(parent).overflowY) &&
        parent.scrollHeight > parent.clientHeight
      )
        return parent;
    }
    return document.scrollingElement;
  });
  await scroller.evaluate((node) => {
    node.scrollTop = node.scrollHeight;
  });
  await p.waitForTimeout(100);
  await capture();
  assert.equal(states.size, 10, "Collect every episode across the virtualized list");
  for (let n = 1; n <= 10; n++) assert.equal(states.get(n), n <= watched, n + "화 checked state");
  await scroller.evaluate((node) => {
    node.scrollTop = 0;
  });
  await first.waitFor();
  await scroller.dispose();
}
async function saveEpisode(p, n) {
  const card = progressCard(p);
  await press(p, card.getByRole("radio", { name: n + "화까지 봄", exact: true }));
  const response = p.waitForResponse(
    (r) => r.url().includes("/user_library_items") && r.request().method() === "PATCH"
  );
  await press(p, card.getByRole("button", { name: "저장", exact: true }));
  await response;
}
for (const width of [360, 390, 1440]) {
  test("season registration/whole/manual/completed/pins " + width, { timeout: 90000 }, async () => {
    const f = await fixture(width, 3),
      p = f.p,
      result = { width, scenario: "scope" };
    try {
      await library(p);
      await openItem(p, 1);
      await summary(p, "10 / 10화");
      await press(p, button(p, "뒤로"));
      await openItem(p, 2);
      await summary(p, "3 / 10화");
      f.setPhase("save-season-two-partial");
      await saveEpisode(p, 4);
      await summary(p, "4 / 10화");
      assert.equal(f.rows[2].manual_watched_season_number, 2);
      assert.equal(f.rows[2].manual_watched_episode_number, 4);
      assert.equal(await button(p, "완료로 표시").count(), 0);
      f.setPhase("completed-transition");
      await status(p, "완료", "completed");
      await visible(p, "완료로 표시됨").waitFor();
      await summary(p, "10 / 10화");
      assert.equal(f.rows[2].manual_watched_episode_number, 4);
      await status(p, "보는 중", "watching");
      await summary(p, "4 / 10화");
      await p.reload();
      await summary(p, "4 / 10화");
      await library(p);
      await openItem(p, null);
      await summary(p, "13 / 20화");
      f.setPhase("whole-season-selection");
      await press(p, p.getByRole("button", { name: /에피소드 보기$/ }).first());
      await p.getByRole("checkbox", { name: "1화 시청 완료", exact: true }).waitFor();
      await p.getByRole("button", { name: /^1화 S2 1/ }).waitFor(); // 현재 기준(157 시즌 선택): 다음 회차가 있는 시즌 2로 진입한다.
      await seasonChecks(p, 3); // 현재 기준(157 시즌 선택): 처음 열린 시즌 2에서는 3화까지 시청했다.
      await press(p, button(p, "시즌 1")); // 현재 기준(157 시즌 선택): 10화까지 시청한 시즌 1을 직접 연다.
      await p.getByRole("button", { name: /^1화 S1 1/ }).waitFor(); // 현재 기준(157 시즌 선택): 시즌 1의 회차가 표시된 뒤 체크 상태를 읽는다.
      await seasonChecks(p, 10);
      await press(p, button(p, "시즌 2"));
      await p.getByRole("button", { name: /^1화 S2 1/ }).waitFor();
      await seasonChecks(p, 3);
      await press(p, button(p, "시즌 1"));
      await p.getByRole("button", { name: /^1화 S1 1/ }).waitFor();
      await seasonChecks(p, 10);
      await press(p, button(p, "시즌 2"));
      await p.getByRole("button", { name: /^1화 S2 1/ }).waitFor();
      f.setPhase("pins-and-input-cancel");
      await press(p, p.getByRole("button", { name: /^1화 S2 1/ }));
      await p.getByRole("button", { name: /시즌2 첫 핀/ }).waitFor();
      assert.equal(await p.getByRole("button", { name: /시즌2 (첫|둘째) 핀/ }).count(), 2);
      await press(p, p.getByRole("button", { name: /시즌2 첫 핀/ }));
      await press(p, button(p, "핀 편집"));
      assert.equal(
        await p.getByRole("textbox", { name: "시간", exact: true }).inputValue(),
        "14:32"
      );
      assert.equal(
        await p.getByRole("textbox", { name: "메모", exact: true }).inputValue(),
        "시즌2 첫 핀"
      );
      await press(p, button(p, "시간 지우기"));
      assert.equal(
        await p.getByRole("textbox", { name: "메모", exact: true }).inputValue(),
        "시즌2 첫 핀"
      );
      p.once("dialog", (d) => d.accept());
      await press(p, button(p, "취소"));
      await button(p, "핀 편집").waitFor();
      assert.deepEqual(f.pins, f.baseline.pins);
      assert.deepEqual(f.progress, f.baseline.progress);
      assert.deepEqual(f.rows.slice(0, 2), f.baseline.rows.slice(0, 2));
      assert.ok(f.writes.every((w) => w.id === baseRows[2].id));
      assert.equal(
        f.writes.filter((w) =>
          ["whole-season-selection", "pins-and-input-cancel"].includes(w.phase)
        ).length,
        0
      );
      assert.deepEqual(f.errors, []);
      assert.deepEqual(f.blocked, []);
      await p.screenshot({
        path: path.join(artifacts, "pin-preserved-" + width + ".png"),
        fullPage: true
      });
      Object.assign(result, {
        passed: true,
        seasonOne: "10/10",
        seasonTwo: "3/10 → 4/10",
        whole: "13/20",
        completedRestoresPartial: true,
        seasonSelectionChecks: true,
        pinsMemoAndInputCancelPreserved: true,
        otherRowsAndChecksUnchanged: true,
        writes: f.writes.length
      });
    } catch (error) {
      result.error = error.message;
      await p
        .screenshot({
          path: path.join(artifacts, "scope-failed-" + width + ".png"),
          fullPage: true
        })
        .catch(() => {});
      throw error;
    } finally {
      reports.push(result);
      fs.writeFileSync(
        path.join(artifacts, "season-progress-report.json"),
        JSON.stringify(reports, null, 2)
      );
      await f.close();
    }
  });
  test(
    "season two partial save must not suggest completion " + width,
    { timeout: 60000 },
    async () => {
      const f = await fixture(width, 0),
        p = f.p,
        result = { width, scenario: "completion-suggestion" };
      try {
        await library(p);
        await press(
          p,
          button(p, itemAccessibleTitle(2) + " 시청 위치가 설정되지 않았어요. 시청 위치를 설정해 주세요.")
        );
        const dialog = p.getByRole("dialog", { name: "시청 위치 편집", exact: true });
        await dialog.waitFor();
        await summary(p, "0 / 10화");
        f.setPhase("library-modal-partial");
        await saveEpisode(p, 3);
        await dialog.waitFor({ state: "hidden" });
        await p.waitForTimeout(100);
        assert.equal(f.rows[2].manual_watched_season_number, 2);
        assert.equal(f.rows[2].manual_watched_episode_number, 3);
        await p.screenshot({
          path: path.join(artifacts, "partial-save-" + width + ".png"),
          fullPage: true
        });
        assert.equal(
          await button(p, "완료로 표시").count(),
          0,
          "Season two episode three is partial progress, not absolute thirteen of season ten"
        );
        assert.equal(await visible(p, "모든 화를 봤어요. 완료로 표시할까요?").count(), 0);
        assert.deepEqual(f.rows[2].status_flags, ["watching"]);
        assert.deepEqual(f.rows.slice(0, 2), f.baseline.rows.slice(0, 2));
        await openItem(p, 2);
        await summary(p, "3 / 10화");
        await p.reload();
        await summary(p, "3 / 10화");
        f.setPhase("reset-before-modal-full");
        const resetResponse = patchResponse(p);
        p.once("dialog", (dialog) => dialog.accept());
        await press(p, progressCard(p).getByRole("button", { name: "되돌리기", exact: true }));
        await resetResponse;
        await summary(p, "0 / 10화");
        await press(p, button(p, "뒤로"));
        await press(
          p,
          button(p, itemAccessibleTitle(2) + " 시청 위치가 설정되지 않았어요. 시청 위치를 설정해 주세요.")
        );
        await dialog.waitFor();
        f.setPhase("full-season-suggestion");
        await saveEpisode(p, 10);
        await dialog.waitFor({ state: "hidden" });
        await button(p, "완료로 표시").waitFor();
        const completedResponse = patchResponse(p, (patch) =>
          patch.status_flags?.includes("completed")
        );
        await press(p, button(p, "완료로 표시"));
        await completedResponse;
        assert.deepEqual(f.rows[2].status_flags, ["completed"]);
        assert.equal(f.rows[2].manual_watched_episode_number, 10);
        await library(p);
        await openItem(p, null);
        await summary(p, "10 / 20화");
        assert.deepEqual(f.pins, f.baseline.pins);
        assert.deepEqual(f.progress, f.baseline.progress);
        assert.deepEqual(f.rows.slice(0, 2), f.baseline.rows.slice(0, 2));
        assert.ok(f.writes.every((w) => w.id === baseRows[2].id));
        assert.equal(
          f.writes.filter((w) =>
            ["whole-season-selection", "pins-and-input-cancel"].includes(w.phase)
          ).length,
          0
        );
        assert.deepEqual(f.errors, []);
        assert.deepEqual(f.blocked, []);
        Object.assign(result, {
          passed: true,
          partialSaveNoCompletion: true,
          fullSeasonCanComplete: true,
          wholeSummaryUnchanged: "10/20",
          writes: f.writes.length
        });
      } catch (error) {
        result.error = error.message;
        await p
          .screenshot({
            path: path.join(artifacts, "suggestion-failed-" + width + ".png"),
            fullPage: true
          })
          .catch(() => {});
        throw error;
      } finally {
        reports.push(result);
        fs.writeFileSync(
          path.join(artifacts, "season-progress-report.json"),
          JSON.stringify(reports, null, 2)
        );
        await f.close();
      }
    }
  );
}
