import { Button } from '@thanksletter/ui';
import { useState } from 'react';

import { useRollingContext } from '../../model/rolling-context';

export function GateRetryButton() {
  const { navigation } = useRollingContext();
  const [pending, setPending] = useState(false);

  async function retry() {
    setPending(true);
    await navigation.retryPaper();
    setPending(false);
  }

  return (
    <Button type="button" block disabled={pending} onClick={() => void retry()}>
      다시 시도
    </Button>
  );
}
