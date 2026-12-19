import { beforeEach, describe, expect, it, vi } from 'vitest';

import { reportReceivedNote } from '@/entities/letter';

import { reportNote } from './report-note';
import { REPORT_REASONS } from './report-reasons';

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

  it('기타 신고는 사유 이름을 신고 내용으로 함께 보낸다', async () => {
    const etc = REPORT_REASONS.find((item) => item.value === 'etc');

    await reportNote('12', 'etc');

    expect(reportReceivedNote).toHaveBeenCalledWith(12, 'ETC', etc?.label);
  });

  it('알 수 없는 사유는 요청하지 않는다', async () => {
    await reportNote('12', 'unknown');

    expect(reportReceivedNote).not.toHaveBeenCalled();
  });
});
