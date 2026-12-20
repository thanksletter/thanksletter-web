import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { useRequestsView } from './use-requests-view';

describe('useRequestsView', () => {
  beforeEach(() => history.replaceState(null, '', '/friends'));

  it('처음에는 친구 목록을 보여 준다', () => {
    expect(renderHook(() => useRequestsView()).result.current.view).toBeNull();
  });

  it('새로고침해도 받은 요청 화면을 유지한다', () => {
    const { result, unmount } = renderHook(() => useRequestsView());
    act(() => result.current.open());
    unmount();

    expect(renderHook(() => useRequestsView()).result.current.view).toBe('requests');
  });
});
