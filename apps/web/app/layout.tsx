import 'pretendard/dist/web/static/pretendard-dynamic-subset.css';
import '@thanksletter/ui/tokens.css';
import '@/app/styles/globals.scss';

import { ToastProvider } from '@thanksletter/ui/toast';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { EntryGuard, NavigationMarker, QueryProvider, SessionSync } from '@/app';

const SITE_NAME = 'Thanks Letter';
const DESCRIPTION = '고마운 마음을, 늦지 않게 전해요. 감사 편지와 롤링 페이퍼를 함께 써 보세요.';
const SHARE_IMAGE = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
  alt: 'Thanks Letter, 고마운 마음을 늦지 않게 전해요',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.thanksletter.com'),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description: DESCRIPTION,
  icons: { apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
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
          <EntryGuard />
          <NavigationMarker />
        </QueryProvider>
      </body>
    </html>
  );
}
