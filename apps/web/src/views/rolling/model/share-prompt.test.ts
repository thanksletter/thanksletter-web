import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { RollingNote, StoredPaper } from '@/entities/rolling-paper';
import { saveUser, type UserProfile } from '@/entities/user';

import { closeSharePromptGuide, isGuideSeen, markGuideSeen, sharePromptOf } from './paper-guide';

const TOKEN = 'hummINkJTGgG8tl8GtZ9lNOEVUD9XIcb';

const paperOf = (change: Partial<StoredPaper>) =>
  ({ kind: 'shared', owner: false, shareToken: null, linkToken: TOKEN, ...change }) as StoredPaper;

const profileOf = (seen: Partial<UserProfile> = {}) => ({ userSeq: 3, ...seen }) as UserProfile;

const firstNote = (paper: StoredPaper, change: Partial<Parameters<typeof sharePromptOf>[0]> = {}) =>
  sharePromptOf({ paper, notes: [], editing: false, profile: profileOf(), ...change });

describe('sharePromptOf', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('민준', 3);
  });

  it('다른 사람의 개인 롤링 페이퍼에 첫 포스트잇을 붙이면 내 롤링 페이퍼 공유를 권한다', () => {
    expect(firstNote(paperOf({ kind: 'shared' }))).toEqual({ kind: 'mine' });
  });

  it('함께 쓰는 롤링 페이퍼에 첫 포스트잇을 붙이면 그 롤링 페이퍼 링크 공유를 권한다', () => {
    expect(firstNote(paperOf({ kind: 'group', shareToken: 'share-token' }))).toEqual({
      kind: 'group',
      shareToken: 'share-token',
    });
    expect(firstNote(paperOf({ kind: 'group' }))).toEqual({ kind: 'group', shareToken: TOKEN });
    expect(firstNote(paperOf({ kind: 'group', linkToken: null }))).toBeNull();
  });

  it('내 롤링 페이퍼이거나 수정하거나 이미 붙인 포스트잇이 있으면 권하지 않는다', () => {
    expect(firstNote(paperOf({ kind: 'mine', owner: true }))).toBeNull();
    expect(firstNote(paperOf({ kind: 'group', owner: true }))).toBeNull();
    expect(firstNote(paperOf({}), { editing: true })).toBeNull();
    expect(firstNote(paperOf({}), { notes: [{ mine: true }] as RollingNote[] })).toBeNull();
  });

  it('한 번 본 계정에는 다시 권하지 않는다', () => {
    expect(firstNote(paperOf({}), { profile: profileOf({ paperShareSeen: true }) })).toBeNull();

    markGuideSeen('SHARE');

    expect(firstNote(paperOf({}))).toBeNull();
  });

  it('안내를 닫으면 확인한 것으로 저장하고 안내를 숨긴다', () => {
    const state = { profile: profileOf(), setSharePrompt: vi.fn() };

    closeSharePromptGuide(state);

    expect(state.setSharePrompt).toHaveBeenCalledWith(null);
    expect(isGuideSeen('SHARE', profileOf())).toBe(true);
  });
});
