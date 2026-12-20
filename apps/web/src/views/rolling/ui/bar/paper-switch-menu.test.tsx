import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_BG, type ListedPaper, savePaperOrder } from '@/entities/rolling-paper';

import { RollingContext } from '../../model/rolling-context';
import type { Rolling } from '../../model/use-rolling';
import { PaperSwitchMenu } from './paper-switch-menu';

const { fetchList } = vi.hoisted(() => ({ fetchList: vi.fn() }));

vi.mock('@/entities/rolling-paper', async (original) => ({
  ...(await original<object>()),
  paperListQuery: () => ({ queryKey: ['papers'], queryFn: fetchList }),
}));

const loadPaper = vi.fn();

const paper = (key: string, name: string): ListedPaper => ({
  key,
  paperId: key,
  kind: 'group',
  name,
  desc: '',
  background: DEFAULT_BG,
  owner: false,
  notes: [],
});

function show(paperMenu = true) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const rolling = {
    ready: true,
    menus: { paperMenu, setPaperMenu: vi.fn(), bindPaperMenu: vi.fn() },
    state: { papers: [], owner: 'first', access: { owner: false } },
    navigation: { showHub: vi.fn(), loadPaper },
    createForm: { open: vi.fn() },
    settings: { open: vi.fn() },
  } as unknown as Rolling;
  return render(
    <QueryClientProvider client={client}>
      <RollingContext value={rolling}>
        <PaperSwitchMenu />
      </RollingContext>
    </QueryClientProvider>,
  );
}

describe('PaperSwitchMenu', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });
  beforeEach(() => vi.clearAllMocks());

  it('링크로 바로 들어와도 메뉴를 열면 목록을 불러와 선택할 수 있다', async () => {
    fetchList.mockResolvedValue([paper('first', '개발팀'), paper('second', '독서 모임')]);
    show();

    expect(screen.getByRole('status').textContent).toBe('목록을 불러오는 중이에요');
    const current = await screen.findByRole('menuitemradio', { name: '개발팀' });
    expect(current.getAttribute('aria-checked')).toBe('true');
    act(() => screen.getByRole('menuitemradio', { name: '독서 모임' }).click());
    expect(loadPaper).toHaveBeenCalledWith('second', 'push');
  });

  it('목록에서 변경한 순서대로 표시한다', async () => {
    savePaperOrder(['second', 'first']);
    fetchList.mockResolvedValue([paper('first', '개발팀'), paper('second', '독서 모임')]);
    show();

    const items = await screen.findAllByRole('menuitemradio');
    expect(items.map((item) => item.textContent)).toEqual(['독서 모임', '개발팀']);
  });

  it('메뉴를 열기 전에는 목록을 요청하지 않는다', () => {
    show(false);
    expect(fetchList).not.toHaveBeenCalled();
  });

  it('목록을 불러오지 못하면 실패 문구를 표시한다', async () => {
    fetchList.mockRejectedValue(new Error('실패'));
    show();
    expect(await screen.findByText('목록을 불러오지 못했어요')).toBeTruthy();
  });

  it('롤링 페이퍼가 없으면 빈 목록 영역을 숨긴다', async () => {
    fetchList.mockResolvedValue([]);
    const { container } = show();
    await vi.waitFor(() => expect(screen.queryByRole('status')).toBeNull());
    expect(container.querySelector('[role="menu"] > div')?.hasAttribute('hidden')).toBe(true);
  });
});
