import { findGroup, joinGroup } from '@/entities/rolling-paper';

export function joinRollingPaper(groupId: string) {
  const group = findGroup(groupId);
  if (!group) return null;
  joinGroup(group.id);
  return {
    groupId: group.id,
    message: `${group.name}에 참여했어요. 함께 포스트잇을 붙여 보세요.`,
  };
}
