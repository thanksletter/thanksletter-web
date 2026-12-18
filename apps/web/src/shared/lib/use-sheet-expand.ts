import { useEffect, useRef } from 'react';

const MOBILE_WIDTH = 600;
const EXPANDED_RATIO = 0.92;
const SNAP_DISTANCE = 40;
const SETTLE_MS = 400;

type Drag = { y: number; start: number; id: number };

function mountSheetExpand(sheet: HTMLElement, scroller: HTMLElement) {
  const dialog = sheet.closest('dialog');
  if (!dialog) return () => undefined;
  let base = 0;
  let drag: Drag | null = null;

  const isMobile = () => Math.round(dialog.getBoundingClientRect().width) <= MOBILE_WIDTH;
  const maxHeight = () => dialog.clientHeight * EXPANDED_RATIO;
  const expanded = () => sheet.hasAttribute('data-expanded');

  function setHeight(height: number) {
    sheet.style.maxHeight = 'none';
    sheet.style.height = `${height}px`;
  }

  function clearHeight() {
    sheet.style.removeProperty('height');
    sheet.style.removeProperty('max-height');
  }

  function reset() {
    sheet.removeAttribute('data-expanded');
    sheet.removeAttribute('data-dragging');
    clearHeight();
    drag = null;
  }

  function animateTo(height: number, done?: () => void) {
    setHeight(sheet.offsetHeight);
    sheet.getBoundingClientRect();
    setHeight(height);
    if (!done) return;
    const finish = () => {
      sheet.removeEventListener('transitionend', finish);
      clearTimeout(timer);
      done();
    };
    const timer = setTimeout(finish, SETTLE_MS);
    sheet.addEventListener('transitionend', finish);
  }

  function expand() {
    if (!expanded()) base = sheet.offsetHeight;
    sheet.setAttribute('data-expanded', '');
    animateTo(maxHeight());
  }

  function collapse() {
    sheet.removeAttribute('data-expanded');
    animateTo(base, () => {
      if (!expanded()) clearHeight();
    });
  }

  function onPointerDown(event: PointerEvent) {
    if (!isMobile() || event.button > 0) return;
    const target = event.target as Element;
    if (target.closest('button, a, input, textarea, select')) return;
    if (scroller.contains(target)) return;
    if (!expanded()) base = sheet.offsetHeight;
    drag = { y: event.clientY, start: sheet.offsetHeight, id: event.pointerId };
    sheet.setAttribute('data-dragging', '');
    sheet.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    setHeight(Math.min(Math.max(drag.start + drag.y - event.clientY, base), maxHeight()));
  }

  function onPointerUp(event: PointerEvent) {
    if (!drag || event.pointerId !== drag.id) return;
    const moved = drag.y - event.clientY;
    const wasExpanded = expanded();
    drag = null;
    sheet.removeAttribute('data-dragging');
    const middle = (base + maxHeight()) / 2;
    const open =
      moved > SNAP_DISTANCE ||
      (moved >= -SNAP_DISTANCE && (wasExpanded || sheet.offsetHeight > middle));
    if (open) {
      sheet.setAttribute('data-expanded', '');
      animateTo(maxHeight());
    } else {
      collapse();
    }
  }

  function onScroll() {
    if (isMobile() && !expanded() && !drag && scroller.scrollTop > 0) expand();
  }

  sheet.addEventListener('pointerdown', onPointerDown);
  sheet.addEventListener('pointermove', onPointerMove);
  sheet.addEventListener('pointerup', onPointerUp);
  sheet.addEventListener('pointercancel', onPointerUp);
  scroller.addEventListener('scroll', onScroll, { passive: true });
  dialog.addEventListener('close', reset);

  return () => {
    sheet.removeEventListener('pointerdown', onPointerDown);
    sheet.removeEventListener('pointermove', onPointerMove);
    sheet.removeEventListener('pointerup', onPointerUp);
    sheet.removeEventListener('pointercancel', onPointerUp);
    scroller.removeEventListener('scroll', onScroll);
    dialog.removeEventListener('close', reset);
    reset();
  };
}

export function useSheetExpand<S extends HTMLElement, T extends HTMLElement>() {
  const sheetRef = useRef<S>(null);
  const scrollRef = useRef<T>(null);

  useEffect(() => {
    const sheet = sheetRef.current;
    const scroller = scrollRef.current;
    if (!sheet || !scroller) return;
    return mountSheetExpand(sheet, scroller);
  }, []);

  return { sheetRef, scrollRef };
}
