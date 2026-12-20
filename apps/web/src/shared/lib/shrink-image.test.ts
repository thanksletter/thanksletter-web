import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { shrinkImage } from './shrink-image';

const file = new File(['photo'], 'photo.png', { type: 'image/png' });
const size = { width: 0, height: 0, broken: false };
const drawImage = vi.fn();
const fillRect = vi.fn();
const context = { drawImage, fillRect, fillStyle: '' };
const revokeObjectURL = vi.fn();

class FakeImage {
  width = size.width;
  height = size.height;
  onload: () => void = () => undefined;
  onerror: () => void = () => undefined;

  set src(_url: string) {
    queueMicrotask(() => (size.broken ? this.onerror() : this.onload()));
  }
}

describe('shrinkImage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    size.broken = false;
    context.fillStyle = '';
    vi.stubGlobal('Image', FakeImage);
    vi.stubGlobal('URL', { createObjectURL: () => 'blob:photo', revokeObjectURL });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,');
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('긴 쪽을 800px로 줄이고 비율을 유지한다.', async () => {
    Object.assign(size, { width: 1600, height: 1000 });

    expect(await shrinkImage(file)).toBe('data:image/jpeg;base64,');
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 800, 500);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:photo');
  });

  it('작은 사진은 크기를 바꾸지 않는다.', async () => {
    Object.assign(size, { width: 300, height: 200 });

    await shrinkImage(file);

    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 300, 200);
  });

  it('투명한 사진은 흰색 배경을 채운 뒤 그린다.', async () => {
    Object.assign(size, { width: 300, height: 200 });
    fillRect.mockImplementation(() => expect(context.fillStyle).toBe('white'));

    await shrinkImage(file);

    expect(fillRect).toHaveBeenCalledWith(0, 0, 300, 200);
    expect(fillRect).toHaveBeenCalledBefore(drawImage);
  });

  it('사진을 읽지 못하면 오류를 던진다.', async () => {
    size.broken = true;

    await expect(shrinkImage(file)).rejects.toThrow('image');
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:photo');
  });
});
