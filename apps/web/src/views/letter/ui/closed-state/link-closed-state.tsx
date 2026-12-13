import { LockIcon } from '@thanksletter/ui';

import { ClosedState } from './closed-state';

export function LinkClosedState() {
  return (
    <ClosedState
      icon={<LockIcon />}
      title={
        <>
          보낸 사람이 공개를
          <br />
          중지한 편지예요
        </>
      }
      body="이 링크로는 더 이상 편지를 확인할 수 없어요."
    />
  );
}
