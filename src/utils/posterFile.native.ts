import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

import { fetchPosterImage, type PreparedPosterFile } from "./posterFileData";

export type { PreparedPosterFile } from "./posterFileData";

function createDownload(directory: Directory, fileName: string, mimeType: string): File {
  if (Platform.OS !== "ios") return directory.createFile(fileName, mimeType);
  const extension = Paths.extname(fileName);
  const stem = fileName.slice(0, -extension.length);
  let name = fileName;
  for (let index = 2; Paths.info(Paths.join(directory, name)).exists; index++) {
    name = stem + " (" + index + ")" + extension;
  }
  return directory.createFile(name, mimeType);
}

export async function preparePosterFile(uri: string, title: string, signal?: AbortSignal): Promise<PreparedPosterFile> {
  const { buffer, mimeType, fileName } = await fetchPosterImage(uri, title, signal);
  let bytes: Uint8Array | null = new Uint8Array(buffer);
  let shareFile: File | undefined;

  return {
    async download() {
      if (!bytes) return "cancelled";
      let directory: Directory;
      try {
        directory = new Directory((await Directory.pickDirectoryAsync()).uri);
      } catch (error) {
        if (/cancelled|canceled/i.test(String(error))) return "cancelled";
        throw new Error("저장할 폴더를 열지 못했어요.");
      }

      if (!bytes) return "cancelled";
      let output: File | undefined;
      try {
        output = createDownload(directory, fileName, mimeType);
        output.write(bytes);
        return "downloaded";
      } catch {
        try {
          if (output?.exists) output.delete();
        } catch {
          throw new Error("저장에 실패했어요. 선택한 폴더에서 불완전한 파일을 지워 주세요.");
        }
        throw new Error("이미지를 저장하지 못했어요. 다른 폴더를 선택해 주세요.");
      }
    },
    async share() {
      if (!bytes) return "cancelled";
      const available = await Sharing.isAvailableAsync();
      if (!bytes) return "cancelled";
      if (!available) throw new Error("이 기기에서는 이미지 공유를 열 수 없어요. 다운로드를 이용해 주세요.");
      try {
        if (!shareFile?.exists) {
          const file = shareFile ?? new File(Paths.cache, Date.now() + "-" + fileName);
          shareFile = undefined;
          file.create();
          try {
            file.write(bytes);
          } catch (error) {
            file.delete();
            throw error;
          }
          shareFile = file;
        }
        // A receiver can still read this file after the sheet or viewer closes.
        await Sharing.shareAsync(shareFile.uri, { mimeType, dialogTitle: "포스터 이미지 공유" });
        return "shared";
      } catch {
        throw new Error("이미지를 공유하지 못했어요. 다운로드를 이용해 주세요.");
      }
    },
    dispose() { bytes = null; }
  };
}
