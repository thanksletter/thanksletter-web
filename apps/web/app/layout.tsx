import 'pretendard/dist/web/static/pretendard-dynamic-subset.css';
import '@thanksletter/ui/tokens.css';
import '@/app/styles/globals.scss';

import { ToastProvider } from '@thanksletter/ui/toast';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { EntryGuard, MemberCacheReset, NavigationMarker, QueryProvider, SessionSync } from '@/app';
import { SITE_DESCRIPTION, SITE_NAME, SITE_SHARE_IMAGE, SITE_URL } from '@/shared/config/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  icons: { apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [SITE_SHARE_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [SITE_SHARE_IMAGE],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <QueryProvider>
          <ToastProvider>
            {children}
            <SessionSync />
          </ToastProvider>
          <MemberCacheReset />
          <EntryGuard />
          <NavigationMarker />
        </QueryProvider>
      </body>
    </html>
  );
}
