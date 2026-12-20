import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Skeleton, SkeletonGroup } from './skeleton';

afterEach(cleanup);

describe('SkeletonGroup', () => {
  it('상태 영역에 안내 문구를 노출한다.', () => {
    render(
      <SkeletonGroup label="불러오는 중이에요">
        <Skeleton />
      </SkeletonGroup>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('불러오는 중이에요');
  });

  it('스켈레톤 블록은 보조 기술에서 숨긴다.', () => {
    const { container } = render(
      <SkeletonGroup label="불러오는 중이에요">
        <Skeleton width={120} height={20} />
      </SkeletonGroup>,
    );

    const block = container.querySelector('[aria-hidden="true"]');
    expect(block).toHaveStyle({ width: '120px', height: '20px' });
  });
});
