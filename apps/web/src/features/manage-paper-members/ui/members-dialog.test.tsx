import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import type { RollingGroup } from '@/entities/rolling-paper';

import type { MemberItem } from '../model/member-item';
import { MembersDialog } from './members-dialog';

const CLASSES = { label: '', list: '', row: '', name: '' };

const member = (key: string) =>
  ({ key, avatarName: key, name: key, tone: 1, sub: '', maker: false }) as unknown as MemberItem;

describe('MembersDialog', () => {
  beforeAll(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
    };
  });
  afterEach(cleanup);

  it('제목에 서버에서 받은 멤버 수를 표시한다', () => {
    const group = { id: 'paper00001', name: '개발팀', owner: 'mine', members: ['mine'] };
    render(
      <MembersDialog
        open
        onClose={vi.fn()}
        group={group as RollingGroup}
        manage={false}
        members={[member('나'), member('가람'), member('나래')]}
        invitable={[]}
        onLeave={vi.fn()}
        classes={CLASSES}
      />,
    );

    expect(screen.getByRole('heading', { name: '개발팀 멤버 3명' })).toBeTruthy();
  });
});
