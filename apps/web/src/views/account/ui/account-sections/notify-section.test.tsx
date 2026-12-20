import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ToastProvider } from '@thanksletter/ui/toast';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { updateNotification } from '@/entities/user';

import { NotifySection } from './notify-section';

vi.mock('@/entities/user', () => ({
  myProfileQuery: () => ({
    queryKey: ['users', 'me', 'profile'],
    queryFn: () =>
      Promise.resolve({
        noteNotification: true,
        friendRequestNotification: false,
        postItNotification: true,
      }),
  }),
  updateNotification: vi.fn(),
}));

const switchOf = (name: string) => screen.getByRole<HTMLButtonElement>('switch', { name });
const checkedOf = (name: string) => switchOf(name).getAttribute('aria-checked');

async function renderSection() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ToastProvider>
        <NotifySection />
      </ToastProvider>
    </QueryClientProvider>,
  );
  expect(switchOf('새 편지').disabled).toBe(true);
  await waitFor(() => expect(switchOf('새 편지').disabled).toBe(false));
}

describe('NotifySection', () => {
  beforeEach(() => {
    vi.mocked(updateNotification).mockReset().mockResolvedValue();
    HTMLElement.prototype.showPopover = vi.fn();
  });
  afterEach(cleanup);

  it('서버에 저장된 알림 설정을 보여 준다.', async () => {
    await renderSection();

    expect(checkedOf('새 편지')).toBe('true');
    expect(checkedOf('친구 요청')).toBe('false');
    expect(checkedOf('새 포스트잇')).toBe('true');
  });

  it.each([
    ['새 편지', 'NOTE_RECEIVED', false],
    ['친구 요청', 'FRIEND_REQUEST_RECEIVED', true],
    ['새 포스트잇', 'POST_IT_RECEIVED', false],
  ] as const)('%s 스위치를 누르면 서버에 저장한다.', async (name, type, enabled) => {
    await renderSection();

    fireEvent.click(switchOf(name));

    await waitFor(() => expect(updateNotification).toHaveBeenCalledWith(type, enabled));
    expect(checkedOf(name)).toBe(String(enabled));
  });

  it('저장하지 못하면 이전 설정으로 되돌린다.', async () => {
    let fail: (error: Error) => void = () => undefined;
    vi.mocked(updateNotification).mockReturnValue(
      new Promise((_, reject) => {
        fail = reject;
      }),
    );
    await renderSection();

    fireEvent.click(switchOf('새 편지'));
    await waitFor(() => expect(checkedOf('새 편지')).toBe('false'));
    fail(new Error('fail'));

    await waitFor(() => expect(checkedOf('새 편지')).toBe('true'));
  });
});
