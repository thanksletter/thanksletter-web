import { routes } from '@/shared/config/routes';

import { ConsentSheet } from './consent-sheet';

type PrivacyConsentSheetProps = { open: boolean; onClose: () => void; onAgree: () => void };

const ITEMS = [{ href: routes.privacy, label: '개인정보 수집·이용 동의 (휴대폰 번호)' }];

export function PrivacyConsentSheet({ open, onClose, onAgree }: PrivacyConsentSheetProps) {
  return (
    <ConsentSheet
      open={open}
      onClose={onClose}
      onAgree={onAgree}
      titleId="privacy-consent-title"
      title={
        <>
          번호 인증을 위해
          <br />꼭 필요한 동의만 받을게요
        </>
      }
      items={ITEMS}
    />
  );
}
