import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MemberRow } from './member-row';

const member = {
  key: '13',
  avatarName: '서연',
  name: '서연',
  tone: 3,
  sub: '',
  maker: false,
  actionLabel: '초대 취소',
  onAction: vi.fn(),
};

describe('MemberRow', () => {
  afterEach(cleanup);

  it('요청이 진행 중이면 버튼을 비활성으로 표시한다', () => {
    render(<MemberRow member={{ ...member, busy: true }} rowClassName="" nameClassName="" />);

    expect(screen.getByRole('button', { name: '초대 취소' })).toBeDisabled();
  });

  it('진행 중인 요청이 없으면 버튼을 누를 수 있다', () => {
    render(<MemberRow member={member} rowClassName="" nameClassName="" />);

    expect(screen.getByRole('button', { name: '초대 취소' })).toBeEnabled();
  });
});
