/** 웹에서 container 안에 초점이 있으면 target으로 초점을 옮긴다. 옮겼으면 true. */
export function moveFocusIfInside(container: unknown, target: unknown, activeElement: unknown): boolean {
  try {
    const source = container as { contains?: (node: unknown) => boolean } | null | undefined;
    const destination = target as { focus?: (options: { preventScroll: boolean }) => void } | null | undefined;
    if (typeof source?.contains !== "function" || !source.contains(activeElement) || typeof destination?.focus !== "function") {
      return false;
    }
    destination.focus({ preventScroll: true });
    return true;
  } catch {
    return false;
  }
}
