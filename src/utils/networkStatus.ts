export interface NetworkStatusLike {
  isConnected?: boolean | null;
  isInternetReachable?: boolean | null;
}

export function isNetworkOffline(state: NetworkStatusLike | null | undefined): boolean {
  return state?.isConnected === false || state?.isInternetReachable === false;
}

export interface NetworkStatusSource {
  read(): Promise<NetworkStatusLike | null | undefined>;
  subscribe(listener: (state: NetworkStatusLike) => void): () => void;
}

export function createNetworkStatusListener(source: NetworkStatusSource) {
  return (setOnline: (online: boolean) => void): (() => void) => {
    let active = true;
    let changed = false;
    const stop = source.subscribe(state => {
      if (!active) return;
      changed = true;
      setOnline(!isNetworkOffline(state));
    });
    void source.read().then(state => {
      if (active && !changed) setOnline(!isNetworkOffline(state));
    }, () => undefined);
    return () => {
      active = false;
      stop();
    };
  };
}
