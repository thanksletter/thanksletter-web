import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import '@thanksletter/ui/tokens.css';
import '@/app/styles/globals.scss';

import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { QueryProvider, SiteHeader } from '@/app';

export const metadata: Metadata = {
  title: { default: 'Thanks Letter', template: '%s · Thanks Letter' },
  description: '늦기 전에 고마운 마음을 전해 보세요.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <QueryProvider>
          <SiteHeader />
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
