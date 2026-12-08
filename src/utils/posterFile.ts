import { fetchPosterImage, type PreparedPosterFile } from "./posterFileData";

export type { PreparedPosterFile } from "./posterFileData";

export async function preparePosterFile(uri: string, title: string, signal?: AbortSignal): Promise<PreparedPosterFile> {
  const { buffer, fileName, mimeType } = await fetchPosterImage(uri, title, signal).catch(error => {
    if (signal?.aborted || (error as { name?: string } | null)?.name === "AbortError") throw error;
    // Image CDNs send CORS headers only to requests with Origin and omit Vary: Origin;
    // an <img> copy in the HTTP cache breaks fetch, so read the network copy once (docs/160 D-4).
    return fetchPosterImage(uri, title, signal, "no-store");
  });
  const file = new File([buffer], fileName, { type: mimeType });
  const objectUrl = URL.createObjectURL(file);
  let downloadStarted = false;

  async function download(): Promise<"downloaded"> {
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = file.name;
    document.body.appendChild(link);
    try {
      link.click();
      downloadStarted = true;
      return "downloaded";
    } finally {
      link.remove();
    }
  }

  return {
    download,
    async share() {
      const payload = { files: [file] };
      if (!navigator.share || !navigator.canShare?.(payload)) return download();
      try {
        // Call share directly during the tap, before transient user activation expires.
        await navigator.share(payload);
        return "shared";
      } catch (error) {
        if ((error as { name?: string } | null)?.name === "AbortError") return "cancelled";
        throw new Error("이미지를 공유하지 못했어요. 다운로드를 이용해 주세요.");
      }
    },
    dispose() {
      // The browser may still be reading a just-downloaded blob when the viewer closes.
      if (downloadStarted) setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
      else URL.revokeObjectURL(objectUrl);
    }
  };
}
