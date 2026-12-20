import { describe, expect, it } from 'vitest';

import { doneView, invalidView, inviteView, isInviteCode, toInviter } from './invite-state';

const CODE = 'Ab3dE5gH7jK9mN1pQ3sT5vW7yZ9bC1dF';

const inviter = (own: boolean, friend: boolean) =>
  toInviter({ inviterUserSeq: 7, nickname: '지민', own, friend });

describe('친구 초대 화면 상태', () => {
  it('영문과 숫자 32자만 초대 코드로 본다', () => {
    expect(isInviteCode(CODE)).toBe(true);
    expect(isInviteCode('m1nseo')).toBe(false);
    expect(isInviteCode(`${CODE.slice(1)}-`)).toBe(false);
  });

  it('서버 응답을 초대한 사람으로 바꾼다', () => {
    expect(inviter(false, false)).toEqual({
      name: '지민',
      tone: 2,
      uid: '7',
      own: false,
      friend: false,
    });
  });

  it('다른 사람의 링크면 친구 맺기를 묻는다', () => {
    expect(inviteView(inviter(false, false), false)).toMatchObject({
      state: 'ask',
      title: '지민 님과 친구가 될까요?',
    });
  });

  it('내 링크면 링크 공유를 안내하고, 미리 보기면 받은 사람 화면을 보여 준다', () => {
    expect(inviteView(inviter(true, false), false).state).toBe('own');
    expect(inviteView(inviter(true, false), true).state).toBe('ask');
  });

  it('이미 친구면 편지 쓰기를 안내한다', () => {
    expect(inviteView(inviter(false, true), false)).toMatchObject({
      state: 'friend',
      title: '이미 지민 님과 친구예요',
    });
  });

  it('수락 결과에 따라 친구가 됐는지, 요청을 보냈는지 알려 준다', () => {
    expect(doneView(inviter(false, false), 'FRIEND', false).title).toBe('지민 님과 친구가 됐어요');
    expect(doneView(inviter(false, false), 'REQUESTED', false).title).toBe(
      '지민 님에게 친구 요청을 보냈어요',
    );
    expect(doneView(inviter(true, false), 'FRIEND', true).body).toBe(
      '미리 보기라 실제로 친구가 되지는 않아요.',
    );
  });

  it('사용할 수 없는 링크 안내를 제공한다', () => {
    expect(invalidView.state).toBe('invalid');
  });
});
