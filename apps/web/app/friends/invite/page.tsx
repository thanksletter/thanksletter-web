import type { Metadata } from 'next';

import { resolveShareMetadata } from '@/shared/lib/share-metadata';

const metadata: Metadata = { title: '친구 초대', robots: { index: false } };

type PageProps = { searchParams: Promise<{ code?: string | string[] }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { code } = await searchParams;
  return resolveShareMetadata('friend-invite', code, metadata);
}

export { InviteFriendPage as default } from '@/views/friends';
