'use client';

import { useEffect } from 'react';

export function RevealObserver() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.toggleAttribute('data-shown', true);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.2 },
    );
    document
      .querySelectorAll('[data-reveal]:not([data-shown])')
      .forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return null;
}
