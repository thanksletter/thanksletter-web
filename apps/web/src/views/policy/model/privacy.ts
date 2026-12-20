import { routes } from '@/shared/config/routes';

import type { PolicyDocument } from './policy-document';
import { privacyCollectSections } from './privacy-collect-sections';
import { privacyRightsSections } from './privacy-rights-sections';

export const privacy: PolicyDocument = {
  title: '개인정보 처리방침',
  effectiveDate: '2026년 12월 21일',
  lead: 'Thanks Letter(이하 "운영자")는 Thanks Letter 서비스(이하 "서비스") 이용자의 개인정보를 소중히 여기며, 「개인정보 보호법」 등 관련 법령을 지킵니다. 이 처리방침은 운영자가 어떤 개인정보를 왜 수집하고 어떻게 보관·파기하는지 알려 드립니다.',
  chapters: [...privacyCollectSections, ...privacyRightsSections],
  link: { href: routes.terms, label: '서비스 이용약관 보기' },
};
