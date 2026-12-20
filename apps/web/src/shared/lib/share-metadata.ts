import type { Metadata } from 'next';

import {
  fetchSharePreview,
  type FetchSharePreviewOptions,
  readShareToken,
  type ShareKind,
  type SharePreview,
} from '@/shared/api/share-preview';
import { SHARE_IMAGE_SIZE, SITE_NAME } from '@/shared/config/site';

export const SHARE_IMAGE_PATH = '/og/share';

export type ShareText = {
  title: string;
  description: string;
};

export function shareText(kind: ShareKind, preview: SharePreview): ShareText {
  switch (kind) {
    case 'friend-invite':
      return {
        title: `${preview.nickname}님이 친구 초대를 보냈어요`,
        description: 'Thanks Letter에서 친구를 맺고 고마운 마음을 주고받아 보세요.',
      };
    case 'rolling-paper':
      return {
        title: `${preview.nickname}님의 롤링 페이퍼에 마음을 남겨 주세요`,
        description: `「${preview.paperTitle ?? ''}」 롤링 페이퍼에 함께 마음을 적어 주세요.`,
      };
    case 'guest-note':
      return {
        title: `${preview.nickname}님이 감사 편지를 보냈어요`,
        description: '링크를 열어 도착한 편지를 확인해 보세요.',
      };
  }
}

export function shareImagePath(kind: ShareKind, token: string): string {
  const query = new URLSearchParams({ kind, token });
  return `${SHARE_IMAGE_PATH}?${query.toString()}`;
}

export function buildShareMetadata(
  kind: ShareKind,
  token: string,
  preview: SharePreview,
  base: Metadata = {},
): Metadata {
  const { title, description } = shareText(kind, preview);
  const image = { url: shareImagePath(kind, token), ...SHARE_IMAGE_SIZE, alt: title };
  return {
    ...base,
    description,
    openGraph: {
      type: 'website',
      locale: 'ko_KR',
      siteName: SITE_NAME,
      title,
      description,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export async function resolveShareMetadata(
  kind: ShareKind,
  value: string | string[] | null | undefined,
  base: Metadata,
  options?: FetchSharePreviewOptions,
): Promise<Metadata> {
  const token = readShareToken(value);
  if (!token) return base;
  const preview = await fetchSharePreview(kind, token, options);
  return preview ? buildShareMetadata(kind, token, preview, base) : base;
}
