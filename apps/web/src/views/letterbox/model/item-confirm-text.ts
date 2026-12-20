import type { ItemPending } from './use-item-menu';

type ConfirmText = { title: string; body: string[]; action: string; danger: boolean };

export function itemConfirmText(item: ItemPending): ConfirmText {
  const { action, letter } = item;
  const name = letter.from.name;
  if (action === 'remove') {
    return {
      title: '편지를 삭제할까요?',
      body: ['편지는 휴지통으로 옮겨져요. 휴지통에서 다시 되돌릴 수 있어요.'],
      action: '삭제',
      danger: true,
    };
  }
  if (action === 'removeSent') {
    return {
      title: '편지를 휴지통으로 보낼까요?',
      body: [
        '휴지통에서 다시 되돌릴 수 있어요.',
        `내 편지함에서만 삭제되고, ${letter.to.name} 님의 편지함에는 그대로 남아요.`,
      ],
      action: '보내기',
      danger: true,
    };
  }
  if (action === 'read') {
    return {
      title: '읽음으로 표시할까요?',
      body: [`${name} 님이 보낸 편지를 읽은 편지로 표시해요.`],
      action: '읽음 처리',
      danger: false,
    };
  }
  if (action === 'unread') {
    return {
      title: '안 읽음으로 표시할까요?',
      body: [`${name} 님이 보낸 편지를 읽지 않은 편지로 표시해요.`],
      action: '안 읽음 처리',
      danger: false,
    };
  }
  return {
    title: `${name} 님을 차단할까요?`,
    body: [
      '차단하면 이 사람의 편지를 더 받지 않아요. 차단은 내 정보에서 해제할 수 있어요.',
      '해당 사용자가 보낸 모든 편지는 전부 휴지통으로 이동합니다. 롤링 페이퍼는 그대로 남아요.',
    ],
    action: '차단',
    danger: true,
  };
}
