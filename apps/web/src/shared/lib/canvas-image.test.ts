import { afterEach, describe, expect, it, vi } from 'vitest';

import { cssToken, downloadCanvas, loadCanvasFonts, wrapText } from './canvas-image';

const context = {
  measureText: (text: string) => ({ width: text.length * 10 }),
} as unknown as CanvasRenderingContext2D;

describe('캔버스 줄바꿈', () => {
  it('단어 중간에서 끊지 않고 띄어쓰기에서 줄을 바꿉니다.', () => {
    expect(wrapText(context, '고마운 마음을 전해요', 70)).toEqual(['고마운 마음을', '전해요']);
  });

  it('한 줄보다 긴 단어는 글자 단위로 나눕니다.', () => {
    expect(wrapText(context, '가나다라마바사', 30)).toEqual(['가나다', '라마바', '사']);
  });

  it('줄바꿈과 빈 줄을 그대로 유지합니다.', () => {
    expect(wrapText(context, '안녕\n\n잘 지내', 100)).toEqual(['안녕', '', '잘 지내']);
  });
});

describe('캔버스 글꼴과 저장', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    Reflect.deleteProperty(document, 'fonts');
  });

  it('그릴 글자로 글꼴마다 한 번씩 불러옵니다.', async () => {
    const load = vi.fn(() => Promise.resolve([]));
    Object.defineProperty(document, 'fonts', { value: { load }, configurable: true });
    await loadCanvasFonts(['400 15px A', '400 15px A', '700 13px A'], '고마 고마워');
    expect(load.mock.calls).toEqual([
      ['400 15px A', '고마워'],
      ['700 13px A', '고마워'],
    ]);
  });

  it('글꼴을 오래 불러오지 못하면 기다리지 않고 진행합니다.', async () => {
    vi.useFakeTimers();
    const load = vi.fn(() => new Promise<never>(() => undefined));
    Object.defineProperty(document, 'fonts', { value: { load }, configurable: true });
    const done = loadCanvasFonts(['400 15px A'], '');
    await vi.advanceTimersByTimeAsync(10_000);
    await expect(done).resolves.toBeUndefined();
    expect(load).toHaveBeenCalledWith('400 15px A', ' ');
  });

  it('글꼴 기능이 없는 환경에서는 바로 진행합니다.', async () => {
    await expect(loadCanvasFonts(['400 15px A'], '가')).resolves.toBeUndefined();
  });

  it('스타일 토큰이 없으면 기본 색을 사용합니다.', () => {
    expect(cssToken('--missing-token', '#fff')).toBe('#fff');
  });

  it('캔버스를 PNG 파일로 내려받습니다.', async () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'toBlob').mockImplementation((done) => done(new Blob(['png'])));
    URL.createObjectURL = () => 'blob:paper';
    URL.revokeObjectURL = () => undefined;
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => undefined);
    await downloadCanvas(canvas, 'paper.png');
    expect(click).toHaveBeenCalledOnce();
  });

  it('PNG를 만들지 못하면 실패로 알립니다.', async () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'toBlob').mockImplementation((done) => done(null));
    await expect(downloadCanvas(canvas, 'paper.png')).rejects.toThrow('image');
  });
});
