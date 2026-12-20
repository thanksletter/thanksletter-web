import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as letter from '@/entities/letter';
import { saveDraft, saveNoteDraft } from '@/entities/letter';
import { saveUser } from '@/entities/user';
import { autosaveDraft } from '@/features/save-draft';

import { readInitialState } from './initial-state';

vi.mock('@/entities/letter', async (importOriginal) => ({
  ...(await importOriginal<typeof letter>()),
  saveNoteDraft: vi.fn(),
}));

const DAY = 24 * 60 * 60 * 1000;
const LOCAL_KEY = 'thanksletter.demo.draft.1';
const url = 'https://photos.example/1';
const draft = {
  recipient: { name: '친구', uid: '13' },
  draftId: 'draft-1',
  body: '서버에 저장한 내용',
  sign: '서명',
  photos: [url],
  photoFileIds: { [url]: 'file-1' },
  savedAt: 1,
  removeOn: '2027. 3. 1.',
};

function deferred() {
  let resolve = () => undefined as void;
  let reject = () => undefined as void;
  const promise = new Promise<void>((done, fail) => {
    resolve = () => done();
    reject = () => fail(new Error('실패'));
  });
  return { promise, resolve, reject };
}

describe('쪽지 작성 화면 새로고침 복원', () => {
  beforeEach(() => {
    vi.mocked(saveNoteDraft).mockReset().mockResolvedValue(undefined);
    localStorage.clear();
    saveUser('작성자', 1);
  });

  it('서버 임시 저장의 내용과 사진 파일 번호를 복원한다', () => {
    const { recipient: chosen, savedAt: _savedAt, removeOn: _removeOn, ...fields } = draft;
    expect(readInitialState(draft)).toMatchObject({ ...fields, chosen, step: 'body' });
  });

  it('받는 사람이 없는 임시 저장도 본문 단계에서 시작한다', () => {
    expect(readInitialState({ ...draft, recipient: null })).toMatchObject({
      chosen: null,
      step: 'body',
    });
  });

  it('같은 임시 저장을 이어 쓰다 서버에 반영하지 못한 기기 내용을 우선한다', () => {
    saveDraft({ ...draft, body: '최근에 편집한 내용', done: true });

    expect(readInitialState(draft)).toMatchObject({
      body: '최근에 편집한 내용',
      confirm: true,
      photoFileIds: draft.photoFileIds,
    });
  });

  it('다른 임시 저장의 기기 내용은 이어 쓰는 임시 저장에 쓰지 않는다', () => {
    saveDraft({ ...draft, draftId: 'other-draft', body: '다른 임시 저장' });

    expect(readInitialState(draft)).toMatchObject({ draftId: 'draft-1', body: draft.body });
  });

  it('임시 저장을 고르지 않으면 이 기기에 저장한 작성 중인 내용을 복원한다', () => {
    saveDraft({ recipient: null, body: '작성 중인 내용', draftId: 'draft-2' });

    expect(readInitialState()).toMatchObject({ draftId: 'draft-2', body: '작성 중인 내용' });
  });

  it('계정을 바꾸면 이전 계정의 기기 저장을 읽지 않는다', () => {
    saveDraft(draft);
    saveUser('다른 작성자', 2);

    expect(readInitialState()).toMatchObject({ chosen: null, body: '', photos: [] });
  });

  it('이전 서버 저장이 늦게 끝나도 서버에 반영되지 않은 최신 내용을 복원한다', async () => {
    const first = deferred();
    const second = deferred();
    vi.mocked(saveNoteDraft).mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);

    const savingA = autosaveDraft({ ...draft, body: '본문 A' });
    await Promise.resolve();
    const savingB = autosaveDraft({ ...draft, body: '본문 B' });
    expect(saveNoteDraft).toHaveBeenCalledTimes(1);

    first.resolve();
    await expect(savingA).resolves.toBe('saved');
    second.reject();
    await expect(savingB).resolves.toBe('failed');
    expect(saveNoteDraft).toHaveBeenCalledTimes(2);

    const server = { ...draft, body: '본문 A', savedAt: Date.now() + DAY };
    expect(readInitialState(server)).toMatchObject({ body: '본문 B' });
  });

  it('서버에 반영한 기기 저장보다 다른 기기에서 고친 서버 임시 저장을 우선한다', async () => {
    await autosaveDraft({ ...draft, body: '이 기기에서 저장한 내용' });

    const server = { ...draft, body: '다른 기기에서 고친 내용', savedAt: 0 };
    expect(readInitialState(server)).toMatchObject({ body: '다른 기기에서 고친 내용' });
  });

  it('서버에 반영한 기기 저장도 임시 저장을 고르지 않으면 새로고침 복원에 쓴다', async () => {
    await autosaveDraft({ ...draft, body: '이 기기에서 저장한 내용' });

    expect(readInitialState()).toMatchObject({ body: '이 기기에서 저장한 내용' });
  });

  it('90일이 지난 기기 저장은 복원하지 않고 지운다', () => {
    const expired = { ...draft, body: '오래된 내용', savedAt: Date.now() - 91 * DAY };
    localStorage.setItem(LOCAL_KEY, JSON.stringify(expired));

    expect(readInitialState()).toMatchObject({ chosen: null, body: '' });
    expect(localStorage.getItem(LOCAL_KEY)).toBeNull();
  });
});
