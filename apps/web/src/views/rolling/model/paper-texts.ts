import type { PaperOwner } from '@/entities/rolling-paper';

import type { UrlMode } from './paper-url';

export type GateKind = 'login' | 'invite' | 'join' | 'invalid' | 'failed' | 'removed';

export type JoinTarget = {
  visitPaperId?: string;
  shareToken: string;
  title: string;
  memberCount: number;
  passwordRequired: boolean;
};

export type RetryTarget = { key: string; mode: UrlMode };

export type GateState = {
  kind: GateKind;
  owner: PaperOwner | null;
  join?: JoinTarget;
  error?: string;
  draft?: string;
  retry?: RetryTarget;
};

export type GateText = { lead: string; tail: string | null; body: string };

export const visitFlagKey = (paperId: string) => `thanksletter.paper.visited.${paperId}`;

export function gateText({ kind, owner, join }: GateState): GateText {
  if (kind === 'join' && join?.visitPaperId) {
    return {
      lead: `${join.title}에`,
      tail: '참여할까요?',
      body: '참여하면 함께 보고 있는 사람들과 실시간으로 포스트잇을 붙일 수 있어요.',
    };
  }
  if (kind === 'join' && join) {
    return {
      lead: `${join.title}에`,
      tail: '초대받았어요',
      body: join.passwordRequired
        ? `멤버 ${join.memberCount}명이 함께 쓰고 있어요. 비밀번호를 입력하면 참여할 수 있어요.`
        : `멤버 ${join.memberCount}명이 함께 쓰고 있어요. 참여하면 함께 포스트잇을 붙일 수 있어요.`,
    };
  }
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
  if (kind === 'removed') {
    return {
      lead: '더 이상 볼 수 없는 롤링 페이퍼예요',
      tail: null,
      body: '롤링 페이퍼가 삭제됐거나 볼 수 있는 권한이 없어졌어요.',
    };
  }
  if (kind === 'failed') {
    return {
      lead: '롤링 페이퍼를 불러오지 못했어요',
      tail: null,
      body: '연결 상태를 확인한 뒤 다시 시도해 주세요.',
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

const UNBLOCK_GUIDE = '내 정보의 차단 관리에서 해제할 수 있어요.';

export function blockText({ group, owner }: { group: boolean; owner: boolean }) {
  if (!group) {
    return `이 사람의 포스트잇이 내 롤링 페이퍼에서 모두 사라지고, 앞으로 내 롤링 페이퍼에 붙일 수 없어요. ${UNBLOCK_GUIDE}`;
  }
  if (owner) {
    return `이 사람의 포스트잇이 나에게만 보이지 않아요. 이 사람은 계속 포스트잇을 붙일 수 있고, 다른 멤버에게는 그대로 보여요. ${UNBLOCK_GUIDE}`;
  }
  return `이 사람은 앞으로 내 롤링 페이퍼에 포스트잇을 붙일 수 없어요. 이 함께 쓰기에는 계속 포스트잇을 붙일 수 있어요. ${UNBLOCK_GUIDE}`;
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
