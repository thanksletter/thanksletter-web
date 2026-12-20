import type { Metadata } from 'next';

export const metadata: Metadata = { title: '쪽지 열람', robots: { index: false } };

export { GuestNotePage as default } from '@/views/guest-note';
