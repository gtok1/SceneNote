import { onlineManager } from "@tanstack/react-query";
import * as Network from "expo-network";
import { Platform } from "react-native";

import { createNetworkStatusListener } from "@/utils/networkStatus";

export function startOnlineStatus(): () => void {
  if (Platform.OS === "web") {
    if (typeof navigator !== "undefined") onlineManager.setOnline(navigator.onLine);
    return () => undefined;
  }

  onlineManager.setEventListener(createNetworkStatusListener({
    read: () => Network.getNetworkStateAsync(),
    subscribe: listener => {
      const subscription = Network.addNetworkStateListener(listener);
      return () => subscription.remove();
    }
  }));
  return () => onlineManager.setEventListener(() => undefined);
}
