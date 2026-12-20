import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ToastProvider } from '@thanksletter/ui/toast';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  deleteProfileImage,
  updateProfileImage,
  uploadProfileImage,
  type UserProfile,
} from '@/entities/user';
import { UPLOAD_ERROR } from '@/shared/api/put-photo';

import { ProfileAvatar } from './profile-avatar';

const server = vi.hoisted(() => ({
  url: null as string | null,
  fileId: null as string | null,
  offline: false,
}));

vi.mock('@/shared/lib/shrink-image', () => ({
  shrinkImage: () => Promise.resolve('data:image/jpeg;base64,cGhvdG8='),
}));

vi.mock('@/entities/user', () => ({
  myProfileQuery: () => ({
    queryKey: ['users', 'me', 'profile'],
    queryFn: () =>
      server.offline
        ? Promise.reject(new Error('offline'))
        : Promise.resolve({
            profileImageUrl: server.url,
            profileImageFileId: server.fileId,
          } as UserProfile),
  }),
  uploadProfileImage: vi.fn(() => Promise.resolve('file-2')),
  updateProfileImage: vi.fn((fileId: string) => {
    server.url = `https://photo/${fileId}`;
    server.fileId = fileId;
    return Promise.resolve();
  }),
  deleteProfileImage: vi.fn(() => {
    server.url = null;
    server.fileId = null;
    return Promise.resolve();
  }),
}));

function renderAvatar() {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ToastProvider>
        <ProfileAvatar name="가람" />
      </ToastProvider>
    </QueryClientProvider>,
  );
}

const imageOf = (container: HTMLElement) => container.querySelector('img');

function choose(container: HTMLElement, file: File) {
  const input = container.querySelector('input[type="file"]');
  if (!input) throw new Error('파일 선택 칸이 없습니다.');
  fireEvent.change(input, { target: { files: [file] } });
}

describe('ProfileAvatar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    HTMLElement.prototype.showPopover = vi.fn();
    server.url = null;
    server.fileId = null;
    server.offline = false;
  });
  afterEach(cleanup);

  it('사진이 없으면 이름 첫 글자를 보여 준다.', () => {
    const { container } = renderAvatar();

    expect(screen.getByText('가')).toBeTruthy();
    expect(imageOf(container)).toBeNull();
  });

  it('카카오 사진은 https 주소로 열고, 열지 못하면 이름 첫 글자를 보여 준다.', async () => {
    server.url = 'http://k.kakaocdn.net/profile.jpg';
    const { container } = renderAvatar();

    await waitFor(() => expect(imageOf(container)?.src).toBe('https://k.kakaocdn.net/profile.jpg'));
    const image = imageOf(container);
    if (image) fireEvent.error(image);

    expect(imageOf(container)).toBeNull();
  });

  it('사진을 고르면 올린 뒤 새 프로필 사진을 보여 준다.', async () => {
    const { container } = renderAvatar();

    choose(container, new File(['photo'], 'photo.png', { type: 'image/png' }));

    expect(await screen.findByText('프로필 사진을 변경했어요.')).toBeTruthy();
    expect(updateProfileImage).toHaveBeenCalledWith('file-2');
    expect(imageOf(container)?.src).toBe('https://photo/file-2');
  });

  it('사진이 아닌 파일은 올리지 않고 안내한다.', async () => {
    const { container } = renderAvatar();

    choose(container, new File(['text'], 'note.txt', { type: 'text/plain' }));

    expect(await screen.findByText('10MB 이하의 사진 파일만 올릴 수 있어요.')).toBeTruthy();
    expect(uploadProfileImage).not.toHaveBeenCalled();
  });

  it('사진을 올리지 못하면 안내하고 이전 사진을 유지한다.', async () => {
    server.url = 'https://photo/file-1';
    server.fileId = 'file-1';
    vi.mocked(uploadProfileImage).mockRejectedValueOnce(new Error(UPLOAD_ERROR));
    const { container } = renderAvatar();
    await waitFor(() => expect(imageOf(container)).not.toBeNull());

    choose(container, new File(['photo'], 'photo.png', { type: 'image/png' }));

    expect(await screen.findByText(UPLOAD_ERROR)).toBeTruthy();
    expect(updateProfileImage).not.toHaveBeenCalled();
    expect(imageOf(container)?.src).toBe('https://photo/file-1');
  });

  it('변경 후 다시 조회하지 못해도 새 사진을 보여 준다.', async () => {
    server.url = 'https://photo/file-1';
    server.fileId = 'file-1';
    const { container } = renderAvatar();
    await waitFor(() => expect(imageOf(container)).not.toBeNull());
    server.offline = true;

    choose(container, new File(['photo'], 'photo.png', { type: 'image/png' }));

    await screen.findByText('프로필 사진을 변경했어요.');
    expect(imageOf(container)?.src).toContain('data:image/jpeg');
  });

  it('기본으로 되돌리면 사진을 삭제하고 되돌리기 버튼은 보여 주지 않는다.', async () => {
    server.url = 'https://photo/file-1';
    server.fileId = 'file-1';
    const { container } = renderAvatar();
    await waitFor(() => expect(imageOf(container)).not.toBeNull());

    fireEvent.click(screen.getByRole('button', { name: '프로필 사진 변경' }));
    fireEvent.click(screen.getByRole('menuitem', { name: '기본으로 되돌리기' }));

    expect(await screen.findByText('기본 사진으로 변경했어요.')).toBeTruthy();
    expect(deleteProfileImage).toHaveBeenCalledOnce();
    expect(screen.queryByText('되돌리기')).toBeNull();
    expect(imageOf(container)).toBeNull();
  });
});
