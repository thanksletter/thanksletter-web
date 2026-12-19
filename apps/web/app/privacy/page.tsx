import type { Metadata } from 'next';

import { SIGN_UP_REFERRER } from '@/shared/config/routes';
import { PrivacyPage } from '@/views/policy';

export const metadata: Metadata = { title: '개인정보 처리방침' };

type PageProps = { searchParams: Promise<{ from?: string | string[] }> };

export default async function Page({ searchParams }: PageProps) {
  const { from } = await searchParams;
  return <PrivacyPage fromSignUp={from === SIGN_UP_REFERRER} />;
}
