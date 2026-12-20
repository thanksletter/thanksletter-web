import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { syncBlocked } from '@/entities/friend';

import { PrivacySection } from './privacy-section';

vi.mock('@/entities/friend', () => ({ syncBlocked: vi.fn() }));

describe('PrivacySection', () => {
  beforeEach(() => {
    vi.mocked(syncBlocked).mockReset();
  });
  afterEach(cleanup);

  it('서버에서 조회한 차단 인원을 표시한다', async () => {
    vi.mocked(syncBlocked).mockResolvedValue([{ id: '11', name: '가람', uid: '11', date: '' }]);

    render(<PrivacySection />);

    expect(screen.queryByText(/명$/)).toBeNull();
    expect(await screen.findByText('1명')).toBeTruthy();
  });

  it('조회하지 못하면 인원을 표시하지 않는다', async () => {
    vi.mocked(syncBlocked).mockRejectedValue(new Error('실패'));

    render(<PrivacySection />);

    await waitFor(() => expect(syncBlocked).toHaveBeenCalled());
    expect(screen.queryByText(/명$/)).toBeNull();
  });
});
