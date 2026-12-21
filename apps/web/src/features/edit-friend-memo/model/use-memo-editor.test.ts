import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { type Friend, readBrowserMemo, readMemo, saveFriends } from '@/entities/friend';
import { saveUser } from '@/entities/user';
import { http } from '@/shared/api/api-client';
import { writeMemberValue } from '@/shared/lib/member-store';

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

  it('서버 지원 여부 기록이 없어도 메모를 서버에 저장한다', async () => {
    localStorage.clear();
    saveUser('가람', 1);

    const onSaved = edit(friendOf(null), '새 메모');

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(http.put).toHaveBeenCalledWith('/api/friends/11/memo', { json: { memo: '새 메모' } });
  });

  it('편집창을 연 뒤 메모가 도착하면 고치지 않고 저장해도 메모를 지우지 않는다', async () => {
    saveFriends({ friends: [friendOf(null)], requests: [], sent: [], invite: '' });
    const onSaved = vi.fn();
    const hook = renderHook(() => useMemoEditor(onSaved));
    act(() => hook.result.current.start(friendOf(null)));

    act(() =>
      saveFriends({ friends: [friendOf('서버 메모')], requests: [], sent: [], invite: '' }),
    );
    act(() => hook.result.current.save());

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(http.delete).not.toHaveBeenCalled();
    expect(readMemo('11')).toBe('서버 메모');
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

  it('목록에 메모 값이 없는 새 친구의 메모도 서버에 저장한다', async () => {
    const onSaved = edit(friendOf(), '새 메모');

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(http.put).toHaveBeenCalledWith('/api/friends/11/memo', { json: { memo: '새 메모' } });
  });

  it('연달아 저장한 메모가 모두 실패하면 저장 전 메모로 되돌린다', async () => {
    vi.mocked(http.put).mockRejectedValue(new Error('실패'));

    edit(friendOf('이전 메모'), '첫 메모');
    await waitFor(() => expect(show).toHaveBeenCalledOnce());
    edit(friendOf(readMemo('11')), '두 번째 메모');

    await waitFor(() => expect(show).toHaveBeenCalledTimes(2));
    expect(http.put).toHaveBeenCalledTimes(2);
    expect(readMemo('11')).toBe('이전 메모');
  });

  it('저장에 성공한 뒤 먼저 조회한 목록이 도착해도 저장한 메모를 표시한다', async () => {
    const onSaved = edit(friendOf('이전 메모'), '새 메모');
    await waitFor(() => expect(onSaved).toHaveBeenCalled());

    saveFriends({ friends: [friendOf('이전 메모')], requests: [], sent: [], invite: '' });

    expect(readMemo('11')).toBe('새 메모');
  });

  it('브라우저에 옮기지 못한 메모가 있어도 실패하면 서버 메모로 되돌린다', async () => {
    writeMemberValue('friend-memo', { 11: '브라우저 메모' });
    vi.mocked(http.put).mockRejectedValue(new Error('실패'));

    edit(friendOf('서버 메모'), '새 메모');

    await waitFor(() => expect(show).toHaveBeenCalled());
    expect(readMemo('11')).toBe('서버 메모');
  });

  it('서버에 옮기지 못한 브라우저 메모는 저장에 실패해도 남긴다', async () => {
    writeMemberValue('friend-memo', { 11: '브라우저 메모' });
    vi.mocked(http.put).mockRejectedValue(new Error('실패'));

    edit(friendOf(null), '새 메모');

    await waitFor(() => expect(show).toHaveBeenCalled());
    expect(readBrowserMemo('11')).toBe('브라우저 메모');
  });

  it('저장하는 동안 다시 저장하면 안내하고 요청을 보내지 않는다', async () => {
    vi.mocked(http.put).mockReturnValue(new Promise(() => undefined) as never);

    edit(friendOf('이전 메모'), '첫 메모');
    edit(friendOf('첫 메모'), '두 번째 메모');

    await waitFor(() =>
      expect(show).toHaveBeenCalledWith('저장하고 있어요. 잠시 후 다시 시도해 주세요.'),
    );
    expect(http.put).toHaveBeenCalledOnce();
  });
});
