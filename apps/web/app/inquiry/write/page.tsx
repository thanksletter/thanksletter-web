import type { Metadata } from 'next';

export const metadata: Metadata = { title: '문의 작성', robots: { index: false } };

export { InquiryWritePage as default } from '@/views/inquiry';
