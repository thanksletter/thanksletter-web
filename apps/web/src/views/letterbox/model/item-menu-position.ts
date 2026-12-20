export type Rect = { top: number; bottom: number; left: number; right: number };

export type Size = { width: number; height: number };

export type MenuPosition = { top: number; left: number };

const GAP = 8;
const OVERLAP = 12;
const INSET = 12;

export function placeItemMenu(item: Rect, menu: Size, viewport: Size): MenuPosition {
  const below = item.bottom - OVERLAP;
  const above = item.top + OVERLAP - menu.height;
  const fitsBelow = below + menu.height <= viewport.height - GAP;
  const preferred = fitsBelow || above < GAP ? below : above;
  const top = Math.max(GAP, Math.min(preferred, viewport.height - GAP - menu.height));
  const right = Math.min(item.right - INSET, viewport.width - GAP);
  const left = Math.max(GAP, item.left, right - menu.width);
  return { top, left };
}

export function toContainingBlock(position: MenuPosition, origin: MenuPosition): MenuPosition {
  return { top: position.top - origin.top, left: position.left - origin.left };
}
