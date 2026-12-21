import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { linkKey } from '@/entities/rolling-paper';
import { saveUser } from '@/entities/user';

import { usePaperRoutes } from './use-paper-routes';
import type { PaperScreens } from './use-paper-screens';

const TOKEN = 'hummINkJTGgG8tl8GtZ9lNOEVUD9XIcb';

function setup(search: string) {
  history.replaceState(null, '', `/rolling${search}`);
  const screens = {
    routedSearchRef: { current: null },
    showGate: vi.fn(),
    loadPaper: vi.fn(),
    showHub: vi.fn(),
  };
  const { result } = renderHook(() => usePaperRoutes(screens as unknown as PaperScreens));
  result.current.route('none');
  return screens;
}

describe('usePaperRoutes', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('민준', 1);
  });
  afterEach(() => history.replaceState(null, '', '/'));

  it('공유 링크 뒤에 붙은 문자를 빼고 공유 토큰으로 롤링 페이퍼를 불러온다', () => {
    const screens = setup(`?link=${TOKEN}?v=abc`);

    expect(screens.loadPaper).toHaveBeenCalledWith(linkKey(TOKEN), 'none');
  });

  it('로그인하지 않았으면 로그인 안내를 보여 준다', () => {
    localStorage.clear();

    const screens = setup(`?link=${TOKEN}`);

    expect(screens.showGate).toHaveBeenCalledWith('login');
    expect(screens.loadPaper).not.toHaveBeenCalled();
  });
});
