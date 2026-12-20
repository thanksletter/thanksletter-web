import type { NotifyKey } from '@/features/edit-notification';

export type NotifyRow = { key: NotifyKey; label: string; sub: string };

export const NOTIFY_ROWS: NotifyRow[] = [
  { key: 'paper', label: '새 포스트잇', sub: '내 롤링 페이퍼에 포스트잇이 붙으면 알려 드려요' },
  { key: 'friend', label: '친구 요청', sub: '누군가 친구 요청을 보내면 알려 드려요' },
  { key: 'letter', label: '새 편지', sub: '나에게 새 편지가 도착하면 알려 드려요' },
];
