import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { readNotify, readNotifyMuted } from '@/entities/user';

import { useNotifyMute } from './use-notify-mute';

describe('useNotifyMute', () => {
  beforeEach(() => localStorage.clear());

  it('누를 때마다 전체 알림 음소거를 켜고 끄며 저장한다.', () => {
    const { result } = renderHook(() => useNotifyMute());
    expect(result.current.muted).toBe(false);

    act(() => void result.current.toggle());
    expect(result.current.muted).toBe(true);
    expect(readNotifyMuted()).toBe(true);

    act(() => void result.current.toggle());
    expect(readNotifyMuted()).toBe(false);
  });

  it('음소거해도 알림별 설정은 그대로 둔다.', () => {
    const before = readNotify();
    const { result } = renderHook(() => useNotifyMute());
    act(() => void result.current.toggle());
    expect(readNotify()).toEqual(before);
  });
});
