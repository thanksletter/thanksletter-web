import { beforeEach, describe, expect, it, vi } from 'vitest';

import { reportReceivedNote } from '@/entities/letter';

import { REPORT_DETAIL_ERROR, reportNote } from './report-note';

vi.mock('@/entities/letter', () => ({
  noteSeqOf: Number,
  reportReceivedNote: vi.fn(),
}));

describe('reportNote', () => {
  beforeEach(() => vi.clearAllMocks());

  it('스팸 신고는 스팸 사유로 요청한다', async () => {
    await reportNote('12', 'spam');

    expect(reportReceivedNote).toHaveBeenCalledWith(12, 'SPAM', undefined);
  });

  it('괴롭힘 신고는 괴롭힘 사유로 요청한다', async () => {
    await reportNote('12', 'abuse');

    expect(reportReceivedNote).toHaveBeenCalledWith(12, 'HARASSMENT', undefined);
  });

  it('기타 신고는 앞뒤 공백을 제거하고 유니코드 문자 500자를 허용한다', async () => {
    const detail = '🙂'.repeat(500);
    await reportNote('12', 'etc', `  ${detail}  `);

    expect(reportReceivedNote).toHaveBeenCalledWith(12, 'ETC', detail);
  });

  it.each(['  ', '🙂'.repeat(501)])(
    '유효하지 않은 기타 신고 내용은 보내지 않는다',
    async (detail) => {
      await expect(reportNote('12', 'etc', detail)).rejects.toThrow(REPORT_DETAIL_ERROR);

      expect(reportReceivedNote).not.toHaveBeenCalled();
    },
  );

  it('알 수 없는 사유는 요청하지 않는다', async () => {
    await reportNote('12', 'unknown');

    expect(reportReceivedNote).not.toHaveBeenCalled();
  });
});
