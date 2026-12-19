import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  clearDraft,
  clearNoteDraft,
  markDraftSynced,
  saveDraft,
  saveNoteDraft,
} from '@/entities/letter';

import { autosaveDraft, discardDraft } from './save-draft';

vi.mock('@/entities/letter', () => ({
  clearDraft: vi.fn(),
  clearNoteDraft: vi.fn(),
  handOffDraft: vi.fn(),
  markDraftSynced: vi.fn(),
  readDraft: vi.fn(),
  saveDraft: vi.fn(),
  saveNoteDraft: vi.fn(),
}));

const draft = { recipient: null, body: 'body', draftId: 'draft-1' };

describe('autosaveDraft', () => {
  beforeEach(() => vi.clearAllMocks());

  it('내용을 기기와 서버에 함께 저장한다', async () => {
    await expect(autosaveDraft(draft)).resolves.toBe('saved');

    expect(saveDraft).toHaveBeenCalledWith(draft);
    expect(saveNoteDraft).toHaveBeenCalledWith(draft);
  });

  it('서버 저장이 끝나면 저장한 판을 서버 반영으로 표시한다', async () => {
    vi.mocked(saveDraft).mockReturnValueOnce(7);

    await autosaveDraft(draft);

    expect(markDraftSynced).toHaveBeenCalledWith('draft-1', 7);
  });

  it('서버 저장이 실패하면 실패로 알린다', async () => {
    vi.mocked(saveNoteDraft).mockRejectedValueOnce(new Error('실패'));

    await expect(autosaveDraft(draft)).resolves.toBe('failed');
    expect(markDraftSynced).not.toHaveBeenCalled();
  });

  it('임시 저장 번호가 없으면 서버에 저장하지 않는다', async () => {
    await expect(autosaveDraft({ recipient: null, body: 'body' })).resolves.toBe('saved');

    expect(saveNoteDraft).not.toHaveBeenCalled();
  });
});

describe('discardDraft', () => {
  beforeEach(() => vi.clearAllMocks());

  it('임시 저장 번호가 있으면 서버 임시 저장도 지운다', () => {
    vi.mocked(clearNoteDraft).mockResolvedValueOnce();

    discardDraft('draft-1');

    expect(clearDraft).toHaveBeenCalled();
    expect(clearNoteDraft).toHaveBeenCalledWith('draft-1');
  });

  it('임시 저장 번호가 없으면 기기 내용만 지운다', () => {
    discardDraft();

    expect(clearDraft).toHaveBeenCalled();
    expect(clearNoteDraft).not.toHaveBeenCalled();
  });
});
