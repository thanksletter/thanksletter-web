'use client';

import { ui } from '@thanksletter/ui';
import { useCallback, useRef, useState } from 'react';

import { useDismiss } from '@/shared/lib/use-dismiss';

import { ProfileAppLinks } from './profile-app-links';
import { ProfileHead } from './profile-head';
import { ProfileLogoutButton } from './profile-logout-button';
import { ProfileTrigger } from './profile-trigger';

type ProfileMenuProps = {
  name: string;
  suspended: boolean;
};

export function ProfileMenu({ name, suspended }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, closeMenu);

  return (
    <div className={ui.siteProfile} ref={rootRef}>
      <ProfileTrigger name={name} open={open} onToggle={() => setOpen((value) => !value)} />
      {open && (
        <div className={ui.siteProfileMenu} role="menu">
          <ProfileHead name={name} />
          {!suspended && <ProfileAppLinks onSelect={closeMenu} />}
          <ProfileLogoutButton onSelect={closeMenu} />
        </div>
      )}
    </div>
  );
}
