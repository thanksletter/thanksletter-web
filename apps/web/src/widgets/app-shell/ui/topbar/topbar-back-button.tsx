'use client';

import { BackIcon, ui } from '@thanksletter/ui';

import { useGoBack } from '@/shared/lib/use-go-back';

type TopbarBackButtonProps = {
  fallback: string;
  onBack?: () => void;
};

export function TopbarBackButton({ fallback, onBack }: TopbarBackButtonProps) {
  const goBack = useGoBack();
  return (
    <button
      className={ui.appTopbarBack}
      type="button"
      aria-label="뒤로"
      onClick={onBack ?? (() => goBack(fallback))}
    >
      <BackIcon />
    </button>
  );
}
