'use client';

import { Avatar, PencilIcon, ui } from '@thanksletter/ui';
import { useCallback, useRef, useState } from 'react';

import { useProfileImage } from '@/features/edit-profile';
import { useDismiss } from '@/shared/lib/use-dismiss';

import styles from '../account.module.scss';
import { ProfileAvatarMenu } from './profile-avatar-menu';

type ProfileAvatarProps = { name: string };

export function ProfileAvatar({ name }: ProfileAvatarProps) {
  const image = useProfileImage();
  const [open, setOpen] = useState(false);
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, rootRef, close);

  const pick = () => {
    close();
    inputRef.current?.click();
  };

  return (
    <div className={styles.accountAvatarWrap} ref={rootRef}>
      <button
        className={styles.accountAvatarBtn}
        type="button"
        aria-label="프로필 사진 변경"
        aria-haspopup={image.uploaded ? 'menu' : undefined}
        aria-expanded={image.uploaded ? open : undefined}
        aria-busy={image.busy}
        disabled={image.busy}
        onClick={image.uploaded ? () => setOpen((value) => !value) : pick}
      >
        <Avatar tone={4} className={styles.accountAvatar}>
          {name.slice(0, 1)}
          {image.url && image.url !== brokenUrl && (
            <img
              className={styles.accountAvatarImage}
              src={image.url}
              alt=""
              onError={() => setBrokenUrl(image.url)}
            />
          )}
        </Avatar>
        <span className={styles.accountAvatarBadge}>
          <PencilIcon className={styles.accountAvatarBadgeIcon} />
        </span>
      </button>
      <input
        ref={inputRef}
        className={ui.visuallyHidden}
        type="file"
        accept="image/*"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) void image.change(file);
        }}
      />
      {open && (
        <ProfileAvatarMenu
          onPick={pick}
          onReset={() => {
            close();
            void image.reset();
          }}
        />
      )}
    </div>
  );
}
