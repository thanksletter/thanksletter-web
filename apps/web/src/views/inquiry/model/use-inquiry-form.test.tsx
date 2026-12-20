import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { registerInquiry } from '../api/inquiry-api';
import { useInquiryForm } from './use-inquiry-form';

const toast = vi.hoisted(() => ({ show: vi.fn(), hide: vi.fn() }));

vi.mock('@thanksletter/api', () => ({ readErrorMessage: (error: Error) => error.message }));
vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => toast }));
vi.mock('@/entities/user', () => ({ readUserId: () => 'u' }));
vi.mock('../api/inquiry-api', () => ({
  registerInquiry: vi.fn(),
  inquiryKeys: { all: (userId: string) => ['inquiries', userId] },
}));

function setup() {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
  );
  return renderHook(() => useInquiryForm(), { wrapper }).result;
}

const fill = (result: ReturnType<typeof setup>) =>
  act(() =>
    result.current.update({ type: 'BUG', title: '제목', content: '열 글자가 넘는 내용입니다' }),
  );

describe('useInquiryForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    URL.createObjectURL = vi.fn(() => 'blob:photo');
    URL.revokeObjectURL = vi.fn();
  });

  it('사진을 추가하고 지울 수 있다', () => {
    const result = setup();
    act(() => result.current.addPhotos([new File(['a'], 'a.png', { type: 'image/png' })]));
    expect(result.current.photos).toHaveLength(1);
    act(() => result.current.removePhoto(result.current.photos[0]?.id ?? ''));
    expect(result.current.photos).toHaveLength(0);
  });

  it('보내면 문의를 등록하고 완료 상태가 된다', async () => {
    vi.mocked(registerInquiry).mockResolvedValueOnce(1);
    const result = setup();
    fill(result);
    act(() => result.current.submit());
    await waitFor(() => expect(result.current.done).toBe(true));
    expect(registerInquiry).toHaveBeenCalledWith({
      type: 'BUG',
      title: '제목',
      content: '열 글자가 넘는 내용입니다',
      files: [],
    });
  });

  it('등록에 실패하면 오류를 알리고 완료 상태가 되지 않는다', async () => {
    vi.mocked(registerInquiry).mockRejectedValueOnce(new Error('실패'));
    const result = setup();
    fill(result);
    act(() => result.current.submit());
    await waitFor(() => expect(toast.show).toHaveBeenCalledWith('실패'));
    expect(result.current.done).toBe(false);
  });

  it('필수 항목이 비어 있으면 보내지 않는다', () => {
    const result = setup();
    act(() => result.current.submit());
    expect(registerInquiry).not.toHaveBeenCalled();
  });
});
