import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type Friend, readMemo, saveFriends } from '@/entities/friend';
import { saveUser } from '@/entities/user';
import { http } from '@/shared/api/api-client';

import { useMemoEditor } from './use-memo-editor';

const show = vi.fn();
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/shared/api/api-client', () => ({ http: { put: vi.fn(), delete: vi.fn() } }));

const friendOf = (memo?: string | null): Friend => ({
  id: '11',
  uid: '11',
  name: '나래',
  tone: 1,
  sub: '',
  memo,
});

function edit(friend: Friend, text: string) {
  saveFriends({ friends: [friend], requests: [], sent: [], invite: '' });
  const onSaved = vi.fn();
  const hook = renderHook(() => useMemoEditor(onSaved));
  act(() => hook.result.current.start(friend));
  act(() => hook.result.current.setText(text));
  act(() => hook.result.current.save());
  return onSaved;
}

describe('useMemoEditor', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('가람', 1);
    vi.clearAllMocks();
    vi.mocked(http.put).mockResolvedValue(undefined as never);
    vi.mocked(http.delete).mockResolvedValue(undefined as never);
  });

  it('친구 메모를 서버에 저장한다', async () => {
    const onSaved = edit(friendOf('이전 메모'), ' 새 메모 ');

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(http.put).toHaveBeenCalledWith('/api/friends/11/memo', { json: { memo: '새 메모' } });
    expect(readMemo('11')).toBe('새 메모');
  });

  it('내용을 모두 지우면 서버의 메모를 삭제한다', async () => {
    const onSaved = edit(friendOf('이전 메모'), '');

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(http.delete).toHaveBeenCalledWith('/api/friends/11/memo');
    expect(readMemo('11')).toBe('');
  });

  it('저장에 실패하면 안내하고 이전 메모로 되돌린다', async () => {
    vi.mocked(http.put).mockRejectedValue(new Error('실패'));

    const onSaved = edit(friendOf('이전 메모'), '새 메모');
    expect(readMemo('11')).toBe('새 메모');

    await waitFor(() => expect(show).toHaveBeenCalled());
    expect(readMemo('11')).toBe('이전 메모');
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('메모를 지원하지 않는 이전 서버에서는 브라우저에 저장한다', async () => {
    const onSaved = edit(friendOf(), '새 메모');

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(http.put).not.toHaveBeenCalled();
    expect(readMemo('11')).toBe('새 메모');
  });
});
