import type { Metadata } from 'next';

export const metadata: Metadata = { title: '받은 편지', robots: { index: false } };

export { LetterPage as default } from '@/views/letter';
