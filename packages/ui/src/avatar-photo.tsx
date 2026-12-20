'use client';

import { useState } from 'react';

import styles from './ui.module.scss';

type AvatarPhotoProps = { url?: string | null };

// 사진이 없거나 열지 못하면 아래에 있는 이름 첫 글자가 보인다.
export function AvatarPhoto({ url }: AvatarPhotoProps) {
  const [brokenUrl, setBrokenUrl] = useState<string | null>(null);
  if (!url || url === brokenUrl) return null;
  return (
    <img
      className={styles.avatarPhoto}
      // 카카오가 http 주소를 주는 경우가 있어 https 로 연다.
      src={url.replace(/^http:/, 'https:')}
      alt=""
      onError={() => setBrokenUrl(url)}
    />
  );
}
