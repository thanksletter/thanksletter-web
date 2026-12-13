'use client';

import { useEffect } from 'react';

export function TocObserver() {
  useEffect(() => {
    const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-toc]')];
    const setActive = (id: string) =>
      links.forEach((link) => link.toggleAttribute('data-active', link.hash === `#${id}`));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -70% 0px' },
    );
    links.forEach((link) => {
      const section = document.getElementById(link.hash.slice(1));
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);
  return null;
}
