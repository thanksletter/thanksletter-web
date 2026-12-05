import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '서비스 소개',
  description: '고마운 마음을 전하는 Thanks Letter를 만든 이유와 만드는 과정을 소개합니다.',
};

export { AboutPage as default } from '@/views/about';
