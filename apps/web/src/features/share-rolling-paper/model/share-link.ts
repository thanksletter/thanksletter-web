import { MY_LINK, type RollingGroup } from '@/entities/rolling-paper';

export type ShareTarget = { paper: RollingGroup | null; group: RollingGroup | null };

export function shareQuery(target: ShareTarget) {
  if (target.group) return `?join=${target.group.id}`;
  if (target.paper) return `?link=${target.paper.id}`;
  return `?link=${MY_LINK}`;
}

export function shareMessage(target: ShareTarget) {
  if (target.group) {
    return '초대 링크를 복사했어요. 링크를 받은 사람이 참여하면 함께 작성할 수 있어요.';
  }
  const name = target.paper ? `${target.paper.name} 롤링 페이퍼` : '내 롤링 페이퍼';
  return `${name} 링크를 복사했어요. 누구나 포스트잇을 붙일 수 있어요.`;
}
