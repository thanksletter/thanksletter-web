'use client';

import type { ComponentPropsWithoutRef } from 'react';

import { useStartWriting } from '../model/use-start-writing';

export function StartWritingButton(props: Omit<ComponentPropsWithoutRef<'button'>, 'onClick'>) {
  const startWriting = useStartWriting();
  return <button type="button" {...props} onClick={startWriting} />;
}
