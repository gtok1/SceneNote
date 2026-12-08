// Run against a static export built with https://fixture.invalid, never a live API.
// See docs/96_input_draft_and_time_controls_fixes_spec.md, section 13.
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
const uid = "10000000-0000-4000-8000-000000000301",
  aid = "20000000-0000-4000-8000-000000000301",
  bid = "20000000-0000-4000-8000-000000000302",
  eid = "50000000-0000-4000-8000-000000000302";
const query = "합성 입력 영화";
const movie = {
  id: aid,
  title_primary: query + " 작품 A",
  content_type: "movie",
  source_api: "manual",
  source_id: "a",
  content_genres: [],
  air_year: 2026
};
const show = {
  ...movie,
  id: bid,
  title_primary: "다른 작품 B",
  content_type: "anime",
  source_id: "b"
};
const episode = {
  id: eid,
  content_id: bid,
  episode_number: 2,
  duration_seconds: 3600,
  seasons: { season_number: 1 }
};
const user = {
  id: uid,
  email: "inspection@example.invalid",
  aud: "authenticated",
  role: "authenticated",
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
const reports = [];
async function fixture(width) {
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
    auth
  );
  const pins = [
    {
      id: "60000000-0000-4000-8000-000000000302",
      user_id: uid,
      content_id: bid,
      episode_id: eid,
      timestamp_seconds: 23,
      display_time_label: null,
      memo: "작품 B의 2화 핀",
      emotion: "none",
      is_spoiler: false,
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
      tags: []
    }
  ];
  const reads = [],
    requests = [],
    errors = [],
    blocked = [];
  let failNext = false,
    phase = "start";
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
    const single = (req.headers().accept || "").includes("pgrst.object"),
      eq = (k) => u.searchParams.get(k)?.replace(/^eq\./, "");
    let data = single ? null : [],
      status = 200;
    if (p.endsWith("/user")) data = user;
    if (p.endsWith("/contents")) {
      const c = eq("id") === bid ? show : movie;
      data = single ? c : [c];
    }
    if (p.endsWith("/episodes")) {
      const found =
        (!eq("id") || eq("id") === eid) && (!eq("content_id") || eq("content_id") === bid);
      data = found ? (single ? episode : [episode]) : single ? null : [];
    }
    if (p.endsWith("/timeline_pins")) {
      reads.push({ name: "pins", query: Object.fromEntries(u.searchParams) });
      const found = pins
        .filter(
          (x) =>
            (!eq("id") || x.id === eq("id")) &&
            (!eq("content_id") || x.content_id === eq("content_id")) &&
            (!eq("episode_id") || x.episode_id === eq("episode_id"))
        )
        .map((x) => ({
          ...x,
          contents: x.content_id === aid ? movie : show,
          episodes: x.episode_id ? { ...episode, title: "합성 2화" } : null,
          timeline_pin_tags: []
        }));
      data = single ? (found[0] ?? null) : found;
    }
    if (p.endsWith("/rpc/save_timeline_pin")) {
      const a = req.postDataJSON();
      requests.push(a);
      if (failNext) {
        failNext = false;
        await new Promise((resolve) => setTimeout(resolve, 150));
        status = 503;
        data = { message: "synthetic save failure" };
      } else {
        let saved = pins.find((x) => x.id === a.p_pin_id);
        if (a.p_is_create && !saved) {
          saved = {
            id: a.p_pin_id,
            user_id: uid,
            content_id: a.p_content_id,
            episode_id: a.p_episode_id,
            created_at: "2026-01-01",
            updated_at: "2026-01-01",
            tags: [],
            display_time_label: null
          };
          pins.push(saved);
        }
        assert.ok(saved);
        Object.assign(saved, {
          timestamp_seconds: a.p_timestamp_seconds,
          memo: a.p_memo,
          emotion: a.p_emotion,
          is_spoiler: a.p_is_spoiler
        });
        data = saved;
      }
    } else if (req.method() !== "GET" && req.method() !== "HEAD")
      throw new Error("Unexpected synthetic write " + p);
    return route.fulfill({ status, json: data, headers });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push({ phase, message: e.message }));
  return {
    page,
    context,
    browser,
    pins,
    reads,
    requests,
    errors,
    blocked,
    setFail: () => (failNext = true),
    setPhase: (v) => (phase = v),
    close: async () => {
      await context.close();
      await browser.close();
    }
  };
}
const enter = async (page, el) => {
  await el.focus();
  await page.keyboard.press("Enter");
};
// A reduced Chromium layout viewport is not an iOS software keyboard.
async function visibleBox(page, locator, interactive = false) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  const viewport = await page.evaluate(() => ({
    top: window.visualViewport?.offsetTop ?? 0,
    height: window.visualViewport?.height ?? innerHeight,
    width: innerWidth
  }));
  assert.ok(box && box.y >= viewport.top && box.y + box.height <= viewport.top + viewport.height,
    "The control/message must fit inside the visible viewport after scrolling");
  assert.ok(box.x >= 0 && box.x + box.width <= viewport.width);
  if (interactive) {
    assert.ok(await locator.evaluate((node, point) => {
      const hit = document.elementFromPoint(point.x, point.y);
      return hit === node || node.contains(hit);
    }, { x: box.x + box.width / 2, y: box.y + box.height / 2 }), "The control must not be covered");
  }
  return { box, viewport };
}

test("159 placeholder-color 390", async () => {
  const f = await fixture(390);
  try {
    await f.page.goto(base + "/pins/new?contentId=" + aid);
    const time = f.page.getByRole("textbox", { name: "시간", exact: true });
    await time.waitFor();
    assert.equal(await time.inputValue(), "");
    assert.equal(await time.getAttribute("placeholder"), "00:00");
    const hintColor = await time.evaluate(input => getComputedStyle(input, "::placeholder").color);
    assert.equal(hintColor, "rgb(156, 163, 175)");
    assert.deepEqual(f.errors, []);
    assert.deepEqual(f.blocked, []);
  } finally {
    await f.close();
  }
});

for (const width of [320, 375, 390, 768, 1440])
  test(`pin input clear/next/save ${width}`, { timeout: 90000 }, async () => {
    const f = await fixture(width),
      p = f.page;
    const result = { width };
    const button = (name) => p.getByRole("button", { name, exact: true }),
      time = () => p.getByRole("textbox", { name: "시간", exact: true }),
      memo = () => p.getByRole("textbox", { name: "메모", exact: true });
    const clear = () => button("시간 지우기");
    try {
      await p.goto(base + "/pins/new?contentId=" + aid);
      await time().waitFor();
      assert.equal(await clear().count(), 0);
      await memo().fill("입력 편의 검증 메모");
      await time().fill("12:3x");
      await memo().focus();
      await p.getByRole("alert").filter({ hasText: /MM:SS/ }).waitFor();
      assert.equal(await time().inputValue(), "12:3x");
      for (const viewport of [{ width, height: 400 }, { width, height: 300 },
        { width: width === 320 ? 390 : 320, height: 400 }, { width: 844, height: 390 }, { width, height: 812 }]) {
        await p.setViewportSize(viewport);
        await time().focus();
        await memo().focus();
        assert.equal(await time().inputValue(), "12:3x");
        assert.equal(await memo().inputValue(), "입력 편의 검증 메모");
        await visibleBox(p, p.getByRole("alert").filter({ hasText: /MM:SS/ }));
        await visibleBox(p, button("저장"), true);
        await visibleBox(p, button("취소"), true);
        assert.equal(f.requests.length, 0);
      }
      const geometry = await clear().boundingBox();
      assert.ok(geometry.width >= 44 && geometry.height >= 44);
      assert.ok(geometry.x >= 0 && geometry.x + geometry.width <= width);
      await enter(p, clear());
      assert.equal(await time().inputValue(), "");
      assert.equal(await time().evaluate((e) => e === document.activeElement), true);
      assert.equal(await memo().inputValue(), "입력 편의 검증 메모");
      assert.equal(await p.getByRole("alert").filter({ hasText: /MM:SS/ }).count(), 0);
      assert.equal(await time().getAttribute("aria-invalid"), "false");
      await time().fill("1432");
      await time().press("Enter");
      assert.equal(await time().inputValue(), "14:32");
      assert.equal(await memo().evaluate((e) => e === document.activeElement), true);
      assert.equal(f.requests.length, 0);
      f.setFail();
      await enter(p, button("저장"));
      await button("저장 중").waitFor();
      assert.equal(await clear().isDisabled(), true);
      await p
        .getByText("핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true })
        .waitFor();
      const errorGeometry = await p.getByText("핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true }).boundingBox();
      const saveGeometry = await button("저장").boundingBox();
      assert.ok(errorGeometry.y >= 0 && errorGeometry.y + errorGeometry.height <= saveGeometry.y,
        "Save failure must remain visible above the fixed save button");
      assert.ok(saveGeometry.y + saveGeometry.height <= p.viewportSize().height,
        "Save button must remain inside the viewport");
      assert.equal(await time().inputValue(), "14:32");
      assert.equal(await memo().inputValue(), "입력 편의 검증 메모");
      assert.equal(f.pins.length, 1);
      // Focusing and leaving an unchanged field must not erase the failure feedback.
      await time().focus();
      await memo().focus();
      const failure = p.getByText("핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.", { exact: true });
      assert.equal(await failure.count(), 1, "A focus-only change must retain save failure feedback");
      await p.setViewportSize({ width, height: 300 });
      await visibleBox(p, failure);
      await visibleBox(p, button("저장"), true);
      await visibleBox(p, button("취소"), true);
      p.once("dialog", dialog => dialog.dismiss());
      await enter(p, button("취소"));
      assert.equal(await time().inputValue(), "14:32");
      assert.equal(await memo().inputValue(), "입력 편의 검증 메모");
      assert.equal(await failure.count(), 1);
      await p.screenshot({
        path: path.join(artifacts, "pin-input-" + width + ".png"),
        fullPage: true
      });
      await enter(p, button("저장"));
      await p.waitForURL((u) => u.pathname.startsWith("/content/") && u.pathname.endsWith("/pins"));
      await p.getByText("입력 편의 검증 메모", { exact: true }).waitFor();
      await p.setViewportSize({ width, height: 812 });
      const saved = f.pins.find((x) => x.memo === "입력 편의 검증 메모");
      assert.equal(saved.timestamp_seconds, 872);
      assert.equal(saved.episode_id, null);
      assert.equal(f.requests[0].p_pin_id, f.requests[1].p_pin_id);
      await p.getByText("입력 편의 검증 메모", { exact: true }).click();
      await button("핀 편집").waitFor();
      await p.reload();
      await p.getByText("영화 · 14:32", { exact: true }).waitFor();
      await enter(p, button("핀 편집"));
      await enter(p, clear());
      assert.equal(await time().inputValue(), "");
      p.once("dialog", (d) => d.dismiss());
      await enter(p, button("취소"));
      assert.equal(await time().inputValue(), "");
      p.once("dialog", (d) => d.accept());
      await enter(p, button("취소"));
      await p.getByText("영화 · 14:32", { exact: true }).waitFor();
      assert.equal(saved.timestamp_seconds, 872);
      await enter(p, button("핀 편집"));
      await time().fill("90");
      await time().press("Enter");
      assert.equal(await memo().evaluate((e) => e === document.activeElement), true);
      await enter(p, button("저장"));
      await p.getByText("영화 · 01:30", { exact: true }).waitFor();
      await p.reload();
      await p.getByText("영화 · 01:30", { exact: true }).waitFor();
      assert.equal(saved.timestamp_seconds, 90);
      await enter(p, button("핀 편집"));
      await enter(p, clear());
      await enter(p, button("저장"));
      await p.getByText("영화 · 시간 없음", { exact: true }).waitFor();
      await p.reload();
      await p.getByText("영화 · 시간 없음", { exact: true }).waitFor();
      assert.equal(saved.timestamp_seconds, null);
      await p.getByText("입력 편의 검증 메모", { exact: true }).waitFor();
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      assert.deepEqual(f.errors, []);
      assert.deepEqual(f.blocked, []);
      result.passed = true;
      result.clearFocusAndMemoPreserved = true;
      result.nextFocusNoWrite = true;
      result.failureDraftPreserved = true;
      result.failureVisibleAboveSave = true;
      result.focusOnlyFailureRetained = true;
      result.reducedViewportDraftAndControls = true;
      result.browserEngine = "Chromium";
      result.browserVersion = await f.browser.version();
      result.softwareKeyboard = "not emulated";
      result.cancelSavedValuePreserved = true;
      result.numericEditSeconds = 90;
      result.finalSeconds = saved.timestamp_seconds;
      result.geometry = geometry;
      result.pageErrors = 0;
    } finally {
      reports.push(result);
      fs.writeFileSync(
        path.join(artifacts, "pin-input-report.json"),
        JSON.stringify(reports, null, 2)
      );
      await f.close();
    }
  });
