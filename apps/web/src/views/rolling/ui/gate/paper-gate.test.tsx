import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearUser, saveUser } from '@/entities/user';

import type { GateState } from '../../model/paper-texts';
import { PaperGate } from './paper-gate';

const rolling = { ready: true, navigation: { gate: null as GateState | null } };
vi.mock('../../model/rolling-context', () => ({ useRollingContext: () => rolling }));

describe('PaperGate', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('로그인한 사용자가 확인할 수 없는 링크를 열면 내 목록으로 안내한다', () => {
    saveUser('가람', 7);
    rolling.navigation.gate = { kind: 'invalid', owner: null };

    render(<PaperGate />);

    expect(screen.getByRole('link', { name: '내 롤링 페이퍼 목록 보기' })).toHaveAttribute(
      'href',
      '/rolling',
    );
    expect(screen.queryByText('카카오로 로그인하기')).not.toBeInTheDocument();
  });

  it('로그인하지 않은 사용자가 확인할 수 없는 링크를 열면 로그인을 안내한다', () => {
    clearUser();
    rolling.navigation.gate = { kind: 'invalid', owner: null };

    render(<PaperGate />);

    expect(screen.getByRole('link', { name: '카카오로 로그인하기' })).toBeInTheDocument();
    expect(screen.queryByText('내 롤링 페이퍼 목록 보기')).not.toBeInTheDocument();
  });

  it('참여하지 못하면 서버가 보낸 오류 문구를 참여 화면에 표시한다', () => {
    rolling.navigation.gate = {
      kind: 'join',
      owner: null,
      join: { shareToken: 'token', title: '개발팀', memberCount: 3, passwordRequired: true },
      error: '비밀번호를 여러 번 잘못 입력했습니다.',
    };

    render(<PaperGate />);

    expect(screen.getByRole('alert')).toHaveTextContent('비밀번호를 여러 번 잘못 입력했습니다.');
  });

  it('보는 중에 볼 수 없게 되면 작성하던 내용을 남기고 목록으로 안내한다', () => {
    saveUser('가람', 7);
    rolling.navigation.gate = { kind: 'removed', owner: null, draft: '쓰던 글' };

    render(<PaperGate />);

    expect(screen.getByText('쓰던 글')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '내용 복사' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '내 롤링 페이퍼 목록 보기' })).toBeInTheDocument();
  });
});
