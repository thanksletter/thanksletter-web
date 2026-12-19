import { beforeEach, describe, expect, it } from 'vitest';

import { saveDraft } from '@/entities/letter';
import { saveUser } from '@/entities/user';

import { readInitialState } from './initial-state';

const url = 'https://photos.example/1';
const draft = {
  recipient: { name: '친구', uid: '13' },
  draftId: 'draft-1',
  body: '서버에 저장한 내용',
  sign: '서명',
  photos: [url],
  photoFileIds: { [url]: 'file-1' },
  savedAt: 1,
};

describe('쪽지 작성 화면 새로고침 복원', () => {
  beforeEach(() => {
    localStorage.clear();
    saveUser('작성자', 1);
  });

  it('서버 임시 저장의 내용과 사진 파일 번호를 복원한다', () => {
    const { recipient: chosen, savedAt: _savedAt, ...fields } = draft;
    expect(readInitialState(draft)).toMatchObject({ ...fields, chosen, step: 'body' });
  });

  it('서버에서 불러온 내용보다 최근에 저장한 작업을 우선한다', () => {
    saveDraft({ ...draft, body: '최근에 편집한 내용', done: true });

    expect(readInitialState(draft)).toMatchObject({
      body: '최근에 편집한 내용',
      confirm: true,
      photoFileIds: draft.photoFileIds,
    });
  });

  it('계정을 바꾸면 이전 계정의 기기 저장을 읽지 않는다', () => {
    saveDraft(draft);
    saveUser('다른 작성자', 2);

    expect(readInitialState()).toMatchObject({ chosen: null, body: '', photos: [] });
  });
});
