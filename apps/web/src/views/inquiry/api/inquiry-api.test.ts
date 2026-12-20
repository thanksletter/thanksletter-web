import { QueryClient } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { http } from '@/shared/api/api-client';
import { putPhoto } from '@/shared/api/put-photo';

import { INQUIRY_LIMIT, inquiryDetailQuery, inquiryPages, registerInquiry } from './inquiry-api';

vi.mock('@/shared/api/api-client', () => ({ http: { get: vi.fn(), post: vi.fn() } }));
vi.mock('@/shared/api/put-photo', () => ({ putPhoto: vi.fn() }));

const respond = (data: unknown) =>
  ({ json: () => Promise.resolve({ code: 200, message: '', data }) }) as unknown as ReturnType<
    typeof http.get
  >;

const summary = (inquirySeq: number) => ({
  inquirySeq,
  type: 'BUG',
  title: '제목',
  answered: false,
  createdAt: '2026-12-21T00:00:00Z',
  answeredAt: null,
});

describe('문의 API', () => {
  beforeEach(() => vi.clearAllMocks());

  it('다음 페이지는 마지막 문의 번호를 index로 보낸다', async () => {
    vi.mocked(http.get)
      .mockReturnValueOnce(
        respond(Array.from({ length: INQUIRY_LIMIT }, (_, index) => summary(40 - index))),
      )
      .mockReturnValueOnce(respond([summary(20)]));

    const result = await new QueryClient().fetchInfiniteQuery({ ...inquiryPages('u'), pages: 2 });

    expect(vi.mocked(http.get).mock.calls.map(([, options]) => options?.searchParams)).toEqual([
      { limit: INQUIRY_LIMIT },
      { limit: INQUIRY_LIMIT, index: 21 },
    ]);
    expect(result.pages.flat()).toHaveLength(INQUIRY_LIMIT + 1);
  });

  it('문의 상세를 문의 번호로 조회한다', async () => {
    vi.mocked(http.get).mockReturnValueOnce(respond({ inquirySeq: 3 }));

    await new QueryClient().fetchQuery(inquiryDetailQuery('u', 3));

    expect(http.get).toHaveBeenCalledWith('/api/inquiries/3', expect.anything());
  });

  it('사진을 올린 뒤 파일 번호와 함께 문의를 등록한다', async () => {
    const file = new File(['a'], 'a.png', { type: 'image/png' });
    vi.mocked(http.post)
      .mockReturnValueOnce(respond([{ fileId: 'f1', uploadUrl: 'https://upload' }]))
      .mockReturnValueOnce(respond({ inquirySeq: 9 }));

    const seq = await registerInquiry({
      type: 'BUG',
      title: ' 제목 ',
      content: ' 열 글자가 넘는 내용입니다 ',
      files: [file],
    });

    expect(seq).toBe(9);
    expect(putPhoto).toHaveBeenCalledWith('https://upload', file);
    expect(http.post).toHaveBeenLastCalledWith('/api/inquiries', {
      json: { type: 'BUG', title: '제목', content: '열 글자가 넘는 내용입니다', fileIds: ['f1'] },
    });
  });

  it('사진이 없으면 업로드 주소를 요청하지 않는다', async () => {
    vi.mocked(http.post).mockReturnValueOnce(respond({ inquirySeq: 1 }));

    await registerInquiry({
      type: 'ETC',
      title: '제목',
      content: '열 글자가 넘는 내용입니다',
      files: [],
    });

    expect(http.post).toHaveBeenCalledTimes(1);
  });
});
