import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveUser, updateNickname } from '@/entities/user';
import { USER_KEY } from '@/shared/lib/session-user';

import { useProfile } from './use-profile';

const show = vi.fn();

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show }) }));
vi.mock('@thanksletter/api', () => ({ readErrorMessage: () => '이름을 바꾸지 못했어요.' }));
vi.mock('@/entities/user', () => ({
  readUser: () => ({ name: '민준' }),
  readStatus: () => '',
  saveStatus: vi.fn(),
  saveUser: vi.fn(),
  updateNickname: vi.fn(),
}));

describe('useProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('이름을 서버에 저장한 뒤 화면 이름을 바꾼다', async () => {
    vi.mocked(updateNickname).mockResolvedValue();
    const { result } = renderHook(() => useProfile());

    let saved = false;
    await act(async () => {
      saved = await result.current.saveName('  가람 ');
    });

    expect(saved).toBe(true);
    expect(updateNickname).toHaveBeenCalledWith('가람');
    expect(saveUser).toHaveBeenCalledWith('가람');
    expect(result.current.name).toBe('가람');
  });

  it('서버 저장에 실패하면 이름을 바꾸지 않고 오류를 안내한다', async () => {
    vi.mocked(updateNickname).mockRejectedValue(new Error('fail'));
    const { result } = renderHook(() => useProfile());

    let saved = true;
    await act(async () => {
      saved = await result.current.saveName('가람');
    });

    expect(saved).toBe(false);
    expect(saveUser).not.toHaveBeenCalled();
    expect(result.current.name).toBe('민준');
    expect(show).toHaveBeenCalledWith('이름을 바꾸지 못했어요.');
  });

  it('이름을 저장하는 동안 다른 계정으로 로그인하면 로그인 정보를 변경하지 않는다', async () => {
    localStorage.setItem(USER_KEY, JSON.stringify({ name: '민준', userSeq: 1 }));
    vi.mocked(updateNickname).mockImplementation(() => {
      localStorage.setItem(USER_KEY, JSON.stringify({ name: '서연', userSeq: 2 }));
      return Promise.resolve();
    });
    const { result } = renderHook(() => useProfile());

    await act(async () => {
      await result.current.saveName('가람');
    });

    expect(saveUser).not.toHaveBeenCalled();
  });

  it('빈 이름은 서버에 보내지 않는다', async () => {
    const { result } = renderHook(() => useProfile());

    let saved = true;
    await act(async () => {
      saved = await result.current.saveName('   ');
    });

    expect(saved).toBe(false);
    expect(updateNickname).not.toHaveBeenCalled();
  });
});
