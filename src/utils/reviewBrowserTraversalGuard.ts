interface ReviewTraverseEvent extends Event {
  navigationType?: string;
  destination?: { sameDocument?: boolean; url?: string };
  hashChange?: boolean;
}

/** Protect a cancellable browser traversal before the router can replace this screen. */
export function guardReviewBrowserTraversal(target: EventTarget | undefined, options: {
  currentUrl: () => string;
  isFocused: () => boolean;
  confirmLeave: () => boolean;
}) {
  const handler = (event: Event) => {
    const traversal = event as ReviewTraverseEvent;
    if (!event.cancelable || traversal.navigationType !== "traverse" ||
      !traversal.destination?.sameDocument || traversal.hashChange || !options.isFocused()) return;
    let current: URL, destination: URL;
    try {
      current = new URL(options.currentUrl());
      destination = new URL(traversal.destination.url ?? "");
    } catch { return; }
    if (destination.origin !== current.origin ||
      (destination.pathname === current.pathname && destination.search === current.search)) return;
    if (!options.confirmLeave()) event.preventDefault();
  };
  target?.addEventListener("navigate", handler);
  return () => target?.removeEventListener("navigate", handler);
}
