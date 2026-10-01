/** Roving focus for a list of elements with ArrowUp/ArrowDown/Home/End. Returns true if the key was handled. */
export function moveFocusInList(
  list: HTMLElement[],
  current: Element | null,
  key: string,
): boolean {
  if (list.length === 0) return false;
  const index = list.indexOf(current as HTMLElement);
  const next =
    key === "ArrowDown"
      ? (index + 1) % list.length
      : key === "ArrowUp"
        ? (index - 1 + list.length) % list.length
        : key === "Home"
          ? 0
          : key === "End"
            ? list.length - 1
            : -1;
  if (next === -1) return false;
  list[next].focus();
  return true;
}

/** Horizontal arrow keys mapped to reading direction, so "forward" is ArrowLeft in RTL. */
export function inlineDirection(key: string): "forward" | "back" | null {
  const rtl = document.documentElement.dir === "rtl";
  if (key === "ArrowRight") return rtl ? "back" : "forward";
  if (key === "ArrowLeft") return rtl ? "forward" : "back";
  return null;
}

export const NAV_ITEM_SELECTOR = "[data-nav-item]";
