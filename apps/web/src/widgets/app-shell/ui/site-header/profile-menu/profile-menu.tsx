'use client';

import { useQuery } from '@tanstack/react-query';
import { ui } from '@thanksletter/ui';
import { useCallback, useRef, useState } from 'react';

import { myProfileQuery } from '@/entities/user';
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
  const { data: profile } = useQuery(myProfileQuery());
  const photo = profile?.profileImageUrl ?? null;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeMenu = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, closeMenu);

  return (
    <div className={ui.siteProfile} ref={rootRef}>
      <ProfileTrigger
        name={name}
        photo={photo}
        open={open}
        onToggle={() => setOpen((value) => !value)}
      />
      {open && (
        <div className={ui.siteProfileMenu} role="menu">
          <ProfileHead name={name} photo={photo} />
          {!suspended && <ProfileAppLinks onSelect={closeMenu} />}
          <ProfileLogoutButton onSelect={closeMenu} />
        </div>
      )}
    </div>
  );
}
