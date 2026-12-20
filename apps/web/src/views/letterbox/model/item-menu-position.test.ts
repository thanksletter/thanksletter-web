import { describe, expect, it } from 'vitest';

import { placeItemMenu } from './item-menu-position';

const menu = { width: 140, height: 130 };
const viewport = { width: 400, height: 800 };

describe('placeItemMenu', () => {
  it('아래 공간이 넉넉하면 편지 아래에 연다', () => {
    expect(placeItemMenu({ top: 100, bottom: 170, right: 380 }, menu, viewport)).toEqual({
      top: 158,
      left: 228,
    });
  });

  it('아래 공간이 모자라면 편지 위로 뒤집어 연다', () => {
    expect(placeItemMenu({ top: 700, bottom: 770, right: 380 }, menu, viewport)).toEqual({
      top: 582,
      left: 228,
    });
  });

  it('위아래 모두 모자라면 화면 안에 맞춘다', () => {
    const tiny = { width: 400, height: 150 };
    const { top } = placeItemMenu({ top: 10, bottom: 80, right: 380 }, menu, tiny);
    expect(top).toBeGreaterThanOrEqual(8);
    expect(top + menu.height).toBeLessThanOrEqual(tiny.height - 8);
  });

  it('왼쪽으로 화면을 벗어나지 않는다', () => {
    expect(placeItemMenu({ top: 100, bottom: 170, right: 60 }, menu, viewport).left).toBe(8);
  });
});
