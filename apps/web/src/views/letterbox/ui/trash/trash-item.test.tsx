import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { TrashEntry } from '@/entities/letter';

import { TrashItem } from './trash-item';

const item: TrashEntry = {
  code: '8',
  person: { name: '민서', uid: '3' },
  sent: false,
  body: '고마워',
  daysLeft: 20,
};

describe('TrashItem', () => {
  afterEach(cleanup);

  it('받은 편지는 보낸 사람 이름을 표시한다', () => {
    render(<TrashItem item={item} onRestore={vi.fn()} onPurge={vi.fn()} />);

    expect(screen.getByText('민서')).toBeInTheDocument();
  });

  it('보낸 편지는 받은 사람에게 보낸 편지로 표시한다', () => {
    render(<TrashItem item={{ ...item, sent: true }} onRestore={vi.fn()} onPurge={vi.fn()} />);

    expect(screen.getByText('민서 님에게 보낸 편지')).toBeInTheDocument();
  });
});
