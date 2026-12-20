import { routes } from '@/shared/config/routes';

import type { PolicyDocument } from './policy-document';
import { termsMemberChapters } from './terms-member-chapters';
import { termsServiceChapters } from './terms-service-chapters';

export const terms: PolicyDocument = {
  title: '서비스 이용약관',
  effectiveDate: '2026년 12월 21일',
  chapters: [...termsServiceChapters, ...termsMemberChapters],
  link: { href: routes.privacy, label: '개인정보 처리방침 보기' },
};
