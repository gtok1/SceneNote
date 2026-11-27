// Run against a static export built with https://fixture.invalid, never a live API.
// See docs/98_person_detail_hydration_fixes_spec.md, section 13.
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

const uid = "10000000-0000-4000-8000-000000000098",
  contentId = "20000000-0000-4000-8000-000000000098";
const user = {
  id: uid,
  email: "person-qa@example.invalid",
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
const ids = {
  normal: "980001",
  slow: "980002",
  empty: "980003",
  failure: "980004",
  voice: "980005",
  nullData: "980006"
};
const makePerson = (id, source = "tmdb", category = "actor") => ({
  source,
  external_id: id,
  category,
  name: category === "voice_actor" ? "합성 검사 성우" : "합성 검사 배우 " + id,
  original_name: null,
  profile_url: null,
  birthday: null,
  age: null,
  birthplace: "합성 도시",
  biography: "브라우저 회귀 검증용 합성 인물입니다.",
  credits:
    id === ids.empty
      ? []
      : [
          {
            external_source: "tmdb",
            external_id: "movie:980100",
            title: "합성 출연 작품",
            original_title: null,
            poster_url: null,
            content_type: "movie",
            air_year: 2026,
            air_date: "2026-01-01",
            role: "합성 배역"
          }
        ]
});
const actor = makePerson(ids.normal);
const movie = {
  id: contentId,
  source_api: "tmdb",
  source_id: "movie:980100",
  title_primary: "합성 출연 작품",
  content_type: "movie",
  air_year: 2026,
  content_genres: []
};
const cast = [
  {
    source: "tmdb",
    id: Number(ids.normal),
    name: actor.name,
    original_name: null,
    character: "합성 배역",
    profile_url: null,
    order: 0
  }
];
const reports = [];
for (const width of [375, 768, 1440])
  test("person direct/reload/navigation/states " + width, { timeout: 90000 }, async () => {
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
    const reads = [],
      writes = [],
      errors = [],
      hydrationWarnings = [],
      blocked = [],
      modes = new Map([
        [ids.failure, "failure"],
        [ids.nullData, "null"]
      ]);
    let phase = "direct",
      releaseSlow;
    const slowGate = new Promise((resolve) => {
      releaseSlow = resolve;
    });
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
      const single = (req.headers().accept || "").includes("pgrst.object");
      let data = single ? null : [],
        status = 200;
      if (p.endsWith("/auth/v1/user")) data = user;
      else if (p.endsWith("/functions/v1/get-person-detail")) {
        const body = req.postDataJSON();
        reads.push({ phase, name: "person", body });
        if (body.external_id === ids.slow) await slowGate;
        const mode = modes.get(body.external_id);
        if (mode === "failure") {
          status = 503;
          data = { message: "synthetic person lookup failure" };
        } else if (mode === "null") data = null;
        else data = makePerson(body.external_id, body.source, body.category);
      } else if (p.endsWith("/functions/v1/get-content-detail")) {
        reads.push({ phase, name: "content", body: req.postDataJSON() });
        data = {
          content: {
            ...movie,
            content_id: contentId,
            external_source: "tmdb",
            external_id: "movie:980100",
            cast,
            crew: []
          },
          seasons: [],
          from_db: true
        };
      } else if (p.endsWith("/functions/v1/get-watch-providers"))
        data = {
          lookup_version: 2,
          requested_season_number: null,
          provider_scope: null,
          external_source: "tmdb",
          external_id: "movie:980100",
          region: "KR",
          providers: { flatrate: [], free: [], rent: [], buy: [] },
          link: null,
          updated_at: "2026-01-01"
        };
      else if (p.endsWith("/contents")) data = single ? movie : [movie];
      else if (!["GET", "HEAD"].includes(req.method())) {
        writes.push({ path: p, method: req.method() });
        return route.abort();
      }
      return route.fulfill({
        status,
        body: JSON.stringify(data),
        headers: { ...headers, "content-type": "application/json" }
      });
    });
    const p = await context.newPage();
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push({ phase, message: e.message }));
    p.on("console", (msg) => {
      if (
        ["error", "warning"].includes(msg.type()) &&
        /hydrat|server rendered|#418/i.test(msg.text())
      )
        hydrationWarnings.push({ phase, message: msg.text() });
    });
    const button = (name) => p.getByRole("button", { name, exact: true });
    const press = async (el) => {
      await el.focus();
      await p.keyboard.press("Enter");
    };
    const search = () => p.getByRole("textbox", { name: "작품 활동 검색", exact: true });
    const loading = () => p.getByLabel("콘텐츠를 불러오는 중입니다", { exact: true });
    const text = (value) => p.getByText(value, { exact: true }).filter({ visible: true });
    const personReads = (id) =>
      reads.filter((r) => r.name === "person" && r.body.external_id === id);
    const url = (id, category = "actor", source = "tmdb") =>
      base +
      "/people/" +
      encodeURIComponent(source + ":" + id) +
      "?source=" +
      source +
      "&externalId=" +
      id +
      "&category=" +
      category;
    const ready = async (id) => {
      await search().waitFor();
      await text(makePerson(id).name).waitFor();
      assert.equal(await loading().count(), 0);
    };
    const result = { width };
    try {
      const response = await p.goto(url(ids.normal));
      assert.equal(response.status(), 200);
      await ready(ids.normal);
      phase = "reload";
      const reload = await p.reload();
      assert.equal(reload.status(), 200);
      await ready(ids.normal);
      await p.screenshot({
        path: path.join(artifacts, "direct-" + width + ".png"),
        fullPage: true
      });
      assert.deepEqual(
        errors,
        [],
        "Direct URL and reload must hydrate without replacing static markup"
      );
      assert.deepEqual(hydrationWarnings, []);
      assert.ok(personReads(ids.normal).some((read) => read.phase === "direct"));
      assert.ok(personReads(ids.normal).some((read) => read.phase === "reload"));
      Object.assign(result, { direct: true, reload: true });
      phase = "in-app";
      await p.goto(base + "/content/" + contentId);
      await press(button(actor.name + " 인물 상세 보기"));
      await ready(ids.normal);
      assert.equal(new URL(p.url()).searchParams.get("externalId"), ids.normal);
      assert.equal(new URL(p.url()).searchParams.get("category"), "actor");
      await press(
        p.getByRole("button").filter({ has: p.getByText("합성 출연 작품", { exact: true }) })
      );
      await button(actor.name + " 인물 상세 보기").waitFor();
      await press(button("뒤로"));
      await ready(ids.normal);
      result.inAppAndCreditBack = true;
      phase = "delayed-loading";
      const slowRequest = p.waitForRequest(
        (req) =>
          req.url().endsWith("/get-person-detail") && req.postDataJSON()?.external_id === ids.slow
      );
      await p.goto(url(ids.slow));
      await slowRequest;
      await loading().waitFor();
      assert.equal(await text("인물 정보를 찾을 수 없습니다").count(), 0);
      assert.equal(await button("다시 시도").count(), 0);
      releaseSlow();
      await ready(ids.slow);
      result.loadingThenContent = true;
      phase = "invalid-params";
      const readCount = reads.filter((r) => r.name === "person").length;
      await p.goto(base + "/people/" + encodeURIComponent("tmdb:" + ids.normal));
      await text("인물 정보를 찾을 수 없습니다").waitFor();
      assert.equal(reads.filter((r) => r.name === "person").length, readCount);
      assert.equal(await loading().count(), 0);
      result.invalidParamsEmpty = true;
      phase = "empty-credits";
      await p.goto(url(ids.empty));
      await ready(ids.empty);
      await text("작품 활동 정보가 없습니다").waitFor();
      assert.equal(await button("다시 시도").count(), 0);
      result.emptyCredits = true;
      phase = "initial-failure";
      await p.goto(url(ids.failure));
      await button("다시 시도").waitFor();
      await text("인물 정보를 불러오지 못했어요. 다시 시도해 주세요.").waitFor();
      assert.equal(await search().count(), 0);
      assert.equal(await text("인물 정보를 찾을 수 없습니다").count(), 0);
      assert.ok(personReads(ids.failure).length >= 1);
      await p.screenshot({
        path: path.join(artifacts, "failure-state-" + width + ".png"),
        fullPage: true
      });
      modes.delete(ids.failure);
      await press(button("다시 시도"));
      await ready(ids.failure);
      assert.equal(personReads(ids.failure).at(-1).body.force_refresh, true);
      result.failureRetry = true;
      phase = "cached-refresh-failure";
      modes.set(ids.failure, "failure");
      await press(button("인물 정보 다시 불러오기"));
      await text("새 정보를 확인하지 못했어요. 기존 정보를 표시해요.").waitFor();
      await ready(ids.failure);
      result.cachedRefreshFailurePreservesBody = true;
      phase = "null-api-is-error";
      await p.goto(url(ids.nullData));
      await button("다시 시도").waitFor();
      await text("인물 상세 응답이 비어 있습니다").waitFor();
      assert.equal(await text("인물 정보를 찾을 수 없습니다").count(), 0);
      result.nullApiRemainsError = true;
      phase = "voice-direct";
      await p.goto(url(ids.voice, "voice_actor", "anilist"));
      await search().waitFor();
      await text("합성 검사 성우").waitFor();
      await text("성우").waitFor();
      result.voiceDirect = true;
      assert.deepEqual(writes, []);
      assert.deepEqual(blocked, []);
      assert.deepEqual(errors, []);
      assert.deepEqual(hydrationWarnings, []);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      Object.assign(result, {
        passed: true,
        pageErrors: 0,
        hydrationWarnings: 0,
        writes: 0,
        blockedExternalRequests: 0
      });
    } catch (error) {
      result.phase = phase;
      result.error = error.message;
      result.pageErrors = errors;
      result.hydrationWarnings = hydrationWarnings;
      await p
        .screenshot({ path: path.join(artifacts, "failed-" + width + ".png"), fullPage: true })
        .catch(() => {});
      throw error;
    } finally {
      releaseSlow();
      reports.push(result);
      fs.writeFileSync(
        path.join(artifacts, "person-hydration-report.json"),
        JSON.stringify(reports, null, 2)
      );
      await context.close();
      await browser.close();
    }
  });
