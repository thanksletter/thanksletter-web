import type { Metadata } from 'next';

import { resolveShareMetadata } from '@/shared/lib/share-metadata';

const metadata: Metadata = { title: '롤링 페이퍼' };

type PageProps = { searchParams: Promise<{ link?: string | string[] }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const { link } = await searchParams;
  return resolveShareMetadata('rolling-paper', link, metadata);
}

export { RollingPage as default } from '@/views/rolling';
