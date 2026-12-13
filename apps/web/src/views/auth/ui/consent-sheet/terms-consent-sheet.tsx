import { routes } from '@/shared/config/routes';

import { ConsentSheet } from './consent-sheet';

type TermsConsentSheetProps = { open: boolean; onClose: () => void; onAgree: () => void };

const ITEMS = [
  { href: routes.terms, label: '서비스 이용약관' },
  { href: routes.privacy, label: '개인정보 수집·이용 동의' },
];

export function TermsConsentSheet({ open, onClose, onAgree }: TermsConsentSheetProps) {
  return (
    <ConsentSheet
      open={open}
      onClose={onClose}
      onAgree={onAgree}
      titleId="terms-consent-title"
      title={
        <>
          Thanks Letter를 이용하기 위해
          <br />꼭 필요한 동의만 추렸어요
        </>
      }
      items={ITEMS}
    />
  );
}
