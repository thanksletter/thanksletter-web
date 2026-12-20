import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ProfileMenu } from './profile-menu';

const server = vi.hoisted(() => ({ url: null as string | null }));

vi.mock('@/entities/user', () => ({
  myProfileQuery: () => ({
    queryKey: ['profile'],
    queryFn: () => Promise.resolve({ profileImageUrl: server.url }),
  }),
}));
vi.mock('./profile-app-links', () => ({ ProfileAppLinks: () => null }));
vi.mock('./profile-logout-button', () => ({ ProfileLogoutButton: () => null }));

const renderMenu = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ProfileMenu name="가람" suspended={false} />
    </QueryClientProvider>,
  );

const photosOf = (container: HTMLElement) =>
  [...container.querySelectorAll('img')].map((image) => image.src);

describe('ProfileMenu', () => {
  beforeEach(() => {
    server.url = null;
  });
  afterEach(cleanup);

  it('프로필 사진이 있으면 헤더와 메뉴에 사진을 보여 준다.', async () => {
    server.url = 'http://photo/1';
    const { container } = renderMenu();
    await waitFor(() => expect(photosOf(container)).toEqual(['https://photo/1']));

    fireEvent.click(screen.getByRole('button', { name: '가람 님 메뉴' }));

    expect(photosOf(container)).toEqual(['https://photo/1', 'https://photo/1']);
  });

  it('사진이 없거나 열지 못하면 이름 첫 글자를 보여 준다.', async () => {
    server.url = 'https://photo/1';
    const { container } = renderMenu();
    await waitFor(() => expect(photosOf(container)).toHaveLength(1));

    const image = container.querySelector('img');
    if (image) fireEvent.error(image);

    expect(photosOf(container)).toEqual([]);
    expect(screen.getByText('가')).toBeTruthy();
  });
});
