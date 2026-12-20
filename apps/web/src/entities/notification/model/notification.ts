import { routes } from '@/shared/config/routes';

export type NotificationType =
  | 'FRIEND_REQUEST_RECEIVED'
  | 'FRIEND_ADDED'
  | 'NOTE_RECEIVED'
  | 'POST_IT_RECEIVED'
  | 'ROLLING_PAPER_INVITED';

export type Notification = {
  notificationSeq: number;
  type: NotificationType;
  message: string;
  targetId: string | null;
  read: boolean;
  createdAt: string;
};

const LABELS: Record<NotificationType, string> = {
  FRIEND_REQUEST_RECEIVED: '친구 요청',
  FRIEND_ADDED: '친구',
  NOTE_RECEIVED: '쪽지',
  POST_IT_RECEIVED: '포스트잇',
  ROLLING_PAPER_INVITED: '롤링 페이퍼',
};

const HREFS: Record<NotificationType, string> = {
  FRIEND_REQUEST_RECEIVED: routes.friends,
  FRIEND_ADDED: routes.friends,
  NOTE_RECEIVED: routes.letterbox,
  POST_IT_RECEIVED: routes.rolling,
  ROLLING_PAPER_INVITED: routes.rolling,
};

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export const notificationLabel = (type: NotificationType) => LABELS[type] ?? '알림';

export const notificationHref = (type: NotificationType) => HREFS[type] ?? routes.home;

export function notificationDate(value: string) {
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}.${month}.${day} (${WEEKDAYS[date.getDay()]})`;
}

export const BADGE_MAX = 99;

export const badgeText = (count: number) => (count > BADGE_MAX ? `${BADGE_MAX}+` : String(count));
