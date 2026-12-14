import { useEffect, useState } from "react";
import { onlineManager } from "@tanstack/react-query";
import { Platform } from "react-native";

export function useNetworkOnline() {
  const [online, setOnline] = useState(() => Platform.OS === "web" && typeof navigator !== "undefined" ? navigator.onLine : onlineManager.isOnline());
  useEffect(() => onlineManager.subscribe(setOnline), []);
  return online;
}
