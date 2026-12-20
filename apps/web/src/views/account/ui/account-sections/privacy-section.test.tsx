import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ToastProvider } from '@thanksletter/ui/toast';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { syncBlocked } from '@/entities/friend';
import { updateFriendListVisibility, updateInvitationAutoFriend } from '@/entities/user';

import { PrivacySection } from './privacy-section';

vi.mock('@/entities/friend', () => ({ syncBlocked: vi.fn() }));
vi.mock('@/entities/user', () => ({
  myProfileQuery: () => ({
    queryKey: ['users', 'me', 'profile'],
    queryFn: () => Promise.resolve({ friendListPublic: false, invitationAutoFriend: true }),
  }),
  updateFriendListVisibility: vi.fn(),
  updateInvitationAutoFriend: vi.fn(),
}));

const switchOf = (name: string) => screen.getByRole<HTMLButtonElement>('switch', { name });
const checkedOf = (name: string) => switchOf(name).getAttribute('aria-checked');

function renderPlain() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ToastProvider>
        <PrivacySection />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

async function renderSection() {
  renderPlain();
  expect(switchOf('친구 목록 공개').disabled).toBe(true);
  await waitFor(() => expect(switchOf('친구 목록 공개').disabled).toBe(false));
}

describe('PrivacySection', () => {
  beforeEach(() => {
    vi.mocked(syncBlocked).mockReset().mockResolvedValue([]);
    vi.mocked(updateFriendListVisibility).mockReset().mockResolvedValue();
    vi.mocked(updateInvitationAutoFriend).mockReset().mockResolvedValue();
    HTMLElement.prototype.showPopover = vi.fn();
  });
  afterEach(cleanup);

  it('서버에 저장된 설정을 보여 준다.', async () => {
    await renderSection();

    expect(checkedOf('친구 목록 공개')).toBe('false');
    expect(checkedOf('초대 링크로 바로 친구 맺기')).toBe('true');
  });

  it('스위치를 누르면 서버에 저장한다.', async () => {
    await renderSection();

    fireEvent.click(switchOf('친구 목록 공개'));
    fireEvent.click(switchOf('초대 링크로 바로 친구 맺기'));

    await waitFor(() => expect(updateFriendListVisibility).toHaveBeenCalledWith(true));
    expect(updateInvitationAutoFriend).toHaveBeenCalledWith(false);
    expect(checkedOf('친구 목록 공개')).toBe('true');
    expect(checkedOf('초대 링크로 바로 친구 맺기')).toBe('false');
  });

  it('저장하지 못하면 이전 설정으로 되돌린다.', async () => {
    let fail: (error: Error) => void = () => undefined;
    vi.mocked(updateFriendListVisibility).mockReturnValue(
      new Promise((_, reject) => {
        fail = reject;
      }),
    );
    await renderSection();

    fireEvent.click(switchOf('친구 목록 공개'));
    await waitFor(() => expect(checkedOf('친구 목록 공개')).toBe('true'));
    fail(new Error('fail'));

    await waitFor(() => expect(checkedOf('친구 목록 공개')).toBe('false'));
  });

  it('서버에서 조회한 차단 인원을 표시한다', async () => {
    vi.mocked(syncBlocked).mockResolvedValue([{ id: '11', name: '가람', uid: '11', date: '' }]);

    renderPlain();

    expect(screen.queryByText(/명$/)).toBeNull();
    expect(await screen.findByText('1명')).toBeTruthy();
  });

  it('조회하지 못하면 인원을 표시하지 않는다', async () => {
    vi.mocked(syncBlocked).mockRejectedValue(new Error('실패'));

    renderPlain();

    await waitFor(() => expect(syncBlocked).toHaveBeenCalled());
    expect(screen.queryByText(/명$/)).toBeNull();
  });
});
