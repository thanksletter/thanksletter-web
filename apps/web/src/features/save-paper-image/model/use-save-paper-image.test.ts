import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { PaperImage } from '@/entities/rolling-paper';

import { paperImageName, useSavePaperImage } from './use-save-paper-image';

const show = vi.hoisted(() => vi.fn());
const savePaperImage = vi.hoisted(() => vi.fn());

vi.mock('@thanksletter/ui/toast', () => ({ useToast: () => ({ show, hide: vi.fn() }) }));
vi.mock('@/entities/rolling-paper', () => ({ savePaperImage }));

const paper: PaperImage = {
  title: '2026 송년회',
  background: { paint: 'sky', pattern: 'dots' },
  notes: [{ x: 0, y: 0, tilt: 0, text: '고마워', author: '민서', color: 'yellow' }],
};

async function save(target: PaperImage) {
  const { result } = renderHook(() => useSavePaperImage());
  await act(() => result.current.save(target));
}

describe('롤링 페이퍼 이미지 저장', () => {
  beforeEach(() => vi.resetAllMocks());

  it('롤링 페이퍼 제목으로 이미지를 저장합니다.', async () => {
    savePaperImage.mockResolvedValue(undefined);
    await save(paper);
    expect(savePaperImage).toHaveBeenCalledWith(paper, '롤링페이퍼-2026 송년회.png');
    expect(show).toHaveBeenCalledWith('롤링 페이퍼를 이미지로 저장했어요.');
  });

  it('포스트잇이 없으면 저장하지 않습니다.', async () => {
    await save({ ...paper, notes: [] });
    expect(savePaperImage).not.toHaveBeenCalled();
    expect(show).toHaveBeenCalledWith('저장할 포스트잇이 없어요.');
  });

  it('저장에 실패하면 다시 시도하도록 안내합니다.', async () => {
    savePaperImage.mockRejectedValue(new Error('image'));
    await save(paper);
    expect(show).toHaveBeenCalledWith('이미지를 저장하지 못했어요. 다시 시도해 주세요.');
  });

  it('파일 이름에 사용할 수 없는 글자를 뺍니다.', () => {
    expect(paperImageName('a/b:c')).toBe('롤링페이퍼-abc.png');
    expect(paperImageName('  ')).toBe('롤링페이퍼-이미지.png');
  });
});
