import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProfileMeta } from './profile-meta';

const server = vi.hoisted(() => ({ fetchProfile: vi.fn<() => Promise<object>>() }));

vi.mock('@/entities/user', () => ({
  myProfileQuery: () => ({ queryKey: ['profile'], queryFn: server.fetchProfile }),
}));

const renderMeta = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ProfileMeta />
    </QueryClientProvider>,
  );

describe('ProfileMeta', () => {
  afterEach(cleanup);

  it('서버가 보낸 가입일을 한국 시간 기준으로 표시한다', async () => {
    server.fetchProfile.mockResolvedValue({ joinedAt: '2026-11-30T15:00:00Z' });
    renderMeta();

    expect(await screen.findByText('2026년 12월 가입')).toBeInTheDocument();
  });

  it.each([{}, { joinedAt: null }, { joinedAt: '알 수 없음' }])(
    '가입일을 알 수 없으면 표시하지 않는다: %o',
    async (profile) => {
      server.fetchProfile.mockClear().mockResolvedValue(profile);
      renderMeta();

      await waitFor(() => expect(server.fetchProfile).toHaveBeenCalled());
      expect(screen.queryByText(/가입/)).not.toBeInTheDocument();
    },
  );
});
