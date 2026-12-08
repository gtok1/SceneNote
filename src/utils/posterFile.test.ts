import assert from "node:assert/strict";
import { it } from "node:test";

import { fetchPosterImage } from "./posterFileData";

it("keeps poster bytes and names a file from the poster title and image type", async () => {
  const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAJsF0N8AAAAASUVORK5CYII=";
  const image = await fetchPosterImage("data:application/octet-stream;base64," + png, " 나인 / 투:식스 ");
  assert.equal(image.mimeType, "image/png");
  assert.equal(image.fileName, "나인 투 식스-포스터.png");
  assert.deepEqual(Buffer.from(image.buffer), Buffer.from(png, "base64"));
});

it("does not offer an empty poster or a non-image response for sharing", async () => {
  await assert.rejects(fetchPosterImage("data:image/jpeg;base64,", "작품"), /포스터 파일/);
  await assert.rejects(fetchPosterImage("data:text/html,%3Chtml%3E", "작품"), /이미지 파일 형식/);
});

it("propagates cancellation while preparing a poster", async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(fetchPosterImage("data:image/png;base64,AQ==", "작품", controller.signal), { name: "AbortError" });
});
