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

it("uses the actual poster format when the server labels a GIF as PNG", async () => {
  const gif = "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  const image = await fetchPosterImage("data:image/png;base64," + gif, "작품");
  assert.equal(image.mimeType, "image/gif");
  assert.equal(image.fileName, "작품-포스터.gif");
  assert.deepEqual(Buffer.from(image.buffer), Buffer.from(gif, "base64"));
});

it("rejects an HTML error page even with an image response header", async () => {
  const body = encodeURIComponent("<!doctype html><html>Image unavailable</html>");
  for (const type of ["image/jpeg", "image/png", "image/svg+xml"]) {
    await assert.rejects(fetchPosterImage(`data:${type},${body}`, "작품"), /이미지 파일 형식/);
  }
});

it("recognizes BMP, TIFF and an AVIF compatible brand without an image header", async () => {
  const headers = [
    ["424d", "bmp"],
    ["49492a00", "tiff"],
    ["4d4d002a", "tiff"],
    ["00000014667479706d6966310000000061766966", "avif"],
    ["0000000166747970000000000000001c61766966000000006d696631", "avif"]
  ] as const;
  for (const [hex, extension] of headers) {
    const image = await fetchPosterImage("data:application/octet-stream;base64," + Buffer.from(hex, "hex").toString("base64"), "작품");
    assert.equal(image.fileName, `작품-포스터.${extension}`);
  }
});

it("recognizes the SVG root after an XML declaration, comments and a doctype", async () => {
  const svg = '<?xml version="1.0"?>\n<!--' + "cover".repeat(300) + '-->\n' +
    '<!DOCTYPE svg [<!ENTITY cover "a > b"> <!-- ]> -->]>\n' +
    '<svg xmlns="http://www.w3.org/2000/svg"/>';
  const utf16 = Buffer.from("\ufeff" + svg, "utf16le");
  for (const buffer of [Buffer.from(svg), utf16, Buffer.from(utf16).swap16()]) {
    const image = await fetchPosterImage("data:image/svg+xml;base64," + buffer.toString("base64"), "작품");
    assert.equal(image.fileName, "작품-포스터.svg");
    assert.deepEqual(Buffer.from(image.buffer), buffer);
  }
  for (const html of ['<?xml version="1.0"?><!-- <svg/> --><html><svg/></html>',
    '<!DOCTYPE svg><html>Image unavailable</html>', '<!DOCTYPE svg>']) {
    await assert.rejects(fetchPosterImage("data:image/svg+xml," + encodeURIComponent(html), "작품"), /이미지 파일 형식/);
  }
});

it("propagates cancellation while preparing a poster", async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(fetchPosterImage("data:image/png;base64,AQ==", "작품", controller.signal), { name: "AbortError" });
});
