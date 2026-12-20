import { type Payload, readData } from '@thanksletter/api';
import { z } from 'zod';

import { parseServerEnv } from '@/shared/config/env';

export const SHARE_KINDS = ['friend-invite', 'rolling-paper', 'guest-note'] as const;

export type ShareKind = (typeof SHARE_KINDS)[number];

export type SharePreview = {
  nickname: string;
  profileImageUrl: string | null;
  paperTitle: string | null;
};

export const SHARE_PREVIEW_TIMEOUT_MS = 2000;

const MAX_TOKEN_LENGTH = 256;

const text = z.string().trim().min(1);

const nullableText = text.nullable().catch(null);

const previewSchemas = {
  'friend-invite': z
    .object({ inviterNickname: text, inviterProfileImageUrl: nullableText })
    .transform(({ inviterNickname, inviterProfileImageUrl }) => ({
      nickname: inviterNickname,
      profileImageUrl: inviterProfileImageUrl,
      paperTitle: null,
    })),
  'rolling-paper': z
    .object({ title: text, ownerNickname: text, ownerProfileImageUrl: nullableText })
    .transform(({ title, ownerNickname, ownerProfileImageUrl }) => ({
      nickname: ownerNickname,
      profileImageUrl: ownerProfileImageUrl,
      paperTitle: title,
    })),
  'guest-note': z
    .object({ senderNickname: text, senderProfileImageUrl: nullableText })
    .transform(({ senderNickname, senderProfileImageUrl }) => ({
      nickname: senderNickname,
      profileImageUrl: senderProfileImageUrl,
      paperTitle: null,
    })),
} satisfies Record<ShareKind, z.ZodType<SharePreview>>;

const previewPaths: Record<ShareKind, (token: string) => string> = {
  'friend-invite': (token) => `/api/friends/invitations/${token}/preview`,
  'rolling-paper': (token) => `/api/rolling-papers/share/${token}/preview`,
  'guest-note': (token) => `/api/guest-notes/${token}/preview`,
};

export function isShareKind(value: unknown): value is ShareKind {
  return SHARE_KINDS.some((kind) => kind === value);
}

export function readShareToken(value: string | string[] | null | undefined): string | null {
  const token = Array.isArray(value) ? value[0] : value;
  if (!token || token.length > MAX_TOKEN_LENGTH) return null;
  return token;
}

export type FetchSharePreviewOptions = {
  baseUrl?: string;
  timeoutMs?: number;
};

export async function fetchSharePreview(
  kind: ShareKind,
  token: string,
  { baseUrl, timeoutMs = SHARE_PREVIEW_TIMEOUT_MS }: FetchSharePreviewOptions = {},
): Promise<SharePreview | null> {
  try {
    const origin = baseUrl ?? parseServerEnv(process.env).THANKSLETTER_API_URL;
    const url = new URL(previewPaths[kind](encodeURIComponent(token)), origin);
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) return null;
    const data = readData((await response.json()) as Payload<unknown>);
    const parsed = previewSchemas[kind].safeParse(data);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
