import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as CanvasImage from '@/shared/lib/canvas-image';

import { savePaperImage } from './paper-image';

const draw = vi.hoisted(() => vi.fn());
const download = vi.hoisted(() => vi.fn());
const loadFonts = vi.hoisted(() => vi.fn());

vi.mock('./paper-image-draw', () => ({ drawPaperImage: draw }));
vi.mock('@/shared/lib/canvas-image', async (original) => ({
  ...(await original<typeof CanvasImage>()),
  downloadCanvas: download,
  loadCanvasFonts: loadFonts,
}));

const paper = {
  title: '송년회',
  background: { paint: 'sky', pattern: 'dots' } as const,
  notes: [{ x: 0, y: 0, tilt: 0, text: '고마워', author: '민서', color: 'yellow' }],
};

describe('롤링 페이퍼 이미지 파일 저장', () => {
  beforeEach(() => vi.resetAllMocks());

  it('글꼴을 불러온 뒤 그린 이미지를 내려받습니다.', async () => {
    const canvas = document.createElement('canvas');
    draw.mockReturnValue(canvas);
    await savePaperImage(paper, 'a.png');
    expect(loadFonts.mock.calls[0]?.[1]).toBe('송년회고마워민서');
    expect(download).toHaveBeenCalledWith(canvas, 'a.png');
  });

  it('종이 질감 이미지를 불러온 뒤 함께 그립니다.', async () => {
    const decode = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal(
      'Image',
      class {
        src = '';
        decode = decode;
      },
    );
    draw.mockReturnValue(document.createElement('canvas'));
    const textured = { ...paper, background: { paint: 'mint', pattern: 'hanji' } as const };
    await savePaperImage(textured, 'a.png');
    vi.unstubAllGlobals();
    expect(decode).toHaveBeenCalledOnce();
    expect(draw).toHaveBeenCalledWith(
      textured,
      expect.objectContaining({ src: '/images/paper/hanji.webp' }),
    );
  });

  it('그리지 못하면 실패로 알립니다.', async () => {
    draw.mockReturnValue(null);
    await expect(savePaperImage(paper, 'a.png')).rejects.toThrow('image');
    expect(download).not.toHaveBeenCalled();
  });
});
