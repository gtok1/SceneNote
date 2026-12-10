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
  "image/tiff": "tiff",
  "image/svg+xml": "svg"
};

function posterMimeType(header: string | null, bytes: Uint8Array): string {
  // Some CDNs negotiate a different image format than the response header advertises.
  const prefix = String.fromCharCode(...bytes.subarray(0, 16));
  if (prefix.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (prefix.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (prefix.startsWith("GIF87a") || prefix.startsWith("GIF89a")) return "image/gif";
  if (prefix.startsWith("RIFF") && prefix.slice(8, 12) === "WEBP") return "image/webp";
  if (prefix.startsWith("BM")) return "image/bmp";
  if (["II*\0", "MM\0*", "II+\0", "MM\0+"].includes(prefix.slice(0, 4))) return "image/tiff";
  if (prefix.slice(4, 8) === "ftyp" && hasAvifBrand(bytes)) return "image/avif";
  if (header?.split(";")[0]?.trim().toLowerCase() === "image/svg+xml" && hasSvgPreamble(bytes)) {
    return "image/svg+xml";
  }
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

function hasSvgPreamble(bytes: Uint8Array): boolean {
  const utf16Bom = (bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff);
  const utf16 = utf16Bom || bytes[0] === 0 || bytes[1] === 0;
  const littleEndian = bytes[0] === 0xff || bytes[1] === 0;
  const start = utf16Bom ? 2 : 0;
  // A normal SVG root fits in the first chunk. Grow only for a longer prologue.
  for (let limit = 1024; ; limit *= 2) {
    const prefix = bytes.subarray(start, limit);
    let xml: string;
    if (utf16) {
      const view = new DataView(prefix.buffer, prefix.byteOffset, prefix.byteLength);
      const chars = [];
      for (let i = 0; i + 1 < prefix.length; i += 2) {
        chars.push(String.fromCharCode(view.getUint16(i, littleEndian)));
      }
      xml = chars.join("");
    } else {
      xml = new TextDecoder().decode(prefix);
    }
    const result = svgRootInPrefix(xml);
    if (result !== undefined) return result;
    if (limit >= bytes.length) return false;
  }
}

// Read complete XML prologue tokens. A token crossing the prefix boundary needs more bytes.
function svgRootInPrefix(xml: string): boolean | undefined {
  const prologue = /\s+|<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE(?=\s)|<([^!?/\s>][^/\s>]*)(?=[/\s>])/uy;
  // Quotes and comments can contain both '>' and ']' inside a doctype.
  const declaration = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|"[^"]*"|'[^']*'|[[\]>]|[^<>"'[\]]+|<(?!!--|\?)/uy;
  let inDoctype = false;
  let subsetDepth = 0;
  let offset = 0;
  while (offset < xml.length) {
    const pattern = inDoctype ? declaration : prologue;
    pattern.lastIndex = offset;
    const token = pattern.exec(xml);
    if (!token) return !inDoctype && xml[offset] !== "<" ? false : undefined;
    if (token[1]) return /^(?:[\w.-]+:)?svg$/u.test(token[1]);
    switch (token[0]) {
      case "<!DOCTYPE": inDoctype = true; break;
      case "[": subsetDepth++; break;
      case "]": subsetDepth--; break;
      case ">": if (subsetDepth === 0) inDoctype = false; break;
    }
    offset = pattern.lastIndex;
  }
  return undefined;
}

export async function fetchPosterImage(uri: string, title: string, signal?: AbortSignal, cache?: "no-store") {
  let response: Response;
  let buffer: ArrayBuffer;
  try {
    response = await fetch(uri, { credentials: "omit", ...(signal && { signal }), ...(cache && { cache }) });
    if (!response.ok) throw new Error();
    buffer = await response.arrayBuffer();
    if (!buffer.byteLength) throw new Error();
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error("포스터 파일을 불러오지 못했어요. 다시 시도해 주세요.");
  }

  const mimeType = posterMimeType(response.headers.get("content-type"), new Uint8Array(buffer));
  // Keep the Korean title while removing path separators and reserved filename characters.
  const cleanTitle = Array.from(title.replace(/[\\/:*?"<>|]/g, " "))
    .filter(char => char.charCodeAt(0) >= 32)
    .join("").replace(/\s+/g, " ").trim();
  const stem = Array.from(cleanTitle || "SceneNote").slice(0, 48).join("") + "-포스터";
  return { buffer, mimeType, fileName: stem + "." + extensions[mimeType] };
}
