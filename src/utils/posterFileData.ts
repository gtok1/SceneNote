export interface PreparedPosterFile {
  download(): Promise<"downloaded" | "cancelled">;
  share(): Promise<"shared" | "downloaded" | "cancelled">;
  dispose(): void;
}

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/bmp": "bmp",
  "image/tiff": "tiff"
};

function posterMimeType(bytes: Uint8Array): string {
  // Some CDNs negotiate a different image format than the response header advertises.
  const prefix = String.fromCharCode(...bytes.subarray(0, 16));
  if (prefix.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (prefix.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (prefix.startsWith("GIF87a") || prefix.startsWith("GIF89a")) return "image/gif";
  if (prefix.startsWith("RIFF") && prefix.slice(8, 12) === "WEBP") return "image/webp";
  if (prefix.startsWith("BM")) return "image/bmp";
  if (["II*\0", "MM\0*", "II+\0", "MM\0+"].includes(prefix.slice(0, 4))) return "image/tiff";
  if (prefix.slice(4, 8) === "ftyp" && hasAvifBrand(bytes)) return "image/avif";
  throw new Error("이미지 파일 형식을 확인하지 못했어요.");
}

function hasAvifBrand(bytes: Uint8Array): boolean {
  if (bytes.length < 16) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let boxEnd = view.getUint32(0) || bytes.length;
  let majorBrand = 8;
  if (boxEnd === 1) {
    boxEnd = view.getUint32(8) * 2 ** 32 + view.getUint32(12);
    majorBrand = 16;
  }
  if (boxEnd < majorBrand + 8 || boxEnd > bytes.length) return false;
  // The major and compatible brands are ASCII FourCCs. Skip the minor version.
  for (let offset = majorBrand; offset + 4 <= boxEnd; offset += 4) {
    if (offset === majorBrand + 4) continue;
    const brand = view.getUint32(offset);
    if (brand === 0x61766966 || brand === 0x61766973) return true; // avif, avis
  }
  return false;
}

export async function fetchPosterImage(uri: string, title: string, signal?: AbortSignal, cache?: "no-store") {
  let buffer: ArrayBuffer;
  try {
    const response = await fetch(uri, { credentials: "omit", ...(signal && { signal }), ...(cache && { cache }) });
    if (!response.ok) throw new Error();
    buffer = await response.arrayBuffer();
    if (!buffer.byteLength) throw new Error();
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("포스터 파일을 불러오지 못했어요. 다시 시도해 주세요.");
  }

  const mimeType = posterMimeType(new Uint8Array(buffer));
  // Keep the Korean title while removing path separators and reserved filename characters.
  const cleanTitle = Array.from(title.replace(/[\\/:*?"<>|]/g, " "))
    .filter(char => char.charCodeAt(0) >= 32)
    .join("").replace(/\s+/g, " ").trim();
  const stem = Array.from(cleanTitle || "SceneNote").slice(0, 48).join("") + "-포스터";
  return { buffer, mimeType, fileName: stem + "." + extensions[mimeType] };
}
