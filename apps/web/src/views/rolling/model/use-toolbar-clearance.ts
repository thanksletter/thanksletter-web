import { useEffect, useState } from 'react';

const TOOLBAR_GAP = 12;
const TOOLBAR_SELECTOR = '[data-paper-toolbar]';

function clearance(area: HTMLElement, bars: HTMLElement[]) {
  const bottom = area.getBoundingClientRect().bottom;
  return bars.reduce((space, bar) => {
    const rect = bar.getBoundingClientRect();
    if (bar.hidden || !rect.height) return space;
    return Math.max(space, bottom - rect.top + TOOLBAR_GAP);
  }, 0);
}

export function useToolbarClearance() {
  const [node, setNode] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const area = node?.parentElement;
    const main = area?.parentElement;
    if (!node || !area || !main) return;
    const bars = Array.from(main.querySelectorAll<HTMLElement>(TOOLBAR_SELECTOR));
    const update = () => {
      node.style.setProperty('--toolbar-clearance', `${Math.round(clearance(area, bars))}px`);
    };
    const observer = new ResizeObserver(update);
    [area, ...bars].forEach((element) => observer.observe(element));
    update();
    return () => observer.disconnect();
  }, [node]);

  return setNode;
}
