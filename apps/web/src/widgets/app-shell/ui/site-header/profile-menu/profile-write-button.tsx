'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useStartWriting } from '@/features/start-writing';

type ProfileWriteButtonProps = {
  onSelect: () => void;
};

export function ProfileWriteButton({ onSelect }: ProfileWriteButtonProps) {
  const startWriting = useStartWriting();
  return (
    <button
      className={cx(ui.siteProfileItem, ui.siteProfileWrite)}
      type="button"
      role="menuitem"
      onClick={() => {
        onSelect();
        startWriting();
      }}
    >
      편지 쓰기
    </button>
  );
}
