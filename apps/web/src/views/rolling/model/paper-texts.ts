import type { PaperOwner } from '@/entities/rolling-paper';

export type GateKind = 'login' | 'invite' | 'join' | 'invalid';

export type GateState = { kind: GateKind; owner: PaperOwner | null };

export type GateText = { lead: string; tail: string | null; body: string };

export function gateText({ kind, owner }: GateState): GateText {
  if ((kind === 'join' || kind === 'invite') && owner) {
    return {
      lead: `${owner.name}에`,
      tail: '초대받았어요',
      body:
        kind === 'join'
          ? `멤버 ${owner.group?.members.length ?? 0}명이 함께 포스트잇을 붙이고 있어요.`
          : '로그인하면 함께 포스트잇을 붙일 수 있어요.',
    };
  }
  if (kind === 'invalid') {
    return {
      lead: '확인할 수 없는 롤링 페이퍼예요',
      tail: null,
      body: '링크가 변경됐거나 더 이상 확인할 수 없는 롤링 페이퍼예요.',
    };
  }
  let lead = owner ? `${owner.name} 님의 롤링 페이퍼에` : '내 롤링 페이퍼를';
  if (owner?.group) lead = `${owner.name} 롤링 페이퍼에`;
  return {
    lead,
    tail: owner ? '한마디 남겨 주세요' : '만들어 보세요',
    body: '로그인하면 포스트잇을 붙일 수 있어요.',
  };
}

export function welcomeText(owner: PaperOwner | null, mine: boolean) {
  if (mine) {
    return {
      title: '롤링 페이퍼가 준비됐어요',
      body: '링크를 보내 고마운 사람들의 마음을 모아 보세요.',
    };
  }
  const name = owner?.name ?? '';
  return {
    title: owner?.group
      ? `${name}에 고마운 마음을 남겨 주세요`
      : `${name} 님에게 고마운 마음을 남겨 주세요`,
    body: '포스트잇 한 장에 하고 싶은 말을 담아 보세요.',
  };
}

export function readFlag(key: string) {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return true;
  }
}

export function writeFlag(key: string) {
  try {
    localStorage.setItem(key, '1');
  } catch {
    return;
  }
}
