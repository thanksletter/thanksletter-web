import type { Metadata } from 'next';

export const metadata: Metadata = { title: '문의하기', robots: { index: false } };

export { InquiryListPage as default } from '@/views/inquiry';
