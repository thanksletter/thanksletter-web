import { Suspense } from 'react';

import { VerifyFallback } from './verify-fallback';
import { VerifyScreen } from './verify-screen';

export function VerifyPage() {
  return (
    <Suspense fallback={<VerifyFallback />}>
      <VerifyScreen />
    </Suspense>
  );
}
