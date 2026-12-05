import { routes } from '@/shared/config/routes';

import type { PolicyDocument } from './policy-document';
import { termsAccountChapters } from './terms-account-chapters';
import { termsUsageChapters } from './terms-usage-chapters';

export const terms: PolicyDocument = {
  title: '이용약관',
  lead: 'Thanks Letter 서비스를 이용해 주셔서 감사합니다. 이 약관은 서비스를 이용할 때 지켜야 할 기본 사항을 담고 있습니다.',
  chapters: [...termsAccountChapters, ...termsUsageChapters],
  link: { href: routes.privacy, label: '개인정보 처리방침 보기' },
};
