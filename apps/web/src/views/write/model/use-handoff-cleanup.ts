import { useEffect } from 'react';

import { releaseHandoff } from '@/features/save-draft';

export function useHandoffCleanup() {
  useEffect(() => {
    releaseHandoff();
  }, []);
}
