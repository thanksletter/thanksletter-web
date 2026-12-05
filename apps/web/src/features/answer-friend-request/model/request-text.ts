import type { FriendRequest } from '@/entities/friend';

export function letterText({ received, sent }: FriendRequest['letters']) {
  if (!received && !sent) return '아직 없어요';
  return [received && `받은 편지 ${received}통`, sent && `보낸 편지 ${sent}통`]
    .filter(Boolean)
    .join(' · ');
}

export function mutualText(names: string[]) {
  if (!names.length) return '없어요';
  if (names.length <= 2) return names.join(', ');
  return `${names.slice(0, 2).join(', ')} 외 ${names.length - 2}명`;
}

const hasFinalConsonant = (text: string) => (text.charCodeAt(text.length - 1) - 0xac00) % 28 > 0;

export const requestLead = (request: FriendRequest) =>
  `${request.reason}${hasFinalConsonant(request.reason) ? '이에요' : '예요'}. ${request.name} 님이 친구 요청을 보냈어요.`;
