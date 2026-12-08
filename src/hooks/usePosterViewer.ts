import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Platform } from "react-native";

import type { PosterViewerImage } from "@/components/content/PosterViewer";

// Web: the open viewer owns one same-URL history entry with the router id copied, so Back closes only the viewer.
// Close via UI pops that entry; navigation and blur never touch history (docs/160 D-11).
export function usePosterViewer() {
  const [poster, setPoster] = useState<PosterViewerImage | null>(null);
  const entry = useRef<{ id: unknown } | null>(null);
  const closeWithoutHistory = useCallback(() => {
    entry.current = null;
    setPoster(null);
  }, []);

  const openPoster = useCallback((image: PosterViewerImage) => {
    if (Platform.OS === "web" && !entry.current) {
      const { history, location } = window;
      entry.current = { id: history.state?.id };
      history.pushState({ ...history.state }, "", location.href);
    }
    setPoster(image);
  }, []);

  const closePoster = useCallback(() => {
    const owned = entry.current;
    closeWithoutHistory();
    if (Platform.OS === "web" && owned && window.history.state?.id === owned.id) {
      window.history.back();
    }
  }, [closeWithoutHistory]);

  useEffect(() => {
    if (Platform.OS !== "web" || !poster) return;
    window.addEventListener("popstate", closeWithoutHistory);
    return () => window.removeEventListener("popstate", closeWithoutHistory);
  }, [poster, closeWithoutHistory]);
  useFocusEffect(useCallback(() => closeWithoutHistory, [closeWithoutHistory]));
  return { poster, openPoster, closePoster };
}
