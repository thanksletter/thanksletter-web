import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AccountStats } from './account-stats';

vi.mock('@/entities/rolling-paper', () => ({
  paperCountQuery: () => ({ queryKey: ['paper-count'], queryFn: () => Promise.resolve(2) }),
}));

vi.mock('@/entities/user', () => ({
  myStatsQuery: () => ({
    queryKey: ['users', 'me', 'stats'],
    queryFn: () =>
      Promise.resolve({ receivedNoteCount: 4, sentNoteCount: 1, friendCount: 5, postItCount: 7 }),
  }),
}));

describe('AccountStats', () => {
  afterEach(cleanup);

  it('서버 통계 값을 활동 개수로 보여 준다.', async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <AccountStats />
      </QueryClientProvider>,
    );

    expect(screen.getAllByText('-')).toHaveLength(4);
    expect(await screen.findByText('4')).toBeTruthy();
    expect(screen.getByText('받은 편지').previousSibling?.textContent).toBe('4');
    expect(screen.getByText('친구').previousSibling?.textContent).toBe('5');
    expect(screen.getByText('롤링 페이퍼').previousSibling?.textContent).toBe('2');
  });
});
