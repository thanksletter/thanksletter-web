import 'pretendard/dist/web/static/pretendard-dynamic-subset.css';
import '@thanksletter/ui/tokens.css';
import '@/app/styles/globals.scss';

import { ToastProvider } from '@thanksletter/ui/toast';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { NavigationMarker, QueryProvider, SessionSync } from '@/app';

export const metadata: Metadata = {
  title: { default: 'Thanks Letter', template: '%s · Thanks Letter' },
  description: '늦기 전에 고마운 마음을 전해 보세요.',
  icons: { apple: '/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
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
          <NavigationMarker />
        </QueryProvider>
      </body>
    </html>
  );
}
