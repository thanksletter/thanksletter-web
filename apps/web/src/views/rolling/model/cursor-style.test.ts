import { beforeEach, describe, expect, it } from 'vitest';

import {
  defaultCursorStyle,
  isCursorStyle,
  readCursorStyle,
  saveCursorStyle,
} from './cursor-style';

describe('cursor-style', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('기본 커서는 화살표와 멤버 기본 색을 사용한다', () => {
    expect(defaultCursorStyle(3)).toEqual({ shape: 'arrow', tone: 4 });
    expect(defaultCursorStyle()).toEqual({ shape: 'arrow', tone: 1 });
  });

  it('저장한 모양과 색을 다시 읽는다', () => {
    saveCursorStyle({ shape: 'star', tone: 7 });

    expect(readCursorStyle(defaultCursorStyle())).toEqual({ shape: 'star', tone: 7 });
  });

  it('저장한 값이 잘못되면 기본값을 사용한다', () => {
    localStorage.setItem('thanksletter.cursor-style', JSON.stringify({ shape: 'rocket', tone: 1 }));

    expect(readCursorStyle({ shape: 'pen', tone: 2 })).toEqual({ shape: 'pen', tone: 2 });
  });

  it('모양과 색이 모두 올바를 때만 커서 스타일로 판단한다', () => {
    expect(isCursorStyle({ shape: 'smile', tone: 8 })).toBe(true);
    expect(isCursorStyle({ shape: 'smile', tone: 9 })).toBe(false);
    expect(isCursorStyle(null)).toBe(false);
  });
});
