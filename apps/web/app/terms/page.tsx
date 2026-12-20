import type { Metadata } from 'next';

import { SIGN_UP_REFERRER } from '@/shared/config/routes';
import { TermsPage } from '@/views/policy';

export const metadata: Metadata = { title: '이용약관' };

type PageProps = { searchParams: Promise<{ from?: string | string[] }> };

export default async function Page({ searchParams }: PageProps) {
  const { from } = await searchParams;
  return <TermsPage fromSignUp={from === SIGN_UP_REFERRER} />;
}
