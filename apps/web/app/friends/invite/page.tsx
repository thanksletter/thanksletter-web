import type { Metadata } from 'next';

export const metadata: Metadata = { title: '친구 초대', robots: { index: false } };

export { InviteFriendPage as default } from '@/views/friends';
