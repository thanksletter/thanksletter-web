import type { NotifyKey } from '@/entities/user';

export type NotifyRow = { key: NotifyKey; label: string; sub: string };

export const NOTIFY_ROWS: NotifyRow[] = [
  { key: 'paper', label: '새 포스트잇', sub: '내 롤링 페이퍼에 포스트잇이 붙으면 알려 드려요' },
  { key: 'friend', label: '친구 요청', sub: '누군가 친구 요청을 보내면 알려 드려요' },
  { key: 'read', label: '편지 읽음', sub: '내가 보낸 편지를 상대가 열어 보면 알려 드려요' },
];
