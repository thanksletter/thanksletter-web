import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { shareLinkQuery } from '@/entities/rolling-paper';

import type { ShareLinkSettings } from '../model/use-share-link-settings';
import { ShareLinkSection } from './share-link-section';

vi.mock('@/shared/api/api-client', () => ({
  http: { get: vi.fn(() => new Promise(() => undefined)) },
}));

function setup(open?: boolean) {
  const client = new QueryClient();
  if (open !== undefined) client.setQueryData(shareLinkQuery('token').queryKey, open);
  const link = {
    message: { text: '', failed: false },
    pending: false,
    changeOpen: vi.fn(),
  } as unknown as ShareLinkSettings;
  const onReissue = vi.fn();
  render(
    <QueryClientProvider client={client}>
      <ShareLinkSection shareToken="token" link={link} labelClassName="" onReissue={onReissue} />
    </QueryClientProvider>,
  );
  return { link, onReissue, toggle: screen.getByRole('switch', { name: '공유 링크' }) };
}

describe('ShareLinkSection', () => {
  afterEach(cleanup);

  it('닫힌 링크는 닫힌 상태를 표시하고 누르면 연다', () => {
    const { link, toggle } = setup(false);

    expect(screen.getByText('닫혀 있어요. 링크로 새로 들어올 수 없어요.')).toBeInTheDocument();
    expect(toggle).not.toBeChecked();
    fireEvent.click(toggle);
    expect(link.changeOpen).toHaveBeenCalledWith(true);
  });

  it('상태를 확인하기 전에는 변경할 수 없다', () => {
    expect(setup().toggle).toBeDisabled();
  });

  it('재발급을 누르면 확인 창을 요청한다', () => {
    const { onReissue } = setup(true);

    fireEvent.click(screen.getByRole('button', { name: '링크 재발급' }));

    expect(onReissue).toHaveBeenCalledOnce();
  });
});
