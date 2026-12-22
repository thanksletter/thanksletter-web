import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { PaperBg } from '../model/paper';
import { drawPaperImage } from './paper-image-draw';
import type { PaperImage, PaperImageNote } from './paper-image-layout';

type Call = [name: string, ...args: unknown[]];

let calls: Call[];
const fillStyles: unknown[] = [];
const stops: [number, string][] = [];

function fakeContext() {
  const state: Record<string, unknown> = { font: '' };
  return new Proxy(state, {
    get(target, key: string) {
      if (key in target) return target[key];
      if (key === 'measureText') return (text: string) => ({ width: text.length * 10 });
      if (key === 'createLinearGradient')
        return () => ({ addColorStop: (at: number, color: string) => stops.push([at, color]) });
      return (...args: unknown[]) => calls.push([key, ...args]);
    },
    set(target, key: string, value) {
      if (key === 'fillStyle') fillStyles.push(value);
      target[key] = value;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

const note = (patch: Partial<PaperImageNote> = {}): PaperImageNote => ({
  x: 100,
  y: 100,
  tilt: 3,
  text: '고마워',
  author: '민서',
  color: 'pink',
  ...patch,
});

const paper = (background: PaperBg, notes = [note()]): PaperImage => ({
  title: '송년회',
  background,
  notes,
});

const named = (name: string) => calls.filter(([call]) => call === name);
const texts = () => named('fillText').map(([, text]) => text);

describe('롤링 페이퍼 이미지 그리기', () => {
  beforeEach(() => {
    calls = [];
    fillStyles.length = 0;
    stops.length = 0;
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => fakeContext());
  });

  afterEach(() => vi.restoreAllMocks());

  it('제목, 포스트잇 글, 작성자를 그립니다.', () => {
    const canvas = drawPaperImage(paper({ paint: 'cream', pattern: 'dots' }));
    expect(canvas?.width).toBeGreaterThan(0);
    expect(texts()).toEqual(['송년회', '고마워', '민서']);
    expect(named('arc').length).toBeGreaterThan(0);
    expect(fillStyles).toContain('#ffdde3');
  });

  it('모눈과 줄노트 무늬를 선으로 그립니다.', () => {
    drawPaperImage(paper({ paint: 'white', pattern: 'grid' }));
    const grid = named('fillRect').length;
    calls = [];
    drawPaperImage(paper({ paint: 'white', pattern: 'lined' }));
    expect(grid).toBeGreaterThan(named('fillRect').length);
    expect(named('arc')).toHaveLength(0);
  });

  it('노을과 새벽 배경은 그라데이션을 깔고, 민무늬는 무늬를 그리지 않습니다.', () => {
    drawPaperImage(paper({ paint: 'sunset', pattern: 'plain' }));
    expect(stops.map(([at]) => at)).toEqual([0, 0.5, 1]);
    expect(named('arc')).toHaveLength(0);
    stops.length = 0;
    drawPaperImage(paper({ paint: 'dawn', pattern: 'plain' }));
    expect(stops.map(([at]) => at)).toEqual([0, 0.55, 1]);
  });

  it('종이 질감은 이미지를 반복해서 그리고 점이나 선을 그리지 않습니다.', () => {
    const texture = new Image();
    drawPaperImage(paper({ paint: 'dawn', pattern: 'hanji' }), texture);
    expect(named('createPattern')).toEqual([['createPattern', texture, 'repeat']]);
    expect(stops.map(([at]) => at)).toEqual([0, 0.55, 1]);
    expect(named('arc')).toHaveLength(0);
  });

  it('글씨만 쓴 포스트잇은 바탕 없이 글자색으로 그립니다.', () => {
    drawPaperImage(
      paper({ paint: 'sky', pattern: 'plain' }, [note({ style: 'text', color: 'green' })]),
    );
    expect(named('roundRect')).toHaveLength(0);
    expect(fillStyles).toContain('#2b8a3e');
  });

  it('잘린 긴 글은 아래를 포스트잇 색으로 흐리게 덮습니다.', () => {
    const text = Array(80).fill('가나다').join(' ');
    drawPaperImage(paper({ paint: 'lemon', pattern: 'plain' }, [note({ text })]));
    expect(stops).toContainEqual([0, 'rgba(255, 221, 227, 0)']);
    expect(stops).toContainEqual([1, '#ffdde3']);
  });

  it('포스트잇이 없으면 그리지 않습니다.', () => {
    expect(drawPaperImage(paper({ paint: 'mint', pattern: 'dots' }, []))).toBeNull();
  });
});
