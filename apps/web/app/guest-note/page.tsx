import type { Metadata } from 'next';

import { resolveShareMetadata } from '@/shared/lib/share-metadata';

const metadata: Metadata = { title: '쪽지 열람', robots: { index: false } };

type PageProps = { searchParams: Promise<{ token?: string | string[] }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { token } = await searchParams;
  return resolveShareMetadata('guest-note', token, metadata);
}

export { GuestNotePage as default } from '@/views/guest-note';
