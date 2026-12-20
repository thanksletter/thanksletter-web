import { beforeEach, describe, expect, it } from 'vitest';

import { handOffDraft, saveDraft } from '@/entities/letter';
import { saveUser } from '@/entities/user';

import { readInitialState } from './initial-state';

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

describe('쪽지 작성 화면 새로고침 복원', () => {
  beforeEach(() => {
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

  it('같은 임시 저장을 이어 쓰다 새로고침하면 이 기기에 저장한 내용을 우선한다', () => {
    saveDraft({ ...draft, body: '최근에 편집한 내용' });

    expect(readInitialState(draft)).toMatchObject({
      body: '최근에 편집한 내용',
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

  it('임시 저장을 고르지 않으면 서버에 반영하지 않은 기기 저장도 새로고침 복원에 쓴다', () => {
    saveDraft({ ...draft, body: '이 기기에서 저장한 내용' });

    expect(readInitialState()).toMatchObject({ body: '이 기기에서 저장한 내용' });
  });

  it('이어 쓰는 임시 저장은 기기 내용이 달라도 불러온 내용을 변경 비교 기준으로 쓴다', () => {
    saveDraft({ ...draft, body: '이 기기에서 고친 내용' });

    expect(readInitialState(draft).base.body).toBe(draft.body);
  });

  it('새 편지는 빈 내용을 변경 비교 기준으로 쓴다', () => {
    saveDraft({ ...draft, body: '이 기기에서 저장한 내용' });

    expect(readInitialState().base).toMatchObject({ recipient: null, body: '', photos: [] });
  });

  it('다른 화면에서 받는 사람을 정해 넘겨받았으면 그 사람을 변경 비교 기준으로 쓴다', () => {
    handOffDraft({ recipient: draft.recipient, body: '' });

    expect(readInitialState().base.recipient).toBe(draft.recipient.uid);
  });

  it('닉네임이 10자를 넘으면 기본 서명을 10자로 줄이고 변경으로 보지 않는다', () => {
    const name = '💌'.repeat(11);
    saveUser(name, 1);

    const state = readInitialState();

    expect(state).toMatchObject({ userName: name, sign: '💌'.repeat(10) });
    expect(state.base.sign).toBe(state.sign);
  });

  it('이 기기에 저장한 10자를 넘는 서명은 10자로 줄여 복원한다', () => {
    saveDraft({ ...draft, sign: '가나다라마바사아자차카' });

    expect(readInitialState().sign).toBe('가나다라마바사아자차');
  });

  it('90일이 지난 기기 저장은 복원하지 않고 지운다', () => {
    const expired = { ...draft, body: '오래된 내용', savedAt: Date.now() - 91 * DAY };
    localStorage.setItem(LOCAL_KEY, JSON.stringify(expired));

    expect(readInitialState()).toMatchObject({ chosen: null, body: '' });
    expect(localStorage.getItem(LOCAL_KEY)).toBeNull();
  });
});
