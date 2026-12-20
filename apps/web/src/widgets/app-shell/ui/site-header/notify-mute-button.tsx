'use client';

import { BellIcon, ui } from '@thanksletter/ui';
import { useToast } from '@thanksletter/ui/toast';

import { useNotifyMute } from '@/features/edit-notification';

export function NotifyMuteButton() {
  const { muted, toggle } = useNotifyMute();
  const toast = useToast();
  return (
    <button
      className={ui.siteNavBell}
      type="button"
      aria-pressed={muted}
      aria-label={muted ? '알림 음소거 해제' : '전체 알림 음소거'}
      onClick={() => {
        const next = toggle();
        toast.show(next ? '모든 알림을 음소거했어요.' : '알림 음소거를 해제했어요.');
      }}
    >
      <BellIcon className={ui.siteNavBellIcon} muted={muted} />
    </button>
  );
}
