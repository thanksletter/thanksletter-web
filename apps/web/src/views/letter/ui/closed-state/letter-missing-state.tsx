import { SearchSmallIcon } from '@thanksletter/ui';

import { ClosedState } from './closed-state';

export function LetterMissingState() {
  return (
    <ClosedState
      icon={<SearchSmallIcon />}
      title="편지를 찾을 수 없어요"
      body="링크가 잘못됐거나 없는 편지예요."
    />
  );
}
