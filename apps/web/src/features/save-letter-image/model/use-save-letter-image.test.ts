import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Letter } from '@/entities/letter';

import { useSaveLetterImage } from './use-save-letter-image';

const show = vi.hoisted(() => vi.fn());
const get = vi.hoisted(() => vi.fn());

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/shared/api/api-client', () => ({ http: { get } }));

const PHOTOS = ['https://photo.test/1', 'https://photo.test/2'];
const letter: Letter = {
  code: '15',
  from: { name: '민서', uid: '8' },
  to: { name: '지민', self: true },
  body: '고마워',
  date: '2026. 12. 5.',
  photos: PHOTOS,
};
const detail = (urls: string[]) => ({
  json: () =>
    Promise.resolve({
      code: 200,
      message: '',
      data: {
        noteSeq: 15,
        senderUserSeq: 8,
        senderNickname: '민서',
        receivedAt: '2026-12-05T11:00:00Z',
        content: '고마워',
        signature: '민서',
        photos: urls.map((url) => ({ fileId: url, url })),
        readAt: null,
      },
    }),
});

const drawImage = vi.fn();
const fillText = vi.fn();
const request = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
const opened = () => Promise.resolve(new Response('photo'));
const refused = () => Promise.resolve(new Response(null, { status: 403 }));
let canvas: HTMLCanvasElement | null;
const createElement = document.createElement.bind(document);

async function save(target = letter) {
  const { result } = renderHook(() => useSaveLetterImage());
  await result.current(target);
}

describe('받은 편지 이미지 저장', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    canvas = null;
    vi.stubGlobal('fetch', request);
    vi.stubGlobal('createImageBitmap', () =>
      Promise.resolve({ width: 400, height: 300, close: vi.fn() }),
    );
    URL.createObjectURL = () => 'blob:letter';
    URL.revokeObjectURL = () => undefined;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      const element = createElement(tag);
      if (element instanceof HTMLCanvasElement) canvas = element;
      return element;
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => {
      return {
        scale: vi.fn(),
        createLinearGradient: () => ({ addColorStop: vi.fn() }),
        fillRect: vi.fn(),
        measureText: (text: string) => ({ width: text.length * 10 }),
        fillText,
        drawImage,
        save: vi.fn(),
        restore: vi.fn(),
        beginPath: vi.fn(),
        roundRect: vi.fn(),
        clip: vi.fn(),
      } as never;
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) =>
      done(new Blob(['image'])),
    );
    request.mockImplementation(opened);
    get.mockReturnValue(detail(PHOTOS));
  });

  it('첨부 사진을 본문과 서명 사이에 함께 그린다', async () => {
    await save({ ...letter, photos: [] });
    const textOnlyHeight = canvas?.height ?? 0;
    fillText.mockClear();
    await save();

    expect(drawImage).toHaveBeenCalledTimes(2);
    expect(canvas?.height).toBeGreaterThan(textOnlyHeight);
    const photoTop = drawImage.mock.calls[0]?.[6] as number;
    const topOf = (text: string) =>
      fillText.mock.calls.find(([drawn]) => drawn === text)?.[2] as number;
    expect(photoTop).toBeGreaterThan(topOf('고마워'));
    expect(topOf('민서 드림')).toBeGreaterThan(photoTop);
    expect(show).toHaveBeenLastCalledWith('편지를 이미지로 저장했어요.');
  });

  it('저장한 뒤 불러온 사진의 메모리를 해제한다', async () => {
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', () => Promise.resolve({ width: 400, height: 300, close }));
    await save();

    expect(close).toHaveBeenCalledTimes(2);
  });

  it('화면이 먼저 받은 사진 캐시를 사용하지 않고 CORS 요청으로 받는다', async () => {
    await save();

    expect(request).toHaveBeenCalledWith(
      PHOTOS[0],
      expect.objectContaining({ mode: 'cors', cache: 'no-store' }),
    );
  });

  it('사진 주소가 만료되었으면 편지를 다시 조회해 새 주소로 받는다', async () => {
    const renewed = ['https://photo.test/new-1', 'https://photo.test/new-2'];
    get.mockReturnValue(detail(renewed));
    request.mockImplementation((url) => (renewed.includes(url) ? opened() : refused()));
    await save();

    expect(drawImage).toHaveBeenCalledTimes(2);
    expect(show).toHaveBeenCalledWith('편지를 이미지로 저장했어요.');
  });

  it('처음과 다시 받을 때 서로 다른 사진이 성공하면 모두 저장하고 버린 사진 없이 해제한다', async () => {
    const renewed = ['https://photo.test/new-1', 'https://photo.test/new-2'];
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', () => Promise.resolve({ width: 400, height: 300, close }));
    get.mockReturnValue(detail(renewed));
    request.mockImplementation((url) =>
      url === PHOTOS[0] || url === renewed[1] ? opened() : refused(),
    );
    await save();

    expect(request).not.toHaveBeenCalledWith(renewed[0], expect.anything());
    expect(drawImage).toHaveBeenCalledTimes(2);
    expect(close).toHaveBeenCalledTimes(2);
    expect(show).toHaveBeenCalledWith('편지를 이미지로 저장했어요.');
  });

  it('다시 받은 사진도 원래 순서 자리에 그린다', async () => {
    const renewed = ['https://photo.test/new-1', 'https://photo.test/new-2'];
    const bitmaps = new Map<string, object>();
    vi.stubGlobal('fetch', (url: string) =>
      url === renewed[0] || url === PHOTOS[1]
        ? Promise.resolve(new Response(url))
        : Promise.resolve(new Response(null, { status: 403 })),
    );
    vi.stubGlobal('createImageBitmap', async (blob: Blob) => {
      const bitmap = { width: 400, height: 300, close: vi.fn() };
      bitmaps.set(await blob.text(), bitmap);
      return bitmap;
    });
    get.mockReturnValue(detail(renewed));
    await save();

    const calls = drawImage.mock.calls as [object, ...number[]][];
    const leftOf = (url: string) => calls.find(([bitmap]) => bitmap === bitmaps.get(url))?.[5] ?? 0;
    expect(leftOf('https://photo.test/new-1')).toBeLessThan(leftOf('https://photo.test/2'));
  });

  it('사진을 불러오지 못하면 글만 저장하고 안내한다', async () => {
    request.mockImplementation(() => Promise.reject(new TypeError('Failed to fetch')));
    await save();

    expect(drawImage).not.toHaveBeenCalled();
    expect(fillText).toHaveBeenCalledWith('고마워', expect.any(Number), expect.any(Number));
    expect(show).toHaveBeenCalledWith('사진을 불러오지 못해 글만 이미지로 저장했어요.');
  });

  it('일부 사진만 불러오지 못하면 나머지를 저장하고 빠진 장수를 안내한다', async () => {
    request.mockImplementation((url) => (url === PHOTOS[0] ? opened() : refused()));
    await save();

    expect(drawImage).toHaveBeenCalledTimes(1);
    expect(show).toHaveBeenCalledWith('사진 1장을 불러오지 못해 나머지만 이미지로 저장했어요.');
  });
});
