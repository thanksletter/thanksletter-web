import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RollingContext } from '../../model/rolling-context';
import type { Rolling } from '../../model/use-rolling';
import { HubCardGrid } from './hub-card-grid';

function show(papersReady: boolean, papersFailed = false) {
  const rolling = {
    ready: true,
    state: { papers: [], papersReady, papersFailed, userName: '가람' },
    navigation: { view: 'hub', loadPaper: vi.fn() },
    hub: { deletePaper: vi.fn() },
  } as unknown as Rolling;
  return render(
    <RollingContext value={rolling}>
      <HubCardGrid />
    </RollingContext>,
  );
}

const selectedTab = () => screen.getByRole('tab', { selected: true }).textContent;

describe('HubCardGrid', () => {
  beforeEach(() => history.replaceState(null, '', '/rolling'));
  afterEach(cleanup);

  it('목록을 불러오기 전에는 없다고 표시하지 않는다', () => {
    show(false);
    expect(screen.getByText('롤링 페이퍼를 불러오는 중이에요.')).toBeTruthy();
    expect(screen.queryByText('내가 만든 롤링 페이퍼가 없어요.')).toBeNull();
    expect(screen.getAllByRole('tab').map((tab) => tab.querySelector('span')?.hidden)).toEqual([
      true,
      true,
    ]);
  });

  it('목록을 불러오지 못하면 실패 문구를 표시한다', () => {
    show(false, true);
    expect(screen.getByText('롤링 페이퍼를 불러오지 못했어요.')).toBeTruthy();
  });

  it('새로고침해도 선택한 탭을 유지한다', () => {
    const { unmount } = show(true);
    expect(selectedTab()).toContain('내가 만든');
    fireEvent.click(screen.getByRole('tab', { name: /참여한/ }));
    unmount();

    show(true);

    expect(selectedTab()).toContain('참여한');
  });
});
