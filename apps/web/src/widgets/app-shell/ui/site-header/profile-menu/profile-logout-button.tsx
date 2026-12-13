'use client';

import { ui } from '@thanksletter/ui';
import { classNames as cx } from '@thanksletter/utils';

import { useLogout } from '@/features/logout';

type ProfileLogoutButtonProps = {
  onSelect: () => void;
};

export function ProfileLogoutButton({ onSelect }: ProfileLogoutButtonProps) {
  const { logoutAndForget } = useLogout();
  return (
    <div className={ui.siteProfileFoot}>
      <button
        className={cx(ui.siteProfileItem, ui.siteProfileLogout)}
        type="button"
        role="menuitem"
        onClick={() => {
          logoutAndForget();
          onSelect();
        }}
      >
        로그아웃
      </button>
    </div>
  );
}
