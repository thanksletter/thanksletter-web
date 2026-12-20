import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import type { Letter } from '@/entities/letter';

import { SentGroup } from './sent-group';

const letter = (code: string, status: Letter['status']): Letter => ({
  code,
  from: { name: '작성자', self: true },
  to: { name: `받는 사람 ${code}` },
  body: '보낸 쪽지',
  date: '2026년 12월 5일',
  status,
});

describe('보낸 쪽지 목록 상태', () => {
  beforeEach(() => localStorage.clear());

  it('예시 저장소 대신 서버에서 받은 읽음 상태를 표시한다', () => {
    localStorage.setItem('thanksletter.demo.closed', JSON.stringify(['25']));
    localStorage.setItem('thanksletter.demo.opened', JSON.stringify({ 26: '12월 5일 오후 8:00' }));

    render(
      <SentGroup
        letters={[letter('25', 'read'), letter('26', 'unread')]}
        onOpen={() => undefined}
      />,
    );

    expect(screen.getByRole('button', { name: /받는 사람 25/ })).toHaveTextContent('읽음');
    expect(screen.getByRole('button', { name: /받는 사람 26/ })).toHaveTextContent('안 읽음');
    expect(screen.queryByText('공개 중지')).not.toBeInTheDocument();
  });
});
