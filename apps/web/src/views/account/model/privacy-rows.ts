import type { PrivacyKey } from '@/features/edit-privacy';

export type PrivacyRow = { key: PrivacyKey; label: string; sub: string };

export const PRIVACY_ROWS: PrivacyRow[] = [
  {
    key: 'friendList',
    label: '친구 목록 공개',
    sub: '다른 사람이 내 친구 목록을 확인할 수 있어요',
  },
  {
    key: 'autoFriend',
    label: '초대 링크로 바로 친구 맺기',
    sub: '내 초대 링크로 친구 맺기를 누르면 요청 없이 바로 친구가 돼요',
  },
];
