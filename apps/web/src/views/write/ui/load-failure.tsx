import { Button, StateView } from '@thanksletter/ui';

import { WRITE_TEXT } from '../model/write-text';

type LoadFailureProps = { message: string; compact?: boolean; onRetry: () => void };

export function LoadFailure({ message, compact, onRetry }: LoadFailureProps) {
  return (
    <StateView
      compact={compact}
      body={<span role="alert">{message}</span>}
      actions={
        <Button variant="ghost" size="medium" onClick={onRetry}>
          {WRITE_TEXT.retry}
        </Button>
      }
    />
  );
}
