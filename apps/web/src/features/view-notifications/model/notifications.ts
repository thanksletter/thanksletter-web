import { routes } from '@/shared/config/routes';

export type NotificationKind = 'letter' | 'friend' | 'paper';

export type NotificationItem = {
  id: string;
  kind: NotificationKind;
  text: string;
  sub: string;
  href: string;
};

type LetterSource = { code: string; from: { name: string }; body?: string; status?: string };
type RequestSource = { friendRequestSeq: number; nickname: string };
type InviteSource = { invitationSeq: number; inviterNickname: string; title: string };

export const NOTIFICATION_LIMIT = 30;

export function buildNotifications(
  letters: LetterSource[],
  requests: RequestSource[],
  invites: InviteSource[],
): NotificationItem[] {
  const friendItems = requests.map<NotificationItem>((request) => ({
    id: `friend-${request.friendRequestSeq}`,
    kind: 'friend',
    text: `${request.nickname} 님이 친구 요청을 보냈어요`,
    sub: '친구 요청을 확인해 주세요',
    href: routes.friends,
  }));
  const paperItems = invites.map<NotificationItem>((invite) => ({
    id: `paper-${invite.invitationSeq}`,
    kind: 'paper',
    text: `${invite.inviterNickname} 님이 롤링 페이퍼에 초대했어요`,
    sub: invite.title,
    href: routes.rolling,
  }));
  const letterItems = letters
    .filter((letter) => letter.status !== 'read')
    .map<NotificationItem>((letter) => ({
      id: `letter-${letter.code}`,
      kind: 'letter',
      text: `${letter.from.name} 님이 편지를 보냈어요`,
      sub: letter.body ?? '',
      href: routes.letterbox,
    }));
  return [...friendItems, ...paperItems, ...letterItems].slice(0, NOTIFICATION_LIMIT);
}
