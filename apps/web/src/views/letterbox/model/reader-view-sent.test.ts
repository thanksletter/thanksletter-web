import { describe, expect, it } from 'vitest';

import { sentLetter, STATUS } from '@/entities/letter';

import { sentView } from './reader-view-sent';

const summary = {
  noteSeq: 42,
  recipientUserSeq: 21,
  recipientNickname: '친구',
  preview: '보낸 편지 미리 보기...',
  sentAt: '2026-12-01T00:00:00Z',
  readAt: '2026-12-02T00:00:00Z',
};

describe('sentView', () => {
  it('보낸 편지의 서버 미리 보기와 읽음 상태만 상세에 사용한다', () => {
    const current = sentLetter(summary, '작성자');
    const view = sentView(current, {
      current,
      selection: { kind: 'sent', code: current.code },
      alert: null,
      reported: [],
      userName: '작성자',
    });

    expect(view).toMatchObject({ preview: summary.preview, badge: STATUS.read, actions: [] });
    expect(view).not.toHaveProperty('card');
  });
});
