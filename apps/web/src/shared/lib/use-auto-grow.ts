import { useLayoutEffect, useState } from 'react';

export function fitHeight(field: HTMLTextAreaElement) {
  const { scrollX, scrollY } = window;
  field.style.height = 'auto';
  field.style.height = `${field.scrollHeight}px`;
  if (window.scrollX === scrollX && window.scrollY === scrollY) return;
  window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
}

export function useAutoGrow(value: string) {
  const [field, bindField] = useState<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    if (field) fitHeight(field);
  }, [field, value]);

  useLayoutEffect(() => {
    if (!field) return;
    const onResize = () => fitHeight(field);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [field]);

  return bindField;
}
