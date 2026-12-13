import { collectReceived } from '@/entities/letter';
import { readUser, readUserId } from '@/entities/user';

export type DoneContent = { welcome: boolean; name: string; sub: string };

export const INITIAL_DONE: DoneContent = {
  welcome: false,
  name: '',
  sub: '이 번호로 온 편지 5통이 편지함에 모였어요.',
};

export const welcomeDone = (sub = '이렇게 시작해 보세요.'): DoneContent => ({
  welcome: true,
  name: readUser().name,
  sub,
});

export function receivedDone(): DoneContent {
  const count = collectReceived(readUserId).length;
  return {
    welcome: false,
    name: '',
    sub: count
      ? `이 번호로 온 편지 ${count}통이 편지함에 모였어요.`
      : '아직 이 번호로 온 편지가 없어요. 먼저 고마운 마음을 전해 보세요.',
  };
}
