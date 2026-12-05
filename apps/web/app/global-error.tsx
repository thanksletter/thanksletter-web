'use client';

import '@thanksletter/ui/tokens.css';
import '@/app/styles/globals.scss';

import { ErrorFallback } from '@thanksletter/ui/async-boundary';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="ko">
      <body>
        <ErrorFallback onRetry={reset} />
      </body>
    </html>
  );
}
